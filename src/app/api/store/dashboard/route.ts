import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady, prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";

export const dynamic = "force-dynamic";

const LookupSchema = z.object({
  orderNumber: z.string().trim().min(4).max(32),
  email: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`dashboard:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many lookup requests. Please wait." }, { status: 429 });
  }

  await ensureDbReady();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = LookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid Order Reference (e.g. ES-XXXXXX) and email." },
      { status: 400 }
    );
  }

  const normalizedRef = parsed.data.orderNumber.toUpperCase();
  const normalizedEmail = parsed.data.email.toLowerCase();

  const order = await prisma.resellerOrder.findFirst({
    where: {
      orderNumber: normalizedRef,
      customerEmail: { equals: normalizedEmail, mode: "insensitive" },
    },
    include: {
      product: true,
      package: true,
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No matching order found for that Order Reference and email combination." },
      { status: 404 }
    );
  }

  const [relatedOrders, inquiries] = await Promise.all([
    prisma.resellerOrder.findMany({
      where: { customerEmail: { equals: normalizedEmail, mode: "insensitive" } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { product: { select: { name: true, slug: true } }, package: { select: { name: true, credits: true, priceAmount: true, currency: true } } },
    }),
    prisma.customerInquiry.findMany({
      where: { email: { equals: normalizedEmail, mode: "insensitive" } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return NextResponse.json({
    ok: true,
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      isPaid: order.status === "COMPLETED",
      requestType: order.requestType,
      durationLabel: order.durationLabel,
      connections: order.connections,
      quotedPrice: order.quotedPrice,
      quotedCurrency: order.quotedCurrency,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      whatsapp: order.whatsapp,
      countryCode: order.countryCode,
      companyOrBrand: order.companyOrBrand,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      product: {
        name: order.product.name,
        slug: order.product.slug,
        creditsLabel: order.product.creditsLabel,
        creditsExpire: order.product.creditsExpire,
        providerName: order.product.providerName,
      },
      package: order.package
        ? {
            id: order.package.id,
            name: order.package.name,
            credits: order.package.credits,
            priceAmount: order.package.priceAmount,
            currency: order.package.currency,
          }
        : null,
    },
    relatedOrders,
    inquiries,
  });
}
