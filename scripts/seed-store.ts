import { ensureDbReady, prisma } from "../src/lib/db";

const PLACEHOLDER_PRODUCTS = [
  {
    slug: "european-reseller-panel",
    name: "European IPTV Reseller Panel (Core)",
    tagline: "Credit-based wholesale reseller panel for 16 European markets",
    description:
      "Centralized reseller management panel for creating client lines, managing renewals, issuing evaluation test lines, and organizing EPG/M3U/Xtream credentials. Provider identity, exact credit bundles, and wholesale pricing are configured by the store administrator in /admin.",
    providerName: null, // Admin configurable placeholder
    logoUrl: "/images/iptv-entertainment-dashboard.webp",
    isPlaceholder: true,
    availabilityStatus: "CONFIG_PENDING",
    creditsLabel: "Credit Packs Configured by Administrator",
    creditsExpire: false,
    setupFeeLabel: "Configurable in /admin",
    features: [
      "Client line creation, renewal & expiration tracking",
      "Temporary trial line generation workflow (subject to provider config)",
      "Xtream Codes API & M3U Plus credential provisioning",
      "XMLTV EPG & multi-device connection management",
      "Role-based sub-reseller support (if enabled by provider)",
    ],
    supportedServices: [
      "Live European TV Line Provisioning",
      "VOD & Series Catalog Assignment",
      "7-Day Catch-Up & EPG Metadata",
    ],
    compatibility: [
      "IPTV Smarters Pro",
      "TiviMate IPTV Player",
      "IBO Player Pro",
      "Smart IPTV (SIPTV)",
      "Apple TV 4K / Samsung Tizen / LG webOS / Fire TV",
    ],
    faqs: [
      {
        question: "How are panel credits priced and allocated?",
        answer:
          "Exact credit counts, wholesale EUR/GBP prices, and provider terms are set directly by the store administrator inside /admin → Commercial Store Manager.",
      },
      {
        question: "Are orders activated automatically?",
        answer:
          "No. Submitted orders enter a documented review queue so the sales team can coordinate trial verification and panel onboarding before finalizing payment.",
      },
      {
        question: "Which IPTV players work with lines issued from this panel?",
        answer:
          "Standard M3U and Xtream Codes output works across IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, Android TV, Fire OS, and Apple tvOS apps.",
      },
    ],
    targetMarkets: ["de", "fr", "es", "it", "gb", "nl", "be", "at", "ch", "pt", "se", "dk", "no", "pl", "cz", "ie"],
    sortOrder: 1,
    packages: [
      {
        name: "Starter Reseller Pack (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure wholesale credits & EUR price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: false,
        sortOrder: 1,
      },
      {
        name: "Growth Reseller Pack (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure wholesale credits & EUR price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: true,
        sortOrder: 2,
      },
      {
        name: "Scale Reseller Pack (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure wholesale credits & EUR price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: false,
        sortOrder: 3,
      },
    ],
  },
  {
    slug: "smart-tv-reseller-panel",
    name: "Smart TV & Player Reseller Panel",
    tagline: "Optimized for Samsung Tizen, LG webOS, IBO Player & TiviMate activations",
    description:
      "Wholesale panel workflow focused on Smart TV MAC-key players and living-room streaming devices across Western and Central Europe. Exact upstream provider details, line quotas, and pricing require administrator input in /admin.",
    providerName: null,
    logoUrl: "/images/devices/devices-collection.webp",
    isPlaceholder: true,
    availabilityStatus: "CONFIG_PENDING",
    creditsLabel: "Line & Credit Tiers Configured by Administrator",
    creditsExpire: false,
    setupFeeLabel: "Configurable in /admin",
    features: [
      "Streamlined playlist formatting for Smart TV apps",
      "Bouquet & category group customization per country",
      "Multi-connection line management (1–4+ connections per provider rules)",
      "Quick MAC / Device ID compatibility notes for IBO Player & SIPTV",
    ],
    supportedServices: [
      "Samsung Tizen & LG webOS Playlist Sync",
      "Android TV & Fire TV Xtream Login",
      "Apple TV FairPlay / M3U Player Integration",
    ],
    compatibility: [
      "Samsung Tizen (2019+)",
      "LG webOS (2020+)",
      "IBO Player Pro",
      "Smart IPTV (SIPTV)",
      "TiviMate / IPTV Smarters Pro",
    ],
    faqs: [
      {
        question: "Does this panel include Smart TV app license fees (e.g. IBO Player / SIPTV)?",
        answer:
          "Third-party player app activations are separate unless explicitly bundled by your administrator inside /admin package notes.",
      },
      {
        question: "Can resellers organize channel groups by European language?",
        answer:
          "Yes, bouquet filtering lets resellers tailor channel groups per subscriber country and language.",
      },
    ],
    targetMarkets: ["de", "nl", "be", "gb", "ie", "se", "dk", "no"],
    sortOrder: 2,
    packages: [
      {
        name: "Smart TV Starter Tier (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure credits & price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: false,
        sortOrder: 1,
      },
      {
        name: "Smart TV Pro Tier (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure credits & price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: true,
        sortOrder: 2,
      },
    ],
  },
  {
    slug: "regional-eu-reseller-panel",
    name: "Regional Multi-Language EU Reseller Panel",
    tagline: "Dedicated reseller packaging for DACH, FR/BE, ES/PT, IT & PL markets",
    description:
      "Multi-region European reseller solution structured around localized language bouquets, regional EPG timing, and EU portability compliance. Provider licensing details, credit counts, and wholesale pricing must be confirmed in /admin before live commercial launch.",
    providerName: null,
    logoUrl: "/images/home/tv-phone-tablet.webp",
    isPlaceholder: true,
    availabilityStatus: "CONFIG_PENDING",
    creditsLabel: "Regional Wholesale Bundles Configured by Admin",
    creditsExpire: false,
    setupFeeLabel: "Configurable in /admin",
    features: [
      "Localized EPG & subtitle support across 8 European languages",
      "Authorized regional distribution alignment per territory",
      "Flexible reseller dashboard for renewals & client support",
      "Dedicated onboarding documentation for European partners",
    ],
    supportedServices: [
      "DACH (DE / AT / CH) Localized Lineups",
      "FR / BE / ES / IT / PT / PL Regional Packs",
      "Cross-Border EU Travel Portability Support",
    ],
    compatibility: [
      "IPTV Smarters Pro",
      "TiviMate",
      "Nvidia Shield Pro",
      "Apple TV 4K",
      "Desktop Web & Mobile Apps",
    ],
    faqs: [
      {
        question: "Can I manage customers across multiple European countries from one panel?",
        answer:
          "Yes, once configured by the administrator with an authorized multi-region provider, a single panel can issue localized lines across supported EU territories.",
      },
      {
        question: "How do I request pricing before ordering?",
        answer:
          "Use the Request Order or Contact Sales form to submit your target European markets and expected monthly volume.",
      },
    ],
    targetMarkets: ["de", "fr", "es", "it", "pt", "pl", "ch", "at"],
    sortOrder: 3,
    packages: [
      {
        name: "Regional Partner Tier (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure credits & price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: true,
        sortOrder: 1,
      },
      {
        name: "Enterprise Multi-Region Tier (Placeholder)",
        credits: null,
        priceAmount: null,
        currency: "EUR",
        billingNote: "Admin Input Required — Configure credits & price in /admin",
        isPlaceholder: true,
        inStock: true,
        isPopular: false,
        sortOrder: 2,
      },
    ],
  },
];

async function main() {
  await ensureDbReady();

  for (const prod of PLACEHOLDER_PRODUCTS) {
    const existing = await prisma.resellerProduct.findUnique({ where: { slug: prod.slug } });
    if (existing) {
      console.log(`Skipping existing product: ${prod.slug}`);
      continue;
    }

    const { packages, ...productData } = prod;
    await prisma.resellerProduct.create({
      data: {
        ...productData,
        packages: {
          create: packages,
        },
      },
    });
    console.log(`Seeded placeholder reseller product: ${prod.slug} (${packages.length} packages)`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Store seed failed:", err);
    process.exit(1);
  });
