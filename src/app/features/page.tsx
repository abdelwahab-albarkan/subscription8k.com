import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Cpu, Film, Globe, HardDrive, ShieldCheck, Sliders, Tv, Wifi } from "lucide-react";

export const metadata: Metadata = {
  title: "Streaming Architecture & Features — 4K HDR, 50fps, EPG | EuroStream",
  description:
    "Explore reseller panel capabilities, adaptive HEVC & AV1 delivery, 50fps live cadence, XMLTV EPG, Cloud DVR, and EU CDN peering.",
  alternates: { canonical: "/features" },
};

const FEATURES = [
  {
    icon: Film,
    title: "Adaptive 4K HDR10 & HLG",
    desc: "Dynamic bitrate profiles (3.5 Mbps to 35 Mbps) scale gracefully across fibre and 5G.",
    img: "/images/iptv-4k-qualitaet.webp",
  },
  {
    icon: Tv,
    title: "True 50fps European Cadence",
    desc: "Preserves native 50Hz PAL broadcast frame rates across Apple TV 4K, Nvidia Shield, and Smart TVs.",
    img: "/images/home-cinema.webp",
  },
  {
    icon: HardDrive,
    title: "Cloud DVR & 7-Day Catch-Up",
    desc: "Time-shift buffers and EPG catch-up support across compatible client apps.",
    img: "/images/iptv/guides/iptv-tv-guide.webp",
  },
  {
    icon: Cpu,
    title: "HEVC Main10 & AV1 Codecs",
    desc: "Efficient video compression reduces bandwidth overhead without sacrificing detail.",
    img: "/images/iptv-streaming-technologie.webp",
  },
  {
    icon: Wifi,
    title: "Regional IXP Edge Routing",
    desc: "Peering across DE-CIX, France-IX, ESPANIX, MIX, LINX, AMS-IX, Netnod, and PLIX.",
    img: "/images/iptv-server-infrastruktur.webp",
  },
  {
    icon: Sliders,
    title: "Multi-Audio & SDH Subtitles",
    desc: "Switch cleanly between localized dubs, original audio tracks, and captions.",
    img: "/images/iptv/guides/iptv-4k.webp",
  },
  {
    icon: Globe,
    title: "EU Cross-Border Portability",
    desc: "Aligned with EU Regulation 2017/1128 for temporary travel inside EU/EEA states.",
    img: "/images/cable-vs-iptv.webp",
  },
  {
    icon: ShieldCheck,
    title: "Authorized Distribution Focus",
    desc: "Territorial rights alignment and transparent pre-payment reseller verification.",
    img: "/images/vpn-shield.webp",
  },
];

export default function FeaturesPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Platform Architecture
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
              Precision European 4K Streaming &amp; Reseller Infrastructure
            </h1>
            <p className="mt-4 text-base text-[#94A3B8]">
              Designed around European broadband networks, official IPTV player apps, and transparent wholesale reseller management.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv-server-infrastruktur.webp"
                alt="European IPTV server infrastructure and regional IXP peering"
                width={900}
                height={520}
                className="h-56 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40"
            >
              <div className="relative h-36 w-full bg-[#080D18]">
                <Image
                  src={f.img}
                  alt={f.title}
                  width={600}
                  height={340}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#172033] text-[#FF7A24]">
                  <f.icon className="h-4 w-4" />
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-[#F8FAFC]">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-white/[0.08] bg-[#172033] p-8 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Ready to inspect plans or reseller panels?</h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Review packages, credit bundles, and submit an onboarding request.
            </p>
          </div>
          <div className="mt-4 flex gap-3 sm:mt-0">
            <Link
              href="/panels"
              className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-sm font-bold text-[#080D18] hover:bg-[#FF944D]"
            >
              Reseller Panels
            </Link>
            <Link
              href="/order"
              className="rounded-xl border border-white/10 bg-[#080D18] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:border-white/25"
            >
              Request Order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
