import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DuplicateStatus, PageStatus, PageType, Prisma } from "@/lib/db-types";
import { ensureDbReady, prisma } from "@/lib/db";
import { validateAdminRequest } from "@/lib/security";
import {
  generateAndValidateBatch,
  runFullCorpusDuplicateAndQualityScan,
} from "@/lib/seo/content-generator";
import { InternalLinkInput } from "@/lib/seo/quality-and-duplicates";

export const dynamic = "force-dynamic";

const PostActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate_batch"),
    countryCodes: z.array(z.string().length(2)).optional(),
    limit: z.number().int().min(1).max(2000).default(100),
    autoApproveAbove85: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("scan_corpus"),
  }),
  z.object({
    action: z.literal("check_links"),
  }),
]);

export async function GET(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const { searchParams } = req.nextUrl;

  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? "25")));
  const search = searchParams.get("search")?.trim();
  const country = searchParams.get("country")?.trim();
  const language = searchParams.get("language")?.trim();
  const pageType = searchParams.get("pageType")?.trim();
  const status = searchParams.get("status")?.trim();
  const duplicateStatus = searchParams.get("duplicateStatus")?.trim();

  const where: Prisma.SeoPageWhereInput = {};
  if (country) where.countryCode = country;
  if (language) where.languageCode = language;
  if (pageType && Object.values(PageType).includes(pageType as PageType)) {
    where.pageType = pageType as PageType;
  }
  if (status && Object.values(PageStatus).includes(status as PageStatus)) {
    where.status = status as PageStatus;
  }
  if (duplicateStatus && Object.values(DuplicateStatus).includes(duplicateStatus as DuplicateStatus)) {
    where.duplicateStatus = duplicateStatus as DuplicateStatus;
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { fullPath: { contains: search, mode: "insensitive" } },
      { h1: { contains: search, mode: "insensitive" } },
      { targetKeywordText: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.seoPage.count({ where }),
    prisma.seoPage.findMany({
      where,
      orderBy: [{ qualityScore: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        fullPath: true,
        countryCode: true,
        languageCode: true,
        pageType: true,
        title: true,
        metaDescription: true,
        h1: true,
        wordCount: true,
        qualityScore: true,
        duplicateStatus: true,
        similarityScore: true,
        status: true,
        noindex: true,
        indexingStatus: true,
        updatedAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    items,
  });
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

  const parsed = PostActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.action === "generate_batch") {
    const result = await generateAndValidateBatch({
      countryCodes: parsed.data.countryCodes,
      limit: parsed.data.limit,
      autoApproveAbove85: parsed.data.autoApproveAbove85,
    });
    return NextResponse.json({ ok: true, result });
  }

  if (parsed.data.action === "scan_corpus") {
    const result = await runFullCorpusDuplicateAndQualityScan();
    return NextResponse.json({ ok: true, result });
  }

  // check_links
  const pages = await prisma.seoPage.findMany({
    select: { fullPath: true, internalLinks: true },
  });
  const staticPaths = new Set([
    "/", "/about", "/features", "/pricing", "/devices", "/apps",
    "/guides", "/faq", "/contact", "/blog", "/support", "/countries",
  ]);
  for (const p of pages) staticPaths.add(p.fullPath);

  await prisma.linkHealthCheck.deleteMany({});
  let totalLinksChecked = 0;
  let brokenCount = 0;
  for (const p of pages) {
    const links = (p.internalLinks as unknown as InternalLinkInput[]) ?? [];
    for (const l of links) {
      totalLinksChecked++;
      if (!staticPaths.has(l.href)) {
        brokenCount++;
        await prisma.linkHealthCheck.create({
          data: {
            sourcePath: p.fullPath,
            targetPath: l.href,
            statusCode: 404,
            isBroken: true,
          },
        });
      }
    }
  }
  return NextResponse.json({ ok: true, result: { totalLinksChecked, brokenCount } });
}
