import { PageStatus, Prisma } from "@prisma/client";
import { ensureDbReady, prisma } from "../src/lib/db";
import { getCountryByCode } from "../src/lib/europe-config";

const NOISE_REGEX = /(nothing phone|tin can phone|sirrr tv|sir tv|ime tv|bougue tv|n obs tv|milf|ome tv|rakuten|d'orange)/i;

// Primary market language pairings allowed for indexation; secondary expat pairs
// without distinct localized demand are consolidated (NOINDEX/MERGED) to prevent cannibalization
function isPrimaryOrDistinctRegionalLocale(countryCode: string, languageCode: string): boolean {
  const country = getCountryByCode(countryCode);
  if (!country) return false;
  if (country.primaryLanguageCode === languageCode) return true;
  if (countryCode === "be" && (languageCode === "nl" || languageCode === "fr")) return true;
  if (countryCode === "ch" && (languageCode === "de" || languageCode === "fr" || languageCode === "it")) return true;
  return false;
}

async function main() {
  await ensureDbReady();

  // 1. Load real DataForSEO IPTV keywords (prioritizing Google Ads Live & clean IPTV queries)
  const allKeywords = await prisma.keyword.findMany({
    orderBy: [{ searchVolume: "desc" }, { researchSource: "asc" }],
    include: { cluster: true },
  });

  const cleanKeywords = allKeywords.filter((k) => !NOISE_REGEX.test(k.keyword));
  const pages = await prisma.seoPage.findMany({
    orderBy: [{ countryCode: "asc" }, { languageCode: "asc" }, { pageType: "asc" }, { qualityScore: "desc" }],
  });

  // Reset keyword assignments cleanly before remapping
  await prisma.keyword.updateMany({ data: { assignedPageId: null } });

  const usedPrimaryKeywordsPerMarket = new Set<string>();
  let publishedCount = 0;
  let consolidatedCount = 0;
  let mappedKeywordsCount = 0;

  for (const page of pages) {
    const isPrimaryMarket = isPrimaryOrDistinctRegionalLocale(page.countryCode, page.languageCode);

    // Consolidate overlapping secondary expat combinations & redundant low-priority pages
    // rather than blindly publishing all 1,512 pages
    if (!isPrimaryMarket) {
      const country = getCountryByCode(page.countryCode);
      const primaryCanonical = page.canonicalUrl.replace(
        `/${page.countryCode}/${page.languageCode}/`,
        `/${page.countryCode}/${country?.primaryLanguageCode ?? page.languageCode}/`
      );
      await prisma.seoPage.update({
        where: { id: page.id },
        data: {
          status: PageStatus.NOINDEX,
          noindex: true,
          indexingStatus: "CONSOLIDATED_SECONDARY_LOCALE",
          canonicalUrl: primaryCanonical,
        },
      });
      consolidatedCount++;
      continue;
    }

    // Match best available DataForSEO keyword for this market & page type
    const marketKeywords = cleanKeywords.filter(
      (k) => k.countryCode === page.countryCode && k.languageCode === page.languageCode
    );

    const unassigned = marketKeywords.filter(
      (k) => !usedPrimaryKeywordsPerMarket.has(`${page.countryCode}:${page.languageCode}:${k.normalizedKey}`)
    );

    // Score keyword fit for this specific page
    const slugTokens = page.slug.split("-").filter((t) => t.length > 2);
    let chosenFocus = unassigned.find((k) =>
      slugTokens.some((tok) => k.normalizedKey.includes(tok))
    );

    if (!chosenFocus && page.pageType === "SUBSCRIPTION_PLAN") {
      chosenFocus = unassigned.find((k) => k.searchIntent === "TRANSACTIONAL");
    }
    if (!chosenFocus && (page.pageType === "COUNTRY_SERVICE" || page.pageType === "DEVICE_COMPATIBILITY" || page.pageType === "SUPPORTED_APP")) {
      chosenFocus = unassigned.find((k) => k.searchIntent === "COMMERCIAL");
    }
    if (!chosenFocus) {
      chosenFocus = unassigned[0];
    }

    let focusText = page.targetKeywordText;
    let clusterId = page.clusterId;

    if (chosenFocus) {
      focusText = chosenFocus.keyword;
      clusterId = chosenFocus.clusterId ?? clusterId;
      usedPrimaryKeywordsPerMarket.add(
        `${page.countryCode}:${page.languageCode}:${chosenFocus.normalizedKey}`
      );
      await prisma.keyword.update({
        where: { id: chosenFocus.id },
        data: { assignedPageId: page.id },
      });
      mappedKeywordsCount++;
    } else {
      // Ensure unique focus keyword within market to prevent cannibalization
      if (usedPrimaryKeywordsPerMarket.has(`${page.countryCode}:${page.languageCode}:${focusText.toLowerCase()}`)) {
        await prisma.seoPage.update({
          where: { id: page.id },
          data: {
            status: PageStatus.NOINDEX,
            noindex: true,
            indexingStatus: "CONSOLIDATED_CANNIBALIZATION",
          },
        });
        consolidatedCount++;
        continue;
      }
      usedPrimaryKeywordsPerMarket.add(`${page.countryCode}:${page.languageCode}:${focusText.toLowerCase()}`);
    }

    // Pick 3-8 relevant secondary keywords from the same market (including real search volume if available)
    const secondaryPool = marketKeywords
      .filter((k) => k.keyword.toLowerCase() !== focusText.toLowerCase())
      .slice(0, 6)
      .map((k) =>
        k.searchVolume !== null ? `${k.keyword} (${k.searchVolume}/mo)` : k.keyword
      );

    const existingSecondary = Array.isArray(page.secondaryKeywords)
      ? (page.secondaryKeywords as string[])
      : [];
    const mergedSecondary = Array.from(new Set([...secondaryPool, ...existingSecondary])).slice(0, 8);

    await prisma.seoPage.update({
      where: { id: page.id },
      data: {
        targetKeywordText: focusText,
        secondaryKeywords: mergedSecondary as unknown as Prisma.InputJsonValue,
        clusterId,
        status: page.qualityScore >= 85 && page.duplicateStatus === "UNIQUE" ? PageStatus.PUBLISHED : PageStatus.REVIEW_QUEUE,
        noindex: !(page.qualityScore >= 85 && page.duplicateStatus === "UNIQUE"),
        indexingStatus: page.qualityScore >= 85 && page.duplicateStatus === "UNIQUE" ? "INDEXED" : "REVIEW_QUEUE",
      },
    });
    publishedCount++;
  }

  console.log("SEO Audit & Keyword-to-Page Mapping Complete:", {
    totalAudited: pages.length,
    publishedIndexable: publishedCount,
    consolidatedNoindex: consolidatedCount,
    researchedKeywordsMapped: mappedKeywordsCount,
    cleanKeywordsAvailable: cleanKeywords.length,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Audit failed:", err);
    process.exit(1);
  });
