import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Globe, Server } from "lucide-react";

export const metadata: Metadata = {
  title: "About EuroStream — European Streaming & Partner Infrastructure",
  description:
    "Learn about EuroStream's credit-based European reseller marketplace, authorized distribution standards, and 16-country support.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              About EuroStream
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Infrastructure &amp; Transparent Onboarding
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#94A3B8]">
              EuroStream connects European partners with credit-based panel workflows, official Smart TV &amp; player compatibility, and localized documentation across 16 European countries in 8 languages.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/home/living-room-hero.webp"
                alt="EuroStream European Smart TV playback architecture"
                width={900}
                height={540}
                className="h-56 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Rights-First Policy",
              img: "/images/iptv/guides/iptv-datenschutz.webp",
              body: "We promote authorized reseller panels and licensed regional distributions aligned with national regulators and EU Regulation 2017/1128.",
            },
            {
              icon: Server,
              title: "Documented Order Review",
              img: "/images/iptv/business/iptv-vergleich.webp",
              body: "We never fabricate provider claims, prices, or auto-provisioning—orders go through verified review and test coordination.",
            },
            {
              icon: Globe,
              title: "16 Localized Markets",
              img: "/images/iptv/business/iptv-support.webp",
              body: "Dedicated market intelligence, router & ISP guidance, and multilingual onboarding from Germany and France to Poland and Ireland.",
            },
          ].map((card) => (
            <div key={card.title} className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827]">
              <Image
                src={card.img}
                alt={card.title}
                width={700}
                height={380}
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                <card.icon className="h-6 w-6 text-[#FF7A24]" />
                <h2 className="mt-4 font-display text-lg font-bold text-[#F8FAFC]">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{card.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="gap-6 rounded-3xl border border-white/[0.08] bg-[#172033] p-7 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Explore Reseller Panels &amp; Markets</h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Inspect our panel catalog or contact partner sales directly.
            </p>
          </div>
          <div className="mt-4 flex shrink-0 flex-wrap gap-3 sm:mt-0">
            <Link href="/panels" className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18]">
              View Reseller Panels
            </Link>
            <Link href="/contact" className="rounded-xl border border-white/10 bg-[#080D18] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC]">
              Contact Partner Desk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
