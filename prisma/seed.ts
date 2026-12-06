import { ensureDbReady, prisma } from "../src/lib/db";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES } from "../src/lib/europe-config";
import { ensureBudgetConfig } from "../src/lib/dataforseo/client";
import { seedBaselineTaxonomyKeywords } from "../src/lib/dataforseo/research-engine";

export async function runSeed() {
  await ensureDbReady();

  for (const lang of SUPPORTED_LANGUAGES) {
    await prisma.language.upsert({
      where: { code: lang.code },
      update: {
        name: lang.name,
        nativeName: lang.nativeName,
        defaultHreflang: lang.defaultHreflang,
        localizedBrandTag: lang.localizedBrandTag,
      },
      create: {
        code: lang.code,
        name: lang.name,
        nativeName: lang.nativeName,
        defaultHreflang: lang.defaultHreflang,
        localizedBrandTag: lang.localizedBrandTag,
        active: true,
      },
    });
  }

  for (const country of EUROPEAN_COUNTRIES) {
    await prisma.country.upsert({
      where: { code: country.code },
      update: {
        name: country.name,
        nativeName: country.nativeName,
        primaryLanguageCode: country.primaryLanguageCode,
        supportedLanguages: country.supportedLanguages,
        googleLocationCode: country.googleLocationCode,
        googleLocationName: country.googleLocationName,
        currency: country.currency,
        currencySymbol: country.currencySymbol,
        hreflangDefault: country.hreflangDefault,
        rightsSummary: country.rightsSummary,
        regionalHighlights: country.regionalHighlights,
      },
      create: {
        code: country.code,
        name: country.name,
        nativeName: country.nativeName,
        primaryLanguageCode: country.primaryLanguageCode,
        supportedLanguages: country.supportedLanguages,
        googleLocationCode: country.googleLocationCode,
        googleLocationName: country.googleLocationName,
        currency: country.currency,
        currencySymbol: country.currencySymbol,
        hreflangDefault: country.hreflangDefault,
        rightsSummary: country.rightsSummary,
        regionalHighlights: country.regionalHighlights,
        active: true,
      },
    });
  }

  await ensureBudgetConfig();

  const defaultRedirects = [
    { sourcePath: "/tv", targetPath: "/devices", reason: "Legacy shortlink to Supported Devices" },
    { sourcePath: "/plans", targetPath: "/pricing", reason: "Canonical Pricing hub redirect" },
    { sourcePath: "/help", targetPath: "/faq", reason: "Canonical FAQ hub redirect" },
  ];
  for (const r of defaultRedirects) {
    await prisma.redirectRule.upsert({
      where: { sourcePath: r.sourcePath },
      update: {},
      create: r,
    });
  }

  const kwRes = await seedBaselineTaxonomyKeywords();
  console.log(
    `Seeded ${SUPPORTED_LANGUAGES.length} languages, ${EUROPEAN_COUNTRIES.length} European countries, ${kwRes.created} baseline taxonomy keywords.`
  );
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
