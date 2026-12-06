-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SearchIntent" AS ENUM ('COMMERCIAL', 'TRANSACTIONAL', 'INFORMATIONAL', 'NAVIGATIONAL');

-- CreateEnum
CREATE TYPE "PageType" AS ENUM ('COUNTRY_SERVICE', 'DEVICE_COMPATIBILITY', 'SUPPORTED_APP', 'SETUP_GUIDE', 'TROUBLESHOOTING', 'SUBSCRIPTION_PLAN', 'COMPARISON', 'COUNTRY_FAQ', 'TECH_GUIDE', 'SUPPORT_TOPIC');

-- CreateEnum
CREATE TYPE "PageStatus" AS ENUM ('DRAFT', 'REVIEW_QUEUE', 'APPROVED', 'PUBLISHED', 'MERGED', 'NOINDEX', 'REJECTED');

-- CreateEnum
CREATE TYPE "DuplicateStatus" AS ENUM ('UNIQUE', 'NEAR_DUPLICATE', 'EXACT_DUPLICATE', 'DUPLICATE_TITLE', 'DUPLICATE_META', 'CANNIBALIZATION_RISK', 'CANONICAL_CONFLICT');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "Country" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nativeName" TEXT NOT NULL,
    "primaryLanguageCode" TEXT NOT NULL,
    "supportedLanguages" JSONB NOT NULL,
    "googleLocationCode" INTEGER NOT NULL,
    "googleLocationName" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "currencySymbol" TEXT NOT NULL,
    "hreflangDefault" TEXT NOT NULL,
    "rightsSummary" TEXT NOT NULL,
    "regionalHighlights" JSONB NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Language" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nativeName" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'ltr',
    "defaultHreflang" TEXT NOT NULL,
    "localizedBrandTag" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Language_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "BudgetConfig" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "maxBudgetUsd" DOUBLE PRECISION NOT NULL DEFAULT 3.0,
    "spentUsd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "sandboxSpentUsd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "totalRequests" INTEGER NOT NULL DEFAULT 0,
    "sandboxRequests" INTEGER NOT NULL DEFAULT 0,
    "liveRequests" INTEGER NOT NULL DEFAULT 0,
    "cacheHits" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "autoRecharge" BOOLEAN NOT NULL DEFAULT false,
    "hardStopEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BudgetConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiUsageLog" (
    "id" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "method" TEXT NOT NULL DEFAULT 'POST',
    "isSandbox" BOOLEAN NOT NULL DEFAULT true,
    "estimatedCost" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "actualCost" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "keywordsCount" INTEGER NOT NULL DEFAULT 0,
    "countryCode" TEXT,
    "languageCode" TEXT,
    "cacheHit" BOOLEAN NOT NULL DEFAULT false,
    "statusCode" INTEGER NOT NULL,
    "success" BOOLEAN NOT NULL,
    "errorMessage" TEXT,
    "requestHash" TEXT,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiUsageLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiCache" (
    "requestHash" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "payloadJson" JSONB NOT NULL,
    "responseJson" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiCache_pkey" PRIMARY KEY ("requestHash")
);

