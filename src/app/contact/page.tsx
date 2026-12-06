import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Sales & Support — WhatsApp & Email | EuroStream",
  description:
    "Contact EuroStream onboarding, wholesale credit quotes, Smart TV setup support, and licensing compliance across Europe.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Sales &amp; Support Desk
            </p>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              Contact our European 4K Streaming Partner Desk
            </h1>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Reach out for wholesale panel quotes, evaluation coordination, Smart TV compatibility verification, or licensing questions across our 16 European markets.
            </p>

            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827]">
              <Image
                src="/images/iptv/business/iptv-whatsapp-support.webp"
                alt="EuroStream WhatsApp and Partner Desk onboarding support"
                width={800}
                height={420}
                className="h-44 w-full object-cover"
                priority
              />
            </div>

            <div
              id="whatsapp"
              className="space-y-3 rounded-2xl border border-[#FF7A24]/30 bg-[#172033] p-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#FF7A24]">
                <MessageCircle className="h-5 w-5" />
                <span>WhatsApp Desk (+212 625-218443)</span>
              </div>
              <p className="text-xs text-[#94A3B8]">
                Order a Free Test, Subscription plan, or Reseller Server Panel directly via WhatsApp, or start in our order configurator.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://wa.me/212625218443"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-xl bg-[#FF7A24] px-4 py-2 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
                >
                  Chat on WhatsApp →
                </a>
                <Link
                  href="/order"
                  className="inline-block rounded-xl border border-white/10 bg-[#080D18] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
                >
                  Order Form →
                </Link>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#111827] p-5 text-xs text-[#94A3B8]">
              <p><strong className="text-[#F8FAFC]">Partner Desk:</strong> support@eurostream.eu</p>
              <p><strong className="text-[#F8FAFC]">Licensing &amp; Rights:</strong> rights@eurostream.eu</p>
              <p><strong className="text-[#F8FAFC]">GDPR Privacy:</strong> privacy@eurostream.eu</p>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <ContactForm />
            <div className="flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] p-4">
              <Image
                src="/images/support-team.webp"
                alt="EuroStream Technical Partner Desk team"
                width={200}
                height={120}
                className="h-20 w-32 shrink-0 rounded-xl object-cover"
              />
              <div className="text-xs text-[#94A3B8]">
                <p className="font-semibold text-[#F8FAFC]">Multilingual Onboarding Support</p>
                <p className="mt-1">
                  Coverage for DE, FR, ES, IT, EN, NL, PT, and PL markets with documented test coordination.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
