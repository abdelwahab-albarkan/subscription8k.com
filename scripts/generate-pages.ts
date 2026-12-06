import { ensureDbReady, prisma } from "../src/lib/db";
import { runSeed } from "../prisma/seed";
import {
  generateAndValidateBatch,
  runFullCorpusDuplicateAndQualityScan,
} from "../src/lib/seo/content-generator";

async function main() {
  await ensureDbReady();
  const countryCount = await prisma.country.count();
  if (countryCount === 0) {
    await runSeed();
  }

  if (process.argv.includes("--refresh")) {
    console.log("Clearing existing SeoPage records for fresh generation...");
    await prisma.qualityAuditLog.deleteMany({});
    await prisma.seoPage.deleteMany({});
  }

  console.log("Generating full 1,500+ European SEO page matrix...");
  const result = await generateAndValidateBatch({
    limit: 2000,
    autoApproveAbove85: true,
  });
  console.log("Batch generation result:", result);

  const totalPages = await prisma.seoPage.count();
  console.log(`Total SeoPage records in database: ${totalPages}`);

  console.log("Running full-corpus anti-duplicate & quality validation scan...");
  const scan = await runFullCorpusDuplicateAndQualityScan();
  console.log("Corpus validation result:", scan);

  // Assign researched DataForSEO keywords to matching SEO landing pages
  const keywords = await prisma.keyword.findMany({
    select: { id: true, keyword: true, countryCode: true, languageCode: true, searchIntent: true },
  });
  const pages = await prisma.seoPage.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, countryCode: true, languageCode: true, pageType: true, title: true, slug: true },
  });
  let assigned = 0;
  for (const kw of keywords) {
    const candidates = pages.filter(
      (p) => p.countryCode === kw.countryCode && p.languageCode === kw.languageCode
    );
    if (!candidates.length) continue;
    const kwLower = kw.keyword.toLowerCase();
    const match =
      candidates.find((p) => kwLower.split(" ").some((t) => t.length > 3 && p.slug.includes(t))) ??
      candidates[0];
    await prisma.keyword.update({
      where: { id: kw.id },
      data: { assignedPageId: match.id },
    });
    assigned++;
  }
  console.log(`Assigned ${assigned} researched keywords to matching SEO pages.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Page generation failed:", err);
    process.exit(1);
  });
