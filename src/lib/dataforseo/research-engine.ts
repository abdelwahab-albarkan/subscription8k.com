import { SearchIntent } from "@/lib/db-types";
import { prisma } from "@/lib/db";
import {
  EUROPEAN_COUNTRIES,
  getCountryByCode,
  getLanguageByCode,
  SupportedLanguageCode,
} from "@/lib/europe-config";
import { callDataForSeo } from "@/lib/dataforseo/client";
import { normalizeText } from "@/lib/seo/quality-and-duplicates";

const LANGUAGE_SEED_KEYWORDS: Record<SupportedLanguageCode, Array<{ kw: string; intent: SearchIntent; pillar: string }>> = {
  de: [
    { kw: "iptv anbieter vergleich", intent: "COMMERCIAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "iptv smarters pro einrichten", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
    { kw: "tivimate smart tv iptv", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
    { kw: "iptv 4k abo deutschland", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "iptv pufferung beheben router", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  fr: [
    { kw: "abonnement iptv 4k france", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "iptv smarters pro smart tv", intent: "COMMERCIAL", pillar: "IPTV Apps & Setup" },
    { kw: "installer iptv sur apple tv", intent: "INFORMATIONAL", pillar: "IPTV Devices" },
    { kw: "comparatif meilleur iptv stable", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "corriger coupure iptv fibre", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  es: [
    { kw: "suscripcion iptv 4k espana", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "mejor app iptv smart tv lg", intent: "COMMERCIAL", pillar: "IPTV Apps & Setup" },
    { kw: "configurar iptv en fire tv stick", intent: "INFORMATIONAL", pillar: "IPTV Devices" },
    { kw: "comparativa iptv smarters tivimate", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "solucionar cortes iptv wifi", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  it: [
    { kw: "abbonamento iptv 4k italia", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "app iptv compatibile smart tv samsung", intent: "COMMERCIAL", pillar: "IPTV Devices" },
    { kw: "configurare iptv smarters android tv", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
    { kw: "confronto player iptv smart tv", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "risolvere buffering iptv fibra", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  en: [
    { kw: "best iptv subscription europe", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "iptv smarters pro setup guide", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
    { kw: "tivimate vs iptv smarters pro", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "xtream codes m3u epg guide", intent: "INFORMATIONAL", pillar: "IPTV Technology" },
    { kw: "fix iptv buffering ethernet dns", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  nl: [
    { kw: "iptv abonnement nederland 4k", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "iptv installeren op lg webos tv", intent: "INFORMATIONAL", pillar: "IPTV Devices" },
    { kw: "beste iptv app tivimate of ibo player", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "iptv haperingen oplossen glasvezel", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
    { kw: "iptv smarters pro handleiding", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
  ],
  pt: [
    { kw: "subscricao iptv 4k portugal", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "configurar iptv smart tv samsung", intent: "INFORMATIONAL", pillar: "IPTV Devices" },
    { kw: "iptv smarters pro android tv", intent: "COMMERCIAL", pillar: "IPTV Apps & Setup" },
    { kw: "melhor aplicacao iptv portugal", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "resolver buffering iptv fibra", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
  pl: [
    { kw: "abonament iptv polska 4k", intent: "TRANSACTIONAL", pillar: "IPTV Subscriptions & Plans" },
    { kw: "aplikacja iptv na smart tv samsung", intent: "COMMERCIAL", pillar: "IPTV Devices" },
    { kw: "konfiguracja iptv smarters android tv", intent: "INFORMATIONAL", pillar: "IPTV Apps & Setup" },
    { kw: "tivimate czy iptv smarters porownanie", intent: "COMMERCIAL", pillar: "IPTV Comparisons" },
    { kw: "jak naprawic buforowanie iptv", intent: "INFORMATIONAL", pillar: "IPTV Troubleshooting" },
  ],
};

const BLOCKED_NOISE_TERMS = /(milf|porn|xxx|sex|nude|ome tv|ometv|chatroulette)/i;
const IPTV_RELEVANCE_TERMS = /(iptv|smarters|tivimate|ibo|siptv|m3u|xtream|epg|smart tv|apple tv|fire tv|android tv|shield|roku|4k|streaming|dvr|catchup|tv box|waipu|telekom|magenta|orange tv)/i;

function isRelevantIptvKeyword(kw: string): boolean {
  if (BLOCKED_NOISE_TERMS.test(kw)) return false;
  return IPTV_RELEVANCE_TERMS.test(kw);
}

function mapIntent(rawIntent?: string, keywordText?: string): SearchIntent {
  const s = (rawIntent ?? "").toLowerCase();
  if (s.includes("transact")) return SearchIntent.TRANSACTIONAL;
  if (s.includes("commerc")) return SearchIntent.COMMERCIAL;
  if (s.includes("navig")) return SearchIntent.NAVIGATIONAL;
  if (s.includes("inform")) return SearchIntent.INFORMATIONAL;

  const kw = (keywordText ?? "").toLowerCase();
  if (/(buy|subscribe|plan|price|abonnement|abo|abbonamento|suscripcion|subscricao|abonament|pakiety)/.test(kw)) {
    return SearchIntent.TRANSACTIONAL;
  }
  if (/(best|vs|compare|comparison|vergleich|comparatif|comparativa|confronto|porownanie|review)/.test(kw)) {
    return SearchIntent.COMMERCIAL;
  }
  return SearchIntent.INFORMATIONAL;
}

export async function ensureCluster(params: {
  countryCode: string;
  languageCode: string;
  pillarTopic: string;
  intent: SearchIntent;
}) {
  const slug = `${params.countryCode}-${params.languageCode}-${normalizeText(params.pillarTopic).replace(/\s+/g, "-")}`;
  return prisma.keywordCluster.upsert({
    where: { slug },
    update: {},
    create: {
      slug,
      name: `${params.countryCode.toUpperCase()} · ${params.pillarTopic}`,
      pillarTopic: params.pillarTopic,
      countryCode: params.countryCode,
      languageCode: params.languageCode,
      intent: params.intent,
    },
  });
}

export async function seedBaselineTaxonomyKeywords() {
  let created = 0;
  for (const country of EUROPEAN_COUNTRIES) {
    for (const lang of country.supportedLanguages) {
      const seeds = LANGUAGE_SEED_KEYWORDS[lang] ?? LANGUAGE_SEED_KEYWORDS.en;
      for (const item of seeds) {
        const localizedKw = `${item.kw} ${country.nativeName.split("/")[0].trim().toLowerCase()}`;
        const normalizedKey = normalizeText(localizedKw);
        const cluster = await ensureCluster({
          countryCode: country.code,
          languageCode: lang,
          pillarTopic: item.pillar,
          intent: item.intent,
        });

        const existing = await prisma.keyword.findUnique({
          where: {
            normalizedKey_countryCode_languageCode: {
              normalizedKey,
              countryCode: country.code,
              languageCode: lang,
            },
          },
        });

        if (!existing) {
          await prisma.keyword.create({
            data: {
              keyword: localizedKw,
              normalizedKey,
              countryCode: country.code,
              languageCode: lang,
              searchIntent: item.intent,
              searchVolume: null, // Never invent search volumes
              difficulty: null, // Never invent difficulty metrics
              competition: null,
              cpc: null,
              relatedKeywords: [],
              researchSource: "curated_eu_taxonomy",
              clusterId: cluster.id,
            },
          });
          created++;
        }
      }
    }
  }
  return { created };
}

export interface KeywordResearchRequest {
  countryCode: string;
  languageCode: SupportedLanguageCode;
  seedKeywords?: string[];
  useSandbox?: boolean;
  includeSerpCompetitors?: boolean;
}

export async function runDataForSeoKeywordResearch(req: KeywordResearchRequest) {
  const country = getCountryByCode(req.countryCode);
  const language = getLanguageByCode(req.languageCode);
  if (!country || !language) {
    throw new Error(`Unsupported country (${req.countryCode}) or language (${req.languageCode})`);
  }

  const defaultSeeds = (LANGUAGE_SEED_KEYWORDS[req.languageCode] ?? LANGUAGE_SEED_KEYWORDS.en).map(
    (s) => s.kw
  );
  const candidateSeeds = Array.from(
    new Set((req.seedKeywords?.length ? req.seedKeywords : defaultSeeds).map((s) => s.trim()).filter(Boolean))
  ).slice(0, 10);

  // Deduplicate against already researched DataForSEO keywords for this market
  const existingRows = await prisma.keyword.findMany({
    where: {
      countryCode: country.code,
      languageCode: language.code,
      researchSource: { startsWith: "dataforseo" },
    },
    select: { normalizedKey: true },
  });
  const existingSet = new Set(existingRows.map((r) => r.normalizedKey));
  const freshSeeds = candidateSeeds.filter((s) => !existingSet.has(normalizeText(s)));

  if (freshSeeds.length === 0) {
    return {
      skipped: true,
      reason: "All seed keywords already researched for this country/language market.",
      keywordsUpserted: 0,
      competitorsSaved: 0,
      costUsd: 0,
    };
  }

  const useSandbox = req.useSandbox ?? process.env.DATAFORSEO_USE_SANDBOX !== "false";

  // Batch single request for DataForSEO Labs keyword_ideas to minimize API cost
  const payload = [
    {
      keywords: freshSeeds.slice(0, 5),
      location_code: country.googleLocationCode,
      language_name: language.dataforseoLanguageName,
      include_seed_keyword: true,
      limit: 30,
    },
  ];

  interface LabsKeywordItem {
    keyword?: string;
    keyword_info?: {
      search_volume?: number | null;
      competition?: number | null;
      cpc?: number | null;
    };
    keyword_properties?: {
      keyword_difficulty?: number | null;
    };
    search_intent_info?: {
      main_intent?: string;
    };
  }

  interface LabsResult {
    items?: LabsKeywordItem[];
  }

  const response = await callDataForSeo<LabsResult>({
    endpoint: "/v3/dataforseo_labs/google/keyword_ideas/live",
    method: "POST",
    payload,
    useSandbox,
    countryCode: country.code,
    languageCode: language.code,
  });

  const items = response.tasks?.[0]?.result?.[0]?.items ?? [];
  let keywordsUpserted = 0;

  for (const item of items) {
    if (!item.keyword || !isRelevantIptvKeyword(item.keyword)) continue;
    const norm = normalizeText(item.keyword);
    if (!norm) continue;

    const intent = mapIntent(item.search_intent_info?.main_intent, item.keyword);
    const cluster = await ensureCluster({
      countryCode: country.code,
      languageCode: language.code,
      pillarTopic: intent === "TRANSACTIONAL" ? "Subscriptions & Plans" : intent === "COMMERCIAL" ? "Comparisons & Apps" : "Setup & Guides",
      intent,
    });

    const vol = typeof item.keyword_info?.search_volume === "number" ? item.keyword_info.search_volume : null;
    const diff =
      typeof item.keyword_properties?.keyword_difficulty === "number"
        ? item.keyword_properties.keyword_difficulty
        : null;
    const comp = typeof item.keyword_info?.competition === "number" ? item.keyword_info.competition : null;
    const cpc = typeof item.keyword_info?.cpc === "number" ? item.keyword_info.cpc : null;

    await prisma.keyword.upsert({
      where: {
        normalizedKey_countryCode_languageCode: {
          normalizedKey: norm,
          countryCode: country.code,
          languageCode: language.code,
        },
      },
      update: {
        searchVolume: vol,
        difficulty: diff,
        competition: comp,
        cpc,
        searchIntent: intent,
        researchSource: useSandbox ? "dataforseo_sandbox" : "dataforseo_live",
        researchDate: new Date(),
        clusterId: cluster.id,
      },
      create: {
        keyword: item.keyword,
        normalizedKey: norm,
        countryCode: country.code,
        languageCode: language.code,
        searchIntent: intent,
        searchVolume: vol,
        difficulty: diff,
        competition: comp,
        cpc,
        relatedKeywords: freshSeeds,
        researchSource: useSandbox ? "dataforseo_sandbox" : "dataforseo_live",
        clusterId: cluster.id,
      },
    });
    keywordsUpserted++;
  }

  let competitorsSaved = 0;
  if (req.includeSerpCompetitors && freshSeeds[0]) {
    interface SerpItem {
      type?: string;
      rank_absolute?: number;
      domain?: string;
      url?: string;
      title?: string;
      description?: string;
    }
    interface SerpResult {
      items?: SerpItem[];
    }
    const serpResp = await callDataForSeo<SerpResult>({
      endpoint: "/v3/serp/google/organic/live/advanced",
      method: "POST",
      payload: [
        {
          keyword: freshSeeds[0],
          location_code: country.googleLocationCode,
          language_name: language.dataforseoLanguageName,
          depth: 10,
        },
      ],
      useSandbox,
      countryCode: country.code,
      languageCode: language.code,
    });

    const serpItems = (serpResp.tasks?.[0]?.result?.[0]?.items ?? []).filter(
      (i) => i.type === "organic" && i.domain && i.url && i.title
    );

    for (const s of serpItems.slice(0, 8)) {
      await prisma.competitorAnalysis.create({
        data: {
          domain: s.domain!,
          countryCode: country.code,
          languageCode: language.code,
          keyword: freshSeeds[0],
          rankPosition: s.rank_absolute ?? null,
          url: s.url!,
          title: s.title!,
          h1: s.title!,
          headings: [s.title!],
          wordCount: null,
          pageStructure: {
            snippet: s.description ?? "",
            hasFaq: false,
          },
          contentGaps: [
            `Add ${country.name}-specific ISP & hardware guide for ${country.popularDevices[0]}`,
            `Include transparent ${country.currency} billing & EU portability FAQ`,
          ],
          researchSource: useSandbox ? "dataforseo_sandbox" : "dataforseo_live",
        },
      });
      competitorsSaved++;
    }
  }

  // Recompute cluster aggregates
  const clusters = await prisma.keywordCluster.findMany({
    where: { countryCode: country.code, languageCode: language.code },
    include: { keywords: true },
  });
  type ClusterWithKeywords = { id: string; keywords: Array<{ searchVolume: number | null; difficulty: number | null }> };
  for (const cl of clusters as ClusterWithKeywords[]) {
    const totalVol = cl.keywords.reduce((acc, k) => acc + (k.searchVolume ?? 0), 0);
    const diffs = cl.keywords.map((k) => k.difficulty).filter((d): d is number => d !== null);
    const avgDiff = diffs.length ? Number((diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(1)) : null;
    await prisma.keywordCluster.update({
      where: { id: cl.id },
      data: { totalVolume: totalVol, avgDifficulty: avgDiff },
    });
  }

  return {
    skipped: false,
    keywordsUpserted,
    competitorsSaved,
    costUsd: response._meta?.actualCost ?? 0,
    remainingBudgetUsd: response._meta?.remainingBudgetUsd,
    cacheHit: response._meta?.cacheHit ?? false,
    isSandbox: useSandbox,
  };
}
