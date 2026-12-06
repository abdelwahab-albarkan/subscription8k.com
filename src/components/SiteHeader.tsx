"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Globe, LayoutDashboard, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/pricing", label: "Plans" },
  { href: "/panels", label: "Panels" },
  { href: "/catalog", label: "Catalog" },
  { href: "/devices", label: "Devices" },
  { href: "/features", label: "Features" },
  { href: "/faq", label: "FAQ" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const QUICK_MARKETS = [
  { code: "de", lang: "de", label: "Germany (DE)" },
  { code: "fr", lang: "fr", label: "France (FR)" },
  { code: "es", lang: "es", label: "Spain (ES)" },
  { code: "it", lang: "it", label: "Italy (IT)" },
  { code: "gb", lang: "en", label: "United Kingdom (EN)" },
  { code: "nl", lang: "nl", label: "Netherlands (NL)" },
  { code: "pt", lang: "pt", label: "Portugal (PT)" },
  { code: "pl", lang: "pl", label: "Poland (PL)" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const marketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMarketOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setMarketOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (marketRef.current && !marketRef.current.contains(e.target as Node)) {
        setMarketOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full max-w-full glass-nav">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 overflow-hidden rounded-xl border border-white/10 bg-[#111827] ring-1 ring-[#FF7A24]/30 transition group-hover:ring-[#FF7A24]/70">
            <Image
              src="/images/packimages2/lucid-origin_App_icon_512x512_dark_navy_background_070a14_with_a_glowing_blue-to-cyan_play_bu-0.webp"
              alt="EuroStream Logo"
              width={36}
              height={36}
              className="h-9 w-9 object-cover"
            />
          </span>
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-base font-extrabold tracking-tight text-[#F8FAFC] sm:text-lg">
                EuroStream
              </span>
              <span className="rounded-md border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF944D]">
                4K EU
              </span>
            </div>
            <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.12em] text-[#94A3B8] sm:block">
              Streaming &amp; Partner Store
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-sm font-medium transition-colors ${
                  active ? "text-[#FF7A24]" : "text-[#94A3B8] hover:text-[#F8FAFC]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <div className="relative" ref={marketRef}>
            <button
              type="button"
              onClick={() => setMarketOpen((v) => !v)}
              aria-expanded={marketOpen}
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-white/20 hover:bg-[#172033]"
            >
              <Globe className="h-3.5 w-3.5 text-[#FF7A24]" />
              <span>EU (16)</span>
              <ChevronDown className="h-3 w-3 text-[#94A3B8]" />
            </button>
            {marketOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-[#111827] p-2 shadow-2xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  European Regional Hubs
                </p>
                {QUICK_MARKETS.map((m) => (
                  <Link
                    key={m.code}
                    href={`/${m.code}/${m.lang}`}
                    onClick={() => setMarketOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-[#F8FAFC] transition hover:bg-[#172033] hover:text-[#FF7A24]"
                  >
                    {m.label}
                  </Link>
                ))}
                <Link
                  href="/countries"
                  onClick={() => setMarketOpen(false)}
                  className="mt-1 block border-t border-white/[0.08] px-3 pt-2.5 pb-1.5 text-xs font-semibold text-[#FF7A24] hover:underline"
                >
                  View all 16 countries →
                </Link>
              </div>
            )}
          </div>

          <Link
            href="/dashboard"
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:border-white/20 hover:bg-[#172033]"
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-[#94A3B8]" />
            Dashboard
          </Link>

          <Link
            href="/order"
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#FF7A24] px-4 py-2 text-xs font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D]"
          >
            Order Now
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111827] p-2.5 text-[#F8FAFC] transition hover:bg-[#172033] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#080D18] px-4 py-5 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border-[#FF7A24]/40 bg-[#FF7A24]/10 text-[#FF7A24]"
                      : "border-white/[0.06] bg-[#111827] text-[#F8FAFC] hover:bg-[#172033]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-4">
            <Link
              href="/countries"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2.5 text-center text-xs font-semibold text-[#F8FAFC]"
            >
              16 Markets
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2.5 text-center text-xs font-semibold text-[#F8FAFC]"
            >
              Dashboard
            </Link>
            <Link
              href="/order"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-[#FF7A24] px-3 py-2.5 text-center text-xs font-bold text-[#080D18]"
            >
              Order Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
