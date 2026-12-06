import { ensureDbReady, prisma } from "../src/lib/db";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

const JUNK_KEYWORD_PATTERNS = [
  /find phone/i,
  /bbc iplayer/i,
  /kostenlos/i,
  /nothing phone/i,
  /guida tv/i,
];

const TOPIC_KEYWORDS_BY_LANG: Record<string, Record<string, string>> = {
  de: {
    "vergleich-ethernet-vs-wifi6-live-tv": "ethernet vs wifi 6 4k iptv streaming deutschland",
    "anleitung-dolby-atmos-earc-setup": "dolby atmos earc smart tv iptv einrichten",
    "hilfe-fix-hdcp-hdmi-errors": "hdmi 2.1 hdcp 4k iptv problem loesen",
    "hilfe-isp-congestion-diagnostics": "iptv abend stosszeiten buffering diagnose",
  },
  es: {
    "guia-multi-room-activation": "iptv varias pantallas cuentas simultaneas espana",
  },
  fr: {
    "depannage-fix-4k-buffering": "resoudre coupures buffering iptv 4k france",
  },
  en: {
    "setup-dns-ipv6-live-tv-setup": "iptv dns ipv6 router configuration 4k streaming",
    "billing-cancellation-policy": "eurostream iptv subscription duration terms",
  },
  it: {
    "risoluzione-smart-tv-cache-recovery": "pulizia cache app smart tv iptv italia",
  },
  nl: {
    "handleiding-multi-room-activation": "iptv meerdere schermen tegelijk nederland",
  },
  pl: {
    "poradnik-wifi-6-streaming-setup": "wifi 6 konfiguracja smart tv 4k iptv polska",
  },
  pt: {
    "app-ios-ipad-app": "iptv smarters pro ios ipad apple portugal",
  },
};

function replaceEurostreamDomain(val: unknown): unknown {
  if (typeof val === "string") {
    return val.replace(/https:\/\/eurostream\.eu/gi, SITE_URL);
  }
  if (Array.isArray(val)) {
    return val.map(replaceEurostreamDomain);
  }
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = replaceEurostreamDomain(v);
    }
    return out;
  }
  return val;
}

async function main() {
  await ensureDbReady();

  const pages = await prisma.seoPage.findMany({
    select: {
      id: true,
      fullPath: true,
      languageCode: true,
      targetKeywordText: true,
      canonicalUrl: true,
      structuredData: true,
    },
  });

  let fixedKeywords = 0;
  let fixedSchemas = 0;
  let fixedCanonicals = 0;

  for (const p of pages) {
    const slug = p.fullPath.split("/").pop() ?? "";
    const curKw = p.targetKeywordText ?? "";
    const isJunkKw = JUNK_KEYWORD_PATTERNS.some((re) => re.test(curKw));

    let nextKw = curKw;
    if (isJunkKw) {
      nextKw =
        TOPIC_KEYWORDS_BY_LANG[p.languageCode]?.[slug] ??
        `european 4k iptv ${slug.replace(/-/g, " ")}`;
      fixedKeywords++;
    }

    const nextCanonical = `${SITE_URL}${p.fullPath}`;
    const canonicalChanged = nextCanonical !== p.canonicalUrl;
    if (canonicalChanged) fixedCanonicals++;

    const rawSchemaStr = JSON.stringify(p.structuredData ?? {});
    const hasOldDomain = /https:\/\/eurostream\.eu/i.test(rawSchemaStr);
    const nextSchema = hasOldDomain ? replaceEurostreamDomain(p.structuredData) : p.structuredData;
    if (hasOldDomain) fixedSchemas++;

    if (nextKw !== curKw || canonicalChanged || hasOldDomain) {
      await prisma.seoPage.update({
        where: { id: p.id },
        data: {
          targetKeywordText: nextKw,
          canonicalUrl: nextCanonical,
          structuredData: nextSchema as object,
        },
      });
    }
  }

  console.log({
    totalChecked: pages.length,
    fixedKeywords,
    fixedSchemas,
    fixedCanonicals,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed fixing SEO metadata:", err);
    process.exit(1);
  });
