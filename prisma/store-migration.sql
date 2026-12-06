CREATE TABLE IF NOT EXISTS "ResellerProduct" (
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

CREATE TABLE IF NOT EXISTS "ResellerPackage" (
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

CREATE TABLE IF NOT EXISTS "ResellerOrder" (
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

CREATE TABLE IF NOT EXISTS "CustomerInquiry" (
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

CREATE TABLE IF NOT EXISTS "CustomerReview" (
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

CREATE UNIQUE INDEX IF NOT EXISTS "ResellerProduct_slug_key" ON "ResellerProduct"("slug");
CREATE INDEX IF NOT EXISTS "ResellerProduct_availabilityStatus_sortOrder_idx" ON "ResellerProduct"("availabilityStatus", "sortOrder");
CREATE INDEX IF NOT EXISTS "ResellerPackage_productId_sortOrder_idx" ON "ResellerPackage"("productId", "sortOrder");
CREATE UNIQUE INDEX IF NOT EXISTS "ResellerOrder_orderNumber_key" ON "ResellerOrder"("orderNumber");
CREATE INDEX IF NOT EXISTS "ResellerOrder_status_createdAt_idx" ON "ResellerOrder"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "CustomerInquiry_status_createdAt_idx" ON "CustomerInquiry"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "CustomerReview_approved_idx" ON "CustomerReview"("approved");
