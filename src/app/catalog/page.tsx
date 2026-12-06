import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { fetchTmdbCatalog } from "@/lib/tmdb/client";
import { TmdbCatalogSection } from "@/components/TmdbCatalogSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Movies & Series Discovery Catalog (TMDB) | EuroStream",
  description:
    "Explore live trending movies and TV series metadata dynamically localized across European regions alongside EuroStream 4K streaming plans.",
  alternates: { canonical: "/catalog" },
};

export default async function CatalogPage() {
  const catalog = await fetchTmdbCatalog({ type: "all", region: "DE" });

  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-bold text-[#FF944D]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Dynamic Catalog
            </span>
            <h1 className="font-display text-4xl font-extrabold tracking-tight">
              European 4K Streaming Catalog: Trending Movies &amp; TV Series
            </h1>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Filter weekly trending cinema and series dynamically across European markets and search live TMDB metadata.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/pricing"
              className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
            >
              View Plans ($39.99+)
            </Link>
            <Link
              href="/panels"
              className="rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC]"
            >
              Reseller Panel ($300)
            </Link>
          </div>
        </div>

        <TmdbCatalogSection initialItems={catalog.items} initialSource={catalog.source} />
      </div>
    </div>
  );
}
