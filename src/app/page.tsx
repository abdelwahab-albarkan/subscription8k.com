import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Film,
  Globe,
  HelpCircle,
  Layers,
  Mail,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tv,
  Zap,
} from "lucide-react";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES } from "@/lib/europe-config";
import { ensureDbReady, prisma } from "@/lib/db";
import {
  DEVICE_GALLERY,
  IPTV_PLAYER_LOGOS,
  SPORTS_ENTERTAINMENT_SHOWCASE,
  getCountryHeroImage,
} from "@/lib/media-assets";
import {
  EXPLORE_LINK_CATEGORIES,
  HOMEPAGE_FAQS,
  HOMEPAGE_FEATURES_SUMMARY,
  HOMEPAGE_QUICK_NAV,
  HOMEPAGE_TUTORIAL_CARDS,
} from "@/lib/seo/homepage-hub";
import { RESELLER_LANDING_PAGES } from "@/lib/seo/reseller-landing-config";
import {
  WHATSAPP_DESTINATION_PHONE,
  extractPackageSpecs,
  isFreeTestSupported,
} from "@/lib/whatsapp-order";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PricingInteractive } from "@/components/PricingInteractive";
import { TmdbCatalogSection } from "@/components/TmdbCatalogSection";
import { fetchTmdbCatalog } from "@/lib/tmdb/client";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com"
).replace(/\/$/, "");

const CANONICAL_MARKET_CODES = new Set(["de", "fr", "es", "it", "gb", "nl", "pt", "pl"]);

