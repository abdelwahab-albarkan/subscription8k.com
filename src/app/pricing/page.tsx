import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, MessageCircle, ShieldCheck, ShoppingBag } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import { PricingInteractive } from "@/components/PricingInteractive";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Subscription Plans (3/6/12 Months) & Reseller Panel ($300) | EuroStream",
  description:
    "Client IPTV subscription plans for 1–4 accounts (3M from $39.99, 6M from $56.99, 12M from $79.99) plus 10-Credit (120 Months / 10 Years) Reseller Server Panel for $300.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Client Subscription Plans & Reseller Panel Pricing | EuroStream",
    description:
      "Compare 3, 6 & 12 Month 1–4 account IPTV plans ($39.99–$179.99) and our $300 10-Credit Reseller Server Panel.",
    images: [{ url: "/images/home/smart-tv-living-room.webp", width: 1200, height: 630 }],
  },
};

export default async function PricingPage() {
  await ensureDbReady();
  const products = await prisma.resellerProduct.findMany({
    where: { availabilityStatus: "ACTIVE" },
    orderBy: { sortOrder: "asc" },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });

  const clientProduct = products.find((p) => p.slug === "client-iptv-subscription");
  const resellerMainProduct = products.find((p) => p.slug === "european-reseller-panel");

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Subscription Plans & Pricing", item: `${SITE_URL}/pricing` },
    ],
  };

  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Transparent Pricing
            </p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              European 4K Streaming Plans &amp; Reseller Server Panels
            </h1>
            <p className="text-base leading-relaxed text-[#94A3B8]">
              Pick your subscription duration (3, 6, or 12 Months) and simultaneous accounts (1 to 4), or deploy your own Reseller Panel with 10 Credits (120 Months / 10 Years) for $300.
            </p>
          </div>
          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/home/smart-tv-living-room.webp"
                alt="EuroStream 4K Smart TV subscription plans and reseller tiers"
                width={900}
                height={520}
                className="h-52 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        {/* Client Subscriptions + 10-Credit Reseller Highlight */}
        <PricingInteractive
          clientPackages={clientProduct?.packages ?? []}
          resellerProductSlug="european-reseller-panel"
          resellerPackageId={resellerMainProduct?.packages[0]?.id}
        />

        {/* Database Store Catalog Breakdown */}
        <section className="space-y-8 border-t border-white/[0.08] pt-14">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Full Store Catalog
            </p>
            <h2 className="font-display text-3xl font-extrabold">
              All Active Packages &amp; Configurable Tiers
            </h2>
            <p className="text-sm text-[#94A3B8]">
              Manage packages or edit additional wholesale bundles in{" "}
              <Link href="/admin" className="text-[#FF7A24] underline">
                /admin
              </Link>
              .
            </p>
          </div>

          {products
            .filter((p) => p.slug !== "client-iptv-subscription")
            .map((prod) => (
              <div
                key={prod.id}
                className="space-y-6 rounded-3xl border border-white/[0.08] bg-[#111827] p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                  <div className="flex items-center gap-4">
                    <Image
                      src={prod.logoUrl}
                      alt={prod.name}
                      width={96}
                      height={64}
                      className="h-14 w-20 rounded-xl border border-white/10 object-cover"
                    />
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">
                        {prod.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        Provider: {prod.providerName ?? "Admin Placeholder (Set in /admin)"} · {prod.setupFeeLabel}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/panels/${prod.slug}`}
                    className="rounded-xl border border-white/10 bg-[#080D18] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
                  >
                    Inspect Panel Specs →
                  </Link>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  {prod.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`flex flex-col justify-between rounded-2xl border p-6 ${
                        pkg.isPopular
                          ? "border-[#FF7A24]/50 bg-[#172033]"
                          : "border-white/[0.08] bg-[#080D18]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-lg font-bold">{pkg.name}</h4>
                          {pkg.isPopular && (
                            <span className="rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF944D]">
                              Popular
                            </span>
                          )}
                        </div>
                        <div className="mt-4">
                          <p className="font-display text-3xl font-extrabold text-[#FF7A24]">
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
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                          {pkg.billingNote}
                        </p>

                        <ul className="mt-5 space-y-2 text-xs text-[#F8FAFC]/90">
                          {((prod.features as unknown as string[]) ?? []).slice(0, 3).map((f) => (
                            <li key={f} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7A24]" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6">
                        <Link
                          href={`/order?product=${prod.slug}&package=${pkg.id}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-4 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Order Package
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </section>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111827] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7A24]" />
            <div className="text-xs text-[#94A3B8]">
              <p className="text-sm font-bold text-[#F8FAFC]">
                Direct WhatsApp Ordering &amp; Free Test Coordination
              </p>
              <p className="mt-1">
                Submit a Free Test or Subscription directly to our WhatsApp desk (+212 625-218443) with zero online card checkout.
              </p>
            </div>
          </div>
          <Link
            href="/order"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
          >
            <MessageCircle className="h-4 w-4" />
            Order via WhatsApp →
          </Link>
        </div>
      </div>
    </div>
  );
}
