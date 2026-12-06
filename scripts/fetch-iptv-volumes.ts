import { SearchIntent } from "@prisma/client";
import { ensureDbReady, prisma } from "../src/lib/db";
import { EUROPEAN_COUNTRIES, getLanguageByCode } from "../src/lib/europe-config";
import { callDataForSeo } from "../src/lib/dataforseo/client";
import { ensureCluster } from "../src/lib/dataforseo/research-engine";
import { normalizeText } from "../src/lib/seo/quality-and-duplicates";

const COUNTRY_IPTV_KEYWORDS: Record<string, string[]> = {
  de: [
    "iptv deutschland", "iptv anbieter", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "m3u player", "xtream codes", "iptv 4k", "iptv smart tv samsung",
    "iptv lg webos", "iptv fire tv stick", "iptv apple tv", "iptv player android",
    "iptv box 4k", "iptv abo", "bester iptv anbieter", "iptv einrichten",
  ],
  fr: [
    "abonnement iptv", "iptv france", "meilleur iptv", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv samsung smart tv", "iptv lg tv",
    "iptv apple tv", "iptv fire tv stick", "xtream codes", "m3u playlist",
    "application iptv", "iptv sans coupure", "boitier iptv", "iptv android tv",
  ],
  es: [
    "iptv espana", "mejor iptv", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "lista iptv m3u", "iptv 4k", "iptv smart tv samsung", "iptv lg webos",
    "iptv fire tv stick", "iptv apple tv", "xtream codes", "app iptv android",
    "reproductor iptv", "suscripcion iptv", "iptv estable", "decodificador iptv",
  ],
  it: [
    "iptv italia", "miglior iptv", "abbonamento iptv", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv smart tv samsung", "iptv lg webos",
    "iptv fire tv stick", "iptv apple tv", "lista m3u", "xtream codes",
    "app iptv android", "iptv box", "guida epg iptv", "iptv legale",
  ],
  gb: [
    "iptv uk", "best iptv uk", "iptv subscription", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "4k iptv", "iptv firestick", "iptv apple tv",
    "iptv samsung smart tv", "iptv lg tv", "xtream codes", "m3u player",
    "iptv app android tv", "nvidia shield iptv", "iptv box uk", "epg iptv",
  ],
  nl: [
    "iptv nederland", "beste iptv", "iptv abonnement", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv lg webos", "iptv samsung smart tv",
    "iptv apple tv", "iptv android tv", "m3u speler", "xtream codes",
    "iptv kastje", "iptv app", "iptv kopen", "iptv zonder haperingen",
  ],
  be: [
    "iptv belgie", "beste iptv belgie", "iptv abonnement", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv samsung tv", "iptv lg tv",
    "iptv apple tv", "iptv android box", "xtream codes", "m3u player",
  ],
  at: [
    "iptv oesterreich", "iptv anbieter", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv samsung smart tv", "iptv fire tv stick", "iptv apple tv",
    "m3u player", "xtream codes", "iptv app smart tv",
  ],
  ch: [
    "iptv schweiz", "iptv anbieter schweiz", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv apple tv", "iptv samsung tv", "iptv lg tv",
    "xtream codes", "m3u player", "swiss iptv",
  ],
  pt: [
    "iptv portugal", "melhor iptv", "subscricao iptv", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv smart tv samsung", "iptv lg tv",
    "iptv android tv", "lista m3u", "xtream codes", "aplicacao iptv",
  ],
  se: [
    "iptv sverige", "best iptv sweden", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv apple tv", "iptv samsung tv", "iptv lg tv",
    "xtream codes", "m3u player",
  ],
  dk: [
    "iptv danmark", "best iptv denmark", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv apple tv", "iptv samsung tv", "xtream codes",
  ],
  no: [
    "iptv norge", "best iptv norway", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv apple tv", "iptv samsung tv", "xtream codes",
  ],
  pl: [
    "iptv polska", "najlepsze iptv", "abonament iptv", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv 4k", "iptv smart tv samsung", "iptv lg tv",
    "iptv android tv", "lista m3u", "xtream codes", "aplikacja iptv",
  ],
  cz: [
    "iptv cesko", "best iptv czech", "iptv smarters pro", "tivimate", "smart iptv",
    "ibo player", "iptv 4k", "iptv android tv", "iptv samsung tv", "xtream codes",
  ],
  ie: [
    "iptv ireland", "best iptv ireland", "iptv subscription ireland", "iptv smarters pro", "tivimate",
    "smart iptv", "ibo player", "iptv firestick", "iptv apple tv", "xtream codes",
  ],
};

