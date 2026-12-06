import { DuplicateStatus, PageStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  CountryConfig,
  EUROPEAN_COUNTRIES,
  getCountryByCode,
  getLanguageByCode,
  SupportedLanguageCode,
} from "@/lib/europe-config";
import { LOCALE_STRINGS } from "@/lib/seo/locales";
import { COUNTRY_EDITORIAL } from "@/lib/seo/country-editorial";
import { TOPIC_BLUEPRINTS, TopicBlueprint } from "@/lib/seo/topic-blueprints";
import { getTopicDeepDetail } from "@/lib/seo/topic-narratives";
import { getHeroImageForTopic } from "@/lib/media-assets";
import {
  computeContentHash,
  computeMinhashSignature,
  determineRecommendedStatus,
  estimateMinhashSimilarity,
  evaluatePageQuality,
  extractFullPageText,
  InternalLinkInput,
  jaccardTokenSimilarity,
  normalizeText,
  PageFaqInput,
  PageSectionInput,
} from "@/lib/seo/quality-and-duplicates";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

function formatPrice(country: CountryConfig): string {
  if (["SEK", "DKK", "NOK", "CZK"].includes(country.currency)) {
    return `${country.monthlyPriceFrom} ${country.currencySymbol}`;
  }
  if (country.currency === "PLN") {
    return `${country.monthlyPriceFrom.toFixed(2)} ${country.currencySymbol}`;
  }
  return `${country.currencySymbol}${country.monthlyPriceFrom.toFixed(2)}`;
}

