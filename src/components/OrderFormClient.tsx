"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  LayoutDashboard,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Tv,
  Users,
} from "lucide-react";
import { EUROPEAN_COUNTRIES } from "@/lib/europe-config";
import {
  extractPackageSpecs,
  isFreeTestSupported,
  OrderRequestType,
} from "@/lib/whatsapp-order";

export interface OrderProductOption {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  providerName: string | null;
  availabilityStatus: string;
  isPlaceholder: boolean;
  creditsLabel: string;
  packages: Array<{
    id: string;
    name: string;
    credits: number | null;
    priceAmount: number | null;
    currency: string;
    billingNote: string;
    inStock: boolean;
    isPlaceholder: boolean;
  }>;
}

const CLIENT_DURATIONS = ["3 Months", "6 Months", "12 Months"] as const;

export function OrderFormClient({
  products,
  initialProductSlug,
  initialPackageId,
  initialRequestType = "SUBSCRIPTION",
}: {
  products: OrderProductOption[];
  initialProductSlug?: string;
  initialPackageId?: string;
  initialRequestType?: OrderRequestType;
}) {
  const clientProduct = products.find((p) => p.slug === "client-iptv-subscription");
  const resellerProducts = useMemo(
    () => products.filter((p) => p.slug !== "client-iptv-subscription"),
    [products]
  );

  const initialCategory: "client" | "reseller" =
    initialProductSlug && initialProductSlug !== "client-iptv-subscription" && resellerProducts.length > 0
      ? "reseller"
      : clientProduct
      ? "client"
      : "reseller";

  const initialResellerProduct =
    resellerProducts.find((p) => p.slug === initialProductSlug) ??
    resellerProducts.find((p) => p.slug === "european-reseller-panel") ??
    resellerProducts[0];

  const [category, setCategory] = useState<"client" | "reseller">(initialCategory);
  const [resellerProductId, setResellerProductId] = useState<string>(
    initialResellerProduct?.id ?? ""
  );

  // Derive initial duration & connections if client package was deep-linked
  const initialClientPkg = clientProduct?.packages.find((pk) => pk.id === initialPackageId);
  const initialClientSpecs = initialClientPkg
    ? extractPackageSpecs(
        "client-iptv-subscription",
        initialClientPkg.name,
        initialClientPkg.credits,
        initialClientPkg.priceAmount,
        initialClientPkg.currency
      )
    : null;

  const [clientDuration, setClientDuration] = useState<string>(
    initialClientSpecs?.durationLabel ?? "12 Months"
  );
  const [clientPackageId, setClientPackageId] = useState<string>(
    initialClientPkg?.id ??
      clientProduct?.packages.find((pk) => pk.name.startsWith("12 Months · 2 "))?.id ??
      clientProduct?.packages[0]?.id ??
      ""
  );
  const [resellerPackageId, setResellerPackageId] = useState<string>(
    (initialCategory === "reseller" &&
      initialResellerProduct?.packages.find((pk) => pk.id === initialPackageId)?.id) ||
      initialResellerProduct?.packages[0]?.id ||
      ""
  );

  const [requestType, setRequestType] = useState<OrderRequestType>(
    initialRequestType === "FREE_TEST" &&
      isFreeTestSupported(
        initialCategory === "client" ? clientProduct?.slug ?? "" : initialResellerProduct?.slug ?? "",
        initialCategory === "client"
          ? clientProduct?.availabilityStatus ?? ""
          : initialResellerProduct?.availabilityStatus ?? ""
      )
      ? "FREE_TEST"
      : "SUBSCRIPTION"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [countryCode, setCountryCode] = useState("de");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    customerName?: string;
    customerEmail?: string;
    whatsapp?: string;
    selection?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderNumber: string;
    status: string;
    whatsappUrl: string;
    whatsappMessage: string;
  } | null>(null);

  const activeProduct =
    category === "client"
      ? clientProduct
      : resellerProducts.find((p) => p.id === resellerProductId) ?? resellerProducts[0];

  const activePackageId = category === "client" ? clientPackageId : resellerPackageId;
  const activePackage = activeProduct?.packages.find((pk) => pk.id === activePackageId) ?? null;

  const freeTestAllowed = activeProduct
    ? isFreeTestSupported(activeProduct.slug, activeProduct.availabilityStatus)
    : false;

  const availableClientDurations = useMemo(() => {
    if (!clientProduct) return [];
    const set = new Set<string>();
    for (const pk of clientProduct.packages) {
      const m = pk.name.match(/^(\d+\s+Months)/i);
      if (m) set.add(m[1]);
    }
    return CLIENT_DURATIONS.filter((d) => set.has(d));
  }, [clientProduct]);

  const clientPackagesForDuration = useMemo(() => {
    if (!clientProduct) return [];
    return clientProduct.packages.filter((pk) => pk.name.startsWith(clientDuration));
  }, [clientProduct, clientDuration]);

  const selectedSpecs = useMemo(() => {
    if (!activeProduct || !activePackage || requestType === "FREE_TEST") return null;
    return extractPackageSpecs(
      activeProduct.slug,
      activePackage.name,
      activePackage.credits,
      activePackage.priceAmount,
      activePackage.currency
    );
  }, [activeProduct, activePackage, requestType]);

  const handleCategorySwitch = (next: "client" | "reseller") => {
    setCategory(next);
    setServerError(null);
    const nextProd =
      next === "client"
        ? clientProduct
        : resellerProducts.find((p) => p.id === resellerProductId) ?? resellerProducts[0];
    if (nextProd && !isFreeTestSupported(nextProd.slug, nextProd.availabilityStatus) && requestType === "FREE_TEST") {
      setRequestType("SUBSCRIPTION");
    }
  };

  const handleResellerProductChange = (newId: string) => {
    setResellerProductId(newId);
    const prod = resellerProducts.find((p) => p.id === newId);
    setResellerPackageId(prod?.packages[0]?.id ?? "");
    if (prod && !isFreeTestSupported(prod.slug, prod.availabilityStatus) && requestType === "FREE_TEST") {
      setRequestType("SUBSCRIPTION");
    }
  };

  const handleClientDurationChange = (nextDuration: string) => {
    setClientDuration(nextDuration);
    const currentAccounts = activePackage?.credits ?? 2;
    const candidates =
      clientProduct?.packages.filter((pk) => pk.name.startsWith(nextDuration)) ?? [];
    const match = candidates.find((pk) => pk.credits === currentAccounts) ?? candidates[0];
    if (match) setClientPackageId(match.id);
  };

  const validateClientForm = (): boolean => {
    const errors: typeof fieldErrors = {};
    if (customerName.trim().length < 2) {
      errors.customerName = "Full Name is required (minimum 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      errors.customerEmail = "Please enter a valid email address.";
    }
    if (!/^\+?[0-9\s\-()]{6,30}$/.test(whatsapp.trim())) {
      errors.whatsapp = "Valid WhatsApp number is required (e.g. +212600000000).";
    }
    if (!activeProduct) {
      errors.selection = "Please choose a valid product.";
    } else if (requestType === "SUBSCRIPTION" && !activePackage) {
      errors.selection = "Please select a subscription duration / package tier.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submittedOrder) return;
    setServerError(null);

    if (!validateClientForm() || !activeProduct) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: activeProduct.id,
          packageId: requestType === "SUBSCRIPTION" ? activePackage?.id ?? null : null,
          requestType,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          whatsapp: whatsapp.trim(),
          countryCode,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "Unable to submit order request.");
      } else {
        setSubmittedOrder({
          orderNumber: data.order.orderNumber,
          status: data.order.status,
          whatsappUrl: data.whatsappUrl,
          whatsappMessage: data.whatsappMessage,
        });
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setServerError("Network error while creating your WhatsApp order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrder) {
    return (
      <div className="space-y-6 rounded-3xl border border-emeraldAccent-500/30 bg-[#111827] p-6 sm:p-8 text-[#F8FAFC] shadow-card">
        <div className="text-center space-y-2">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emeraldAccent-400" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#FF944D]">
            Order Logged · Status: {submittedOrder.status}
          </p>
          <h2 className="font-display text-2xl font-extrabold">
            Reference: {submittedOrder.orderNumber}
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[#94A3B8]">
            Your order details have been saved on the server. Complete your request by sending the pre-filled WhatsApp message below.
          </p>
        </div>

        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#080D18] p-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
            WhatsApp Message Preview
          </p>
          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#F8FAFC]">
            {submittedOrder.whatsappMessage}
          </pre>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={submittedOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-[#080D18] shadow-lg transition hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4" />
            Order via WhatsApp (+212 625-218443)
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#172033] px-5 py-3 text-sm font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
          >
            <LayoutDashboard className="h-4 w-4 text-[#FF7A24]" />
            Track in Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="min-w-0 lg:col-span-8 space-y-6 rounded-3xl border border-white/[0.08] bg-[#111827] p-5 sm:p-8 text-[#F8FAFC] shadow-card"
      >
        <div className="border-b border-white/[0.08] pb-4">
          <h2 className="font-display text-xl font-bold">
            Configure Your WhatsApp Request
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Choose Client Subscription or Reseller Server Panel, select Free Test or Subscription, and send directly via WhatsApp.
          </p>
        </div>

        {serverError && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {serverError}
          </div>
        )}

        {/* 1. Product Category Toggle */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            1. Product Category *
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {clientProduct && (
              <button
                type="button"
                onClick={() => handleCategorySwitch("client")}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  category === "client"
                    ? "border-[#FF7A24] bg-[#FF7A24]/15"
                    : "border-white/10 bg-[#080D18] hover:border-white/25"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172033] text-[#FF7A24]">
                  <Tv className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[#F8FAFC]">
                    Client Subscriptions
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    3, 6 &amp; 12 Months · 1–4 Accounts ($39.99–$179.99)
                  </p>
                </div>
              </button>
            )}

            {resellerProducts.length > 0 && (
              <button
                type="button"
                onClick={() => handleCategorySwitch("reseller")}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  category === "reseller"
                    ? "border-[#FF7A24] bg-[#FF7A24]/15"
                    : "border-white/10 bg-[#080D18] hover:border-white/25"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172033] text-[#FF7A24]">
                  <Layers className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[#F8FAFC]">
                    Reseller Server Panels
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    10 Credits (120 Months / 10 Years) · $300.00
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* If Reseller Category, allow selecting which panel product */}
        {category === "reseller" && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Reseller Panel *
            </label>
            <select
              value={resellerProductId}
              onChange={(e) => handleResellerProductChange(e.target.value)}
              className="w-full max-w-full truncate rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF7A24] focus:outline-none"
            >
              {resellerProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.creditsLabel})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 2. Request Type (Free Test vs Subscription) */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            2. Request Type *
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!freeTestAllowed}
              onClick={() => setRequestType("FREE_TEST")}
              className={`flex items-center justify-between rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                requestType === "FREE_TEST"
                  ? "border-[#FF7A24] bg-[#FF7A24]/15"
                  : "border-white/10 bg-[#080D18] hover:border-white/25"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#FF7A24]" />
                <div>
                  <p className="text-sm font-bold text-[#F8FAFC]">Free Test</p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {freeTestAllowed
                      ? "Evaluate playback & compatibility first"
                      : "Unavailable for this panel"}
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRequestType("SUBSCRIPTION")}
              className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                requestType === "SUBSCRIPTION"
                  ? "border-[#FF7A24] bg-[#FF7A24]/15"
                  : "border-white/10 bg-[#080D18] hover:border-white/25"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF7A24]" />
                <div>
                  <p className="text-sm font-bold text-[#F8FAFC]">Subscription</p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {category === "client"
                      ? "Choose 3, 6, or 12 Months plan"
                      : "Select reseller credit package"}
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* 3A. Client Subscription Options (only if category === "client" && requestType === "SUBSCRIPTION") */}
        {category === "client" && requestType === "SUBSCRIPTION" && (
          <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#080D18] p-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2.5">
                Subscription Duration *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {availableClientDurations.map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => handleClientDurationChange(dur)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      clientDuration === dur
                        ? "border-[#FF7A24] bg-[#FF7A24] text-[#080D18]"
                        : "border-white/10 bg-[#111827] text-[#F8FAFC] hover:border-white/25"
                    }`}
                  >
                    {dur}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2.5">
                Connections / Accounts ({clientDuration}) *
              </label>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {clientPackagesForDuration.map((pk) => {
                  const selected = pk.id === clientPackageId;
                  return (
                    <button
                      key={pk.id}
                      type="button"
                      onClick={() => setClientPackageId(pk.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        selected
                          ? "border-[#FF7A24] bg-[#FF7A24]/15"
                          : "border-white/10 bg-[#111827] hover:border-white/25"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#F8FAFC]">
                        <Users className="h-3.5 w-3.5 text-[#FF7A24]" />
                        {pk.credits} {pk.credits === 1 ? "Account" : "Accounts"}
                      </span>
                      <span className="font-display text-sm font-extrabold text-[#FF7A24]">
                        {pk.priceAmount !== null
                          ? `${pk.currency === "USD" ? "$" : `${pk.currency} `}${pk.priceAmount.toFixed(2)}`
                          : "Pending"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3B. Reseller Panel Packages (only if category === "reseller" && requestType === "SUBSCRIPTION") */}
        {category === "reseller" && requestType === "SUBSCRIPTION" && activeProduct && (
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#080D18] p-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Available Reseller Packages ({activeProduct.name}) *
            </label>
            <div className="grid gap-3">
              {activeProduct.packages.map((pk) => {
                const selected = pk.id === resellerPackageId;
                const specs = extractPackageSpecs(
                  activeProduct.slug,
                  pk.name,
                  pk.credits,
                  pk.priceAmount,
                  pk.currency
                );
                return (
                  <button
                    key={pk.id}
                    type="button"
                    onClick={() => setResellerPackageId(pk.id)}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-[#FF7A24] bg-[#FF7A24]/15"
                        : "border-white/10 bg-[#111827] hover:border-white/25"
                    }`}
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#F8FAFC]">{pk.name}</p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {specs.connectionsDisplay ?? "Credits Configurable"}
                        {specs.durationLabel ? ` · ${specs.durationLabel}` : ""}
                      </p>
                    </div>
                    <span className="font-display text-base font-extrabold text-[#FF7A24]">
                      {specs.priceDisplay ?? "Admin Price Pending"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {fieldErrors.selection && (
          <p className="text-xs font-medium text-red-400">{fieldErrors.selection}</p>
        )}

        {/* 4. Customer Information Form */}
        <div className="space-y-4 border-t border-white/[0.08] pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            3. Customer Information
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="order-name" className="block text-xs font-semibold text-[#94A3B8]">
                Full Name *
              </label>
              <input
                id="order-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Alex Weber"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.customerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="order-email" className="block text-xs font-semibold text-[#94A3B8]">
                Email Address *
              </label>
              <input
                id="order-email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="alex@example.eu"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
              />
              {fieldErrors.customerEmail && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.customerEmail}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="order-whatsapp" className="block text-xs font-semibold text-[#94A3B8]">
                WhatsApp Number *
              </label>
              <input
                id="order-whatsapp"
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+212 6XX XXX XXX or +49 170 ..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
              />
              {fieldErrors.whatsapp && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.whatsapp}</p>
              )}
            </div>

            <div>
              <label htmlFor="order-country" className="block text-xs font-semibold text-[#94A3B8]">
                Country / Market
              </label>
              <select
                id="order-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF7A24] focus:outline-none"
              >
                {EUROPEAN_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="order-notes" className="block text-xs font-semibold text-[#94A3B8]">
              Preferred App or Device Notes (Optional)
            </label>
            <textarea
              id="order-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Samsung Tizen, Apple TV 4K, TiviMate, IPTV Smarters Pro..."
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !activeProduct}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#FF7A24] px-6 py-4 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D] disabled:opacity-50"
        >
          <MessageCircle className="h-4 w-4" />
          {submitting ? "Creating WhatsApp Request..." : "Order via WhatsApp"}
        </button>
      </form>

      {/* Live Order Summary Sidebar */}
      <aside className="min-w-0 lg:col-span-4 space-y-5 rounded-3xl border border-white/[0.08] bg-[#172033] p-6 shadow-card">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FF7A24]">
          Order Summary
        </p>

        {activeProduct?.logoUrl && (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080D18]">
            <Image
              src={activeProduct.logoUrl}
              alt={activeProduct.name}
              width={600}
              height={320}
              className="h-36 w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-2.5 border-b border-white/[0.08] pb-4 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-[#94A3B8]">Product</span>
            <span className="text-right font-bold text-[#F8FAFC]">{activeProduct?.name}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#94A3B8]">Request Type</span>
            <span className="font-semibold text-[#FF944D]">
              {requestType === "FREE_TEST" ? "Free Test" : "Subscription"}
            </span>
          </div>

          {requestType === "SUBSCRIPTION" && selectedSpecs?.durationLabel && (
            <div className="flex justify-between gap-2">
              <span className="text-[#94A3B8]">Duration</span>
              <span className="font-semibold text-[#F8FAFC]">{selectedSpecs.durationLabel}</span>
            </div>
          )}

          {requestType === "SUBSCRIPTION" && selectedSpecs?.connectionsDisplay && (
            <div className="flex justify-between gap-2">
              <span className="text-[#94A3B8]">
                {category === "client" ? "Connections" : "Credits"}
              </span>
              <span className="font-semibold text-[#F8FAFC]">{selectedSpecs.connectionsDisplay}</span>
            </div>
          )}
        </div>

        {requestType === "SUBSCRIPTION" ? (
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold uppercase text-[#94A3B8]">Product Price</span>
            <span className="font-display text-2xl font-extrabold text-[#FF7A24]">
              {selectedSpecs?.priceDisplay ?? "Quote Pending"}
            </span>
          </div>
        ) : (
          <div className="rounded-xl border border-emeraldAccent-500/30 bg-emeraldAccent-500/10 px-4 py-3 text-xs font-semibold text-emeraldAccent-400">
            Free Test selected — no duration or price applied.
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#080D18] p-3.5 text-[11px] leading-relaxed text-[#94A3B8]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
          <span>
            Orders are logged with status <strong>WHATSAPP_PENDING</strong> and finalized directly on WhatsApp (+212 625-218443).
          </span>
        </div>
      </aside>
    </div>
  );
}
