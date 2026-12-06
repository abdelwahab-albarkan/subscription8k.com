import { ensureDbReady, prisma } from "../src/lib/db";
import { CLIENT_IPTV_PLANS, RESELLER_OFFER } from "../src/lib/store/pricing-config";

async function main() {
  await ensureDbReady();

  // 1. Update Core Reseller Server Panel with exact user pricing ($300 for 10 credits = 120 months / 10 years)
  const resellerProduct = await prisma.resellerProduct.upsert({
    where: { slug: "european-reseller-panel" },
    update: {
      name: "EuroStream IPTV Reseller Server Panel (10 Credits)",
      tagline: "10 Credits (= 120 Months / 10 Years Server Capacity) — $300 USD",
      description:
        "High-stability European IPTV reseller server panel with 10 wholesale credits equal to 120 months (10 years) of total subscription time. Provision 1–4 account lines across Samsung Tizen, LG webOS, Apple TV 4K, Fire TV, TiviMate, IBO Player, and IPTV Smarters Pro.",
      providerName: "EuroStream Authorized Server",
      logoUrl: "/images/iptv-entertainment-dashboard.webp",
      isPlaceholder: false,
      availabilityStatus: "ACTIVE",
      creditsLabel: "10 Credits = 120 Months (10 Years)",
      creditsExpire: false,
      setupFeeLabel: "$0 Setup Fee",
    },
    create: {
      slug: "european-reseller-panel",
      name: "EuroStream IPTV Reseller Server Panel (10 Credits)",
      tagline: "10 Credits (= 120 Months / 10 Years Server Capacity) — $300 USD",
      description:
        "High-stability European IPTV reseller server panel with 10 wholesale credits equal to 120 months (10 years) of total subscription time. Provision 1–4 account lines across Samsung Tizen, LG webOS, Apple TV 4K, Fire TV, TiviMate, IBO Player, and IPTV Smarters Pro.",
      providerName: "EuroStream Authorized Server",
      logoUrl: "/images/iptv-entertainment-dashboard.webp",
      isPlaceholder: false,
      availabilityStatus: "ACTIVE",
      creditsLabel: "10 Credits = 120 Months (10 Years)",
      creditsExpire: false,
      setupFeeLabel: "$0 Setup Fee",
      features: [
        "10 Credits included (= 120 Months / 10 Years total server time)",
        "Create & renew 1–4 account client lines on demand",
        "Xtream Codes API, M3U Plus & XMLTV EPG output",
        "Evaluation test line coordination supported",
        "Non-expiring reseller credit balance",
      ],
      supportedServices: [
        "Live European 4K / 50fps TV",
        "VOD & Series Library",
        "7-Day Catch-Up & EPG",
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
          question: "How much does the 10-Credit Reseller Server Panel cost?",
          answer:
            "The 10-Credit Reseller Server Pack (120 months / 10 years total subscription value) is $300.00 USD with zero setup fee.",
        },
        {
          question: "Do reseller panel credits expire?",
          answer: "No. Your 10 wholesale credits remain in your panel until used to activate or renew subscriber lines.",
        },
      ],
      targetMarkets: ["de", "fr", "es", "it", "gb", "nl", "be", "at", "ch", "pt", "se", "dk", "no", "pl", "cz", "ie"],
      sortOrder: 1,
    },
  });

  // Replace packages on european-reseller-panel cleanly (only if no orders point to old package IDs; otherwise update first package)
  const existingResellerPkgs = await prisma.resellerPackage.findMany({
    where: { productId: resellerProduct.id },
    orderBy: { sortOrder: "asc" },
  });

  if (existingResellerPkgs.length > 0) {
    await prisma.resellerPackage.update({
      where: { id: existingResellerPkgs[0].id },
      data: {
        name: "10 Credits Reseller Pack (120 Months / 10 Years)",
        credits: RESELLER_OFFER.credits,
        priceAmount: RESELLER_OFFER.priceUsd,
        currency: "USD",
        billingNote: "10 Credits (= 120 Months / 10 Years server total) · $300 USD",
        isPlaceholder: false,
        inStock: true,
        isPopular: true,
        sortOrder: 1,
      },
    });
    const extraIds = existingResellerPkgs.slice(1).map((p) => p.id);
    if (extraIds.length > 0) {
      await prisma.resellerPackage.deleteMany({
        where: { id: { in: extraIds }, orders: { none: {} } },
      });
    }
  } else {
    await prisma.resellerPackage.create({
      data: {
        productId: resellerProduct.id,
        name: "10 Credits Reseller Pack (120 Months / 10 Years)",
        credits: RESELLER_OFFER.credits,
        priceAmount: RESELLER_OFFER.priceUsd,
        currency: "USD",
        billingNote: "10 Credits (= 120 Months / 10 Years server total) · $300 USD",
        isPlaceholder: false,
        inStock: true,
        isPopular: true,
        sortOrder: 1,
      },
    });
  }

  // 2. Upsert Client IPTV Subscriptions product with exact 12 plan tiers ($39.99 -> $179.99)
  const clientProduct = await prisma.resellerProduct.upsert({
    where: { slug: "client-iptv-subscription" },
    update: {
      name: "Client IPTV Subscriptions (3, 6 & 12 Months)",
      tagline: "Direct 4K HDR & 50fps Subscriptions for 1 to 4 Simultaneous Accounts",
      description:
        "Choose 3 Months, 6 Months, or 12 Months coverage for 1, 2, 3, or 4 simultaneous accounts. Includes Xtream Codes & M3U access across Smart TVs, Apple TV 4K, Fire TV, TiviMate, IBO Player, and mobile apps.",
      providerName: "EuroStream Direct",
      logoUrl: "/images/home/living-room-hero.webp",
      isPlaceholder: false,
      availabilityStatus: "ACTIVE",
      creditsLabel: "1 to 4 Simultaneous Accounts",
      creditsExpire: false,
      setupFeeLabel: "$0 Setup Fee",
      sortOrder: 0,
    },
    create: {
      slug: "client-iptv-subscription",
      name: "Client IPTV Subscriptions (3, 6 & 12 Months)",
      tagline: "Direct 4K HDR & 50fps Subscriptions for 1 to 4 Simultaneous Accounts",
      description:
        "Choose 3 Months, 6 Months, or 12 Months coverage for 1, 2, 3, or 4 simultaneous accounts. Includes Xtream Codes & M3U access across Smart TVs, Apple TV 4K, Fire TV, TiviMate, IBO Player, and mobile apps.",
      providerName: "EuroStream Direct",
      logoUrl: "/images/home/living-room-hero.webp",
      isPlaceholder: false,
      availabilityStatus: "ACTIVE",
      creditsLabel: "1 to 4 Simultaneous Accounts",
      creditsExpire: false,
      setupFeeLabel: "$0 Setup Fee",
      features: [
        "4K UHD HDR10, HLG & native 50fps European live TV",
        "Available for 1, 2, 3, or 4 simultaneous accounts",
        "Instant Xtream Codes, M3U Plus & XMLTV EPG compatibility",
        "Works on Samsung Tizen, LG webOS, Apple TV, Fire TV, Android & iOS",
      ],
      supportedServices: [
        "3, 6 & 12 Month Client Plans",
        "Multi-Room Account Options (1–4 Accounts)",
        "VOD & 7-Day Catch-Up TV",
      ],
      compatibility: [
        "TiviMate IPTV Player",
        "IPTV Smarters Pro",
        "IBO Player Pro",
        "Smart IPTV (SIPTV)",
        "Apple TV 4K & Amazon Fire TV",
      ],
      faqs: [
        {
          question: "How many accounts can watch at the same time?",
          answer:
            "Choose 1, 2, 3, or 4 simultaneous accounts directly in the plan selector across 3-month ($39.99–$99.99), 6-month ($56.99–$134.99), or 12-month ($79.99–$179.99) durations.",
        },
      ],
      targetMarkets: ["de", "fr", "es", "it", "gb", "nl", "be", "at", "ch", "pt", "se", "dk", "no", "pl", "cz", "ie"],
      sortOrder: 0,
    },
  });

  const existingClientPkgs = await prisma.resellerPackage.findMany({
    where: { productId: clientProduct.id },
  });

  if (existingClientPkgs.length !== CLIENT_IPTV_PLANS.length) {
    if (existingClientPkgs.length > 0) {
      await prisma.resellerPackage.deleteMany({
        where: { productId: clientProduct.id, orders: { none: {} } },
      });
    }
    const remaining = await prisma.resellerPackage.count({ where: { productId: clientProduct.id } });
    if (remaining === 0) {
      await prisma.resellerPackage.createMany({
        data: CLIENT_IPTV_PLANS.map((plan, idx) => ({
          productId: clientProduct.id,
          name: `${plan.durationLabel} · ${plan.accounts} ${plan.accounts === 1 ? "Account" : "Accounts"}`,
          credits: plan.accounts,
          priceAmount: plan.priceUsd,
          currency: "USD",
          billingNote: `${plan.durationLabel} access for ${plan.accounts} ${plan.accounts === 1 ? "Account" : "Accounts"}`,
          isPlaceholder: false,
          inStock: true,
          isPopular: plan.accounts === 2 && plan.durationMonths === 12,
          sortOrder: idx + 1,
        })),
      });
    }
  }

  const summary = await prisma.resellerProduct.findMany({
    orderBy: { sortOrder: "asc" },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });

  console.log({
    products: summary.map((p) => ({
      slug: p.slug,
      status: p.availabilityStatus,
      packagesCount: p.packages.length,
    })),
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed applying user pricing:", err);
    process.exit(1);
  });
