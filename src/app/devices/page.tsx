import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { DEVICE_GALLERY } from "@/lib/media-assets";

export const metadata: Metadata = {
  title: "Compatible IPTV Devices — Smart TVs, Apple TV, Fire TV & Mobile | EuroStream",
  description:
    "Full European streaming compatibility across Samsung Tizen, LG webOS, Apple TV 4K, Fire TV Stick, Nvidia Shield, Formuler, MAG, and iOS/Android.",
  alternates: { canonical: "/devices" },
};

const DEVICES = [
  {
    name: "Samsung Tizen Smart TV",
    spec: "Tizen 5.0+ · 4K HDR10+",
    img: "/images/iptv/devices/hero-samsung-tv.webp",
    href: "/de/de/devices/samsung-tizen-tv-kompatibilitaet",
  },
  {
    name: "LG webOS Smart TV",
    spec: "webOS 4.5+ · Dolby Vision",
    img: "/images/iptv/devices/hero-lg-tv.webp",
    href: "/gb/en/devices/lg-webos-smart-tv-setup",
  },
  {
    name: "Apple TV 4K (tvOS)",
    spec: "Match Frame Rate 50Hz · HEVC",
    img: "/images/iptv/devices/hero-apple-tv.webp",
    href: "/gb/en/devices/apple-tv-4k-iptv-guide",
  },
  {
    name: "Amazon Fire TV Stick 4K Max",
    spec: "Fire OS 7+ · AV1 & Wi-Fi 6E",
    img: "/images/iptv/devices/hero-fire-stick.webp",
    href: "/gb/en/devices/fire-tv-stick-4k-max-setup",
  },
  {
    name: "Android TV & Google TV",
    spec: "Android TV 10+ · Chromecast 4K",
    img: "/images/iptv/devices/hero-android-tv.webp",
    href: "/gb/en/devices/google-tv-chromecast-iptv",
  },
  {
    name: "Nvidia Shield TV Pro",
    spec: "Gigabit Ethernet · AI Upscaling",
    img: "/images/devices/products/nvidia-shield.webp",
    href: "/gb/en/devices/nvidia-shield-pro-iptv",
  },
  {
    name: "Formuler & MAG Boxes",
    spec: "MYTVOnline · Stalker / Xtream",
    img: "/images/devices/products/formuler-box.webp",
    href: "/gb/en/guides/setup-smart-tv-qr-setup",
  },
  {
    name: "Hisense & TCL Smart TVs",
    spec: "VIDAA / Google TV · 4K HDR",
    img: "/images/Hisense TV.webp",
    href: "/gb/en/devices/sony-bravia-google-tv-setup",
  },
  {
    name: "iPhone, iPad & Android Phones",
    spec: "iOS 15+ & Android 11+ Mobile",
    img: "/images/iptv/devices/hero-android-handy.webp",
    href: "/gb/en/guides/setup-multi-room-activation",
  },
  {
    name: "Windows, macOS & Laptops",
    spec: "Desktop Players & Web Browsers",
    img: "/images/iptv/devices/hero-windows-mac.webp",
    href: "/apps",
  },
  {
    name: "Smart TVs & Fire TV Cube",
    spec: "Hands-Free Living Room Hubs",
    img: "/images/devices/products/fire-tv-cube.webp",
    href: "/panels",
  },
  {
    name: "Xbox & PlayStation Consoles",
    spec: "Smart Media Player Compatible",
    img: "/images/Xbox.webp",
    href: "/apps",
  },
];

export default function DevicesPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Hardware Compatibility
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Certified Across Every Screen
            </h1>
            <p className="mt-4 text-base text-[#94A3B8]">
              Reseller panel lines run seamlessly on European Smart TVs, dedicated Android TV boxes, Fire TV hardware, Apple TV 4K, tablets, smartphones, and desktop computers.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/devices/devices-collection.webp"
                alt="Complete European Smart TV, tablet, phone, and streaming box collection"
                width={900}
                height={520}
                className="h-60 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DEVICES.map((d) => (
            <Link
              key={d.name}
              href={d.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40 hover:bg-[#172033]"
            >
              <div className="relative h-40 w-full overflow-hidden bg-[#080D18]">
                <Image
                  src={d.img}
                  alt={d.name}
                  width={600}
                  height={360}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="font-display text-base font-bold text-[#F8FAFC]">{d.name}</h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">{d.spec}</p>
                </div>
                <span className="mt-3 inline-block text-xs font-semibold text-[#FF7A24] group-hover:underline">
                  View setup details →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <section className="rounded-3xl border border-white/[0.08] bg-[#111827] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold">Extended Device Matrix</h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Living-room televisions, streaming sticks, tablets, phones, and workstations.
              </p>
            </div>
            <Link
              href="/panels"
              className="rounded-xl bg-[#FF7A24] px-4 py-2 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
            >
              Compare Reseller Panels
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {DEVICE_GALLERY.map((item) => (
              <Link
                key={item.name}
                href={item.slug}
                className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-[#080D18] p-3 text-center transition hover:border-[#FF7A24]/40"
              >
                <Image
                  src={item.src}
                  alt={item.name}
                  width={120}
                  height={90}
                  className="h-14 w-24 rounded-lg object-contain"
                />
                <span className="mt-2 text-xs font-semibold text-[#F8FAFC]">{item.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
