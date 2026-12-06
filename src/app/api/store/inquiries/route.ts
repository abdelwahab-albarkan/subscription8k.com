import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady, prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

const InquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  whatsapp: z.string().max(40).optional().nullable(),
  countryCode: z.string().max(4).optional().nullable(),
  subject: z.string().min(2).max(150),
  message: z.string().min(5).max(2000),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`inquiry:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please wait." }, { status: 429 });
  }

  await ensureDbReady();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const inquiry = await prisma.customerInquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp ?? null,
      countryCode: parsed.data.countryCode?.toLowerCase() ?? null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "NEW",
    },
  });

  return NextResponse.json({ ok: true, id: inquiry.id });
}
