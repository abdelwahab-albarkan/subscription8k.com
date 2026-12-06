import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { IPTV_PLAYER_LOGOS } from "@/lib/media-assets";

export const metadata: Metadata = {
  title: "Supported IPTV Apps — Smarters Pro, TiviMate, IBO Player & Smart IPTV | EuroStream",
  description:
    "Explore compatible IPTV player apps supported by our European reseller panels: IPTV Smarters Pro, TiviMate, IBO Player Pro, Smart IPTV, Smart STB, and Hot Player.",
  alternates: { canonical: "/apps" },
};

const APPS = [
  {
    name: "IPTV Smarters Pro",
    platform: "Samsung Tizen, LG webOS, Android TV, iOS",
    desc: "Native Xtream Codes API & M3U Plus client with catch-up TV, XMLTV EPG grid, and multi-screen layouts.",
    img: "/images/apps-dashboard.webp",
  },
  {
    name: "TiviMate IPTV Player",
    platform: "Android TV, Google TV, Nvidia Shield, Fire OS",
    desc: "Precision remote-first EPG interface with 50fps hardware frame-rate matching and multi-playlist profiles.",
    img: "/images/Tivimate-app-logo.webp",
  },
  {
    name: "IBO Player Pro",
    platform: "Samsung Tizen, LG webOS, Android TV, Roku",
    desc: "Lightweight 4K hardware-accelerated Smart TV player supporting MAC/Device ID activation and group filtering.",
    img: "/images/Ibo-Player-Pro-app-logo.webp",
  },
  {
    name: "Smart IPTV (SIPTV) & Smart STB",
    platform: "Samsung Tizen, LG webOS, Android TV",
    desc: "Proven living-room TV players supporting direct portal URLs and clean European bouquet organization.",
    img: "/images/Smart-IPTV-app-logo.webp",
  },
  {
    name: "Hot Player & Cloud VOD Interface",
    platform: "Smart TVs, Fire OS, Android TV",
    desc: "Fast EPG loading, time-shift catch-up indexing, and multilingual VOD series artwork previews.",
    img: "/images/Hot-Player-app-logo.webp",
  },
  {
    name: "Windows, macOS & Web Player",
    platform: "Desktop Browsers, Windows, macOS",
    desc: "Seamless desktop IPTV playback with keyboard shortcuts, multi-audio switching, and subtitle track selection.",
    img: "/images/iptv/devices/hero-windows-mac.webp",
  },
];

export default function AppsPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Player Ecosystem
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              Compatible European 4K Streaming Player Apps
            </h1>
            <p className="mt-4 text-base text-[#94A3B8]">
              All reseller panels output standard Xtream Codes API &amp; M3U Plus credentials compatible with Smart TV, Android TV, Apple tvOS, and desktop players.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/panels"
                className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-sm font-bold text-[#080D18] hover:bg-[#FF944D]"
              >
                Explore Reseller Panels
              </Link>
              <Link
                href="/guides"
                className="rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:border-white/25"
              >
                App Setup Guides
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv/apps/iptv-apps.webp"
                alt="Supported IPTV apps including TiviMate, IBO Player Pro, and Smart IPTV"
                width={900}
                height={520}
                className="h-60 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#111827] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#94A3B8]">
            Supported Smart TV &amp; Android Players
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {IPTV_PLAYER_LOGOS.map((logo) => (
              <div
                key={logo.name}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#080D18] p-4 text-center"
              >
                <Image
                  src={logo.src}
                  alt={logo.name}
                  width={72}
                  height={72}
                  className="h-14 w-14 rounded-xl object-contain"
                />
                <span className="text-xs font-semibold text-[#F8FAFC]">{logo.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {APPS.map((app) => (
            <div
              key={app.name}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#080D18]">
                <Image
                  src={app.img}
                  alt={app.name}
                  width={600}
                  height={360}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A24]">
                  {app.platform}
                </p>
                <h2 className="mt-1.5 font-display text-lg font-bold text-[#F8FAFC]">{app.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{app.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827]">
            <Image
              src="/images/beste-iptv-apps-dashboard.webp"
              alt="IPTV EPG and bouquet organization dashboard"
              width={900}
              height={500}
              className="h-56 w-full object-cover"
            />
            <div className="p-6">
              <h2 className="font-display text-lg font-bold">XMLTV EPG &amp; Regional Bouquets</h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Filter European country channel groups cleanly before dispatching Xtream or M3U credentials.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827]">
            <Image
              src="/images/vod-dashboard.webp"
              alt="IPTV VOD and catch-up playback dashboard"
              width={900}
              height={500}
              className="h-56 w-full object-cover"
            />
            <div className="p-6">
              <h2 className="font-display text-lg font-bold">VOD &amp; Catch-Up Synchronization</h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Unified metadata and resume tracking across Smart TV and mobile client apps.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