function buildUniqueTitle(
  rawTopicTitle: string,
  country: CountryConfig,
  langCode: SupportedLanguageCode
): string {
  const countryShort = country.nativeName.split("/")[0].trim();
  const langTag = country.supportedLanguages.length > 1 ? ` (${langCode.toUpperCase()})` : "";
  const suffix = ` — ${countryShort}${langTag} | EuroStream`;
  let topicPart = rawTopicTitle
    .replace(new RegExp(countryShort, "gi"), "")
    .replace(/^(Anleitung|Guide|Guía|Guida|Setup Guide|Handleiding|Poradnik|Troubleshooting|Fehlerbehebung|Dépannage|Solución de Problemas|Risoluzione Problemi|Probleemoplossing|Resolução de Problemas|Rozwiązywanie Problemów|Customer Support|Kundensupport|Support Client|Soporte al Cliente|Assistenza Clienti|Klantenservice|Apoio ao Cliente|Obsługa Klienta|Streaming Engineering Guide|Technik-Guide|Guide Technique|Guía Técnica|Guida Tecnica|Technische Gids|Guia Técnico|Przewodnik Techniczny)\s*[:(]?\s*/i, "")
    .replace(/\(\s*\)|:\s*$/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[-·:]\s*$/, "")
    .trim();

  const maxTopicLen = Math.max(30, 68 - suffix.length);
  if (topicPart.length > maxTopicLen) {
    const cut = topicPart.slice(0, maxTopicLen);
    const sp = cut.lastIndexOf(" ");
    topicPart = (sp > 22 ? cut.slice(0, sp) : cut).trim();
  }
  return `${topicPart}${suffix}`;
}

function fitMetaDescription(raw: string): string {
  if (raw.length >= 115 && raw.length <= 160) return raw;
  if (raw.length > 160) {
    const cut = raw.slice(0, 157);
    const space = cut.lastIndexOf(" ");
    return (space > 110 ? cut.slice(0, space) : cut) + "...";
  }
  return raw.padEnd(115, " ").trim();
}

export function buildCanonicalPath(
  countryCode: string,
  languageCode: SupportedLanguageCode,
  blueprint: TopicBlueprint
): string {
  const localizedSlug = blueprint.slugs[languageCode] ?? blueprint.slugs.en;
  return `/${countryCode}/${languageCode}/${blueprint.categorySlug}/${localizedSlug}`;
}

function selectRegionalNarrative(
  country: CountryConfig,
  languageCode: SupportedLanguageCode,
  blueprint: TopicBlueprint
): { introLead: string; networkAngle: string; complianceAngle: string; localChecklistItem: string } {
  const ed = COUNTRY_EDITORIAL[country.code];
  const priceFrom = formatPrice(country);
  const ispPrimary = country.majorIsps[0];
  const ispSecondary = country.majorIsps[1] ?? ispPrimary;
  const routerPrimary = ed?.popularRouters[0] ?? "Wi-Fi 6 Gateway";
  const routerSecondary = ed?.popularRouters[1] ?? routerPrimary;
  const devicePrimary = country.popularDevices[0];
  const deviceSecondary = country.popularDevices[1] ?? devicePrimary;
  const highlightIdx = Math.abs(blueprint.key.length + languageCode.charCodeAt(0)) % country.regionalHighlights.length;
  const highlight = country.regionalHighlights[highlightIdx];

  switch (blueprint.pageType) {
    case "DEVICE_COMPATIBILITY":
    case "SUPPORTED_APP":
      return {
        introLead: `For viewers in ${country.name} (${country.googleLocationName}) streaming on ${devicePrimary} or ${deviceSecondary}, ${blueprint.technicalFocus} connects cleanly over ${ispPrimary} and ${ispSecondary} broadband.`,
        networkAngle: `${ed?.expatNote ?? country.localContext} Home setups pairing ${routerPrimary} with ${devicePrimary} via ${ed?.ixpName ?? country.googleLocationName} maintain ${blueprint.recommendedBitrateMbps} cleanly. ${highlight}.`,
        complianceAngle: `Official ${country.name} app store builds enforce ${ed?.regulatorName ?? "EU"} territorial rules; pricing starts at ${priceFrom}/month (${ed?.vatNote ?? country.currency}).`,
        localChecklistItem: `Test ${devicePrimary} playback against ${ed?.ixpName ?? country.name} edge servers on ${ispPrimary}.`,
      };
    case "SETUP_GUIDE":
    case "TROUBLESHOOTING":
      return {
        introLead: `Diagnostic & setup instructions tailored for ${country.name} households using ${routerPrimary} or ${routerSecondary} on ${ispPrimary} (${ed?.ixpCities ?? country.name}).`,
        networkAngle: `${ed?.broadbandInsight ?? country.localContext} Optimizing ${routerPrimary} firmware for ${blueprint.recommendedBitrateMbps} stabilizes ${devicePrimary} and ${deviceSecondary} feeds across ${ed?.ixpName ?? country.name}.`,
        complianceAngle: `Verified under ${ed?.regulatorName ?? "EU"} standards with local support in ${languageCode.toUpperCase()} and billing from ${priceFrom}/month.`,
        localChecklistItem: `Inspect ${routerPrimary} QoS rules and ${ispSecondary} IPv6 peering at ${ed?.ixpName ?? country.name}.`,
      };
    case "SUBSCRIPTION_PLAN":
    case "COUNTRY_FAQ":
    case "SUPPORT_TOPIC":
      return {
        introLead: `Transparent ${country.currency} subscription, licensing, and consumer support reference for ${country.nativeName.split("/")[0].trim()} subscribers (${ed?.vatNote ?? country.currency}). ${ed?.householdScenario ?? ""}`,
        networkAngle: `${country.rightsSummary} Accepted regional payment rails include ${ed?.paymentMethods.join(", ") ?? country.currency}, with EU 2017/1128 portability on ${ispPrimary} and ${ispSecondary}. Optimized for ${devicePrimary} and ${deviceSecondary}.`,
        complianceAngle: `Oversight: ${ed?.regulatorName ?? "EU"}. Entry tiers begin at ${priceFrom}/month with ${highlight.toLowerCase()}.`,
        localChecklistItem: `Confirm ${ed?.paymentMethods[0] ?? country.currency} billing and ${country.currency} VAT invoice settings.`,
      };
    default:
      return {
        introLead: `Regional streaming benchmark for ${country.name} (${country.nativeName.split("/")[0].trim()}) covering ${blueprint.technicalFocus} across ${country.majorIsps.join(", ")}.`,
        networkAngle: `${ed?.householdScenario ?? country.localContext} ${ed?.ixpName ?? country.name} routing supports ${blueprint.supportedCodecs} on ${devicePrimary} and ${deviceSecondary}. ${highlight}.`,
        complianceAngle: `${country.rightsSummary} Transparent ${country.currency} plans start from ${priceFrom}/month via ${ed?.paymentMethods.slice(0, 2).join(" or ") ?? country.currency}.`,
        localChecklistItem: `Benchmark ${blueprint.specCode} on ${routerSecondary} across ${ed?.ixpCities ?? country.name}.`,
      };
  }
}

export function buildPageDraft(
  country: CountryConfig,
  languageCode: SupportedLanguageCode,
  blueprint: TopicBlueprint,
  allMarketsPairs: Array<{ countryCode: string; languageCode: SupportedLanguageCode }>
) {
  const locale = LOCALE_STRINGS[languageCode];
  const langConfig = getLanguageByCode(languageCode)!;
  const countryDisplay = country.nativeName.split("/")[0].trim();
  const rawTopicTitle = (blueprint.titles[languageCode] ?? blueprint.titles.en).replace(
    /\{country\}/g,
    countryDisplay
  );

  const fullPath = buildCanonicalPath(country.code, languageCode, blueprint);
  const canonicalUrl = `${SITE_URL}${fullPath}`;
  const hreflangGroup = `topic:${blueprint.key}`;
  const priceFrom = formatPrice(country);

  const title = buildUniqueTitle(rawTopicTitle, country, languageCode);
  const h1 = `${rawTopicTitle} (${langConfig.nativeName})`;
  const metaDescription = fitMetaDescription(
    `${rawTopicTitle} (${country.name} · ${langConfig.nativeName}): ${blueprint.technicalFocus}. ${country.majorIsps[0]}, ${country.popularDevices[0]}, ${priceFrom}/mo.`
  );

  const regional = selectRegionalNarrative(country, languageCode, blueprint);
  const topicDeep = getTopicDeepDetail(blueprint);
  const ed = COUNTRY_EDITORIAL[country.code];

  const intro = `${rawTopicTitle} — ${regional.introLead} ${topicDeep.architectureNote}`;

  const sections: PageSectionInput[] = [
    {
      heading: `${locale.sectionOverviewHeading(blueprint.specCode, countryDisplay)}`,
      level: "h2",
      body: `${topicDeep.architectureNote} ${topicDeep.configurationDetail} ${topicDeep.diagnosticBenchmark}`,
    },
    {
      heading: locale.sectionNetworkHeading(countryDisplay, country.majorIsps[0]),
      level: "h2",
      body: regional.networkAngle,
      bullets: [
        ...blueprint.actionableSteps,
        regional.localChecklistItem,
      ],
    },
    {
      heading: `${locale.sectionSpecsHeading(blueprint.specCode)} — ${countryDisplay}`,
      level: "h2",
      body: `${blueprint.supportedCodecs} · ${blueprint.recommendedBitrateMbps} · ${blueprint.latencyTargetMs} (${ed?.ixpName ?? country.googleLocationName}).`,
      table: {
        headers: locale.tableHeaders,
        rows: [
          ...blueprint.comparisonRows,
          [
            `${country.code.toUpperCase()} Peering & ISP`,
            `${ed?.ixpName ?? country.name}`,
            "Verified",
            `${country.majorIsps[0]} / ${ed?.popularRouters[0] ?? "Router"}`,
          ],
          [
            `${country.currency} Pricing`,
            `${priceFrom}/mo`,
            ed?.vatNote ?? country.currency,
            ed?.paymentMethods.slice(0, 2).join(" / ") ?? country.currency,
          ],
        ],
      },
    },
    {
      heading: locale.sectionComplianceHeading(countryDisplay),
      level: "h3",
      body: regional.complianceAngle,
    },
  ];

  const faqs: PageFaqInput[] = [
    {
      question: topicDeep.topicFaqQ,
      answer: topicDeep.topicFaqA,
    },
    {
      question: `How does ${blueprint.key.replace(/-/g, " ")} perform on ${country.majorIsps[0]} in ${country.name}?`,
      answer: `Subscribers using ${ed?.popularRouters[0] ?? "modern dual-band routers"} on ${country.majorIsps[0]} route through ${ed?.ixpName ?? country.name} to sustain ${blueprint.recommendedBitrateMbps} for ${country.popularDevices[0]}.`,
    },
    {
      question: `What billing currency and rights framework apply in ${country.name}?`,
      answer: `${country.rightsSummary} Plans are billed in ${country.currency} from ${priceFrom}/month (${ed?.vatNote ?? "VAT included"}) via ${ed?.paymentMethods.join(", ") ?? country.currency}.`,
    },
  ];

  const currentIdx = TOPIC_BLUEPRINTS.findIndex((b) => b.key === blueprint.key);
  const siblingBlueprints = [1, 2, 3, 4].map(
    (offset) => TOPIC_BLUEPRINTS[(currentIdx + offset * 7) % TOPIC_BLUEPRINTS.length]
  );

  const internalLinks: InternalLinkInput[] = siblingBlueprints.map((sb) => {
    const sbPath = buildCanonicalPath(country.code, languageCode, sb);
    const sbTitle = (sb.titles[languageCode] ?? sb.titles.en).replace(/\{country\}/g, countryDisplay);
    return {
      anchor: sbTitle,
      href: sbPath,
      reason: `Related ${sb.pageType.toLowerCase()} resource for ${country.name}`,
    };
  });

  internalLinks.push({
    anchor: `${locale.navPricing} (${country.currency})`,
    href: "/pricing",
    reason: "Compare European subscription plans",
  });

  const heroImageUrl = getHeroImageForTopic(blueprint.key);
  const heroImageAlt = `${rawTopicTitle} - EuroStream IPTV ${country.name} (${langConfig.nativeName})`;

  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": blueprint.schemaType,
    name: h1,
    description: metaDescription,
    inLanguage: `${languageCode}-${country.code.toUpperCase()}`,
    url: canonicalUrl,
    publisher: {
      "@type": "Organization",
      name: "EuroStream",
      url: SITE_URL,
    },
  };

  if (blueprint.schemaType === "Product") {
    structuredData.brand = { "@type": "Brand", name: "EuroStream" };
    structuredData.offers = {
      "@type": "Offer",
      price: country.monthlyPriceFrom,
      priceCurrency: country.currency,
      availability: "https://schema.org/InStock",
      areaServed: country.code.toUpperCase(),
      url: canonicalUrl,
    };
  } else if (blueprint.schemaType === "HowTo") {
    structuredData.step = blueprint.actionableSteps.map((step, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: step,
      text: step,
    }));
  } else if (blueprint.schemaType === "FAQPage") {
    structuredData.mainEntity = faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    }));
  }

  const targetKeywordText = `${normalizeText(rawTopicTitle).split(" ").slice(0, 6).join(" ")} ${country.code}`;
  const secondaryKeywords = [
    `iptv ${country.name.toLowerCase()}`,
    `${country.popularDevices[0]} iptv`,
    `${country.majorIsps[0]} iptv`,
    blueprint.specCode.toLowerCase(),
  ];

  const fullText = extractFullPageText({ h1, intro, sections, faqs });
  const contentHash = computeContentHash(fullText);
  const shingleSignature = computeMinhashSignature(fullText);

  return {
    slug: blueprint.slugs[languageCode] ?? blueprint.slugs.en,
    fullPath,
    countryCode: country.code,
    languageCode,
    hreflangGroup,
    pageType: blueprint.pageType,
    topicKey: blueprint.key,
    title,
    metaDescription,
    h1,
    intro,
    sections,
    faqs,
    internalLinks,
    heroImageUrl,
    heroImageAlt,
    canonicalUrl,
    schemaType: blueprint.schemaType,
    structuredData,
    targetKeywordText,
    secondaryKeywords,
    fullText,
    contentHash,
    shingleSignature,
    alternatesCount: allMarketsPairs.length,
  };
}