-- CreateTable
CREATE TABLE "KeywordCluster" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pillarTopic" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "intent" "SearchIntent" NOT NULL,
    "totalVolume" INTEGER NOT NULL DEFAULT 0,
    "avgDifficulty" DOUBLE PRECISION,
    "competitorGapNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KeywordCluster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Keyword" (
    "id" TEXT NOT NULL,
    "keyword" TEXT NOT NULL,
    "normalizedKey" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "searchIntent" "SearchIntent" NOT NULL,
    "searchVolume" INTEGER,
    "difficulty" INTEGER,
    "competition" DOUBLE PRECISION,
    "cpc" DOUBLE PRECISION,
    "relatedKeywords" JSONB NOT NULL,
    "researchSource" TEXT NOT NULL,
    "researchDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clusterId" TEXT,
    "assignedPageId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Keyword_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompetitorAnalysis" (
    "id" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "keyword" TEXT NOT NULL,
    "rankPosition" INTEGER,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "h1" TEXT,
    "headings" JSONB NOT NULL,
    "wordCount" INTEGER,
    "pageStructure" JSONB NOT NULL,
    "contentGaps" JSONB NOT NULL,
    "researchSource" TEXT NOT NULL,
    "analyzedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompetitorAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeoPage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "fullPath" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "hreflangGroup" TEXT NOT NULL,
    "pageType" "PageType" NOT NULL,
    "topicKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "metaDescription" TEXT NOT NULL,
    "h1" TEXT NOT NULL,
    "intro" TEXT NOT NULL,
    "sections" JSONB NOT NULL,
    "faqs" JSONB NOT NULL,
    "internalLinks" JSONB NOT NULL,
    "heroImageUrl" TEXT NOT NULL,
    "heroImageAlt" TEXT NOT NULL,
    "canonicalUrl" TEXT NOT NULL,
    "schemaType" TEXT NOT NULL,
    "structuredData" JSONB NOT NULL,
    "targetKeywordText" TEXT NOT NULL,
    "secondaryKeywords" JSONB NOT NULL,
    "clusterId" TEXT,
    "wordCount" INTEGER NOT NULL,
    "contentHash" TEXT NOT NULL,
    "shingleSignature" JSONB NOT NULL,
    "qualityScore" INTEGER NOT NULL DEFAULT 0,
    "qualityBreakdown" JSONB NOT NULL,
    "duplicateStatus" "DuplicateStatus" NOT NULL DEFAULT 'UNIQUE',
    "duplicateOfId" TEXT,
    "similarityScore" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "status" "PageStatus" NOT NULL DEFAULT 'REVIEW_QUEUE',
    "noindex" BOOLEAN NOT NULL DEFAULT false,
    "indexingStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeoPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityAuditLog" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "originalityScore" INTEGER NOT NULL,
    "intentScore" INTEGER NOT NULL,
    "usefulnessScore" INTEGER NOT NULL,
    "metadataScore" INTEGER NOT NULL,
    "linksScore" INTEGER NOT NULL,
    "localizationScore" INTEGER NOT NULL,
    "technicalScore" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "issues" JSONB NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QualityAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RedirectRule" (
    "id" TEXT NOT NULL,
    "sourcePath" TEXT NOT NULL,
    "targetPath" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL DEFAULT 301,
    "reason" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RedirectRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LinkHealthCheck" (
    "id" TEXT NOT NULL,
    "sourcePath" TEXT NOT NULL,
    "targetPath" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "isBroken" BOOLEAN NOT NULL DEFAULT false,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LinkHealthCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BatchJob" (
    "id" TEXT NOT NULL,
    "jobType" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'PENDING',
    "totalItems" INTEGER NOT NULL DEFAULT 0,
    "processed" INTEGER NOT NULL DEFAULT 0,
    "succeeded" INTEGER NOT NULL DEFAULT 0,
    "failed" INTEGER NOT NULL DEFAULT 0,
    "summary" JSONB,
    "error" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "BatchJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResellerProduct" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "providerName" TEXT,
    "logoUrl" TEXT NOT NULL DEFAULT '/images/hero-streaming.svg',
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "availabilityStatus" TEXT NOT NULL DEFAULT 'CONFIG_PENDING',
    "creditsLabel" TEXT NOT NULL,
    "creditsExpire" BOOLEAN NOT NULL DEFAULT false,
    "setupFeeLabel" TEXT NOT NULL DEFAULT 'No Setup Fee',
    "features" JSONB NOT NULL,
    "supportedServices" JSONB NOT NULL,
    "compatibility" JSONB NOT NULL,
    "faqs" JSONB NOT NULL,
    "targetMarkets" JSONB NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResellerProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResellerPackage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "credits" INTEGER,
    "priceAmount" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'EUR',
    "billingNote" TEXT NOT NULL,
    "isPlaceholder" BOOLEAN NOT NULL DEFAULT true,
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "isPopular" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResellerPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResellerOrder" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "packageId" TEXT,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "whatsapp" TEXT,
    "countryCode" TEXT NOT NULL,
    "companyOrBrand" TEXT,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResellerOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT,
    "countryCode" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerReview" (
    "id" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "countryCode" TEXT NOT NULL,
    "productId" TEXT,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "verifiedOrderId" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Country_active_idx" ON "Country"("active");

-- CreateIndex
CREATE INDEX "Language_active_idx" ON "Language"("active");

-- CreateIndex
CREATE INDEX "ApiUsageLog_createdAt_idx" ON "ApiUsageLog"("createdAt");

-- CreateIndex
CREATE INDEX "ApiUsageLog_isSandbox_success_idx" ON "ApiUsageLog"("isSandbox", "success");

-- CreateIndex
CREATE INDEX "ApiUsageLog_requestHash_idx" ON "ApiUsageLog"("requestHash");

-- CreateIndex
CREATE INDEX "ApiCache_expiresAt_idx" ON "ApiCache"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "KeywordCluster_slug_key" ON "KeywordCluster"("slug");

-- CreateIndex
CREATE INDEX "KeywordCluster_countryCode_languageCode_idx" ON "KeywordCluster"("countryCode", "languageCode");

-- CreateIndex
CREATE INDEX "KeywordCluster_intent_idx" ON "KeywordCluster"("intent");

-- CreateIndex
CREATE INDEX "Keyword_countryCode_languageCode_idx" ON "Keyword"("countryCode", "languageCode");

-- CreateIndex
CREATE INDEX "Keyword_searchIntent_idx" ON "Keyword"("searchIntent");

-- CreateIndex
CREATE INDEX "Keyword_clusterId_idx" ON "Keyword"("clusterId");

-- CreateIndex
CREATE INDEX "Keyword_assignedPageId_idx" ON "Keyword"("assignedPageId");

-- CreateIndex
CREATE UNIQUE INDEX "Keyword_normalizedKey_countryCode_languageCode_key" ON "Keyword"("normalizedKey", "countryCode", "languageCode");

-- CreateIndex
CREATE INDEX "CompetitorAnalysis_countryCode_languageCode_idx" ON "CompetitorAnalysis"("countryCode", "languageCode");

-- CreateIndex
CREATE INDEX "CompetitorAnalysis_domain_idx" ON "CompetitorAnalysis"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "SeoPage_fullPath_key" ON "SeoPage"("fullPath");

-- CreateIndex
CREATE INDEX "SeoPage_countryCode_languageCode_idx" ON "SeoPage"("countryCode", "languageCode");

-- CreateIndex
CREATE INDEX "SeoPage_pageType_idx" ON "SeoPage"("pageType");

-- CreateIndex
CREATE INDEX "SeoPage_status_noindex_idx" ON "SeoPage"("status", "noindex");

-- CreateIndex
CREATE INDEX "SeoPage_qualityScore_idx" ON "SeoPage"("qualityScore");

-- CreateIndex
CREATE INDEX "SeoPage_duplicateStatus_idx" ON "SeoPage"("duplicateStatus");

-- CreateIndex
CREATE INDEX "SeoPage_hreflangGroup_idx" ON "SeoPage"("hreflangGroup");

-- CreateIndex
CREATE INDEX "SeoPage_contentHash_idx" ON "SeoPage"("contentHash");

-- CreateIndex
CREATE INDEX "SeoPage_title_idx" ON "SeoPage"("title");

-- CreateIndex
CREATE INDEX "QualityAuditLog_pageId_idx" ON "QualityAuditLog"("pageId");

-- CreateIndex
CREATE INDEX "QualityAuditLog_passed_idx" ON "QualityAuditLog"("passed");

-- CreateIndex
CREATE UNIQUE INDEX "RedirectRule_sourcePath_key" ON "RedirectRule"("sourcePath");

-- CreateIndex
CREATE INDEX "LinkHealthCheck_isBroken_idx" ON "LinkHealthCheck"("isBroken");

-- CreateIndex
CREATE INDEX "BatchJob_jobType_status_idx" ON "BatchJob"("jobType", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ResellerProduct_slug_key" ON "ResellerProduct"("slug");

-- CreateIndex
CREATE INDEX "ResellerProduct_availabilityStatus_sortOrder_idx" ON "ResellerProduct"("availabilityStatus", "sortOrder");

-- CreateIndex
CREATE INDEX "ResellerPackage_productId_sortOrder_idx" ON "ResellerPackage"("productId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ResellerOrder_orderNumber_key" ON "ResellerOrder"("orderNumber");

-- CreateIndex
CREATE INDEX "ResellerOrder_status_createdAt_idx" ON "ResellerOrder"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerInquiry_status_createdAt_idx" ON "CustomerInquiry"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerReview_approved_idx" ON "CustomerReview"("approved");

-- AddForeignKey
ALTER TABLE "KeywordCluster" ADD CONSTRAINT "KeywordCluster_countryCode_fkey" FOREIGN KEY ("countryCode") REFERENCES "Country"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeywordCluster" ADD CONSTRAINT "KeywordCluster_languageCode_fkey" FOREIGN KEY ("languageCode") REFERENCES "Language"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Keyword" ADD CONSTRAINT "Keyword_countryCode_fkey" FOREIGN KEY ("countryCode") REFERENCES "Country"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Keyword" ADD CONSTRAINT "Keyword_languageCode_fkey" FOREIGN KEY ("languageCode") REFERENCES "Language"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Keyword" ADD CONSTRAINT "Keyword_clusterId_fkey" FOREIGN KEY ("clusterId") REFERENCES "KeywordCluster"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Keyword" ADD CONSTRAINT "Keyword_assignedPageId_fkey" FOREIGN KEY ("assignedPageId") REFERENCES "SeoPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompetitorAnalysis" ADD CONSTRAINT "CompetitorAnalysis_countryCode_fkey" FOREIGN KEY ("countryCode") REFERENCES "Country"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeoPage" ADD CONSTRAINT "SeoPage_countryCode_fkey" FOREIGN KEY ("countryCode") REFERENCES "Country"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeoPage" ADD CONSTRAINT "SeoPage_languageCode_fkey" FOREIGN KEY ("languageCode") REFERENCES "Language"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeoPage" ADD CONSTRAINT "SeoPage_clusterId_fkey" FOREIGN KEY ("clusterId") REFERENCES "KeywordCluster"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityAuditLog" ADD CONSTRAINT "QualityAuditLog_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "SeoPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResellerPackage" ADD CONSTRAINT "ResellerPackage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ResellerProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResellerOrder" ADD CONSTRAINT "ResellerOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ResellerProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResellerOrder" ADD CONSTRAINT "ResellerOrder_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "ResellerPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerReview" ADD CONSTRAINT "CustomerReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ResellerProduct"("id") ON DELETE SET NULL ON UPDATE CASCADE;

