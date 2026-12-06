import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Lock, ShieldAlert, LifeBuoy, FileCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Support Center — Security, GDPR & App Verification | EuroStream",
  description:
    "Manage account security, two-factor authentication, GDPR privacy controls, official app verification, and technical support.",
  alternates: { canonical: "/support" },
};

const SUPPORT_CARDS = [
  {
    icon: Lock,
    title: "Account Security & 2FA",
    desc: "Enable TOTP two-factor authentication and revoke unrecognized Smart TV sessions.",
    href: "/gb/en/support/account-security-2fa",
    img: "/images/iptv/guides/iptv-sicherheit.webp",
  },
  {
    icon: FileCheck,
    title: "GDPR Privacy & Data Controls",
    desc: "Export your records or manage EU consent preferences at any time.",
    href: "/gb/en/support/gdpr-privacy-controls",
    img: "/images/iptv/guides/iptv-datenschutz.webp",
  },
  {
    icon: ShieldAlert,
    title: "Official App Store Verification",
    desc: "Verify authentic publisher signatures on Tizen, webOS, tvOS, and Google Play.",
    href: "/gb/en/support/official-app-verification",
    img: "/images/iptv/apps/iptv-apps.webp",
  },
  {
    icon: LifeBuoy,
    title: "Regional Technical Support",
    desc: "Submit a diagnostic telemetry ID for fast routing and playback troubleshooting.",
    href: "/gb/en/support/regional-technical-support",
    img: "/images/support-team.webp",
  },
];

export default function SupportPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Support Center
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Security, Privacy &amp; Partner Support
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#94A3B8]">
              Documentation for reseller security, GDPR compliance, and verified troubleshooting across all 16 European markets.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv/business/iptv-support.webp"
                alt="EuroStream Partner Support Desk across Europe"
                width={900}
                height={520}
                className="h-52 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {SUPPORT_CARDS.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40"
            >
              <Image
                src={card.img}
                alt={card.title}
                width={800}
                height={420}
                className="h-44 w-full object-cover"
              />
              <div className="p-6">
                <card.icon className="h-6 w-6 text-[#FF7A24]" />
                <h2 className="mt-3 font-display text-lg font-bold text-[#F8FAFC]">{card.title}</h2>
                <p className="mt-2 text-sm text-[#94A3B8]">{card.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
