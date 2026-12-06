import fs from "node:fs";
import path from "node:path";
import { ensureDbReady, prisma } from "../src/lib/db";
import { InternalLinkInput } from "../src/lib/seo/quality-and-duplicates";

const STATIC_ROUTES = new Set([
  "/",
  "/panels",
  "/order",
  "/about",
  "/features",
  "/pricing",
  "/catalog",
  "/devices",
  "/apps",
  "/guides",
  "/faq",
  "/contact",
  "/blog",
  "/support",
  "/countries",
  "/dashboard",
  "/terms",
  "/privacy",
  "/refund-policy",
]);

async function main() {
  await ensureDbReady();

  const pages = await prisma.seoPage.findMany({
    select: {
      id: true,
      fullPath: true,
      countryCode: true,
      languageCode: true,
      title: true,
      metaDescription: true,
      canonicalUrl: true,
      contentHash: true,
      qualityScore: true,
      duplicateStatus: true,
      status: true,
      noindex: true,
      heroImageUrl: true,
      internalLinks: true,
    },
  });

  const products = await prisma.resellerProduct.findMany({
    select: { slug: true, logoUrl: true },
  });

  const validPaths = new Set<string>(STATIC_ROUTES);
  for (const p of pages) validPaths.add(p.fullPath);

  let brokenLinks = 0;
  let brokenImages = 0;
  let below85 = 0;
  let nonUnique = 0;
  let canonicalMismatch = 0;
  const titleSet = new Set<string>();
  let dupTitles = 0;

  const publicDir = path.join(process.cwd(), "public");
  for (const prod of products) {
    if (prod.logoUrl && !fs.existsSync(path.join(publicDir, prod.logoUrl.replace(/^\/+/, "")))) {
      brokenImages++;
    }
  }

  for (const p of pages) {
    if (p.heroImageUrl && !fs.existsSync(path.join(publicDir, p.heroImageUrl.replace(/^\/+/, "")))) {
      brokenImages++;
    }
    if (p.qualityScore < 85) below85++;
    if (p.duplicateStatus !== "UNIQUE") nonUnique++;
    if (!p.noindex && !p.canonicalUrl.endsWith(p.fullPath)) canonicalMismatch++;
    if (!p.noindex) {
      if (titleSet.has(p.title.toLowerCase())) dupTitles++;
      titleSet.add(p.title.toLowerCase());
    }

    const links = (p.internalLinks as unknown as InternalLinkInput[]) ?? [];
    for (const l of links) {
      if (!validPaths.has(l.href)) {
        brokenLinks++;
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

  const avgScore =
    pages.length > 0
      ? Number((pages.reduce((sum, p) => sum + p.qualityScore, 0) / pages.length).toFixed(2))
      : 0;

  console.log({
    totalPages: pages.length,
    publishedCount: pages.filter((p) => p.status === "PUBLISHED" && !p.noindex).length,
    consolidatedNoindexCount: pages.filter((p) => p.noindex).length,
    reviewQueueCount: pages.filter((p) => p.status === "REVIEW_QUEUE").length,
    avgQualityScore: avgScore,
    below85,
    nonUnique,
    dupTitles,
    canonicalMismatch,
    brokenLinks,
    brokenImages,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Validation failed:", err);
    process.exit(1);
  });
