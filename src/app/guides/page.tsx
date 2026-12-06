import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Wrench } from "lucide-react";

export const metadata: Metadata = {
  title: "Setup Guides & Network Troubleshooting | EuroStream",
  description:
    "Step-by-step setup guides for IPTV Smarters Pro, TiviMate, Smart TV QR pairing, Xtream Codes, router QoS, Dolby Atmos eARC, and buffering diagnostics.",
  alternates: { canonical: "/guides" },
};

const SETUP = [
  { title: "Smart TV App Installation & QR Pairing", href: "/gb/en/guides/setup-smart-tv-qr-setup", img: "/images/iptv/setup/iptv-einrichten.webp" },
  { title: "Router QoS & Gigabit Ethernet Setup", href: "/gb/en/guides/setup-router-qos-ethernet-setup", img: "/images/iptv/setup/iptv-heimnetzwerk.webp" },
  { title: "Dolby Atmos & HDMI eARC Soundbar Setup", href: "/gb/en/guides/setup-dolby-atmos-earc-setup", img: "/images/home-cinema.webp" },
  { title: "Wi-Fi 6 / 6E 5GHz Channel Optimization", href: "/gb/en/guides/setup-wifi-6-streaming-setup", img: "/images/iptv/guides/iptv-anleitung.webp" },
  { title: "Multi-Room Household Device Activation", href: "/gb/en/guides/setup-multi-room-activation", img: "/images/devices/tv-tablet-phone.webp" },
  { title: "IPv6 & Low-Latency DNS Routing", href: "/gb/en/guides/setup-dns-ipv6-live-tv-setup", img: "/images/iptv/setup/iptv-m3u.webp" },
];

const TROUBLESHOOTING = [
  { title: "Fixing 4K Buffering & Bitrate Drops", href: "/gb/en/troubleshooting/fix-4k-buffering", img: "/images/iptv/troubleshooting/iptv-probleme.webp" },
  { title: "Repairing Audio-Video Lip Sync Drift", href: "/gb/en/troubleshooting/fix-audio-sync", img: "/images/iptv/guides/iptv-4k.webp" },
  { title: "Resolving HDMI 2.1 & HDCP 2.2 Errors", href: "/gb/en/troubleshooting/fix-hdcp-hdmi-errors", img: "/images/devices/frameless-smart-tv.webp" },
  { title: "Smart TV App Cache Reset & Firmware Recovery", href: "/gb/en/troubleshooting/smart-tv-cache-recovery", img: "/images/devices/smart-tv-remote.webp" },
  { title: "Peak-Evening ISP Congestion Diagnostics", href: "/gb/en/troubleshooting/isp-congestion-diagnostics", img: "/images/iptv-server-infrastruktur.webp" },
  { title: "Concurrent Stream Limit & Session Reset", href: "/gb/en/troubleshooting/device-limit-session-fix", img: "/images/iptv/guides/iptv-sicherheit.webp" },
];

export default function GuidesPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Documentation
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Setup Guides &amp; Network Diagnostics
            </h1>
            <p className="mt-4 text-base text-[#94A3B8]">
              Technical runbooks for configuring routers, Smart TVs, M3U/Xtream players, and home audio receivers.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv/guides/iptv-anleitung.webp"
                alt="Step-by-step IPTV setup and Smart TV configuration guide"
                width={900}
                height={520}
                className="h-56 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#111827] p-7">
            <div className="flex items-center gap-2.5 text-[#FF7A24]">
              <BookOpen className="h-5 w-5" />
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Setup &amp; Configuration</h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
              <Image
                src="/images/iptv/setup/iptv-einrichten.webp"
                alt="App setup and Smart TV playlist configuration"
                width={800}
                height={420}
                className="h-44 w-full object-cover"
              />
            </div>
            <ul className="space-y-3">
              {SETUP.map((g) => (
                <li key={g.href}>
                  <Link
                    href={g.href}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#080D18] p-2.5 text-sm font-medium text-[#F8FAFC] transition hover:border-[#FF7A24]/40 hover:text-[#FF7A24]"
                  >
                    <Image
                      src={g.img}
                      alt={g.title}
                      width={80}
                      height={56}
                      className="h-11 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <span className="flex-1">{g.title} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#111827] p-7">
            <div className="flex items-center gap-2.5 text-[#FF7A24]">
              <Wrench className="h-5 w-5" />
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Troubleshooting &amp; Diagnostics</h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
              <Image
                src="/images/iptv/troubleshooting/iptv-probleme.webp"
                alt="Buffering troubleshooting and ISP diagnostics"
                width={800}
                height={420}
                className="h-44 w-full object-cover"
              />
            </div>
            <ul className="space-y-3">
              {TROUBLESHOOTING.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#080D18] p-2.5 text-sm font-medium text-[#F8FAFC] transition hover:border-[#FF7A24]/40 hover:text-[#FF7A24]"
                  >
                    <Image
                      src={t.img}
                      alt={t.title}
                      width={80}
                      height={56}
                      className="h-11 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <span className="flex-1">{t.title} →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
