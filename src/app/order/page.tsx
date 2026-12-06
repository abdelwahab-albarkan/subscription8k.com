import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { ensureDbReady, prisma } from "@/lib/db";
import { OrderFormClient } from "@/components/OrderFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order via WhatsApp — Free Test, Subscriptions & Reseller Panels | EuroStream",
  description:
    "Request a Free Test, 3/6/12 Month IPTV subscription, or 10-Credit Reseller Server Panel directly via WhatsApp.",
  alternates: { canonical: "/order" },
};

interface OrderPageProps {
  searchParams: Promise<{ product?: string; package?: string; requestType?: string }>;
}

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const { product: initialProductSlug, package: initialPackageId, requestType } = await searchParams;
  const initialRequestType = requestType?.toUpperCase() === "FREE_TEST" ? "FREE_TEST" : "SUBSCRIPTION";

  await ensureDbReady();
  const products = await prisma.resellerProduct.findMany({
    orderBy: { sortOrder: "asc" },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/10 px-3.5 py-1 text-xs font-semibold text-[#FF944D]">
              <MessageCircle className="h-3.5 w-3.5" />
              Direct WhatsApp Ordering (+212 625-218443)
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Configure &amp; Order European 4K Streaming via WhatsApp
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
              Select a Client Subscription or Reseller Panel, choose Free Test or Subscription, and open a pre-filled WhatsApp chat with our desk. Track logged requests inside{" "}
              <Link href="/dashboard" className="font-semibold text-[#FF7A24] underline">
                Partner Dashboard
              </Link>
              .
            </p>
          </div>
          <div className="min-w-0 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
              <Image
                src="/images/home/tv-phone-tablet.webp"
                alt="EuroStream multi-device WhatsApp ordering preview"
                width={640}
                height={340}
                className="h-40 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <OrderFormClient
          products={products}
          initialProductSlug={initialProductSlug}
          initialPackageId={initialPackageId}
          initialRequestType={initialRequestType}
        />
      </div>
    </div>
  );
}
