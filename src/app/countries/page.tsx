import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { EUROPEAN_COUNTRIES } from "@/lib/europe-config";
import { COUNTRY_EDITORIAL } from "@/lib/seo/country-editorial";

export const metadata: Metadata = {
  title: "16 European IPTV Reseller Markets & Guides | EuroStream",
  description:
    "Explore localized streaming hubs, supported ISPs, Smart TV compatibility, and regional guides across 16 European markets in 8 languages.",
  alternates: { canonical: "/countries" },
};

export default function CountriesPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              European Coverage
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Across 16 Local Markets
            </h1>
            <p className="mt-4 text-base text-[#94A3B8]">
              Select a country and primary language below to explore reseller coverage, ISP peering, and Smart TV compatibility.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv-server-infrastruktur.webp"
                alt="16 European streaming markets and regional IXP server coverage"
                width={900}
                height={520}
                className="h-52 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {EUROPEAN_COUNTRIES.map((c) => {
            const ed = COUNTRY_EDITORIAL[c.code];
            return (
              <div
                key={c.code}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111827] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{c.name}</h2>
                    <span className="rounded-lg border border-white/10 bg-[#080D18] px-2 py-0.5 text-xs font-semibold text-[#94A3B8]">
                      {c.currency}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8]">{c.nativeName}</p>
                  <p className="mt-3 text-xs text-[#94A3B8]">
                    <strong className="text-[#F8FAFC]">IXP:</strong> {ed?.ixpName}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    <strong className="text-[#F8FAFC]">ISPs:</strong> {c.majorIsps.slice(0, 2).join(", ")}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    <strong className="text-[#F8FAFC]">Payments:</strong> {ed?.paymentMethods.slice(0, 2).join(", ")}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {c.supportedLanguages.map((lang) => (
                    <Link
                      key={lang}
                      href={`/${c.code}/${lang}`}
                      className="rounded-lg border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1.5 text-xs font-semibold uppercase text-[#FF944D] transition hover:bg-[#FF7A24] hover:text-[#080D18]"
                    >
                      {c.code}/{lang}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
