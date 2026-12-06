"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Globe,
  Play,
  Search,
  Sparkles,
  Star,
  Tv,
} from "lucide-react";
import type { TmdbCatalogItem, TmdbMediaFilter } from "@/lib/tmdb/client";

const REGIONS = [
  { code: "DE", label: "Germany (DE)" },
  { code: "FR", label: "France (FR)" },
  { code: "ES", label: "Spain (ES)" },
  { code: "IT", label: "Italy (IT)" },
  { code: "GB", label: "United Kingdom (GB)" },
  { code: "NL", label: "Netherlands (NL)" },
  { code: "PL", label: "Poland (PL)" },
];

export function TmdbCatalogSection({
  initialItems,
  initialSource,
  enableCinemaStage = true,
}: {
  initialItems: TmdbCatalogItem[];
  initialSource: string;
  enableCinemaStage?: boolean;
}) {
  const [items, setItems] = useState<TmdbCatalogItem[]>(initialItems);
  const [source, setSource] = useState(initialSource);
  const [mediaFilter, setMediaFilter] = useState<TmdbMediaFilter>("all");
  const [region, setRegion] = useState("DE");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const spotlightPool = items.filter((it) => Boolean(it.backdropUrl || it.posterUrl));
  const safeIndex = spotlightPool.length > 0 ? activeIndex % spotlightPool.length : 0;
  const activeItem = spotlightPool[safeIndex] ?? null;

  useEffect(() => {
    if (!enableCinemaStage || isPaused || spotlightPool.length <= 1 || loading) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % spotlightPool.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [enableCinemaStage, isPaused, spotlightPool.length, loading]);

  const loadCatalog = async (nextType: TmdbMediaFilter, nextRegion: string, nextQuery: string) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        type: nextType,
        region: nextRegion,
        ...(nextQuery.trim() ? { q: nextQuery.trim() } : {}),
      });
      const res = await fetch(`/api/catalog?${qs.toString()}`);
      const json = await res.json();
      if (res.ok && Array.isArray(json.items)) {
        setItems(json.items);
        setActiveIndex(0);
        setSource(json.source ?? "tmdb_live");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterClick = (next: TmdbMediaFilter) => {
    setMediaFilter(next);
    void loadCatalog(next, region, query);
  };

  const handleRegionChange = (nextRegion: string) => {
    setRegion(nextRegion);
    void loadCatalog(mediaFilter, nextRegion, query);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void loadCatalog(mediaFilter, region, query);
  };

  const goPrev = () => {
    if (spotlightPool.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length);
  };

  const goNext = () => {
    if (spotlightPool.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % spotlightPool.length);
  };

  return (
    <div className="space-y-6">
      {/* CINEMATIC SPOTLIGHT STAGE WITH KEN BURNS MOTION */}
      {enableCinemaStage && activeItem && !loading && (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative overflow-hidden rounded-[2rem] border border-white/[0.12] bg-[#0B1120] shadow-card"
        >
          {/* Animated Full-Bleed Backdrop */}
          <div className="relative min-h-[380px] sm:min-h-[430px] lg:min-h-[460px]">
            <div
              key={`${activeItem.mediaType}-${activeItem.id}-bg`}
              className="absolute inset-0 animate-ken-burns"
            >
              <Image
                src={activeItem.backdropUrl ?? activeItem.posterUrl ?? "/images/home/living-room-hero.webp"}
                alt={`${activeItem.title} 4K backdrop showcase`}
                fill
                unoptimized
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover object-center opacity-60"
              />
            </div>

            {/* Layered Obsidian & Orange Rim Vignettes */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080D18] via-[#080D18]/80 to-[#080D18]/25" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D18] via-transparent to-[#080D18]/45" />

            {/* Foreground Spotlight Content */}
            <div
              key={`${activeItem.mediaType}-${activeItem.id}-fg`}
              className="relative z-10 flex min-h-[380px] flex-col justify-between gap-6 p-6 animate-cinema-fade sm:min-h-[430px] sm:p-10 lg:min-h-[460px] lg:flex-row lg:items-end"
            >
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end lg:max-w-3xl">
                {activeItem.posterUrl && (
                  <div className="hidden w-36 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-[#080D18] shadow-card sm:block lg:w-44">
                    <Image
                      src={activeItem.posterUrl}
                      alt={`${activeItem.title} poster`}
                      width={342}
                      height={513}
                      unoptimized
                      className="h-auto w-full object-cover"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A24]/40 bg-[#FF7A24]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF944D]">
                      <Sparkles className="h-3 w-3" />
                      Featured 4K VOD Spotlight
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#080D18]/80 px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC]">
                      {activeItem.mediaType === "tv" ? (
                        <Tv className="h-3 w-3 text-[#FF7A24]" />
                      ) : (
                        <Film className="h-3 w-3 text-[#FF7A24]" />
                      )}
                      {activeItem.mediaType === "tv" ? "TV SERIES" : "MOVIE"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#080D18]/80 px-2.5 py-1 text-[11px] font-bold text-[#FF944D]">
                      <Star className="h-3 w-3 fill-current" />
                      {activeItem.voteAverage.toFixed(1)}
                    </span>
                    {activeItem.releaseDate && (
                      <span className="rounded-full border border-white/15 bg-[#080D18]/80 px-2.5 py-1 text-[11px] font-medium text-[#94A3B8]">
                        {activeItem.releaseDate.slice(0, 4)}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-4xl">
                    {activeItem.title}
                  </h3>

                  <p className="line-clamp-3 max-w-2xl text-sm leading-relaxed text-[#F8FAFC]/85">
                    {activeItem.overview ||
                      "Explore trending European cinema, 4K HDR10 releases, and multi-season series optimized for Samsung Tizen, LG webOS, Apple TV 4K, and TiviMate."}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="#subscriptions"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Watch with EuroStream Plans
                    </Link>
                    <Link
                      href="/order?requestType=FREE_TEST"
                      className="rounded-xl border border-white/15 bg-[#080D18]/85 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] backdrop-blur transition hover:border-[#FF7A24]/50"
                    >
                      Test Stream Quality Free
                    </Link>
                  </div>
                </div>
              </div>

              {/* Prev / Next Spotlight Controls & Indicators */}
              <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous featured movie or series"
                    onClick={goPrev}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#080D18]/80 text-[#F8FAFC] backdrop-blur transition hover:border-[#FF7A24] hover:text-[#FF7A24]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next featured movie or series"
                    onClick={goNext}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#080D18]/80 text-[#F8FAFC] backdrop-blur transition hover:border-[#FF7A24] hover:text-[#FF7A24]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {spotlightPool.slice(0, 8).map((item, idx) => (
                    <button
                      key={`${item.id}-dot`}
                      type="button"
                      aria-label={`Spotlight ${item.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === safeIndex
                          ? "w-7 bg-[#FF7A24]"
                          : "w-2 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE FILTER & SEARCH CONTROLS */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#111827] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: "All Trending" },
            { id: "movie" as const, label: "Movies" },
            { id: "tv" as const, label: "TV Series" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleFilterClick(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mediaFilter === tab.id
                  ? "bg-[#FF7A24] text-[#080D18]"
                  : "border border-white/10 bg-[#080D18] text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D18] px-3 py-1.5">
            <Globe className="h-3.5 w-3.5 text-[#FF7A24]" />
            <select
              aria-label="Select European catalog region"
              value={region}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#F8FAFC] focus:outline-none"
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code} className="bg-[#111827]">
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies & series..."
                className="w-full rounded-xl border border-white/10 bg-[#080D18] py-2 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none sm:w-52"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl border border-[#FF7A24]/40 bg-[#FF7A24]/15 px-3.5 py-2 text-xs font-bold text-[#FF944D] transition hover:bg-[#FF7A24] hover:text-[#080D18] disabled:opacity-50"
            >
              {loading ? "..." : "Find"}
            </button>
          </form>
        </div>
      </div>

      {/* ANIMATED POSTER SHOWCASE GRID */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-white/[0.08] bg-[#111827]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-8 text-center">
          <p className="text-sm font-semibold text-[#F8FAFC]">
            No matching titles loaded from TMDB right now ({source}).
          </p>
          <p className="mt-1.5 text-xs text-[#94A3B8]">
            Try clearing your search filter or inspect our subscription plans directly.
          </p>
          <Link
            href="/pricing"
            className="mt-4 inline-block rounded-xl bg-[#FF7A24] px-4 py-2 text-xs font-bold text-[#080D18]"
          >
            View Subscription Plans →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((item, idx) => {
            const isSelected = activeItem && activeItem.id === item.id && activeItem.mediaType === item.mediaType;
            return (
              <article
                key={`${item.mediaType}-${item.id}`}
                onClick={() => {
                  if (enableCinemaStage) setActiveIndex(idx);
                }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                  isSelected
                    ? "border-[#FF7A24] bg-[#172033] shadow-accent/20 shadow-lg"
                    : "border-white/[0.08] bg-[#111827] hover:border-[#FF7A24]/50 hover:bg-[#172033]"
                }`}
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#080D18]">
                  {item.posterUrl ? (
                    <Image
                      src={item.posterUrl}
                      alt={`${item.title} poster`}
                      width={342}
                      height={513}
                      unoptimized
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#94A3B8]">
                      <Film className="h-8 w-8" />
                    </div>
                  )}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-[#080D18]/85 to-transparent p-2.5 text-[10px] font-bold">
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#080D18]/85 px-2 py-0.5 text-[#F8FAFC]">
                      {item.mediaType === "tv" ? (
                        <Tv className="h-2.5 w-2.5 text-[#FF7A24]" />
                      ) : (
                        <Film className="h-2.5 w-2.5 text-[#FF7A24]" />
                      )}
                      {item.mediaType === "tv" ? "SERIES" : "MOVIE"}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#080D18]/85 px-1.5 py-0.5 text-[#FF944D]">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {item.voteAverage.toFixed(1)}
                    </span>
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[#080D18] via-[#080D18]/80 to-transparent p-2.5 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#FF944D]">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      Preview in Spotlight
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <h3 className="line-clamp-2 font-display text-xs font-bold text-[#F8FAFC] group-hover:text-[#FF7A24]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                    {item.releaseDate ? item.releaseDate.slice(0, 4) : "Featured"}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* CONTINUOUS GLIDING FILM & SERIES MARQUEE STRIP */}
      {enableCinemaStage && items.length >= 6 && (
        <div className="group/marquee relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1322] py-3">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#080D18] to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#080D18] to-transparent" />
          <div className="animate-cinema-marquee gap-4 px-2">
            {[...items, ...items].map((item, idx) => (
              <button
                key={`marquee-${item.id}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx % items.length)}
                className="flex shrink-0 items-center gap-3 rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2 text-left transition hover:border-[#FF7A24]/50"
              >
                {item.posterUrl && (
                  <Image
                    src={item.posterUrl}
                    alt={item.title}
                    width={40}
                    height={60}
                    unoptimized
                    className="h-12 w-8 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div className="min-w-0 max-w-[140px]">
                  <p className="truncate text-xs font-semibold text-[#F8FAFC]">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-[#FF944D]">
                    {item.mediaType === "tv" ? "Series" : "Movie"} · ★ {item.voteAverage.toFixed(1)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-[#94A3B8]">
        Live entertainment discovery metadata powered dynamically via the TMDB API (region: <strong className="text-[#F8FAFC]">{region}</strong>).
      </p>
    </div>
  );
}
