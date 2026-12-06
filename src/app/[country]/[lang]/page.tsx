import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Globe, ShieldCheck, ShoppingBag, Tv } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import {
  getCountryByCode,
  getLanguageByCode,
  isValidCountryLanguageCombo,
} from "@/lib/europe-config";
import { COUNTRY_EDITORIAL } from "@/lib/seo/country-editorial";
import { LOCALE_STRINGS } from "@/lib/seo/locales";
import { findResellerLanding, RESELLER_LANDING_PAGES } from "@/lib/seo/reseller-landing-config";
import { withFocusKeywordH1 } from "@/lib/seo/focus-keyword";
import { getCountryHeroImage, IPTV_PLAYER_LOGOS } from "@/lib/media-assets";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

interface PageProps {
  params: Promise<{ country: string; lang: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { country: countryParam, lang: langParam } = await params;

  const resellerLanding = findResellerLanding(countryParam, langParam);
  if (resellerLanding) {
    const languages: Record<string, string> = {
      "x-default": `${SITE_URL}/en/iptv-reseller-panel`,
    };
    for (const r of RESELLER_LANDING_PAGES) {
      languages[r.hreflang] = `${SITE_URL}${r.path}`;
    }
    const canonical = `${SITE_URL}${resellerLanding.path}`;
    const heroImg = getCountryHeroImage(resellerLanding.countryCode);
    return {
      title: resellerLanding.title,
      description: resellerLanding.metaDescription,
      alternates: { canonical, languages },
      openGraph: {
        title: resellerLanding.title,
        description: resellerLanding.metaDescription,
        url: canonical,
        images: [{ url: `${SITE_URL}${heroImg}`, width: 1200, height: 630 }],
      },
      twitter: {
        card: "summary_large_image",
        title: resellerLanding.title,
        description: resellerLanding.metaDescription,
        images: [`${SITE_URL}${heroImg}`],
      },
    };
  }

  if (!isValidCountryLanguageCombo(countryParam, langParam)) {
    return { title: "Not Found", robots: { index: false, follow: false } };
  }
  const country = getCountryByCode(countryParam)!;
  const language = getLanguageByCode(langParam)!;
  const heroImg = getCountryHeroImage(country.code);

  const CANONICAL_COUNTRY_FOR_LANG: Record<string, string> = {
    de: "de",
    fr: "fr",
    es: "es",
    it: "it",
    en: "gb",
    nl: "nl",
    pt: "pt",
    pl: "pl",
  };
  const canonicalCountryCode = CANONICAL_COUNTRY_FOR_LANG[language.code] ?? "gb";
  const isCanonicalHub = country.code === canonicalCountryCode;
  const canonical = `${SITE_URL}/${canonicalCountryCode}/${language.code}`;

  const languages: Record<string, string> = {
    "x-default": `${SITE_URL}/gb/en`,
    "de-DE": `${SITE_URL}/de/de`,
    "fr-FR": `${SITE_URL}/fr/fr`,
    "es-ES": `${SITE_URL}/es/es`,
    "it-IT": `${SITE_URL}/it/it`,
    "en-GB": `${SITE_URL}/gb/en`,
    "nl-NL": `${SITE_URL}/nl/nl`,
    "pt-PT": `${SITE_URL}/pt/pt`,
    "pl-PL": `${SITE_URL}/pl/pl`,
  };

  return {
    title: `IPTV Reseller & Guides ${country.name} (${language.nativeName}) | EuroStream`,
    description: `Explore reseller panels, Smart TV compatibility, ISP optimization (${country.majorIsps[0]}), and setup guides for ${country.name}.`,
    alternates: { canonical, languages },
    robots: { index: isCanonicalHub, follow: true },
    openGraph: {
      title: `EuroStream ${country.name} (${language.nativeName})`,
      description: country.localContext,
      url: canonical,
      locale: `${language.code}_${country.code.toUpperCase()}`,
      images: [{ url: `${SITE_URL}${heroImg}`, width: 1200, height: 630 }],
    },
  };
}

export default async function CountryOrResellerPage({ params }: PageProps) {
  const { country: countryParam, lang: langParam } = await params;

  await ensureDbReady();

  // Branch 1: Localized Reseller Commercial Landing Page (/de/iptv-reseller-panel, etc.)
  const reseller = findResellerLanding(countryParam, langParam);
  if (reseller) {
    const country = getCountryByCode(reseller.countryCode)!;
    const editorial = COUNTRY_EDITORIAL[country.code];
    const heroImg = getCountryHeroImage(country.code);
    const [products, marketKeywords, guides] = await Promise.all([
      prisma.resellerProduct.findMany({
        where: { availabilityStatus: "ACTIVE" },
        orderBy: { sortOrder: "asc" },
        include: { packages: { orderBy: { sortOrder: "asc" } } },
      }),
      prisma.keyword.findMany({
        where: {
          countryCode: country.code,
          languageCode: reseller.languageCode,
          researchSource: "dataforseo_google_ads_live",
        },
        orderBy: { searchVolume: "desc" },
        take: 8,
      }),
      prisma.seoPage.findMany({
        where: {
          countryCode: country.code,
          languageCode: reseller.languageCode,
          status: "PUBLISHED",
          noindex: false,
        },
        orderBy: { qualityScore: "desc" },
        take: 6,
        select: { id: true, fullPath: true, h1: true, pageType: true },
      }),
    ]);

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: country.name, item: `${SITE_URL}/${country.code}/${reseller.languageCode}` },
        { "@type": "ListItem", position: 3, name: reseller.h1, item: `${SITE_URL}${reseller.path}` },
      ],
    };

    const primaryKw = marketKeywords[0];
    const secondaryKws = marketKeywords.slice(1, 8);

    return (
      <div className="bg-[#080D18] py-14 text-[#F8FAFC]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-[#94A3B8]">
            <Link href="/" className="hover:text-[#F8FAFC]">Home</Link>
            <span className="mx-2">/</span>
            <Link href={`/${country.code}/${reseller.languageCode}`} className="hover:text-[#F8FAFC]">
              {country.name}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#F8FAFC]">{reseller.h1}</span>
          </nav>

          <section className="grid items-center gap-8 rounded-3xl border border-white/[0.08] bg-[#111827] p-8 sm:p-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-semibold text-[#FF944D]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {country.name} · {reseller.hreflang}
                </span>
                {primaryKw && (
                  <span className="rounded-full border border-white/10 bg-[#080D18] px-3 py-1 text-xs text-[#94A3B8]">
                    Focus: {primaryKw.keyword}
                    {primaryKw.searchVolume !== null ? ` (${primaryKw.searchVolume.toLocaleString()}/mo)` : ""}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
                {withFocusKeywordH1(reseller.h1)}
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-[#94A3B8]">{reseller.intro}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/panels"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3 text-sm font-bold text-[#080D18] hover:bg-[#FF944D]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {reseller.ctaLabel}
                </Link>
                <Link
                  href="/order"
                  className="rounded-xl border border-white/10 bg-[#080D18] px-6 py-3 text-sm font-semibold text-[#F8FAFC] hover:border-white/25"
                >
                  Request Panel Order
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080D18]">
                <Image
                  src={heroImg}
                  alt={reseller.h1}
                  width={900}
                  height={520}
                  className="h-60 w-full object-cover"
                  priority
                />
              </div>
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{reseller.h2Model}</h2>
              <p className="text-sm leading-relaxed text-[#94A3B8]">{reseller.modelBody}</p>
            </div>
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{reseller.h2Compatibility}</h2>
              <p className="text-sm leading-relaxed text-[#94A3B8]">{reseller.compatBody}</p>
              <p className="text-xs text-[#94A3B8]">
                <strong className="text-[#F8FAFC]">IXP:</strong> {editorial?.ixpName} · <strong className="text-[#F8FAFC]">ISPs:</strong> {country.majorIsps.join(", ")}
              </p>
            </div>
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{reseller.h2Compliance}</h2>
              <p className="text-sm leading-relaxed text-[#94A3B8]">{reseller.complianceBody}</p>
              <p className="text-xs text-[#94A3B8]">
                <strong className="text-[#F8FAFC]">Payments:</strong> {editorial?.paymentMethods.join(", ")}
              </p>
            </div>
          </div>

          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold">
              Reseller Panels Available for {country.name}
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#111827] p-6"
                >
                  <div>
                    <div className="mb-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080D18]">
                      <Image
                        src={prod.logoUrl}
                        alt={prod.name}
                        width={600}
                        height={340}
                        className="h-40 w-full object-cover"
                      />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{prod.name}</h3>
                    <p className="mt-1 text-xs text-[#FF7A24]">
                      Provider: {prod.providerName ?? "Admin Placeholder (/admin)"}
                    </p>
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#94A3B8]">
                      {prod.description}
                    </p>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Link
                      href={`/panels/${prod.slug}`}
                      className="flex-1 rounded-xl border border-white/10 bg-[#080D18] py-2.5 text-center text-xs font-semibold text-[#F8FAFC] hover:border-white/25"
                    >
                      Specs
                    </Link>
                    <Link
                      href={`/order?product=${prod.slug}`}
                      className="flex-1 rounded-xl bg-[#FF7A24] py-2.5 text-center text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                    >
                      Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
              Compatible Apps:
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {IPTV_PLAYER_LOGOS.map((app) => (
                <div key={app.name} className="flex items-center gap-2">
                  <Image
                    src={app.src}
                    alt={app.name}
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-md object-cover"
                  />
                  <span className="text-xs font-semibold text-[#F8FAFC]">{app.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {secondaryKws.length > 0 && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                  Researched {country.name} Market Keywords
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {secondaryKws.map((k) => (
                    <span
                      key={k.id}
                      className="rounded-lg border border-white/10 bg-[#080D18] px-3 py-1 text-xs text-[#94A3B8]"
                    >
                      {k.keyword}
                      {k.searchVolume !== null ? ` · ${k.searchVolume.toLocaleString()}/mo` : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                Localized Guides &amp; Internal Links ({country.name})
              </h2>
              <ul className="mt-4 space-y-2 text-xs">
                {guides.map((g) => (
                  <li key={g.id}>
                    <Link
                      href={g.fullPath}
                      className="flex items-center gap-1.5 text-[#FF944D] hover:underline"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{g.h1}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Branch 2: Country + Language Hub (/de/de, /fr/fr, /gb/en, etc.)
  if (!isValidCountryLanguageCombo(countryParam, langParam)) {
    notFound();
  }

  const country = getCountryByCode(countryParam)!;
  const language = getLanguageByCode(langParam)!;
  const editorial = COUNTRY_EDITORIAL[country.code];
  const locale = LOCALE_STRINGS[language.code];
  const heroImg = getCountryHeroImage(country.code);

  const [countryPublishedPages, fallbackLanguagePages, matchingReseller] = await Promise.all([
    prisma.seoPage.findMany({
      where: {
        countryCode: country.code,
        languageCode: language.code,
        status: "PUBLISHED",
        noindex: false,
      },
      select: {
        id: true,
        fullPath: true,
        h1: true,
        pageType: true,
        metaDescription: true,
        targetKeywordText: true,
        qualityScore: true,
      },
      orderBy: [{ pageType: "asc" }, { qualityScore: "desc" }],
    }),
    prisma.seoPage.findMany({
      where: {
        languageCode: language.code,
        status: "PUBLISHED",
        noindex: false,
      },
      select: {
        id: true,
        fullPath: true,
        h1: true,
        pageType: true,
        metaDescription: true,
        targetKeywordText: true,
        qualityScore: true,
      },
      orderBy: [{ pageType: "asc" }, { qualityScore: "desc" }],
    }),
    Promise.resolve(
      RESELLER_LANDING_PAGES.find(
        (r) => r.countryCode === country.code || r.languageCode === language.code
      )
    ),
  ]);
  const publishedPages = countryPublishedPages.length > 0 ? countryPublishedPages : fallbackLanguagePages;

  const grouped = new Map<string, typeof publishedPages>();
  for (const p of publishedPages) {
    const arr = grouped.get(p.pageType) ?? [];
    arr.push(p);
    grouped.set(p.pageType, arr);
  }

  const hubBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale.homeLabel, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "European Markets", item: `${SITE_URL}/countries` },
      {
        "@type": "ListItem",
        position: 3,
        name: `${country.name} (${language.nativeName})`,
        item: `${SITE_URL}/${country.code}/${language.code}`,
      },
    ],
  };

  return (
    <div className="bg-[#080D18] py-14 text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubBreadcrumb) }}
      />
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#94A3B8]">
          <Link href="/" className="hover:text-[#F8FAFC]">{locale.homeLabel}</Link>
          <span className="mx-2">/</span>
          <Link href="/countries" className="hover:text-[#F8FAFC]">European Markets</Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-[#F8FAFC]">{country.name} ({language.nativeName})</span>
        </nav>

        <div className="rounded-3xl border border-white/[0.08] bg-[#111827] p-8 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-semibold text-[#FF944D]">
                  <Globe className="h-3.5 w-3.5" />
                  {locale.rightsBadge} · {country.currency}
                </span>
                <div className="flex gap-2">
                  {country.supportedLanguages.map((l) => (
                    <Link
                      key={l}
                      href={`/${country.code}/${l}`}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold uppercase ${
                        l === language.code
                          ? "bg-[#FF7A24] text-[#080D18]"
                          : "border border-white/10 bg-[#080D18] text-[#94A3B8] hover:text-[#F8FAFC]"
                      }`}
                    >
                      {l}
                    </Link>
                  ))}
                </div>
              </div>

              <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
                European 4K Streaming — EuroStream {country.nativeName} ({language.nativeName})
              </h1>
              <p className="text-base text-[#94A3B8]">{country.localContext}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/panels"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                >
                  <Tv className="h-4 w-4" />
                  Explore Reseller Panels
                </Link>
                {matchingReseller && (
                  <Link
                    href={matchingReseller.path}
                    className="rounded-xl border border-white/10 bg-[#080D18] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
                  >
                    {matchingReseller.h1.split("—")[0]} →
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080D18]">
                <Image
                  src={heroImg}
                  alt={`EuroStream ${country.name} streaming guide`}
                  width={900}
                  height={520}
                  className="h-56 w-full object-cover"
                  priority
                />
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#080D18] p-4">
              <p className="text-[#94A3B8]">Regional IXP Peering</p>
              <p className="mt-1 font-semibold text-[#F8FAFC]">{editorial?.ixpName} ({editorial?.ixpCities})</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#080D18] p-4">
              <p className="text-[#94A3B8]">Supported ISPs</p>
              <p className="mt-1 font-semibold text-[#F8FAFC]">{country.majorIsps.join(", ")}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#080D18] p-4">
              <p className="text-[#94A3B8]">Payments &amp; Regulator</p>
              <p className="mt-1 font-semibold text-[#F8FAFC]">
                {editorial?.paymentMethods.slice(0, 2).join(", ")} · {editorial?.regulatorName}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {Array.from(grouped.entries()).map(([pageType, items]) => (
            <section key={pageType}>
              <h2 className="border-b border-white/[0.08] pb-2 font-display text-xl font-bold text-[#F8FAFC]">
                {pageType.replace(/_/g, " ")} ({items.length})
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={item.fullPath}
                    className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5 transition hover:border-[#FF7A24]/40"
                  >
                    <h3 className="line-clamp-2 text-sm font-bold text-[#F8FAFC]">{item.h1}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#94A3B8]">{item.metaDescription}</p>
                    <span className="mt-2.5 inline-block text-[11px] font-semibold text-[#FF7A24]">
                      Focus: {item.targetKeywordText} →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