export const metadata: Metadata = {
  title: "EuroStream — European 4K Streaming Subscriptions & Reseller Panels",
  description:
    "Explore EuroStream European 4K Streaming movies, series, client plans (3, 6 & 12 Months, 1–4 accounts), 10-Credit Reseller Server Panels, Smart TV guides, and direct WhatsApp ordering.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "EuroStream",
    url: `${SITE_URL}/`,
    title: "EuroStream — European 4K Streaming Subscriptions & Reseller Panels",
    description:
      "Cinematic European 4K Streaming platform with trending movies & series, 3, 6 & 12 Month plans, 10-Credit reseller panels, Smart TV compatibility, and direct WhatsApp onboarding.",
    images: [
      {
        url: "/images/og/iptvsubs8k-social-share-banner-1200x630.webp",
        width: 1200,
        height: 630,
        alt: "EuroStream European 4K Streaming Subscriptions & Reseller Panels",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EuroStream — European 4K Streaming Subscriptions & Reseller Panels",
    description:
      "European 4K Streaming plans, live TMDB movies & series, 10-Credit Reseller Panels, Smart TV guides, and 16 EU markets.",
    images: ["/images/og/iptvsubs8k-social-share-banner-1200x630.webp"],
  },
  robots: { index: true, follow: true },
};

export default async function HomePage() {
  await ensureDbReady();

  const [products, kwByCountry, tmdbCatalog] = await Promise.all([
    prisma.resellerProduct.findMany({
      where: { availabilityStatus: "ACTIVE" },
      orderBy: { sortOrder: "asc" },
      include: { packages: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.keyword.groupBy({
      by: ["countryCode"],
      _count: true,
    }),
    fetchTmdbCatalog({ type: "all", region: "DE" }),
  ]);

  const kwCountMap = new Map<string, number>();
  for (const row of kwByCountry) kwCountMap.set(row.countryCode, row._count);

  const clientProduct = products.find((p) => p.slug === "client-iptv-subscription");
  const resellerMainProduct = products.find((p) => p.slug === "european-reseller-panel");
  const activeResellerProducts = products.filter(
    (p) => p.slug !== "client-iptv-subscription" && p.availabilityStatus === "ACTIVE"
  );

  const hasFreeTestAvailable = Boolean(
    (clientProduct &&
      isFreeTestSupported(clientProduct.slug, clientProduct.availabilityStatus)) ||
      (resellerMainProduct &&
        isFreeTestSupported(
          resellerMainProduct.slug,
          resellerMainProduct.availabilityStatus
        ))
  );

  const clientPackages = clientProduct?.packages ?? [];
  const clientPrices = clientPackages
    .map((p) => p.priceAmount)
    .filter((v): v is number => v !== null);
  const clientMinPrice = clientPrices.length ? Math.min(...clientPrices) : 39.99;
  const clientMaxPrice = clientPrices.length ? Math.max(...clientPrices) : 179.99;

  const clientRowsByDuration = ["3 Months", "6 Months", "12 Months"].map((duration) => {
    const matching = clientPackages.filter((pkg) => pkg.name.startsWith(duration));
    return {
      duration,
      tiers: [1, 2, 3, 4].map((acct) =>
        matching.find((pkg) => pkg.credits === acct) ?? null
      ),
    };
  });

  const canonicalCountries = EUROPEAN_COUNTRIES.filter((c) =>
    CANONICAL_MARKET_CODES.has(c.code)
  );
  const additionalCountries = EUROPEAN_COUNTRIES.filter(
    (c) => !CANONICAL_MARKET_CODES.has(c.code)
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOMEPAGE_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "EuroStream European 4K Streaming",
        item: `${SITE_URL}/`,
      },
    ],
  };

  const totalExploreLinks = EXPLORE_LINK_CATEGORIES.reduce(
    (acc, group) => acc + group.items.length,
    0
  );

  return (
    <div className="bg-[#080D18] text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* 1. CINEMATIC OBSIDIAN HERO SECTION */}
      <section id="hero" className="relative overflow-hidden border-b border-white/[0.08]">
        {/* Atmospheric Cinema Backdrop Layer */}
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/images/home-cinema.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080D18]/85 via-[#080D18]/80 to-[#080D18]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,122,36,0.18),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(37,99,235,0.14),transparent_50%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111827]/90 px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF7A24]" />
                <span>4K HDR10 Cinema · Live 50fps Sports · 16 EU Markets</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.07]">
                Precision{" "}
                <span className="bg-gradient-to-r from-[#FF7A24] via-[#FF944D] to-[#F8FAFC] bg-clip-text text-transparent">
                  European 4K Streaming
                </span>{" "}
                &amp; Reseller Architecture
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
                Stream trending cinema, multi-season series, and 50fps European live channels with 3, 6, and 12-month client subscriptions (1 to 4 simultaneous accounts) or scale with our 10-credit European reseller server panels via direct WhatsApp activation.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="#subscriptions"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3.5 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D]"
                >
                  <Sparkles className="h-4 w-4" />
                  Explore Subscriptions
                </Link>
                <Link
                  href="#catalog-showcase"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111827]/85 px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] backdrop-blur transition hover:border-[#FF7A24]/50"
                >
                  <Film className="h-4 w-4 text-[#FF7A24]" />
                  Browse Movies &amp; Series
                </Link>
                {hasFreeTestAvailable && (
                  <Link
                    href="/order?requestType=FREE_TEST"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3.5 text-sm font-semibold text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Request Free Test
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/[0.1] pt-6">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                    3–12 Mo
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    1–4 Client Accounts
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                    16
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    European Markets
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#FF7A24] sm:text-3xl">
                    10 Credits
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Reseller Panel Tier
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Visual Mosaic & Catalog Overview Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="overflow-hidden rounded-[2rem] border border-white/[0.14] bg-[#111827]/95 shadow-card backdrop-blur">
                <div className="relative h-56 w-full overflow-hidden">
                  <Image
                    src="/images/home/living-room-hero.webp"
                    alt="Modern living room setup streaming European 4K Ultra HD channels on Smart TV"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="rounded-lg border border-white/15 bg-[#080D18]/85 px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC] backdrop-blur">
                      4K HDR10 · HEVC &amp; AV1
                    </span>
                    <span className="rounded-lg border border-[#FF7A24]/40 bg-[#FF7A24]/20 px-2.5 py-1 text-[11px] font-bold text-[#FF944D] backdrop-blur">
                      Xtream + M3U + EPG
                    </span>
                  </div>
                </div>

                {/* Mini Photography Strip */}
                <div className="grid grid-cols-3 gap-2 border-y border-white/[0.08] bg-[#0B1120] p-2.5">
                  {[
                    { src: "/images/bundesliga-stadion.webp", alt: "50fps European Football" },
                    { src: "/images/home-cinema.webp", alt: "4K Home Cinema Movies" },
                    { src: "/images/iptv-entertainment-dashboard.webp", alt: "Reseller Interface" },
                  ].map((thumb) => (
                    <div key={thumb.src} className="relative h-16 overflow-hidden rounded-xl border border-white/10">
                      <Image
                        src={thumb.src}
                        alt={thumb.alt}
                        fill
                        sizes="160px"
                        className="object-cover transition duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3 p-5">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FF7A24]/30 bg-[#FF7A24]/15 text-[#FF7A24]">
                        <Layers className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-[#F8FAFC]">
                          EuroStream Direct Catalog
                        </p>
                        <p className="text-xs text-[#94A3B8]">
                          WhatsApp Ordering (+212 625-218443)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2 text-xs">
                    {[
                      {
                        k: "Client Subscriptions",
                        v: `$${clientMinPrice.toFixed(2)} – $${clientMaxPrice.toFixed(2)}`,
                      },
                      {
                        k: "Reseller Server Panel",
                        v: "10 Credits (120 Months) · $300.00",
                      },
                      {
                        k: "Player Protocols",
                        v: "Xtream Codes API · M3U Plus · XMLTV",
                      },
                    ].map((row) => (
                      <div
                        key={row.k}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#080D18] px-3.5 py-2.5"
                      >
                        <span className="text-[#94A3B8]">{row.k}</span>
                        <span className="text-right font-semibold text-[#F8FAFC]">
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK SECTION NAVIGATION BAR */}
      <nav
        aria-label="Homepage section navigation"
        className="border-b border-white/[0.08] bg-[#111827]/80 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 lg:flex-wrap lg:px-8">
          <span className="shrink-0 pr-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF7A24]">
            On This Page:
          </span>
          {HOMEPAGE_QUICK_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded-lg border border-white/[0.08] bg-[#080D18] px-2.5 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:border-[#FF7A24]/40 hover:text-[#F8FAFC]"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 2. MOVIES & SERIES — LIVE CINEMATIC SHOWCASE (TOP PRIORITY POSITIONING) */}
      <section id="catalog-showcase" className="border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Movies, Series &amp; Live 4K Broadcasts
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Trending Movies &amp; TV Series Across Europe
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Preview trending cinema releases, multi-season series, and regional favorites dynamically synced from TMDB—filtered by European market and playable across Smart TVs, Apple TV 4K, Fire TV, and TiviMate.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/catalog"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
              >
                Open Full Catalog
                <ArrowRight className="h-3.5 w-3.5 text-[#FF7A24]" />
              </Link>
              <Link
                href="#subscriptions"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] transition hover:bg-[#FF944D]"
              >
                Choose Your Plan ↓
              </Link>
            </div>
          </div>

          {/* Animated Cinematic TMDB Theater Spotlight, Filter & Poster Strip */}
          <TmdbCatalogSection
            initialItems={tmdbCatalog.items}
            initialSource={tmdbCatalog.source}
            enableCinemaStage
          />

          {/* Live Sports, Matchdays & Entertainment Visual Gallery */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                Live European Football, Combat Sports &amp; 4K Arena Coverage
              </h3>
              <Link
                href="/features"
                className="text-xs font-semibold text-[#FF7A24] hover:underline"
              >
                Explore 50fps Broadcast Specs →
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SPORTS_ENTERTAINMENT_SHOWCASE.map((card) => (
                <div
                  key={card.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <Image
                      src={card.src}
                      alt={card.title}
                      width={800}
                      height={450}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080D18]/90 via-[#080D18]/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                      <p className="font-display text-sm font-bold text-[#F8FAFC]">
                        {card.title}
                      </p>
                      <span className="shrink-0 rounded-md border border-[#FF7A24]/40 bg-[#080D18]/85 px-2 py-0.5 text-[10px] font-bold text-[#FF944D]">
                        50fps 4K
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. STRUCTURED SUBSCRIPTION PRICING (DIRECTLY BELOW MOVIES & SERIES) */}
      <section
        id="subscriptions"
        className="border-b border-white/[0.08] bg-gradient-to-b from-[#0C1324] via-[#080D18] to-[#080D18] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Transparent Pricing &amp; Account Tiers
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Client IPTV Subscription Plans (3, 6 &amp; 12 Months)
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Pick your duration below or compare all 12 client packages across 1 to 4 simultaneous screens. Every plan connects via TiviMate, IBO Player Pro, Smart IPTV, and IPTV Smarters with instant WhatsApp activation.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
            >
              Open Full Pricing Matrix
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A24]" />
            </Link>
          </div>

          <PricingInteractive
            clientPackages={clientPackages.map((pk) => ({
              id: pk.id,
              name: pk.name,
              priceAmount: pk.priceAmount,
              currency: pk.currency,
              credits: pk.credits,
            }))}
            resellerProductSlug="european-reseller-panel"
            resellerPackageId={resellerMainProduct?.packages[0]?.id}
          />

          {/* Official Player Ecosystem Strip Inside Pricing */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
                Official Player Support Included:
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {IPTV_PLAYER_LOGOS.map((app) => (
                  <div
                    key={app.name}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#080D18] px-3 py-1.5"
                  >
                    <Image
                      src={app.src}
                      alt={`${app.name} IPTV player logo`}
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-md object-contain"
                    />
                    <span className="text-xs font-semibold text-[#F8FAFC]">
                      {app.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Complete Structured Side-by-Side Matrix Table */}
          <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                  Complete Client Subscription Price Table
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Direct WhatsApp ordering or Free Test coordination on every tier.
                </p>
              </div>
              <Link
                href="/panels/client-iptv-subscription"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7A24] hover:underline"
              >
                Client Subscription Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile Stacked Price Cards (No Horizontal Scroll Needed) */}
            <div className="grid gap-3 p-4 md:hidden">
              {clientRowsByDuration.map((row) => (
                <div
                  key={`mobile-${row.duration}`}
                  className="rounded-2xl border border-white/[0.08] bg-[#080D18] p-4"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="font-display text-sm font-bold text-[#F8FAFC]">
                      {row.duration}
                    </span>
                    <Link
                      href="/order?product=client-iptv-subscription"
                      className="text-xs font-semibold text-[#FF7A24] hover:underline"
                    >
                      Configure →
                    </Link>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {row.tiers.map((pkg, idx) => (
                      <Link
                        key={`m-${row.duration}-${idx}`}
                        href={
                          pkg
                            ? `/order?product=client-iptv-subscription&package=${pkg.id}`
                            : "/order?product=client-iptv-subscription"
                        }
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111827] px-3 py-2 text-xs transition hover:border-[#FF7A24]"
                      >
                        <span className="text-[#94A3B8]">
                          {idx + 1} {idx === 0 ? "Acct" : "Accts"}
                        </span>
                        <span className="font-bold text-[#F8FAFC]">
                          {pkg && pkg.priceAmount !== null ? `$${pkg.priceAmount.toFixed(2)}` : "—"}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Full Price Matrix */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-[#080D18]/70 text-[#94A3B8]">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Duration</th>
                    <th className="px-6 py-3.5 font-semibold">1 Account</th>
                    <th className="px-6 py-3.5 font-semibold">2 Accounts</th>
                    <th className="px-6 py-3.5 font-semibold">3 Accounts</th>
                    <th className="px-6 py-3.5 font-semibold">4 Accounts</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {clientRowsByDuration.map((row) => (
                    <tr key={row.duration} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4 font-display text-sm font-bold text-[#F8FAFC]">
                        {row.duration}
                      </td>
                      {row.tiers.map((pkg, idx) => (
                        <td key={idx} className="px-6 py-4">
                          {pkg && pkg.priceAmount !== null ? (
                            <Link
                              href={`/order?product=client-iptv-subscription&package=${pkg.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080D18] px-3 py-1.5 font-bold text-[#F8FAFC] transition hover:border-[#FF7A24] hover:text-[#FF7A24]"
                            >
                              ${pkg.priceAmount.toFixed(2)}
                            </Link>
                          ) : (
                            <span className="text-[#94A3B8]">—</span>
                          )}
                        </td>
                      ))}
                      <td className="px-6 py-4 text-right">
                        <Link
                          href="/order?product=client-iptv-subscription"
                          className="inline-flex items-center gap-1 font-semibold text-[#FF7A24] hover:underline"
                        >
                          Configure →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RESELLER SOLUTIONS (ACTIVE PRODUCTS ONLY — NO CONFIG_PENDING) */}
      <section id="reseller" className="border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Wholesale Reseller Infrastructure
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                European Reseller Server Panel &amp; Wholesale Solutions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Built for European distributors who provision multi-duration client subscriptions from one dedicated panel interface with wholesale credit flexibility.
              </p>
            </div>
            <Link
              href="/panels"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
            >
              View Active Reseller Catalog
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A24]" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {activeResellerProducts.map((panel) => {
              const primaryPkg = panel.packages[0];
              const specs = primaryPkg
                ? extractPackageSpecs(
                    panel.slug,
                    primaryPkg.name,
                    primaryPkg.credits,
                    primaryPkg.priceAmount,
                    primaryPkg.currency
                  )
                : null;
              const panelFeatures = Array.isArray(panel.features)
                ? (panel.features as string[])
                : [];

              return (
                <div
                  key={panel.id}
                  className="overflow-hidden rounded-3xl border border-[#FF7A24]/35 bg-[#111827] lg:col-span-12"
                >
                  <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                    <div className="space-y-5 lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-bold text-[#FF944D]">
                          <Layers className="h-3.5 w-3.5" />
                          Reseller Server Panel
                        </span>
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          Active Panel Offer
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
                        {panel.name}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#94A3B8]">
                        {panel.description}
                      </p>

                      {specs && (
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-2xl border border-white/[0.08] bg-[#080D18] p-4">
                            <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                              Wholesale Credits
                            </p>
                            <p className="mt-1 font-display text-lg font-extrabold text-[#F8FAFC]">
                              {specs.connectionsDisplay ?? "10 Credits"}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/[0.08] bg-[#080D18] p-4">
                            <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                              Panel Duration
                            </p>
                            <p className="mt-1 font-display text-lg font-extrabold text-[#F8FAFC]">
                              {specs.durationLabel ?? "120 Months / 10 Years"}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-[#FF7A24]/30 bg-[#080D18] p-4">
                            <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                              Panel Price
                            </p>
                            <p className="mt-1 font-display text-lg font-extrabold text-[#FF7A24]">
                              {specs.priceDisplay ?? "$300.00"}
                            </p>
                          </div>
                        </div>
                      )}

                      {panelFeatures.length > 0 && (
                        <ul className="grid gap-2.5 text-xs text-[#F8FAFC]/90 sm:grid-cols-2">
                          {panelFeatures.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                          href={
                            primaryPkg
                              ? `/order?product=${panel.slug}&package=${primaryPkg.id}`
                              : `/order?product=${panel.slug}`
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D]"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Order Reseller Panel ({specs?.priceDisplay ?? "$300.00"})
                        </Link>
                        <Link
                          href={`/panels/${panel.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D18] px-5 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
                        >
                          Full Panel Specifications
                          <ArrowRight className="h-4 w-4 text-[#FF7A24]" />
                        </Link>
                        {isFreeTestSupported(panel.slug, panel.availabilityStatus) && (
                          <Link
                            href={`/order?product=${panel.slug}&requestType=FREE_TEST`}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                          >
                            Request Panel Free Test
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Visual Reseller Control Dashboard Art */}
                    <div className="lg:col-span-5">
                      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#080D18] shadow-card">
                        <Image
                          src={panel.logoUrl ?? "/images/iptv-entertainment-dashboard.webp"}
                          alt={panel.name}
                          width={900}
                          height={620}
                          className="h-72 w-full object-cover"
                        />
                        <div className="border-t border-white/[0.08] p-4">
                          <p className="text-xs font-semibold text-[#F8FAFC]">
                            Wholesale Panel Management · Instant WhatsApp Onboarding
                          </p>
                          <p className="mt-1 text-[11px] text-[#94A3B8]">
                            10 non-expiring wholesale credits valid across 120 Months (10 Years).
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ABOUT EUROSTREAM — VISUAL ARCHITECTURE OVERVIEW */}
      <section id="about" className="cv-auto border-b border-white/[0.08] bg-[#0B1120] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                About EuroStream
              </p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                European Multi-Screen Streaming &amp; Reseller Architecture
              </h2>
              <p className="text-base leading-relaxed text-[#94A3B8]">
                EuroStream pairs reliable multi-device client subscriptions with practical European network guidance and streamlined WhatsApp onboarding. Viewers choose 3, 6, or 12-month coverage across 1 to 4 simultaneous devices, while partners deploy wholesale 10-credit panels built for long-term scalability.
              </p>

              {/* Editorial Visual Stack */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
                  <Image
                    src="/images/home/tv-phone-tablet.webp"
                    alt="EuroStream playing across Smart TV, phone, and tablet"
                    width={520}
                    height={320}
                    className="h-36 w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
                  <Image
                    src="/images/family-tv-w800.webp"
                    alt="European household watching 4K content on Smart TV"
                    width={520}
                    height={320}
                    className="h-36 w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  title: "For Households & Viewers",
                  body: "Flexible 3, 6, and 12-month subscriptions supporting 1, 2, 3, or 4 concurrent connections across Smart TVs, phones, and tablets.",
                },
                {
                  title: "For Reseller Partners",
                  body: "Wholesale 10-Credit Server Panel ($300.00) with 120 months (10 years) panel duration and standard Xtream Codes + M3U provisioning.",
                },
                {
                  title: "Official Player Support",
                  body: "Compatible with major Smart TV and set-top player releases including TiviMate, IBO Player Pro, Smart IPTV, and IPTV Smarters Pro.",
                },
                {
                  title: "Direct WhatsApp Assistance",
                  body: "Every order generates a tracked ES-* reference while opening an instant WhatsApp conversation for test verification or onboarding.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5"
                >
                  <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURES & STREAMING ARCHITECTURE */}
      <section id="features" className="cv-auto border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Features &amp; Streaming Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Codec Efficiency, 50fps Cadence &amp; European IXP Routing
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Explore how EuroStream delivers smooth Ultra HD streams and consistent EPG timing across European broadband networks.
              </p>
            </div>
            <Link
              href="/features"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
            >
              Inspect Technical Features
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A24]" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOMEPAGE_FEATURES_SUMMARY.map((feat) => (
              <div
                key={feat.title}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#080D18]">
                  <Image
                    src={feat.image}
                    alt={feat.imageAlt}
                    width={640}
                    height={400}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF944D]">
                      {feat.subtitle}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#F8FAFC]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {feat.description}
                    </p>
                  </div>
                  <Link
                    href={feat.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7A24] hover:underline"
                  >
                    {feat.anchorLabel}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DEVICE COMPATIBILITY VISUAL DIRECTORY */}
      <section id="devices" className="cv-auto border-b border-white/[0.08] bg-[#0B1120] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Device Compatibility
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Engineered for 18 Smart TVs, Streaming Boxes &amp; Mobiles
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Every subscription works across leading televisions, set-top boxes, desktops, and mobile phones via official player apps. Select any platform to inspect hardware setup requirements.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/devices"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
              >
                <Tv className="h-3.5 w-3.5 text-[#FF7A24]" />
                All Devices Directory
              </Link>
              <Link
                href="/apps"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
              >
                <Cpu className="h-3.5 w-3.5 text-[#FF7A24]" />
                Supported Apps
              </Link>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {DEVICE_GALLERY.map((dev) => (
              <Link
                key={dev.name}
                href={dev.slug}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111827] p-4 transition hover:-translate-y-0.5 hover:border-[#FF7A24]/50 hover:bg-[#172033]"
              >
                <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-[#080D18] p-2.5">
                  <Image
                    src={dev.src}
                    alt={`${dev.name} EuroStream streaming setup`}
                    width={160}
                    height={110}
                    className="max-h-24 w-auto object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-[#F8FAFC] group-hover:text-[#FF7A24]">
                    {dev.name}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#94A3B8] group-hover:text-[#FF7A24]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ILLUSTRATED SETUP GUIDES & TROUBLESHOOTING */}
      <section id="guides" className="cv-auto border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Setup Tutorials &amp; Help Runbooks
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Step-by-Step Smart TV Configuration &amp; Network Guides
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Walk through QR-code activation, EPG timezone synchronization, multi-room session management, and 4K buffering diagnostics.
              </p>
            </div>
            <Link
              href="/guides"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
            >
              Browse All Guides
              <ArrowRight className="h-3.5 w-3.5 text-[#FF7A24]" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HOMEPAGE_TUTORIAL_CARDS.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/50"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#080D18]">
                  <Image
                    src={guide.image}
                    alt={guide.imageAlt}
                    width={640}
                    height={400}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-lg border border-white/15 bg-[#080D18]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FF944D] backdrop-blur">
                    {guide.readTime}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#F8FAFC] group-hover:text-[#FF7A24]">
                      {guide.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {guide.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7A24]">
                    Read setup guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. EUROPEAN REGIONAL COVERAGE & CANONICAL LANGUAGE HUBS */}
      <section id="regions" className="cv-auto border-b border-white/[0.08] bg-[#0B1120] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                European Coverage
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                8 Canonical European Language Hubs &amp; 16 Local Markets
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Consolidated zero-duplicate architecture: each of our 8 core European languages anchors a dedicated regional guide tree for faster Google indexing alongside coverage across all 16 EU markets.
              </p>
            </div>
            <Link
              href="/countries"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/50"
            >
              <Globe className="h-3.5 w-3.5 text-[#FF7A24]" />
              All 16 Countries Directory
            </Link>
          </div>

          {/* 8 Canonical Primary Hubs with Country Photography */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {canonicalCountries.map((country) => {
              const kwTotal = kwCountMap.get(country.code) ?? 0;
              const heroImg = getCountryHeroImage(country.code);
              return (
                <Link
                  key={country.code}
                  href={`/${country.code}/${country.primaryLanguageCode}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/50"
                >
                  <div className="relative h-32 w-full overflow-hidden bg-[#080D18]">
                    <Image
                      src={heroImg}
                      alt={`EuroStream ${country.name} 4K streaming coverage`}
                      width={520}
                      height={260}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 rounded-md border border-white/15 bg-[#080D18]/85 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF944D]">
                      {country.code}/{country.primaryLanguageCode} Canonical
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#F8FAFC] group-hover:text-[#FF7A24]">
                          {country.name} ({country.nativeName})
                        </h3>
                        <span className="text-[11px] font-semibold text-[#94A3B8]">
                          {country.currency}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                        ISPs: {country.majorIsps.slice(0, 2).join(", ")}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-[#FF944D]">
                      <span>{kwTotal} tracked keywords</span>
                      <span>Explore Hub →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Additional European Markets Coverage Bar */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
              Additional European Markets Supported:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {additionalCountries.map((country) => (
                <Link
                  key={country.code}
                  href={`/${country.code}/${country.primaryLanguageCode}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D18] px-3 py-1.5 text-xs text-[#F8FAFC] transition hover:border-[#FF7A24]/40 hover:text-[#FF7A24]"
                >
                  <span className="font-semibold">{country.name}</span>
                  <span className="text-[11px] text-[#94A3B8]">
                    ({country.majorIsps[0]})
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* 8 Localized Commercial Reseller Landing Pages */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                  Localized Reseller Panel Landing Pages ({SUPPORTED_LANGUAGES.length} Languages)
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Direct regional reseller pages linked with verified European pricing and local peering notes.
                </p>
              </div>
              <Link
                href="/panels"
                className="text-xs font-semibold text-[#FF7A24] hover:underline"
              >
                Inspect All Reseller Resources →
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {RESELLER_LANDING_PAGES.map((r) => (
                <Link
                  key={r.path}
                  href={r.path}
                  className="rounded-xl border border-white/[0.08] bg-[#080D18] p-3.5 text-xs transition hover:border-[#FF7A24]/40"
                >
                  <p className="font-semibold text-[#F8FAFC]">
                    {r.h1.split("—")[0].trim()}
                  </p>
                  <p className="mt-1 text-[11px] text-[#FF944D]">
                    {r.hreflang} · {r.path}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section id="faq" className="cv-auto border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Subscriptions, Reseller Panels &amp; WhatsApp Ordering FAQ
              </h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#FF7A24] hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              View All FAQs →
            </Link>
          </div>

          <FaqAccordion items={HOMEPAGE_FAQS} />
        </div>
      </section>

      {/* 11. CUSTOMER SUPPORT & WHATSAPP CHANNELS */}
      <section id="support" className="cv-auto border-b border-white/[0.08] bg-[#0B1120] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 rounded-3xl border border-white/[0.08] bg-[#111827] p-8 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Customer Support &amp; WhatsApp Desk
              </p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                Direct WhatsApp Coordination &amp; Email Assistance
              </h2>
              <p className="text-sm leading-relaxed text-[#94A3B8]">
                Whether requesting a Free Test on Samsung Smart TV or configuring a wholesale 10-Credit Reseller Panel, our support desk guides setup directly over WhatsApp without complex billing hurdles.
              </p>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080D18]">
                <Image
                  src="/images/support-team.webp"
                  alt="EuroStream customer onboarding and technical support specialist"
                  width={680}
                  height={380}
                  className="h-44 w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/contact"
                  className="rounded-xl border border-white/10 bg-[#080D18] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
                >
                  Open Inquiry Form (/contact)
                </Link>
                <Link
                  href="/support"
                  className="rounded-xl border border-white/10 bg-[#080D18] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
                >
                  Support Center (/support)
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-[#080D18] p-6">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-[#F8FAFC]">
                    WhatsApp Orders &amp; Free Tests
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    Submit client subscriptions, reseller orders, or Free Test requests directly with generated order tracking.
                  </p>
                  <p className="mt-3 font-mono text-sm font-bold text-emerald-300">
                    +212 625-218443
                  </p>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${WHATSAPP_DESTINATION_PHONE}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#080D18] transition hover:bg-emerald-400"
                  >
                    Chat on WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href="/order"
                    className="text-center text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]"
                  >
                    Or configure full order on /order →
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#080D18] p-6">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF7A24]/15 text-[#FF7A24]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-[#F8FAFC]">
                    Dedicated Partner &amp; Technical Email
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                    For reseller inquiries, EPG XMLTV formatting questions, or existing ES-* tracking lookups.
                  </p>
                  <p className="mt-3 font-mono text-sm font-bold text-[#F8FAFC]">
                    support@eurostream.eu
                  </p>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-xs font-bold text-[#F8FAFC] transition hover:border-[#FF7A24]"
                  >
                    Track Order Reference (/dashboard)
                  </Link>
                  <Link
                    href="/about"
                    className="text-center text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]"
                  >
                    Read About EuroStream →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. EXPLORE EUROSTREAM (SITE-WIDE INTERNAL LINK HUB) */}
      <section id="explore" className="cv-auto border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
                Site-Wide Navigation &amp; Discovery
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Explore EuroStream — All Important Pages ({totalExploreLinks} Direct Guides)
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Browse every commercial plan, reseller hub, device setup manual, streaming technology article, and regional directory from this central map.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111827] px-4 py-2 text-xs font-semibold text-[#94A3B8]">
              <Compass className="h-3.5 w-3.5 text-[#FF7A24]" />
              Zero Duplicate Index · Clean Canonical Structure
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {EXPLORE_LINK_CATEGORIES.map((group) => (
              <div
                key={group.category}
                className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#111827] p-6"
              >
                <div className="border-b border-white/[0.08] pb-3.5">
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#F8FAFC]">
                    <BookOpen className="h-4 w-4 text-[#FF7A24]" />
                    {group.category}
                  </h3>
                  <p className="mt-1 text-xs text-[#94A3B8]">{group.description}</p>
                </div>

                <ul className="mt-4 space-y-3.5">
                  {group.items.map((item) => (
                    <li key={`${group.category}-${item.href}`}>
                      <Link
                        href={item.href}
                        className="group block rounded-xl border border-transparent p-2 -mx-2 transition hover:border-white/[0.08] hover:bg-[#080D18]"
                      >
                        <p className="flex items-center justify-between gap-2 text-xs font-semibold text-[#F8FAFC] group-hover:text-[#FF7A24]">
                          <span>{item.anchor}</span>
                          <ArrowRight className="h-3 w-3 shrink-0 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#94A3B8]">
                          {item.summary}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CINEMATIC CTA */}
      <section id="cta" className="cv-auto relative overflow-hidden py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/images/home-cinema.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D18] via-[#080D18]/85 to-[#080D18]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#FF7A24]/35 bg-gradient-to-r from-[#172033]/95 via-[#111827]/95 to-[#172033]/95 p-8 text-center backdrop-blur sm:p-14">
            <div className="mx-auto max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3.5 py-1 text-xs font-bold text-[#FF944D]">
                <Zap className="h-3.5 w-3.5" />
                Ready to Activate on Smart TV, Apple TV or Reseller Panel
              </span>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Start Your European 4K Streaming Setup Today
              </h2>
              <p className="text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                Choose a 3, 6, or 12-month client subscription, claim your 10-Credit Reseller Panel, or request a Free Test directly via WhatsApp with our onboarding team.
              </p>
              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
                <Link
                  href="/order"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-7 py-3.5 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order or Test via WhatsApp
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#080D18] px-7 py-3.5 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]"
                >
                  Compare All Subscription Plans
                </Link>
                <Link
                  href="/panels/european-reseller-panel"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#080D18] px-7 py-3.5 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#FF7A24]" />
                  10-Credit Reseller Panel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
