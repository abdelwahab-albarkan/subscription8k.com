import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { fetchTmdbCatalog } from "@/lib/tmdb/client";
import { checkRateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

const QuerySchema = z.object({
  type: z.enum(["all", "movie", "tv"]).optional().default("all"),
  region: z.string().regex(/^[A-Za-z]{2}$/).optional().default("DE"),
  q: z.string().max(80).optional().default(""),
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`catalog:${ip}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many catalog requests." }, { status: 429 });
  }

  const sp = req.nextUrl.searchParams;
  const parsed = QuerySchema.safeParse({
    type: sp.get("type") ?? undefined,
    region: sp.get("region") ?? undefined,
    q: sp.get("q") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid catalog query parameters." }, { status: 400 });
  }

  const result = await fetchTmdbCatalog({
    type: parsed.data.type,
    region: parsed.data.region,
    query: parsed.data.q,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
    },
  });
}
