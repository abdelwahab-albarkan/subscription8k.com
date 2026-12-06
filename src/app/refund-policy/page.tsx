import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund & Evaluation Review Policy | EuroStream",
  description:
    "How EuroStream handles pre-payment panel evaluations, review status verification, and credit refund eligibility.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 border-b border-white/[0.08] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
            Billing &amp; Onboarding Safeguards
          </p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            European 4K Streaming Refund &amp; Order Review Policy
          </h1>
          <p className="text-sm text-[#94A3B8]">
            Clear safeguards built around test-before-payment onboarding so resellers can validate device and player compatibility first.
          </p>
        </div>

        <div className="space-y-6">
          {[
            {
              title: "1. Evaluation Before Final Invoicing",
              body: "Because orders submitted via /order enter PENDING_REVIEW without an upfront card charge, partners receive an opportunity to verify Smart TV app compatibility and channel coverage before finalizing payment.",
            },
            {
              title: "2. Order Status Verification",
              body: "Orders are never displayed as paid or completed until verified by the backend administrator. You can check your exact live order status anytime inside the Partner Dashboard (/dashboard).",
            },
            {
              title: "3. Support & Billing Resolution",
              body: "For confirmed wholesale transactions experiencing technical provisioning issues unresolved by our engineering desk, contact support@eurostream.eu with your ES-XXXXXX order reference.",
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
          <Link href="/dashboard" className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]">
            Check Order Status
          </Link>
          <Link href="/order" className="rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC]">
            Submit Request
          </Link>
        </div>
      </div>
    </div>
  );
}
