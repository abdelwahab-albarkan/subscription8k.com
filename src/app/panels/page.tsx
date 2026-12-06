import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Layers, MessageCircle, ShieldCheck } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import { IPTV_PLAYER_LOGOS } from "@/lib/media-assets";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Reseller Panels & Wholesale Credit Catalog | EuroStream",
  description:
    "Browse European reseller panels, credit packages, Smart TV & player compatibility, and submit a verified onboarding request.",
  alternates: { canonical: "/panels" },
  openGraph: {
    title: "Reseller Panels & Wholesale Credit Catalog | EuroStream",
    description:
      "Compare EuroStream credit-based reseller panels across 16 European markets.",
    images: [{ url: "/images/home/streaming-device-remote.webp", width: 1200, height: 630 }],
  },
};

export default async function PanelsCatalogPage() {
  await ensureDbReady();
  const products = await prisma.resellerProduct.findMany({
    orderBy: { sortOrder: "asc" },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Reseller Panels", item: `${SITE_URL}/panels` },
    ],
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "EuroStream European Reseller Panels",
    itemListElement: products.map((prod, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: prod.name,
      url: `${SITE_URL}/panels/${prod.slug}`,
      image: `${SITE_URL}${prod.logoUrl}`,
    })),
  };

  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/10 px-3.5 py-1 text-xs font-semibold text-[#FF944D]">
              <Layers className="h-3.5 w-3.5" />
              European Reseller Marketplace
            </span>
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              European 4K Streaming Reseller Panels &amp; Wholesale Solutions
            </h1>
            <p className="text-base leading-relaxed text-[#94A3B8]">
              Select a panel below to inspect credit tiers, supported Smart TV &amp; mobile IPTV players, and European regional coverage. Any fields marked Admin Config Pending are managed live inside{" "}
              <Link href="/admin" className="font-semibold text-[#FF7A24] underline">
                /admin
              </Link>
              .
            </p>
          </div>
          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/home/streaming-device-remote.webp"
                alt="EuroStream European IPTV reseller panel catalog"
                width={900}
                height={520}
                className="h-56 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {products.map((prod, idx) => {
            const features = (prod.features as unknown as string[]) ?? [];
            const compat = (prod.compatibility as unknown as string[]) ?? [];
            const pricedPkgs = prod.packages.filter((pk) => pk.priceAmount !== null);
            const lowestPkg = pricedPkgs.length
              ? pricedPkgs.reduce((min, cur) => (cur.priceAmount! < min.priceAmount! ? cur : min), pricedPkgs[0])
              : null;

            return (
              <div
                key={prod.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 shadow-card transition ${
                  idx === 0
                    ? "border-[#FF7A24]/50 bg-[#172033]"
                    : "border-white/[0.08] bg-[#111827] hover:border-white/20"
                }`}
              >
                <div>
                  <div className="mb-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080D18]">
                    <Image
                      src={prod.logoUrl}
                      alt={prod.name}
                      width={700}
                      height={380}
                      className="h-44 w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                        prod.availabilityStatus === "ACTIVE"
                          ? "bg-emeraldAccent-500/20 text-emeraldAccent-400"
                          : prod.availabilityStatus === "OUT_OF_STOCK"
                          ? "bg-red-500/20 text-red-300"
                          : "border border-[#FF7A24]/30 bg-[#FF7A24]/15 text-[#FF944D]"
                      }`}
                    >
                      {prod.availabilityStatus === "ACTIVE"
                        ? "Available"
                        : prod.availabilityStatus === "OUT_OF_STOCK"
                        ? "Out of Stock"
                        : "Admin Config Pending"}
                    </span>
                    <span className="text-xs text-[#94A3B8]">
                      {prod.packages.length} Packages
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold text-[#F8FAFC]">
                    {prod.name}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#94A3B8]">
                    Provider:{" "}
                    <span className="text-[#F8FAFC]">
                      {prod.providerName ?? "Admin Placeholder (Set in /admin)"}
                    </span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                    {prod.description}
                  </p>

                  <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#080D18] p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      Wholesale Starting Price
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-[#FF7A24]">
                      {lowestPkg && lowestPkg.priceAmount !== null
                        ? `From ${lowestPkg.currency === "USD" ? "$" : `${lowestPkg.currency} `}${lowestPkg.priceAmount.toFixed(2)}`
                        : "Placeholder — Set Price in /admin"}
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">{prod.creditsLabel}</p>
                  </div>

                  <ul className="mt-5 space-y-2 text-xs text-[#F8FAFC]/90">
                    {features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7A24]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {compat.slice(0, 4).map((c) => (
                      <span
                        key={c}
                        className="rounded-lg border border-white/[0.08] bg-[#080D18] px-2.5 py-0.5 text-[11px] text-[#94A3B8]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4">
                  <Link
                    href={`/panels/${prod.slug}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#080D18] px-3 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-white/25"
                  >
                    Full Specs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/order?product=${prod.slug}`}
                    className="inline-flex items-center justify-center rounded-xl bg-[#FF7A24] px-3 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                  >
                    Order Panel
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ecosystem & WhatsApp Direct Ordering Strip */}
        <div className="flex flex-col gap-6 rounded-3xl border border-white/[0.08] bg-[#111827] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7A24]" />
            <div className="text-sm">
              <p className="font-bold text-[#F8FAFC]">Compatible Apps &amp; WhatsApp Provisioning</p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Works seamlessly with {IPTV_PLAYER_LOGOS.map((a) => a.name).join(", ")}. Confirm panel credits or request a Free Test via WhatsApp.
              </p>
            </div>
          </div>
          <Link
            href="/order"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" />
            Order via WhatsApp
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