export function getAllValidMarketPairs(): Array<{
  country: CountryConfig;
  languageCode: SupportedLanguageCode;
}> {
  const pairs: Array<{ country: CountryConfig; languageCode: SupportedLanguageCode }> = [];
  for (const country of EUROPEAN_COUNTRIES) {
    for (const lang of country.supportedLanguages) {
      pairs.push({ country, languageCode: lang });
    }
  }
  return pairs;
}

export async function generateAndValidateBatch(options: {
  countryCodes?: string[];
  limit?: number;
  autoApproveAbove85?: boolean;
}) {
  const pairs = getAllValidMarketPairs().filter((p) =>
    options.countryCodes?.length ? options.countryCodes.includes(p.country.code) : true
  );

  const marketListForMeta = pairs.map((p) => ({
    countryCode: p.country.code,
    languageCode: p.languageCode,
  }));

  const existingPages = await prisma.seoPage.findMany({
    select: {
      id: true,
      fullPath: true,
      countryCode: true,
      languageCode: true,
      title: true,
      metaDescription: true,
      h1: true,
      intro: true,
      sections: true,
      faqs: true,
      canonicalUrl: true,
      targetKeywordText: true,
      contentHash: true,
      shingleSignature: true,
    },
  });

  const hashToId = new Map<string, string>();
  const titleToId = new Map<string, string>();
  const metaToId = new Map<string, string>();
  const canonicalToId = new Map<string, string>();
  const kwMarketToId = new Map<string, string>();
  const sigIndexByLang = new Map<string, Array<{ id: string; sig: number[]; fullText: string }>>();

  for (const p of existingPages) {
    hashToId.set(p.contentHash, p.id);
    titleToId.set(normalizeText(p.title), p.id);
    metaToId.set(normalizeText(p.metaDescription), p.id);
    canonicalToId.set(p.canonicalUrl, p.id);
    kwMarketToId.set(`${p.countryCode}:${p.languageCode}:${normalizeText(p.targetKeywordText)}`, p.id);
    const list = sigIndexByLang.get(p.languageCode) ?? [];
    list.push({
      id: p.id,
      sig: Array.isArray(p.shingleSignature) ? (p.shingleSignature as number[]) : [],
      fullText: extractFullPageText({
        h1: p.h1,
        intro: p.intro,
        sections: (p.sections as unknown as PageSectionInput[]) ?? [],
        faqs: (p.faqs as unknown as PageFaqInput[]) ?? [],
      }),
    });
    sigIndexByLang.set(p.languageCode, list);
  }

  const existingPathSet = new Set(existingPages.map((e) => e.fullPath));

  const clusters = await prisma.keywordCluster.findMany({
    select: { id: true, countryCode: true, languageCode: true, intent: true },
  });
  const clusterLookup = new Map<string, string>();
  for (const c of clusters) {
    clusterLookup.set(`${c.countryCode}:${c.languageCode}:${c.intent}`, c.id);
  }

  const job = await prisma.batchJob.create({
    data: {
      jobType: "PAGE_GENERATION",
      status: "RUNNING",
      totalItems: options.limit ?? pairs.length * TOPIC_BLUEPRINTS.length,
    },
  });

  let created = 0;
  let skippedExisting = 0;
  let approved = 0;
  let reviewQueue = 0;
  let duplicatesFlagged = 0;

  try {
    const maxToCreate = options.limit ?? 2000;

    for (const pair of pairs) {
      for (const blueprint of TOPIC_BLUEPRINTS) {
        if (created >= maxToCreate) break;

        const draft = buildPageDraft(pair.country, pair.languageCode, blueprint, marketListForMeta);
        if (existingPathSet.has(draft.fullPath)) {
          skippedExisting++;
          continue;
        }

        let duplicateStatus: DuplicateStatus = DuplicateStatus.UNIQUE;
        let duplicateOfId: string | null = null;
        let maxSim = 0;

        if (hashToId.has(draft.contentHash)) {
          duplicateStatus = DuplicateStatus.EXACT_DUPLICATE;
          duplicateOfId = hashToId.get(draft.contentHash)!;
          maxSim = 1.0;
        } else if (canonicalToId.has(draft.canonicalUrl)) {
          duplicateStatus = DuplicateStatus.CANONICAL_CONFLICT;
          duplicateOfId = canonicalToId.get(draft.canonicalUrl)!;
        } else if (titleToId.has(normalizeText(draft.title))) {
          duplicateStatus = DuplicateStatus.DUPLICATE_TITLE;
          duplicateOfId = titleToId.get(normalizeText(draft.title))!;
        } else if (metaToId.has(normalizeText(draft.metaDescription))) {
          duplicateStatus = DuplicateStatus.DUPLICATE_META;
          duplicateOfId = metaToId.get(normalizeText(draft.metaDescription))!;
        } else if (
          kwMarketToId.has(
            `${draft.countryCode}:${draft.languageCode}:${normalizeText(draft.targetKeywordText)}`
          )
        ) {
          duplicateStatus = DuplicateStatus.CANNIBALIZATION_RISK;
          duplicateOfId = kwMarketToId.get(
            `${draft.countryCode}:${draft.languageCode}:${normalizeText(draft.targetKeywordText)}`
          )!;
        } else {
          const candidates = sigIndexByLang.get(draft.languageCode) ?? [];
          for (const cand of candidates) {
            const minhashSim = estimateMinhashSimilarity(draft.shingleSignature, cand.sig);
            if (minhashSim >= 0.45) {
              const exactShingleSim = jaccardTokenSimilarity(draft.fullText, cand.fullText);
              if (exactShingleSim > maxSim) maxSim = Number(exactShingleSim.toFixed(3));
              if (exactShingleSim >= 0.65) {
                duplicateStatus = DuplicateStatus.NEAR_DUPLICATE;
                duplicateOfId = cand.id;
                break;
              }
            }
          }
        }

        if (duplicateStatus !== DuplicateStatus.UNIQUE) {
          duplicatesFlagged++;
        }

        const quality = evaluatePageQuality(
          {
            fullPath: draft.fullPath,
            countryCode: draft.countryCode,
            languageCode: draft.languageCode,
            hreflangGroup: draft.hreflangGroup,
            pageType: draft.pageType,
            title: draft.title,
            metaDescription: draft.metaDescription,
            h1: draft.h1,
            intro: draft.intro,
            sections: draft.sections,
            faqs: draft.faqs,
            internalLinks: draft.internalLinks,
            heroImageAlt: draft.heroImageAlt,
            canonicalUrl: draft.canonicalUrl,
            structuredData: draft.structuredData,
            targetKeywordText: draft.targetKeywordText,
            noindex: false,
          },
          duplicateStatus,
          maxSim
        );

        const rec = determineRecommendedStatus(quality.totalScore, duplicateStatus);
        const finalStatus: PageStatus =
          options.autoApproveAbove85 !== false && rec.status === PageStatus.APPROVED
            ? PageStatus.PUBLISHED
            : rec.status;

        const clusterId =
          clusterLookup.get(`${draft.countryCode}:${draft.languageCode}:${blueprint.intent}`) ?? null;

        const createdPage = await prisma.seoPage.create({
          data: {
            slug: draft.slug,
            fullPath: draft.fullPath,
            countryCode: draft.countryCode,
            languageCode: draft.languageCode,
            hreflangGroup: draft.hreflangGroup,
            pageType: draft.pageType,
            topicKey: draft.topicKey,
            title: draft.title,
            metaDescription: draft.metaDescription,
            h1: draft.h1,
            intro: draft.intro,
            sections: draft.sections as unknown as Prisma.InputJsonValue,
            faqs: draft.faqs as unknown as Prisma.InputJsonValue,
            internalLinks: draft.internalLinks as unknown as Prisma.InputJsonValue,
            heroImageUrl: draft.heroImageUrl,
            heroImageAlt: draft.heroImageAlt,
            canonicalUrl: draft.canonicalUrl,
            schemaType: draft.schemaType,
            structuredData: draft.structuredData as Prisma.InputJsonValue,
            targetKeywordText: draft.targetKeywordText,
            secondaryKeywords: draft.secondaryKeywords as unknown as Prisma.InputJsonValue,
            clusterId,
            wordCount: quality.wordCount,
            contentHash: draft.contentHash,
            shingleSignature: draft.shingleSignature as unknown as Prisma.InputJsonValue,
            qualityScore: quality.totalScore,
            qualityBreakdown: quality as unknown as Prisma.InputJsonValue,
            duplicateStatus,
            duplicateOfId,
            similarityScore: Number(maxSim.toFixed(3)),
            status: finalStatus,
            noindex: rec.noindex,
            indexingStatus: rec.noindex ? "NOINDEX" : "INDEXED",
            publishedAt: finalStatus === PageStatus.PUBLISHED ? new Date() : null,
          },
        });

        await prisma.qualityAuditLog.create({
          data: {
            pageId: createdPage.id,
            score: quality.totalScore,
            originalityScore: quality.originalityScore,
            intentScore: quality.intentScore,
            usefulnessScore: quality.usefulnessScore,
            metadataScore: quality.metadataScore,
            linksScore: quality.linksScore,
            localizationScore: quality.localizationScore,
            technicalScore: quality.technicalScore,
            passed: quality.totalScore >= 85 && duplicateStatus === DuplicateStatus.UNIQUE,
            issues: quality.issues as unknown as Prisma.InputJsonValue,
          },
        });

        existingPathSet.add(draft.fullPath);
        hashToId.set(draft.contentHash, createdPage.id);
        titleToId.set(normalizeText(draft.title), createdPage.id);
        metaToId.set(normalizeText(draft.metaDescription), createdPage.id);
        canonicalToId.set(draft.canonicalUrl, createdPage.id);
        kwMarketToId.set(
          `${draft.countryCode}:${draft.languageCode}:${normalizeText(draft.targetKeywordText)}`,
          createdPage.id
        );
        const list = sigIndexByLang.get(draft.languageCode) ?? [];
        list.push({
          id: createdPage.id,
          sig: draft.shingleSignature,
          fullText: draft.fullText,
        });
        sigIndexByLang.set(draft.languageCode, list);

        created++;
        if (finalStatus === PageStatus.PUBLISHED || finalStatus === PageStatus.APPROVED) approved++;
        else reviewQueue++;
      }
      if (created >= maxToCreate) break;
    }

    await prisma.batchJob.update({
      where: { id: job.id },
      data: {
        status: "COMPLETED",
        processed: created + skippedExisting,
        succeeded: created,
        summary: { created, skippedExisting, approved, reviewQueue, duplicatesFlagged },
        completedAt: new Date(),
      },
    });

    return {
      jobId: job.id,
      created,
      skippedExisting,
      approved,
      reviewQueue,
      duplicatesFlagged,
    };
  } catch (err) {
    await prisma.batchJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        error: err instanceof Error ? err.message : "Batch generation error",
        completedAt: new Date(),
      },
    });
    throw err;
  }
}

