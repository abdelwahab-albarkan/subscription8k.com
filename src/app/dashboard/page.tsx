import type { Metadata } from "next";
import { PartnerDashboardClient } from "@/components/PartnerDashboardClient";

export const metadata: Metadata = {
  title: "Customer & Partner Dashboard — Order & Activation Portal | EuroStream",
  description:
    "Inspect live reseller order status, credit package terms, activation readiness, renewal requests, and logged support tickets.",
  alternates: { canonical: "/dashboard" },
  robots: { index: false, follow: true },
};

export default function DashboardPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
            EuroStream Client Console
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            European 4K Streaming Partner &amp; Order Dashboard
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Manage active order requests, credit package specifications, activation verification status, renewal submissions, and support communication.
          </p>
        </div>

        <PartnerDashboardClient />
      </div>
    </div>
  );
}
