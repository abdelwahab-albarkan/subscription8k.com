import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady } from "@/lib/db";
import {
  BudgetLimitExceededError,
  getDataForSeoAccountStatus,
} from "@/lib/dataforseo/client";
import { runDataForSeoKeywordResearch } from "@/lib/dataforseo/research-engine";
import { validateAdminRequest } from "@/lib/security";
import { SupportedLanguageCode } from "@/lib/europe-config";

export const dynamic = "force-dynamic";

const RequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("check_account"),
  }),
  z.object({
    action: z.literal("research_market"),
    countryCode: z.string().min(2).max(2),
    languageCode: z.enum(["de", "fr", "es", "it", "en", "nl", "pt", "pl"]),
    seedKeywords: z.array(z.string().min(2).max(100)).max(10).optional(),
    useSandbox: z.boolean().default(true),
    includeSerpCompetitors: z.boolean().default(true),
  }),
]);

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

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  try {
    if (parsed.data.action === "check_account") {
      const account = await getDataForSeoAccountStatus();
      const result = account.tasks?.[0]?.result?.[0];
      return NextResponse.json({
        ok: true,
        statusMessage: account.status_message,
        balance: result?.money?.balance ?? null,
        total: result?.money?.total ?? null,
      });
    }

    const res = await runDataForSeoKeywordResearch({
      countryCode: parsed.data.countryCode.toLowerCase(),
      languageCode: parsed.data.languageCode as SupportedLanguageCode,
      seedKeywords: parsed.data.seedKeywords,
      useSandbox: parsed.data.useSandbox,
      includeSerpCompetitors: parsed.data.includeSerpCompetitors,
    });
    return NextResponse.json({ ok: true, result: res });
  } catch (err) {
    if (err instanceof BudgetLimitExceededError) {
      return NextResponse.json({ error: err.message, budgetBlocked: true }, { status: 402 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "DataForSEO operation failed" },
      { status: 500 }
    );
  }
}
