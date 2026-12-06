import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Globe, ShieldCheck, ArrowRight, HelpCircle } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import { getCountryByCode, getLanguageByCode } from "@/lib/europe-config";
import { LOCALE_STRINGS } from "@/lib/seo/locales";
import { withFocusKeywordH1 } from "@/lib/seo/focus-keyword";
import {
  InternalLinkInput,
  PageFaqInput,
  PageSectionInput,
} from "@/lib/seo/quality-and-duplicates";
import { FaqAccordion } from "@/components/FaqAccordion";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

interface PageProps {
  params: Promise<{
    country: string;
    lang: string;
    category: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { country, lang, category, slug } = await params;
  const fullPath = `/${country}/${lang}/${category}/${slug}`;

  await ensureDbReady();
  const page = await prisma.seoPage.findUnique({
    where: { fullPath },
    select: {
      title: true,
      metaDescription: true,
      canonicalUrl: true,
      hreflangGroup: true,
      countryCode: true,
      languageCode: true,
      noindex: true,
      status: true,
      heroImageUrl: true,
      heroImageAlt: true,
    },
  });

  if (!page) {
    return { title: "Page Not Found", robots: { index: false, follow: false } };
  }

  const siblings = await prisma.seoPage.findMany({
    where: {
      hreflangGroup: page.hreflangGroup,
      noindex: false,
    },
    select: {
      countryCode: true,
      languageCode: true,
      fullPath: true,
    },
  });

  const languages: Record<string, string> = {};
  for (const sib of siblings) {
    languages[`${sib.languageCode}-${sib.countryCode.toUpperCase()}`] = `${SITE_URL}${sib.fullPath}`;
    if (sib.countryCode === "gb" && sib.languageCode === "en") {
      languages["x-default"] = `${SITE_URL}${sib.fullPath}`;
    }
  }
  if (!languages["x-default"]) {
    languages["x-default"] = page.canonicalUrl;
  }

  const shouldIndex = !page.noindex && (page.status === "PUBLISHED" || page.status === "APPROVED");

  return {
    title: page.title,
    description: page.metaDescription,
    alternates: {
      canonical: page.canonicalUrl,
      languages,
    },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
    },
    openGraph: {
      type: "article",
      title: page.title,
      description: page.metaDescription,
      url: page.canonicalUrl,
      locale: `${page.languageCode}_${page.countryCode.toUpperCase()}`,
      images: [{ url: `${SITE_URL}${page.heroImageUrl}`, alt: page.heroImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.metaDescription,
      images: [`${SITE_URL}${page.heroImageUrl}`],
    },
  };
}

export default async function SeoLandingPage({ params }: PageProps) {
  const { country: countryParam, lang: langParam, category, slug } = await params;
  const fullPath = `/${countryParam}/${langParam}/${category}/${slug}`;

  await ensureDbReady();
  const page = await prisma.seoPage.findUnique({
    where: { fullPath },
  });

  if (!page) {
    notFound();
  }

  const country = getCountryByCode(page.countryCode);
  const language = getLanguageByCode(page.languageCode);
  const locale = LOCALE_STRINGS[(language?.code ?? "en") as keyof typeof LOCALE_STRINGS];

  const sections = (page.sections as unknown as PageSectionInput[]) ?? [];
  const faqs = (page.faqs as unknown as PageFaqInput[]) ?? [];
  const internalLinks = (page.internalLinks as unknown as InternalLinkInput[]) ?? [];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale.homeLabel, item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: country?.name ?? page.countryCode.toUpperCase(),
        item: `${SITE_URL}/${page.countryCode}/${page.languageCode}`,
      },
      { "@type": "ListItem", position: 3, name: page.h1, item: page.canonicalUrl },
    ],
  };

  return (
    <article className="bg-[#080D18] text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(page.structuredData) }}
      />

      {/* Top Breadcrumb & Hero */}
      <section className="border-b border-white/[0.08] bg-[#080D18]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
            <Link href="/" className="hover:text-[#F8FAFC]">{locale.homeLabel}</Link>
            <span>/</span>
            <Link href={`/${page.countryCode}/${page.languageCode}`} className="hover:text-[#F8FAFC]">
              {country?.name ?? page.countryCode.toUpperCase()} ({language?.nativeName ?? page.languageCode})
            </Link>
            <span>/</span>
            <span className="capitalize text-[#94A3B8]">{category}</span>
            <span>/</span>
            <span className="truncate text-[#F8FAFC]">{page.h1}</span>
          </nav>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-semibold text-[#FF944D]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {locale.rightsBadge}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111827] px-3 py-1 text-xs font-medium text-[#94A3B8]">
                  <Globe className="h-3.5 w-3.5 text-[#FF7A24]" />
                  {country?.nativeName} · {language?.nativeName}
                </span>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl">
                {withFocusKeywordH1(page.h1)}
              </h1>

              <p className="text-base leading-relaxed text-[#94A3B8]">{page.intro}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/panels"
                  className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-sm font-bold text-[#080D18] hover:bg-[#FF944D]"
                >
                  Explore Reseller Panels
                </Link>
                <Link
                  href="/order"
                  className="rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:border-white/25"
                >
                  Request Panel Order
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
                <Image
                  src={page.heroImageUrl}
                  alt={page.heroImageAlt}
                  width={1200}
                  height={630}
                  className="h-auto w-full object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-10 lg:col-span-8">
          {sections.map((sec, idx) => (
            <section key={idx} className="space-y-4">
              {sec.level === "h2" ? (
                <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">{sec.heading}</h2>
              ) : (
                <h3 className="font-display text-xl font-bold text-[#F8FAFC]">{sec.heading}</h3>
              )}
              <p className="text-base leading-relaxed text-[#CBD5E1]">{sec.body}</p>

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5 text-sm text-[#CBD5E1]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#111827]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/[0.08] bg-[#172033] text-xs uppercase tracking-wider text-[#F8FAFC]">
                      <tr>
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="px-4 py-3 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#172033]/50">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-4 py-3 text-[#94A3B8] first:font-semibold first:text-[#F8FAFC]"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}

          {/* Visible FAQs matching FAQPage Schema */}
          {faqs.length > 0 && (
            <section className="space-y-5 border-t border-white/[0.08] pt-8">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-[#FF7A24]" />
                <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                  {locale.faqHeading(country?.nativeName ?? page.countryCode.toUpperCase())}
                </h2>
              </div>
              <FaqAccordion items={faqs} />
            </section>
          )}
        </div>

        {/* Sidebar: Internal Links, Reseller Store CTA & Technical Metadata */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[#FF7A24]/30 bg-[#172033] p-6 text-[#F8FAFC] shadow-card">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A24]">
              EuroStream Storefront
            </p>
            <h2 className="mt-2 font-display text-lg font-bold">
              Explore Reseller Panels &amp; Multi-Screen Plans
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Compare credit-based European reseller panels, check Smart TV player support, or submit an onboarding request.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/panels"
                className="inline-flex items-center justify-center rounded-xl bg-[#FF7A24] px-4 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
              >
                Explore Reseller Panels →
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#080D18] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-white/25"
              >
                Request Panel / Test Line
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              {locale.relatedHeading}
            </h2>
            <ul className="mt-4 space-y-3">
              {internalLinks.map((link, lIdx) => (
                <li key={lIdx}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#080D18] p-3 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#FF7A24]/40 hover:text-[#FF7A24]"
                  >
                    <span className="line-clamp-2 pr-2">{link.anchor}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] group-hover:text-[#FF7A24]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#111827] p-6 text-xs text-[#94A3B8]">
            <h3 className="font-display text-sm font-bold text-[#F8FAFC]">Page &amp; SEO Verification</h3>
            <div className="flex justify-between">
              <span>Target Market</span>
              <span className="font-semibold text-[#F8FAFC]">{country?.name} ({page.languageCode.toUpperCase()})</span>
            </div>
            {page.targetKeywordText && (
              <div className="flex justify-between gap-3">
                <span className="shrink-0">Focus Keyword</span>
                <span className="text-right font-semibold text-[#FF944D]">{page.targetKeywordText}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Word Count</span>
              <span className="font-semibold text-[#F8FAFC]">{page.wordCount} words</span>
            </div>
            <div className="flex justify-between">
              <span>SEO Quality Score</span>
              <span className="font-semibold text-emeraldAccent-400">{page.qualityScore} / 100</span>
            </div>
            <div className="flex justify-between">
              <span>Duplicate Check</span>
              <span className="font-semibold text-[#F8FAFC]">{page.duplicateStatus}</span>
            </div>
            <div className="flex justify-between">
              <span>Schema</span>
              <span className="font-semibold text-[#F8FAFC]">{page.schemaType}</span>
            </div>
            {Array.isArray(page.secondaryKeywords) && page.secondaryKeywords.length > 0 && (
              <div className="border-t border-white/[0.08] pt-2">
                <p className="mb-1.5 text-[11px] font-semibold text-[#94A3B8]">Related Cluster Terms</p>
                <div className="flex flex-wrap gap-1.5">
                  {(page.secondaryKeywords as unknown as string[]).slice(0, 6).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-white/[0.08] bg-[#080D18] px-2 py-0.5 text-[11px] text-[#94A3B8]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
