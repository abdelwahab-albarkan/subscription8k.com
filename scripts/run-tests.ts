import assert from "node:assert/strict";
import { DuplicateStatus, PageStatus, PageType } from "../src/lib/db-types";
import { ensureDbReady, prisma } from "../src/lib/db";
import {
  computeContentHash,
  computeMinhashSignature,
  determineRecommendedStatus,
  estimateMinhashSimilarity,
  evaluatePageQuality,
  jaccardTokenSimilarity,
} from "../src/lib/seo/quality-and-duplicates";
import {
  estimateRequestCost,
  getMaxBudgetUsd,
  hashRequest,
} from "../src/lib/dataforseo/client";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES, isValidCountryLanguageCombo } from "../src/lib/europe-config";
import { withFocusKeywordH1 } from "../src/lib/seo/focus-keyword";
import {
  WHATSAPP_DESTINATION_PHONE,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  extractPackageSpecs,
  isFreeTestSupported,
} from "../src/lib/whatsapp-order";

async function runTests() {
  console.log("Running EuroStream Enterprise SEO Automated Test Suite...");

  // 1. Europe Config & Multilingual Validity
  assert.equal(EUROPEAN_COUNTRIES.length, 16, "Expected 16 European countries");
  assert.equal(SUPPORTED_LANGUAGES.length, 8, "Expected 8 supported languages");
  assert.equal(isValidCountryLanguageCombo("de", "de"), true);
  assert.equal(isValidCountryLanguageCombo("ch", "it"), true);
  assert.equal(isValidCountryLanguageCombo("gb", "fr"), false, "Should reject invalid country/language pair");
  console.log("✓ Test 1 passed: 16 European countries & 8 languages validated");

  // 2. Budget & Cost Controls
  assert.ok(getMaxBudgetUsd() <= 3.0, "Hard budget cap must never exceed $3.00 USD");
  assert.equal(estimateRequestCost("/v3/keywords_data/google_ads/search_volume/live", 1, true), 0.0, "Sandbox must cost $0");
  assert.ok(estimateRequestCost("/v3/keywords_data/google_ads/search_volume/live", 1, false) > 0, "Live call must have non-zero estimate");
  assert.equal(
    hashRequest("/v3/test", { a: 1 }),
    hashRequest("/v3/test", { a: 1 }),
    "Request cache hashing must be deterministic"
  );
  console.log("✓ Test 2 passed: DataForSEO $3.00 hard budget cap & deterministic cache hashing");

  // 3. Anti-Duplicate Engine
  const textA =
    "EuroStream 4K HDR streaming on Samsung Tizen TV in Germany uses HEVC Main10 over DE-CIX Frankfurt peering with Deutsche Telekom VDSL and Gigabit fibre lines to deliver smooth 50fps live broadcasts, Cloud DVR recordings, and multi-audio accessibility tracks across living room screens.";
  const textB =
    "EuroStream 4K HDR streaming on Samsung Tizen TV in Germany uses HEVC Main10 over DE-CIX Frankfurt peering with Deutsche Telekom VDSL and Gigabit fibre lines to deliver smooth 50fps live broadcasts, Cloud DVR recordings, and multi-audio accessibility tracks across living room screens.";
  const textC =
    "EuroStream 4K HDR streaming on Samsung Tizen TV in Germany uses HEVC Main10 over DE-CIX Frankfurt peering with Vodafone cable and Gigabit fibre lines to deliver smooth 50fps live broadcasts, Cloud DVR recordings, and multi-audio accessibility tracks across living room screens.";
  const textD =
    "Apple TV 4K FairPlay HDR10 setup guide for French FTTH Orange Livebox households with Dolby Digital Plus eARC audio calibration.";

  assert.equal(computeContentHash(textA), computeContentHash(textB), "Exact duplicates must match SHA-256 hash");
  assert.notEqual(computeContentHash(textA), computeContentHash(textD), "Distinct texts must have distinct hashes");

  const simAC = jaccardTokenSimilarity(textA, textC);
  const simAD = jaccardTokenSimilarity(textA, textD);
  assert.ok(simAC >= 0.65, `Near-duplicate similarity expected >= 0.65, got ${simAC}`);
  assert.ok(simAD < 0.2, `Distinct page similarity expected < 0.2, got ${simAD}`);

  const mhA = computeMinhashSignature(textA);
  const mhB = computeMinhashSignature(textB);
  assert.equal(estimateMinhashSimilarity(mhA, mhB), 1.0, "Identical MinHash signatures must match 1.0");
  console.log("✓ Test 3 passed: Exact duplicate, 4-shingle near-duplicate, and MinHash checks");

  // 4. Quality Gate (<85 Held in Review Queue)
  const weakQuality = evaluatePageQuality(
    {
      fullPath: "/de/de/devices/thin",
      countryCode: "de",
      languageCode: "de",
      hreflangGroup: "topic:thin",
      pageType: PageType.DEVICE_COMPATIBILITY,
      title: "Short",
      metaDescription: "Too short meta",
      h1: "Short",
      intro: "Thin content",
      sections: [],
      faqs: [],
      internalLinks: [],
      heroImageAlt: "alt",
      canonicalUrl: "https://eurostream.eu/de/de/devices/thin",
      structuredData: {},
      targetKeywordText: "unrelated keyword",
      noindex: false,
    },
    DuplicateStatus.UNIQUE,
    0
  );
  assert.ok(weakQuality.totalScore < 85, `Weak page must score < 85, got ${weakQuality.totalScore}`);
  const weakRec = determineRecommendedStatus(weakQuality.totalScore, DuplicateStatus.UNIQUE);
  assert.equal(weakRec.status, PageStatus.REVIEW_QUEUE);
  assert.equal(weakRec.noindex, true);

  const dupRec = determineRecommendedStatus(95, DuplicateStatus.EXACT_DUPLICATE);
  assert.equal(dupRec.status, PageStatus.NOINDEX);
  assert.equal(dupRec.noindex, true);
  console.log("✓ Test 4 passed: Quality score < 85 & duplicate gate block auto-publishing");

  // 5. Database, Reseller Catalog & Deduplicated Fast-Ranking SEO Corpus
  await ensureDbReady();
  const [countryCount, langCount, totalPages, publishedCount, noindexCount, dupCount, budget, productCount, packageCount, fakeReviewsCount] = await Promise.all([
    prisma.country.count(),
    prisma.language.count(),
    prisma.seoPage.count(),
    prisma.seoPage.count({ where: { status: PageStatus.PUBLISHED, noindex: false } }),
    prisma.seoPage.count({ where: { noindex: true } }),
    prisma.seoPage.count({ where: { duplicateStatus: { not: DuplicateStatus.UNIQUE } } }),
    prisma.budgetConfig.findUnique({ where: { id: "default" } }),
    prisma.resellerProduct.count(),
    prisma.resellerPackage.count(),
    prisma.customerReview.count(),
  ]);

  assert.equal(countryCount, 16, "DB must have 16 countries");
  assert.equal(langCount, 8, "DB must have 8 languages");
  assert.ok(totalPages >= 400, `DB must contain >= 400 canonical fast-ranking SEO pages, found ${totalPages}`);
  assert.equal(publishedCount, totalPages, `All SEO pages must be clean published pages without noindex bloat`);
  assert.equal(noindexCount, 0, `Expected 0 duplicate/noindex bloat pages remaining, found ${noindexCount}`);
  assert.equal(dupCount, 0, `Expected 0 duplicate pages in corpus, found ${dupCount}`);
  assert.ok((budget?.spentUsd ?? 0) <= 3.0, "Live API spend must remain <= $3.00");
  assert.ok(productCount >= 3, "Reseller store must contain configured panel products");
  assert.ok(packageCount >= 6, "Reseller store must contain credit packages");
  assert.equal(fakeReviewsCount, 0, "Must never seed fabricated customer testimonials");
  console.log(
    `✓ Test 5 passed: DB & Store verified (${totalPages} canonical published, ${noindexCount} noindex/dup removed, ${productCount} reseller panels, ${packageCount} packages, $${budget?.spentUsd ?? 0} spent)`
  );

  // 6. WhatsApp Ordering Format & Package Extraction
  assert.equal(WHATSAPP_DESTINATION_PHONE, "212625218443");
  assert.equal(isFreeTestSupported("client-iptv-subscription", "ACTIVE"), true);
  assert.equal(isFreeTestSupported("european-reseller-panel", "ACTIVE"), true);
  assert.equal(isFreeTestSupported("smart-tv-reseller-panel", "CONFIG_PENDING"), false);

  const clientSpecs = extractPackageSpecs("client-iptv-subscription", "12 Months — 2 Accounts", 2, 119.99, "USD");
  assert.equal(clientSpecs.durationLabel, "12 Months");
  assert.equal(clientSpecs.connectionsDisplay, "2 Accounts");
  assert.equal(clientSpecs.priceDisplay, "$119.99");

  const resellerSpecs = extractPackageSpecs("european-reseller-panel", "10 Credits (120 Months / 10 Years)", 10, 300, "USD");
  assert.equal(resellerSpecs.durationLabel, "120 Months / 10 Years");
  assert.equal(resellerSpecs.connectionsDisplay, "10 Credits");
  assert.equal(resellerSpecs.priceDisplay, "$300.00");

  const freeTestMsg = buildWhatsAppOrderMessage({
    customerName: "Test Client",
    customerEmail: "client@example.com",
    whatsapp: "+33612345678",
    productName: "EuroStream Client Subscription",
    productSlug: "client-iptv-subscription",
    requestType: "FREE_TEST",
    durationLabel: "12 Months",
    connectionsDisplay: "2 Accounts",
    priceDisplay: "$119.99",
    orderNumber: "ES-TEST-001",
  });
  assert.ok(!freeTestMsg.includes("Duration:"), "Free Test message must omit Duration");
  assert.ok(!freeTestMsg.includes("Price:"), "Free Test message must omit Price");
  assert.ok(buildWhatsAppOrderUrl(freeTestMsg).startsWith("https://wa.me/212625218443?text="));

  const resellerMsg = buildWhatsAppOrderMessage({
    customerName: "Reseller Partner",
    customerEmail: "partner@example.com",
    whatsapp: "+491512345678",
    productName: "EuroStream Server Reseller Panel",
    productSlug: "european-reseller-panel",
    requestType: "SUBSCRIPTION",
    durationLabel: resellerSpecs.durationLabel,
    connectionsDisplay: resellerSpecs.connectionsDisplay,
    priceDisplay: resellerSpecs.priceDisplay,
    orderNumber: "ES-TEST-002",
  });
  assert.ok(resellerMsg.includes("Duration: 120 Months / 10 Years"));
  assert.ok(resellerMsg.includes("Package / Credits: 10 Credits"));
  assert.ok(resellerMsg.includes("Price: $300.00"));
  console.log("✓ Test 6 passed: WhatsApp ordering specs & URL encoding verified");

  // 7. Focus Keyword H1 Coverage
  assert.equal(withFocusKeywordH1("Samsung Tizen TV Guide"), "European 4K Streaming — Samsung Tizen TV Guide");
  assert.equal(withFocusKeywordH1("Precision European 4K Streaming Architecture"), "Precision European 4K Streaming Architecture");
  console.log("✓ Test 7 passed: Focus keyword 'European 4K Streaming' H1 helper verified");
}

runTests()
  .then(() => {
    console.log("\nALL TESTS PASSED!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("TEST SUITE FAILED:", err);
    process.exit(1);
  });
