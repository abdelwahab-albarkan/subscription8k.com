import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady, prisma } from "@/lib/db";
import { validateAdminRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

const RedirectSchema = z.object({
  sourcePath: z.string().startsWith("/"),
  targetPath: z.string().startsWith("/"),
  statusCode: z.number().int().refine((v) => v === 301 || v === 302).default(301),
  reason: z.string().max(200).optional(),
});

export async function GET(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const redirects = await prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ redirects });
}

export async function POST(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = RedirectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const redirect = await prisma.redirectRule.upsert({
    where: { sourcePath: parsed.data.sourcePath },
    update: {
      targetPath: parsed.data.targetPath,
      statusCode: parsed.data.statusCode,
      reason: parsed.data.reason,
      active: true,
    },
    create: parsed.data,
  });

  return NextResponse.json({ ok: true, redirect });
}
