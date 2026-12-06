import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, Globe, HelpCircle, ShoppingBag, ShieldCheck, Tv } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import { withFocusKeywordH1 } from "@/lib/seo/focus-keyword";
import { FaqAccordion } from "@/components/FaqAccordion";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await ensureDbReady();
  const product = await prisma.resellerProduct.findUnique({ where: { slug } });
  if (!product) return { title: "Panel Not Found", robots: { index: false, follow: false } };

  const isActive = product.availabilityStatus === "ACTIVE";

  return {
    title: `${product.name} — Credits, Features & Compatibility | EuroStream`,
    description: product.description.slice(0, 158),
    alternates: { canonical: `${SITE_URL}/panels/${product.slug}` },
    robots: isActive ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${product.name} | EuroStream`,
      description: product.description.slice(0, 158),
      url: `${SITE_URL}/panels/${product.slug}`,
      images: [{ url: product.logoUrl, alt: product.name }],
    },
  };
}

export default async function PanelDetailPage({ params }: Props) {
  const { slug } = await params;
  await ensureDbReady();

  const product = await prisma.resellerProduct.findUnique({
    where: { slug },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });

  if (!product) notFound();

  const features = (product.features as unknown as string[]) ?? [];
  const supportedServices = (product.supportedServices as unknown as string[]) ?? [];
  const compatibility = (product.compatibility as unknown as string[]) ?? [];
  const faqs = (product.faqs as unknown as Array<{ question: string; answer: string }>) ?? [];
  const targetMarkets = (product.targetMarkets as unknown as string[]) ?? [];

  const configuredOffers = product.packages
    .filter((pk) => pk.priceAmount !== null)
    .map((pk) => ({
      "@type": "Offer",
      name: pk.name,
      price: pk.priceAmount,
      priceCurrency: pk.currency,
      availability: pk.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/order?product=${product.slug}&package=${pk.id}`,
    }));

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: `${SITE_URL}${product.logoUrl}`,
    brand: {
      "@type": "Brand",
      name: product.providerName ?? "EuroStream",
    },
    ...(configuredOffers.length > 0 ? { offers: configuredOffers } : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Reseller Panels", item: `${SITE_URL}/panels` },
      { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_URL}/panels/${product.slug}` },
    ],
  };

  const faqSchema = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <div className="bg-[#080D18] py-14 text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-[#94A3B8]">
          <Link href="/" className="hover:text-[#F8FAFC]">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/panels" className="hover:text-[#F8FAFC]">Reseller Panels</Link>
          <span className="mx-2">/</span>
          <span className="text-[#F8FAFC]">{product.name}</span>
        </nav>

        {/* Product Hero */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                  product.availabilityStatus === "ACTIVE"
                    ? "bg-emeraldAccent-500/20 text-emeraldAccent-400"
                    : "border border-[#FF7A24]/30 bg-[#FF7A24]/15 text-[#FF944D]"
                }`}
              >
                {product.availabilityStatus === "ACTIVE"
                  ? "Active Wholesale Product"
                  : "Admin Placeholder — Configure in /admin"}
              </span>
              <span className="rounded-full border border-white/10 bg-[#111827] px-3 py-1 text-xs text-[#94A3B8]">
                {product.setupFeeLabel}
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {withFocusKeywordH1(product.name)}
            </h1>
            <p className="text-sm font-semibold text-[#FF7A24]">
              Provider: {product.providerName ?? "Pending Administrator Input (/admin)"}
            </p>
            <p className="text-base leading-relaxed text-[#94A3B8]">
              {product.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/order?product=${product.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3.5 text-sm font-bold text-[#080D18] shadow-accent hover:bg-[#FF944D]"
              >
                <ShoppingBag className="h-4 w-4" />
                Order This Panel
              </Link>
              <Link
                href="/contact#whatsapp"
                className="rounded-xl border border-white/10 bg-[#111827] px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] hover:border-white/25"
              >
                Ask Sales / Request Test
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src={product.logoUrl}
                alt={product.name}
                width={1200}
                height={630}
                className="h-auto w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        {/* Available Packages & Credits */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Available Packages &amp; Credits</h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              {product.creditsLabel} · Credits expire:{" "}
              {product.creditsExpire ? "Per provider policy" : "Non-expiring balance"}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {product.packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 ${
                  pkg.isPopular
                    ? "border-[#FF7A24]/50 bg-[#172033] shadow-card"
                    : "border-white/[0.08] bg-[#111827]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{pkg.name}</h3>
                    {pkg.isPopular && (
                      <span className="rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF944D]">
                        Recommended
                      </span>
                    )}
                  </div>

                  <p className="mt-4 font-display text-3xl font-extrabold text-[#FF7A24]">
                    {pkg.priceAmount !== null
                      ? `${pkg.currency === "USD" ? "$" : `${pkg.currency} `}${pkg.priceAmount.toFixed(2)}`
                      : "Admin Price Pending"}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    Credits:{" "}
                    <strong className="text-[#F8FAFC]">
                      {pkg.credits !== null ? `${pkg.credits} Credits` : "Set in /admin"}
                    </strong>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">{pkg.billingNote}</p>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/order?product=${product.slug}&package=${pkg.id}`}
                    className="block w-full rounded-xl bg-[#FF7A24] px-4 py-2.5 text-center text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                  >
                    {pkg.inStock ? "Request This Package" : "Currently Unavailable"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features, Services & Compatibility */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-[#FF7A24]" />
              Panel Capabilities
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
                  <span className="text-[#F8FAFC]/90">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Tv className="h-5 w-5 text-[#FF7A24]" />
              Supported IPTV Apps &amp; Devices
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#94A3B8]">
              {compatibility.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emeraldAccent-400" />
                  <span className="text-[#F8FAFC]/90">{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Globe className="h-5 w-5 text-[#FF7A24]" />
              Supported Services &amp; Markets
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[#94A3B8]">
              {supportedServices.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
                  <span className="text-[#F8FAFC]/90">{s}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {targetMarkets.map((code) => (
                <span
                  key={code}
                  className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-0.5 text-xs font-semibold uppercase text-[#94A3B8]"
                >
                  {code}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Product FAQs */}
        {faqs.length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <HelpCircle className="h-6 w-6 text-[#FF7A24]" />
              Panel FAQ
            </h2>
            <FaqAccordion items={faqs} />
          </section>
        )}
      </div>
    </div>
  );
}
