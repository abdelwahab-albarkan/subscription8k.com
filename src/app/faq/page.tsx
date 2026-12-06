import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { HelpCircle } from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Streaming & Reseller FAQ — Credits, Compatibility & Rights | EuroStream",
  description:
    "Answers about EuroStream reseller panels, credit bundles, order verification, Xtream Codes / M3U compatibility, and EU licensing compliance.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    question: "How do wholesale reseller credits work?",
    answer:
      "Resellers acquire credit bundles configured in our store catalog. Credits are deducted only when activating or renewing customer lines, and allocated credits do not expire unless specified by an upstream provider.",
  },
  {
    question: "Why do some panel prices display as Admin Price Pending?",
    answer:
      "We never fabricate provider claims, wholesale pricing, or credit tiers. Unconfigured items stay marked Admin Price Pending until set directly by your administrator in /admin.",
  },
  {
    question: "Which IPTV player apps and Smart TVs are supported?",
    answer:
      "Standard Xtream Codes API, M3U Plus, and XMLTV EPG output work seamlessly on IPTV Smarters Pro, TiviMate, IBO Player Pro, Smart IPTV (SIPTV), Samsung Tizen, LG webOS, Apple TV 4K, and Amazon Fire TV.",
  },
  {
    question: "When does payment happen and how are orders tracked?",
    answer:
      "Every submitted request enters PENDING_REVIEW so our team can verify market compatibility and coordinate evaluation access prior to invoicing. Track real-time order state inside /dashboard.",
  },
  {
    question: "Are services structured for European legal compliance?",
    answer:
      "EuroStream promotes strictly authorized reseller panels and licensed regional distributions in compliance with national broadcast regulators and EU Regulation 2017/1128 portability.",
  },
];

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "FAQ", item: `${SITE_URL}/faq` },
    ],
  };

  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              <HelpCircle className="h-4 w-4" />
              Knowledge Base
            </p>
            <h1 className="font-display text-4xl font-extrabold">
              European 4K Streaming — Frequently Asked Questions
            </h1>
            <p className="text-base text-[#94A3B8]">
              Clear answers on reseller credits, device setup, order review, and EU portability.{" "}
              <Link href="/countries" className="font-semibold text-[#FF7A24] hover:underline">
                Browse country hubs →
              </Link>
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
              <Image
                src="/images/iptv/guides/iptv-anleitung.webp"
                alt="EuroStream streaming documentation and FAQ"
                width={800}
                height={420}
                className="h-44 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <FaqAccordion items={FAQS} />
      </div>
    </div>
  );
}
