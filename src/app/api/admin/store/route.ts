import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { ensureDbReady, prisma } from "@/lib/db";
import { validateAdminRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const [products, orders, inquiries, reviews] = await Promise.all([
    prisma.resellerProduct.findMany({
      orderBy: { sortOrder: "asc" },
      include: { packages: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.resellerOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        product: { select: { name: true, slug: true } },
        package: { select: { name: true, credits: true, priceAmount: true, currency: true } },
      },
    }),
    prisma.customerInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.customerReview.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { product: { select: { name: true } } },
    }),
  ]);

  return NextResponse.json({ products, orders, inquiries, reviews });
}

const PatchStoreSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("product"),
    id: z.string().min(1),
    name: z.string().min(2).max(160).optional(),
    tagline: z.string().min(2).max(240).optional(),
    description: z.string().min(10).max(3000).optional(),
    providerName: z.string().max(120).nullable().optional(),
    availabilityStatus: z.enum(["ACTIVE", "CONFIG_PENDING", "OUT_OF_STOCK"]).optional(),
    creditsLabel: z.string().max(160).optional(),
    isPlaceholder: z.boolean().optional(),
    features: z.array(z.string()).optional(),
    compatibility: z.array(z.string()).optional(),
  }),
  z.object({
    entity: z.literal("package"),
    id: z.string().min(1),
    name: z.string().min(2).max(160).optional(),
    credits: z.number().int().min(0).nullable().optional(),
    priceAmount: z.number().min(0).nullable().optional(),
    currency: z.string().min(3).max(5).optional(),
    billingNote: z.string().max(240).optional(),
    inStock: z.boolean().optional(),
    isPlaceholder: z.boolean().optional(),
  }),
  z.object({
    entity: z.literal("order"),
    id: z.string().min(1),
    status: z.enum(["WHATSAPP_PENDING", "PENDING_REVIEW", "TEST_COORDINATED", "AWAITING_PAYMENT", "COMPLETED", "CANCELLED"]),
  }),
  z.object({
    entity: z.literal("inquiry"),
    id: z.string().min(1),
    status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
  }),
  z.object({
    entity: z.literal("review"),
    id: z.string().min(1),
    approved: z.boolean(),
  }),
]);

export async function PATCH(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchStoreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  if (data.entity === "product") {
    const updated = await prisma.resellerProduct.update({
      where: { id: data.id },
      data: {
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        providerName: data.providerName,
        availabilityStatus: data.availabilityStatus,
        creditsLabel: data.creditsLabel,
        isPlaceholder: data.isPlaceholder,
        features: data.features ? (data.features as unknown as Prisma.InputJsonValue) : undefined,
        compatibility: data.compatibility ? (data.compatibility as unknown as Prisma.InputJsonValue) : undefined,
      },
    });
    return NextResponse.json({ ok: true, product: updated });
  }

  if (data.entity === "package") {
    const updated = await prisma.resellerPackage.update({
      where: { id: data.id },
      data: {
        name: data.name,
        credits: data.credits,
        priceAmount: data.priceAmount,
        currency: data.currency,
        billingNote: data.billingNote,
        inStock: data.inStock,
        isPlaceholder: data.isPlaceholder,
      },
    });
    return NextResponse.json({ ok: true, package: updated });
  }

  if (data.entity === "order") {
    const updated = await prisma.resellerOrder.update({
      where: { id: data.id },
      data: { status: data.status },
    });
    return NextResponse.json({ ok: true, order: updated });
  }

  if (data.entity === "inquiry") {
    const updated = await prisma.customerInquiry.update({
      where: { id: data.id },
      data: { status: data.status },
    });
    return NextResponse.json({ ok: true, inquiry: updated });
  }

  const updated = await prisma.customerReview.update({
    where: { id: data.id },
    data: { approved: data.approved },
  });
  return NextResponse.json({ ok: true, review: updated });
}

const CreatePackageSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(2).max(160),
  credits: z.number().int().min(1).nullable(),
  priceAmount: z.number().min(0).nullable(),
  currency: z.string().min(3).max(5).default("EUR"),
  billingNote: z.string().max(240).default("Wholesale Reseller Credit Package"),
});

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

  const parsed = CreatePackageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const pkg = await prisma.resellerPackage.create({
    data: {
      productId: parsed.data.productId,
      name: parsed.data.name,
      credits: parsed.data.credits,
      priceAmount: parsed.data.priceAmount,
      currency: parsed.data.currency,
      billingNote: parsed.data.billingNote,
      isPlaceholder: parsed.data.priceAmount === null || parsed.data.credits === null,
      inStock: true,
    },
  });

  return NextResponse.json({ ok: true, package: pkg });
}
