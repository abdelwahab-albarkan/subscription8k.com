import { NextRequest, NextResponse } from "next/server";
import { ensureDbReady, prisma } from "@/lib/db";
import { ensureBudgetConfig } from "@/lib/dataforseo/client";
import { validateAdminRequest } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = validateAdminRequest(req);
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const budget = await ensureBudgetConfig();

  const [
    usageLogs,
    totalKeywords,
    totalClusters,
    totalCompetitors,
    totalPages,
    publishedPages,
    approvedPages,
    reviewQueuePages,
    noindexPages,
    duplicatesCount,
    avgScoreAgg,
    countries,
    languages,
    clusters,
    competitors,
    keywords,
    redirects,
    brokenLinks,
    batchJobs,
    pageTypeCounts,
  ] = await Promise.all([
    prisma.apiUsageLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.keyword.count(),
    prisma.keywordCluster.count(),
    prisma.competitorAnalysis.count(),
    prisma.seoPage.count(),
    prisma.seoPage.count({ where: { status: "PUBLISHED" } }),
    prisma.seoPage.count({ where: { status: "APPROVED" } }),
    prisma.seoPage.count({ where: { status: "REVIEW_QUEUE" } }),
    prisma.seoPage.count({ where: { noindex: true } }),
    prisma.seoPage.count({ where: { duplicateStatus: { not: "UNIQUE" } } }),
    prisma.seoPage.aggregate({ _avg: { qualityScore: true } }),
    prisma.country.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { pages: true, keywords: true } } },
    }),
    prisma.language.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { pages: true, keywords: true } } },
    }),
    prisma.keywordCluster.findMany({
      orderBy: { totalVolume: "desc" },
      take: 40,
      include: { _count: { select: { keywords: true, pages: true } } },
    }),
    prisma.competitorAnalysis.findMany({ orderBy: { analyzedAt: "desc" }, take: 50 }),
    prisma.keyword.findMany({ orderBy: { researchDate: "desc" }, take: 100 }),
    prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.linkHealthCheck.findMany({ where: { isBroken: true }, take: 50 }),
    prisma.batchJob.findMany({ orderBy: { startedAt: "desc" }, take: 15 }),
    prisma.seoPage.groupBy({ by: ["pageType"], _count: true }),
  ]);

  return NextResponse.json({
    budget: {
      ...budget,
      remainingUsd: Number(Math.max(0, budget.maxBudgetUsd - budget.spentUsd).toFixed(4)),
    },
    stats: {
      totalKeywords,
      totalClusters,
      totalCompetitors,
      totalPages,
      publishedPages,
      approvedPages,
      reviewQueuePages,
      noindexPages,
      duplicatesCount,
      avgQualityScore: Number((avgScoreAgg._avg.qualityScore ?? 0).toFixed(1)),
    },
    pageTypeCounts,
    usageLogs,
    countries,
    languages,
    clusters,
    competitors,
    keywords,
    redirects,
    brokenLinks,
    batchJobs,
  });
}
