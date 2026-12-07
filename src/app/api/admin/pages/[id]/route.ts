import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DuplicateStatus, PageStatus, Prisma } from "@/lib/db-types";
import { ensureDbReady, prisma } from "@/lib/db";
import { validateAdminRequest } from "@/lib/security";
import {
  computeContentHash,
  computeMinhashSignature,
  evaluatePageQuality,
  extractFullPageText,
  InternalLinkInput,
  PageFaqInput,
  PageSectionInput,
} from "@/lib/seo/quality-and-duplicates";

export const dynamic = "force-dynamic";

const PatchSchema = z.object({
  title: z.string().min(10).max(120).optional(),
  metaDescription: z.string().min(40).max(200).optional(),
  h1: z.string().min(8).max(150).optional(),
  intro: z.string().min(30).max(1500).optional(),
  status: z.nativeEnum(PageStatus).optional(),
  noindex: z.boolean().optional(),
  action: z.enum(["approve", "reject", "merge", "recalculate"]).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await ensureDbReady();

  const page = await prisma.seoPage.findUnique({
    where: { id },
    include: {
      qualityAudits: { orderBy: { checkedAt: "desc" }, take: 5 },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }
  return NextResponse.json({ page });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  await ensureDbReady();

  const existing = await prisma.seoPage.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const nextTitle = parsed.data.title ?? existing.title;
  const nextMeta = parsed.data.metaDescription ?? existing.metaDescription;
  const nextH1 = parsed.data.h1 ?? existing.h1;
  const nextIntro = parsed.data.intro ?? existing.intro;

  const sections = (existing.sections as unknown as PageSectionInput[]) ?? [];
  const faqs = (existing.faqs as unknown as PageFaqInput[]) ?? [];
  const internalLinks = (existing.internalLinks as unknown as InternalLinkInput[]) ?? [];

  const fullText = extractFullPageText({
    h1: nextH1,
    intro: nextIntro,
    sections,
    faqs,
  });

  const contentHash = computeContentHash(fullText);
  const shingleSignature = computeMinhashSignature(fullText);

  const quality = evaluatePageQuality(
    {
      fullPath: existing.fullPath,
      countryCode: existing.countryCode,
      languageCode: existing.languageCode,
      hreflangGroup: existing.hreflangGroup,
      pageType: existing.pageType,
      title: nextTitle,
      metaDescription: nextMeta,
      h1: nextH1,
      intro: nextIntro,
      sections,
      faqs,
      internalLinks,
      heroImageAlt: existing.heroImageAlt,
      canonicalUrl: existing.canonicalUrl,
      structuredData: existing.structuredData,
      targetKeywordText: existing.targetKeywordText,
      noindex: parsed.data.noindex ?? existing.noindex,
    },
    existing.duplicateStatus,
    existing.similarityScore
  );

  let nextStatus = parsed.data.status ?? existing.status;
  let nextNoindex = parsed.data.noindex ?? existing.noindex;

  if (parsed.data.action === "approve") {
    if (quality.totalScore < 85 || existing.duplicateStatus !== DuplicateStatus.UNIQUE) {
      return NextResponse.json(
        {
          error: `Cannot publish/approve page: score is ${quality.totalScore}/100 (minimum 85 required) and duplicateStatus is ${existing.duplicateStatus}.`,
          quality,
        },
        { status: 422 }
      );
    }
    nextStatus = PageStatus.PUBLISHED;
    nextNoindex = false;
  } else if (parsed.data.action === "reject") {
    nextStatus = PageStatus.REJECTED;
    nextNoindex = true;
  } else if (parsed.data.action === "merge") {
    nextStatus = PageStatus.MERGED;
    nextNoindex = true;
  }

  const updated = await prisma.seoPage.update({
    where: { id },
    data: {
      title: nextTitle,
      metaDescription: nextMeta,
      h1: nextH1,
      intro: nextIntro,
      contentHash,
      shingleSignature: shingleSignature as unknown as Prisma.InputJsonValue,
      wordCount: quality.wordCount,
      qualityScore: quality.totalScore,
      qualityBreakdown: quality as unknown as Prisma.InputJsonValue,
      status: nextStatus,
      noindex: nextNoindex,
      indexingStatus: nextNoindex ? "NOINDEX" : "INDEXED",
      publishedAt: nextStatus === PageStatus.PUBLISHED ? existing.publishedAt ?? new Date() : null,
    },
  });

  await prisma.qualityAuditLog.create({
    data: {
      pageId: updated.id,
      score: quality.totalScore,
      originalityScore: quality.originalityScore,
      intentScore: quality.intentScore,
      usefulnessScore: quality.usefulnessScore,
      metadataScore: quality.metadataScore,
      linksScore: quality.linksScore,
      localizationScore: quality.localizationScore,
      technicalScore: quality.technicalScore,
      passed: quality.totalScore >= 85 && updated.duplicateStatus === DuplicateStatus.UNIQUE,
      issues: quality.issues as unknown as Prisma.InputJsonValue,
    },
  });

  return NextResponse.json({ ok: true, page: updated, quality });
}
