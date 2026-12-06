import { PageStatus } from "@prisma/client";
import { ensureDbReady, prisma } from "../src/lib/db";
import { getCountryByCode } from "../src/lib/europe-config";
import { generateAndValidateBatch } from "../src/lib/seo/content-generator";
import {
  computeContentHash,
  computeMinhashSignature,
  estimateMinhashSimilarity,
  extractFullPageText,
  normalizeText,
  PageFaqInput,
  PageSectionInput,
} from "../src/lib/seo/quality-and-duplicates";

function isPrimaryPublishLocale(countryCode: string, languageCode: string): boolean {
  const c = getCountryByCode(countryCode);
  if (!c) return false;
  if (c.primaryLanguageCode === languageCode) return true;
  if (c.code === "be" && (languageCode === "nl" || languageCode === "fr")) return true;
  if (c.code === "ch" && ["de", "fr", "it"].includes(languageCode)) return true;
  return false;
}

function buildShingles(text: string): Set<string> {
  const tokens = normalizeText(text).split(" ").filter(Boolean);
  const shingles = new Set<string>();
  for (let i = 0; i <= tokens.length - 4; i++) {
    shingles.add(`${tokens[i]} ${tokens[i + 1]} ${tokens[i + 2]} ${tokens[i + 3]}`);
  }
  return shingles;
}

function jaccardSets(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  for (const s of smaller) if (larger.has(s)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

async function main() {
  await ensureDbReady();

  const beforeCount = await prisma.seoPage.count();
  console.log({ beforeCount });

  // 1. Generate missing pages for newly added IPTV topics (skips existing cleanly)
  const batch = await generateAndValidateBatch({
    limit: 500,
    autoApproveAbove85: true,
  });
  console.log({ batchResult: batch });

  // 2. Keep clean EU indexation policy: primary locales PUBLISHED, secondary fallback locales NOINDEX
  const allPages = await prisma.seoPage.findMany({
    orderBy: { createdAt: "asc" },
  });

  let updatedNoindex = 0;
  for (const p of allPages) {
    const primary = isPrimaryPublishLocale(p.countryCode, p.languageCode);
    if (!primary && (!p.noindex || p.status !== PageStatus.NOINDEX)) {
      await prisma.seoPage.update({
        where: { id: p.id },
        data: {
          noindex: true,
          status: PageStatus.NOINDEX,
          indexingStatus: "NOINDEX",
        },
      });
      updatedNoindex++;
    }
  }

  // 3. Full fast pairwise & corpus-wide anti-duplicate audit across all pages
  const refreshed = await prisma.seoPage.findMany({
    orderBy: { createdAt: "asc" },
  });

  const hashes = new Map<string, string>();
  const titles = new Map<string, string>();
  const metas = new Map<string, string>();
  const canonicals = new Map<string, string>();
  const marketKeywords = new Map<string, string>();
  const byLang = new Map<string, Array<{ path: string; sig: number[]; shingles: Set<string> }>>();

  let exactDup = 0;
  let dupTitle = 0;
  let dupMeta = 0;
  let dupCanonical = 0;
  let cannibalization = 0;
  let nearDup = 0;
  let maxObservedSim = 0;

  for (const p of refreshed) {
    const sections = (p.sections as unknown as PageSectionInput[]) ?? [];
    const faqs = (p.faqs as unknown as PageFaqInput[]) ?? [];
    const text = extractFullPageText({ h1: p.h1, intro: p.intro, sections, faqs });
    const h = computeContentHash(text);

    if (hashes.has(h)) exactDup++;
    hashes.set(h, p.fullPath);

    const nt = normalizeText(p.title);
    if (titles.has(nt)) dupTitle++;
    titles.set(nt, p.fullPath);

    const nm = normalizeText(p.metaDescription);
    if (metas.has(nm)) dupMeta++;
    metas.set(nm, p.fullPath);

    if (!p.noindex) {
      if (canonicals.has(p.canonicalUrl)) dupCanonical++;
      canonicals.set(p.canonicalUrl, p.fullPath);
    }

    const mk = `${p.countryCode}:${p.languageCode}:${normalizeText(p.targetKeywordText)}`;
    if (marketKeywords.has(mk)) cannibalization++;
    marketKeywords.set(mk, p.fullPath);

    const sig = computeMinhashSignature(text);
    const shingles = buildShingles(text);
    const langRows = byLang.get(p.languageCode) ?? [];
    for (const prev of langRows) {
      const mSim = estimateMinhashSimilarity(sig, prev.sig);
      if (mSim >= 0.45) {
        const sim = jaccardSets(shingles, prev.shingles);
        if (sim > maxObservedSim) maxObservedSim = Number(sim.toFixed(3));
        if (sim >= 0.65) nearDup++;
      }
    }
    langRows.push({ path: p.fullPath, sig, shingles });
    byLang.set(p.languageCode, langRows);
  }

  console.log({
    totalPages: refreshed.length,
    publishedCount: refreshed.filter((p) => p.status === PageStatus.PUBLISHED && !p.noindex).length,
    consolidatedNoindexCount: refreshed.filter((p) => p.noindex).length,
    updatedSecondaryToNoindex: updatedNoindex,
    exactDup,
    dupTitle,
    dupMeta,
    dupCanonical,
    cannibalization,
    nearDup,
    maxObservedSim,
  });

  if (exactDup + dupTitle + dupMeta + dupCanonical + cannibalization + nearDup > 0) {
    throw new Error("Duplicate check detected an issue across expanded corpus!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Expand 1600+ failed:", err);
    process.exit(1);
  });
