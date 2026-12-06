import { ensureDbReady, prisma } from "../src/lib/db";
import type { InternalLinkInput } from "../src/lib/seo/quality-and-duplicates";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

// One authoritative canonical hub per European language — eliminates cross-country duplicate bloat
const CANONICAL_PAIRS = new Set([
  "de/de",
  "fr/fr",
  "es/es",
  "it/it",
  "gb/en",
  "nl/nl",
  "pt/pt",
  "pl/pl",
]);

const LANG_TO_CANONICAL_COUNTRY: Record<string, string> = {
  de: "de",
  fr: "fr",
  es: "es",
  it: "it",
  en: "gb",
  nl: "nl",
  pt: "pt",
  pl: "pl",
};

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

function cleanTitle(raw: string): string {
  return raw
    .replace(/^\s*\)\s*:\s*/g, "")
    .replace(/\bin\s*:\s*—/gi, "in —")
    .replace(/:\s*—/g, " —")
    .replace(/\bin\s+—/gi, "—")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function main() {
  await ensureDbReady();

  const allPages = await prisma.seoPage.findMany({
    select: {
      id: true,
      fullPath: true,
      countryCode: true,
      languageCode: true,
      title: true,
      canonicalUrl: true,
      status: true,
      noindex: true,
      internalLinks: true,
    },
  });

  const keepIds: string[] = [];
  const deleteIds: string[] = [];
  const keptPathSet = new Set<string>();

  for (const p of allPages) {
    const key = `${p.countryCode.toLowerCase()}/${p.languageCode.toLowerCase()}`;
    if (CANONICAL_PAIRS.has(key) && p.status === "PUBLISHED" && !p.noindex) {
      keepIds.push(p.id);
      keptPathSet.add(p.fullPath);
    } else {
      deleteIds.push(p.id);
    }
  }

  console.log(`Found ${allPages.length} total SEO pages: keeping ${keepIds.length} canonical unique pages, deleting ${deleteIds.length} duplicate/noindex pages...`);

  if (deleteIds.length > 0) {
    await prisma.seoPage.deleteMany({
      where: { id: { in: deleteIds } },
    });
  }

  await prisma.linkHealthCheck.deleteMany({});

  const keptPages = await prisma.seoPage.findMany({
    where: { id: { in: keepIds } },
    select: {
      id: true,
      fullPath: true,
      countryCode: true,
      languageCode: true,
      title: true,
      canonicalUrl: true,
      internalLinks: true,
    },
  });

  let updatedTitles = 0;
  let updatedCanonicals = 0;
  let remappedLinks = 0;

  for (const p of keptPages) {
    const nextCanonical = `${SITE_URL}${p.fullPath}`;
    const nextTitle = cleanTitle(p.title);
    const oldLinks = (p.internalLinks as unknown as InternalLinkInput[]) ?? [];
    const nextLinks: InternalLinkInput[] = [];
    const seenHref = new Set<string>();

    for (const link of oldLinks) {
      let href = link.href;
      if (!keptPathSet.has(href) && !STATIC_ROUTES.has(href)) {
        // Attempt canonical language remap if pointing to a deleted duplicate country sub-path
        const parts = href.split("/").filter(Boolean);
        if (parts.length >= 4 && LANG_TO_CANONICAL_COUNTRY[parts[1]]) {
          const candidate = `/${LANG_TO_CANONICAL_COUNTRY[parts[1]]}/${parts[1]}/${parts.slice(2).join("/")}`;
          if (keptPathSet.has(candidate)) {
            href = candidate;
            remappedLinks++;
          } else {
            href = `/${p.countryCode}/${p.languageCode}`;
            remappedLinks++;
          }
        } else if (parts.length === 2) {
          href = `/${p.countryCode}/${p.languageCode}`;
          remappedLinks++;
        } else {
          continue;
        }
      }
      if (!seenHref.has(href)) {
        seenHref.add(href);
        nextLinks.push({ ...link, href });
      }
    }

    const titleChanged = nextTitle !== p.title;
    const canonicalChanged = nextCanonical !== p.canonicalUrl;

    if (titleChanged) updatedTitles++;
    if (canonicalChanged) updatedCanonicals++;

    await prisma.seoPage.update({
      where: { id: p.id },
      data: {
        title: nextTitle,
        canonicalUrl: nextCanonical,
        internalLinks: nextLinks as unknown as object,
      },
    });
  }

  console.log({
    deletedCount: deleteIds.length,
    keptCount: keptPages.length,
    updatedTitles,
    updatedCanonicals,
    remappedLinks,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Deduplication failed:", err);
    process.exit(1);
  });
