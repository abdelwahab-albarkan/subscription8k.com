import Link from "next/link";
import Image from "next/image";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES } from "@/lib/europe-config";
import { Shield } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#080D18] text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-9 w-9 overflow-hidden rounded-xl border border-white/10 bg-[#111827]">
                <Image
                  src="/images/packimages2/lucid-origin_App_icon_512x512_dark_navy_background_070a14_with_a_glowing_blue-to-cyan_play_bu-0.webp"
                  alt="EuroStream Logo"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-cover"
                />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-[#F8FAFC]">
                EuroStream
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Next-generation European streaming architecture and authorized wholesale reseller panels engineered for Smart TVs, Apple TV 4K, Fire TV, and multi-device households.
            </p>
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-[#111827] p-3.5 text-xs text-[#94A3B8]">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
              <span>
                EuroStream strictly aligns with authorized territorial distributions and EU Regulation (EU) 2017/1128 cross-border portability.
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/pricing" className="transition hover:text-[#FF7A24]">Subscription Plans</Link></li>
              <li><Link href="/panels" className="transition hover:text-[#FF7A24]">Reseller Panels</Link></li>
              <li><Link href="/catalog" className="transition hover:text-[#FF7A24]">Movies &amp; Series (TMDB)</Link></li>
              <li><Link href="/devices" className="transition hover:text-[#FF7A24]">Compatible Devices</Link></li>
              <li><Link href="/apps" className="transition hover:text-[#FF7A24]">Supported Apps</Link></li>
              <li><Link href="/features" className="transition hover:text-[#FF7A24]">Platform Features</Link></li>
              <li><Link href="/guides" className="transition hover:text-[#FF7A24]">Setup Guides</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
              Customer &amp; Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/dashboard" className="transition hover:text-[#FF7A24]">Partner Dashboard</Link></li>
              <li><Link href="/order" className="transition hover:text-[#FF7A24]">Order &amp; Onboarding</Link></li>
              <li><Link href="/faq" className="transition hover:text-[#FF7A24]">FAQ</Link></li>
              <li><Link href="/blog" className="transition hover:text-[#FF7A24]">Engineering Blog</Link></li>
              <li><Link href="/support" className="transition hover:text-[#FF7A24]">Help Center</Link></li>
              <li><Link href="/contact" className="transition hover:text-[#FF7A24]">Contact Desk</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
              Policies &amp; Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="transition hover:text-[#FF7A24]">About EuroStream</Link></li>
              <li><Link href="/terms" className="transition hover:text-[#FF7A24]">Terms of Service</Link></li>
              <li><Link href="/privacy" className="transition hover:text-[#FF7A24]">Privacy Policy (GDPR)</Link></li>
              <li><Link href="/refund-policy" className="transition hover:text-[#FF7A24]">Refund &amp; Review Policy</Link></li>
              <li><Link href="/sitemap.xml" className="transition hover:text-[#FF7A24]">XML Sitemaps</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F8FAFC]">
              EU Markets (16)
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              {EUROPEAN_COUNTRIES.filter((c) => ["de", "fr", "es", "it", "gb", "nl", "pt", "pl"].includes(c.code)).map((c) => (
                <Link
                  key={c.code}
                  href={`/${c.code}/${c.primaryLanguageCode}`}
                  className="truncate transition hover:text-[#FF7A24]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <Link href="/countries" className="mt-3 inline-block text-xs font-semibold text-[#FF7A24] hover:underline">
              All 16 markets →
            </Link>
            <p className="mt-2 text-[11px] text-slate-500">
              {SUPPORTED_LANGUAGES.length} supported European languages
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} EuroStream. All rights reserved.</p>
          <p>Official WhatsApp Ordering Desk (+212 625-218443) · iptv-subscription8k.com</p>
        </div>
      </div>
    </footer>
  );
}
