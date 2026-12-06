import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | EuroStream",
  description:
    "EuroStream European streaming and reseller storefront terms governing catalog pricing, order review workflows, and authorized distribution compliance.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 border-b border-white/[0.08] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
            Legal &amp; Compliance
          </p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            European 4K Streaming Terms of Service
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Transparent commercial conditions governing EuroStream reseller panel requests, evaluation testing, and authorized European territorial distribution.
          </p>
        </div>

        <div className="space-y-6">
          {[
            {
              title: "1. Catalog Transparency & Admin-Configured Pricing",
              body: "All panel availability, credit quantities, and wholesale prices shown on EuroStream read directly from the store database. Items marked as Admin Config Pending or Admin Price Pending remain quote-only until configured by the store administrator in /admin.",
            },
            {
              title: "2. Pre-Payment Review & Order Workflow",
              body: "Submitting an order request through /order creates a record with status PENDING_REVIEW. No automatic charge occurs and no order is marked paid unless and until the onboarding team completes evaluation coordination and payment confirmation.",
            },
            {
              title: "3. Authorized Distribution & Territorial Rights",
              body: "EuroStream promotes only authorized reseller workflows and licensed regional streaming distributions in accordance with applicable European Union directives and EU Regulation (EU) 2017/1128 cross-border portability.",
            },
            {
              title: "4. Supported Player Applications",
              body: "Compatible third-party applications (including IPTV Smarters Pro, TiviMate, IBO Player Pro, and Smart IPTV) operate under their respective publishers' terms. App activation fees from third-party developers are separate unless explicitly specified in a panel package.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6"
            >
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/privacy" className="rounded-xl border border-white/10 bg-[#111827] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]">
            Privacy Policy →
          </Link>
          <Link href="/refund-policy" className="rounded-xl border border-white/10 bg-[#111827] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]">
            Refund &amp; Review Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
