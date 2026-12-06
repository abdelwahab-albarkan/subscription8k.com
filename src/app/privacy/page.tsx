import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy (GDPR) | EuroStream",
  description:
    "EU GDPR data handling, minimal collection for reseller order requests, and privacy rights across European markets.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 border-b border-white/[0.08] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
            GDPR Data Protection
          </p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            European 4K Streaming Privacy Policy
          </h1>
          <p className="text-sm text-[#94A3B8]">
            European Union General Data Protection Regulation (GDPR) disclosures for visitors, subscribers, and reseller partners.
          </p>
        </div>

        <div className="space-y-6">
          {[
            {
              title: "1. Data Collected via Order & Support Forms",
              body: "When you submit an order request or contact inquiry, we store only the information you provide (name, email, optional WhatsApp/brand handle, target country, and notes) solely to coordinate partner onboarding and technical support.",
            },
            {
              title: "2. Your Rights Under EU GDPR",
              body: "You may request access, correction, export, or deletion of your inquiry and order contact details at any time by contacting privacy@eurostream.eu or reviewing our GDPR privacy documentation.",
            },
            {
              title: "3. Security & Non-Disclosure",
              body: "Credentials, admin endpoints, and internal research configurations remain strictly server-side and are never exposed in client bundles.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6"
            >
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/contact" className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]">
            Contact Privacy Desk
          </Link>
          <Link href="/terms" className="rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC]">
            Terms of Service
          </Link>
        </div>
      </div>
    </div>
  );
}