function inferIntent(kw: string): SearchIntent {
  const s = kw.toLowerCase();
  if (/(abonnement|abo|abbonamento|subscription|subscricao|abonament|kopen|best |melhor|miglior|bester|najlepsze|mejor)/.test(s)) {
    return SearchIntent.TRANSACTIONAL;
  }
  if (/(vs|compar|anbieter|app|player|smarters|tivimate|ibo|smart iptv|apple tv|samsung|lg|fire)/.test(s)) {
    return SearchIntent.COMMERCIAL;
  }
  return SearchIntent.INFORMATIONAL;
}

interface GoogleAdsVolumeItem {
  keyword?: string;
  search_volume?: number | null;
  competition_index?: number | null;
  competition?: string | null;
  cpc?: number | null;
}

async function main() {
  await ensureDbReady();

  for (const country of EUROPEAN_COUNTRIES) {
    const lang = getLanguageByCode(country.primaryLanguageCode)!;
    const kwList = COUNTRY_IPTV_KEYWORDS[country.code] ?? COUNTRY_IPTV_KEYWORDS.gb;

    const res = await callDataForSeo<GoogleAdsVolumeItem>({
      endpoint: "/v3/keywords_data/google_ads/search_volume/live",
      method: "POST",
      useSandbox: false,
      countryCode: country.code,
      languageCode: lang.code,
      payload: [
        {
          keywords: kwList,
          location_code: country.googleLocationCode,
          language_name: lang.dataforseoLanguageName,
        },
      ],
    });

    const rawResults = (res.tasks?.[0]?.result ?? []) as unknown as GoogleAdsVolumeItem[];
    let saved = 0;

    for (const item of rawResults) {
      if (!item.keyword) continue;
      const norm = normalizeText(item.keyword);
      const intent = inferIntent(item.keyword);
      const cluster = await ensureCluster({
        countryCode: country.code,
        languageCode: lang.code,
        pillarTopic:
          intent === "TRANSACTIONAL"
            ? "IPTV Subscriptions & Plans"
            : intent === "COMMERCIAL"
            ? "IPTV Apps & Devices"
            : "IPTV Setup & Guides",
        intent,
      });

      const compNum =
        typeof item.competition_index === "number" ? Number((item.competition_index / 100).toFixed(2)) : null;

      await prisma.keyword.upsert({
        where: {
          normalizedKey_countryCode_languageCode: {
            normalizedKey: norm,
            countryCode: country.code,
            languageCode: lang.code,
          },
        },
        update: {
          searchVolume: typeof item.search_volume === "number" ? item.search_volume : null,
          difficulty: typeof item.competition_index === "number" ? item.competition_index : null,
          competition: compNum,
          cpc: typeof item.cpc === "number" ? item.cpc : null,
          searchIntent: intent,
          researchSource: "dataforseo_google_ads_live",
          researchDate: new Date(),
          clusterId: cluster.id,
        },
        create: {
          keyword: item.keyword,
          normalizedKey: norm,
          countryCode: country.code,
          languageCode: lang.code,
          searchIntent: intent,
          searchVolume: typeof item.search_volume === "number" ? item.search_volume : null,
          difficulty: typeof item.competition_index === "number" ? item.competition_index : null,
          competition: compNum,
          cpc: typeof item.cpc === "number" ? item.cpc : null,
          relatedKeywords: kwList.slice(0, 6),
          researchSource: "dataforseo_google_ads_live",
          clusterId: cluster.id,
        },
      });
      saved++;
    }

    console.log(
      `[${country.code}/${lang.code}] saved ${saved} keywords | cost $${res._meta?.actualCost} | remaining $${res._meta?.remainingBudgetUsd}`
    );
  }

  const budget = await prisma.budgetConfig.findUnique({ where: { id: "default" } });
  const totalKw = await prisma.keyword.count();
  console.log("Finished IPTV volume research:", {
    totalKeywords: totalKw,
    spentUsd: budget?.spentUsd,
    remainingUsd: Number(((budget?.maxBudgetUsd ?? 3) - (budget?.spentUsd ?? 0)).toFixed(4)),
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