export async function runFullCorpusDuplicateAndQualityScan() {
  const pages = await prisma.seoPage.findMany({
    orderBy: { createdAt: "asc" },
  });

  const hashToId = new Map<string, string>();
  const titleToId = new Map<string, string>();
  const metaToId = new Map<string, string>();
  const sigByLang = new Map<string, Array<{ id: string; sig: number[]; fullText: string }>>();

  let scanned = 0;
  let duplicatesDetected = 0;
  let passedCount = 0;
  let reviewCount = 0;

  for (const page of pages) {
    const sections = (page.sections as unknown as PageSectionInput[]) ?? [];
    const faqs = (page.faqs as unknown as PageFaqInput[]) ?? [];
    const internalLinks = (page.internalLinks as unknown as InternalLinkInput[]) ?? [];
    const fullText = extractFullPageText({
      h1: page.h1,
      intro: page.intro,
      sections,
      faqs,
    });
    const contentHash = computeContentHash(fullText);
    const sig = computeMinhashSignature(fullText);

    let duplicateStatus: DuplicateStatus = DuplicateStatus.UNIQUE;
    let duplicateOfId: string | null = null;
    let maxSim = 0;

    if (hashToId.has(contentHash)) {
      duplicateStatus = DuplicateStatus.EXACT_DUPLICATE;
      duplicateOfId = hashToId.get(contentHash)!;
      maxSim = 1.0;
    } else if (titleToId.has(normalizeText(page.title))) {
      duplicateStatus = DuplicateStatus.DUPLICATE_TITLE;
      duplicateOfId = titleToId.get(normalizeText(page.title))!;
    } else if (metaToId.has(normalizeText(page.metaDescription))) {
      duplicateStatus = DuplicateStatus.DUPLICATE_META;
      duplicateOfId = metaToId.get(normalizeText(page.metaDescription))!;
    } else {
      const langCands = sigByLang.get(page.languageCode) ?? [];
      for (const c of langCands) {
        const minSim = estimateMinhashSimilarity(sig, c.sig);
        if (minSim >= 0.45) {
          const exactJaccard = jaccardTokenSimilarity(fullText, c.fullText);
          if (exactJaccard > maxSim) maxSim = Number(exactJaccard.toFixed(3));
          if (exactJaccard >= 0.65) {
            duplicateStatus = DuplicateStatus.NEAR_DUPLICATE;
            duplicateOfId = c.id;
            break;
          }
        }
      }
    }

    if (duplicateStatus !== DuplicateStatus.UNIQUE) duplicatesDetected++;

    const quality = evaluatePageQuality(
      {
        fullPath: page.fullPath,
        countryCode: page.countryCode,
        languageCode: page.languageCode,
        hreflangGroup: page.hreflangGroup,
        pageType: page.pageType,
        title: page.title,
        metaDescription: page.metaDescription,
        h1: page.h1,
        intro: page.intro,
        sections,
        faqs,
        internalLinks,
        heroImageAlt: page.heroImageAlt,
        canonicalUrl: page.canonicalUrl,
        structuredData: page.structuredData,
        targetKeywordText: page.targetKeywordText,
        noindex: page.noindex,
      },
      duplicateStatus,
      maxSim
    );

    const rec = determineRecommendedStatus(quality.totalScore, duplicateStatus);
    if (quality.totalScore >= 85 && duplicateStatus === DuplicateStatus.UNIQUE) passedCount++;
    else reviewCount++;

    await prisma.seoPage.update({
      where: { id: page.id },
      data: {
        contentHash,
        shingleSignature: sig as unknown as Prisma.InputJsonValue,
        wordCount: quality.wordCount,
        qualityScore: quality.totalScore,
        qualityBreakdown: quality as unknown as Prisma.InputJsonValue,
        duplicateStatus,
        duplicateOfId,
        similarityScore: Number(maxSim.toFixed(3)),
        noindex: rec.noindex,
        status: page.status === PageStatus.PUBLISHED && !rec.noindex ? PageStatus.PUBLISHED : rec.status,
      },
    });

    hashToId.set(contentHash, page.id);
    titleToId.set(normalizeText(page.title), page.id);
    metaToId.set(normalizeText(page.metaDescription), page.id);
    const list = sigByLang.get(page.languageCode) ?? [];
    list.push({ id: page.id, sig, fullText });
    sigByLang.set(page.languageCode, list);
    scanned++;
  }

  return { scanned, duplicatesDetected, passedCount, reviewCount };
}

export async function getCountryConfigStrict(code: string) {
  return getCountryByCode(code);
}
