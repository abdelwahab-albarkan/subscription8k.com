import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureDbReady, prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  extractPackageSpecs,
  isFreeTestSupported,
} from "@/lib/whatsapp-order";

export const dynamic = "force-dynamic";

const OrderSchema = z.object({
  productId: z.string().trim().min(1, "Please select a product."),
  packageId: z.string().trim().optional().nullable(),
  requestType: z.enum(["FREE_TEST", "SUBSCRIPTION"]),
  customerName: z.string().trim().min(2, "Full Name must be at least 2 characters.").max(120),
  customerEmail: z.string().trim().email("Please enter a valid email address."),
  whatsapp: z
    .string()
    .trim()
    .min(6, "WhatsApp Number is required.")
    .max(40, "WhatsApp Number is too long.")
    .regex(/^\+?[0-9\s\-()]{6,30}$/, "Please enter a valid WhatsApp phone number."),
  countryCode: z.string().trim().min(2).max(4).optional().default("de"),
  companyOrBrand: z.string().trim().max(120).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`order:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  await ensureDbReady();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = OrderSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Please complete all required fields.";
    return NextResponse.json(
      { error: firstIssue, details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const product = await prisma.resellerProduct.findUnique({
    where: { id: parsed.data.productId },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product) {
    return NextResponse.json({ error: "Selected product was not found." }, { status: 404 });
  }

  if (parsed.data.requestType === "FREE_TEST") {
    if (!isFreeTestSupported(product.slug, product.availabilityStatus)) {
      return NextResponse.json(
        { error: "Free Test is not supported for the selected reseller panel." },
        { status: 400 }
      );
    }
  }

  let selectedPackageId: string | null = null;
  let durationLabel: string | null = null;
  let connections: number | null = null;
  let connectionsDisplay: string | null = null;
  let quotedPrice: number | null = null;
  let quotedCurrency: string | null = null;
  let priceDisplay: string | null = null;

  if (parsed.data.requestType === "SUBSCRIPTION") {
    if (!parsed.data.packageId) {
      return NextResponse.json(
        { error: "Please select a package/plan for your subscription order." },
        { status: 400 }
      );
    }

    const pkg = product.packages.find((p) => p.id === parsed.data.packageId);
    if (!pkg) {
      return NextResponse.json(
        { error: "Selected package does not belong to the chosen product." },
        { status: 400 }
      );
    }

    if (!pkg.inStock) {
      return NextResponse.json(
        { error: "The selected package is currently unavailable." },
        { status: 400 }
      );
    }

    const specs = extractPackageSpecs(
      product.slug,
      pkg.name,
      pkg.credits,
      pkg.priceAmount,
      pkg.currency
    );

    selectedPackageId = pkg.id;
    durationLabel = specs.durationLabel;
    connections = specs.connections;
    connectionsDisplay = specs.connectionsDisplay;
    quotedPrice = specs.priceAmount;
    quotedCurrency = specs.priceAmount !== null ? specs.currency : null;
    priceDisplay = specs.priceDisplay;
  }

  // Prevent accidental duplicate submissions within 10 seconds for identical customer & selection
  const dedupeCutoff = new Date(Date.now() - 10_000);
  const existingDuplicate = await prisma.resellerOrder.findFirst({
    where: {
      customerEmail: { equals: parsed.data.customerEmail, mode: "insensitive" },
      productId: product.id,
      packageId: selectedPackageId,
      requestType: parsed.data.requestType,
      status: "WHATSAPP_PENDING",
      createdAt: { gte: dedupeCutoff },
    },
    orderBy: { createdAt: "desc" },
  });

  if (existingDuplicate) {
    return NextResponse.json(
      {
        error: `Duplicate request prevented. Your WhatsApp order (${existingDuplicate.orderNumber}) was already logged.`,
        duplicateOrderNumber: existingDuplicate.orderNumber,
      },
      { status: 409 }
    );
  }

  const orderNumber = `ES-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const order = await prisma.resellerOrder.create({
    data: {
      orderNumber,
      productId: product.id,
      packageId: selectedPackageId,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      whatsapp: parsed.data.whatsapp,
      countryCode: parsed.data.countryCode.toLowerCase(),
      companyOrBrand: parsed.data.companyOrBrand || null,
      requestType: parsed.data.requestType,
      durationLabel,
      connections,
      quotedPrice,
      quotedCurrency,
      notes: parsed.data.notes || null,
      status: "WHATSAPP_PENDING",
    },
  });

  const whatsappMessage = buildWhatsAppOrderMessage({
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    whatsapp: parsed.data.whatsapp,
    productName: product.name,
    productSlug: product.slug,
    requestType: parsed.data.requestType,
    durationLabel,
    connectionsDisplay,
    priceDisplay,
    orderNumber: order.orderNumber,
  });

  const whatsappUrl = buildWhatsAppOrderUrl(whatsappMessage);

  return NextResponse.json({
    ok: true,
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      requestType: order.requestType,
      durationLabel: order.durationLabel,
      connections: order.connections,
      quotedPrice: order.quotedPrice,
      quotedCurrency: order.quotedCurrency,
      createdAt: order.createdAt,
    },
    whatsappMessage,
    whatsappUrl,
    message:
      "Your WhatsApp order has been logged with status WHATSAPP_PENDING. Continue to WhatsApp (+212625218443) to finalize with our team.",
  });
}
