"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Layers, ShieldCheck, ShoppingBag, Users } from "lucide-react";
import { CLIENT_IPTV_PLANS, RESELLER_OFFER } from "@/lib/store/pricing-config";

export interface DbPackageRef {
  id: string;
  name: string;
  priceAmount: number | null;
  currency: string;
  credits: number | null;
}

export function PricingInteractive({
  clientPackages = [],
  resellerProductSlug = "european-reseller-panel",
  resellerPackageId,
}: {
  clientPackages?: DbPackageRef[];
  resellerProductSlug?: string;
  resellerPackageId?: string;
}) {
  const [duration, setDuration] = useState<3 | 6 | 12>(12);

  const activePlans = CLIENT_IPTV_PLANS.filter((p) => p.durationMonths === duration);

  const findMatchingPackageId = (durationLabel: string, accounts: number): string | undefined => {
    const targetPrefix = `${durationLabel} · ${accounts} `;
    return clientPackages.find((pk) => pk.name.startsWith(targetPrefix))?.id;
  };

  return (
    <div className="space-y-8">
      {/* Duration Switcher Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111827] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FF7A24]">
            Client IPTV Subscription Plans
          </p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Select subscription length ({duration} Months) and choose 1 to 4 simultaneous accounts.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-white/[0.08] bg-[#080D18] p-1">
          {[
            { months: 3 as const, label: "3 Months" },
            { months: 6 as const, label: "6 Months" },
            { months: 12 as const, label: "12 Months (Best Value)" },
          ].map((opt) => (
            <button
              key={opt.months}
              type="button"
              onClick={() => setDuration(opt.months)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
                duration === opt.months
                  ? "bg-[#FF7A24] text-[#080D18]"
                  : "text-[#94A3B8] hover:text-[#F8FAFC]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Account Tier Cards (1, 2, 3, 4 Accounts) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {activePlans.map((plan) => {
          const pkgId = findMatchingPackageId(plan.durationLabel, plan.accounts);
          const orderHref = pkgId
            ? `/order?product=client-iptv-subscription&package=${pkgId}`
            : "/order?product=client-iptv-subscription";
          const isFeatured = plan.accounts === 2;

          return (
            <div
              key={`${plan.durationMonths}-${plan.accounts}`}
              className={`flex flex-col justify-between rounded-3xl border p-6 transition ${
                isFeatured
                  ? "border-[#FF7A24]/60 bg-[#172033] shadow-card"
                  : "border-white/[0.08] bg-[#111827] hover:border-white/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                    <Users className="h-3.5 w-3.5 text-[#FF7A24]" />
                    {plan.accounts} {plan.accounts === 1 ? "Account" : "Accounts"}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FF944D]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-extrabold text-[#F8FAFC]">
                    ${plan.priceUsd.toFixed(2)}
                  </span>
                  <span className="text-xs font-medium text-[#94A3B8]">
                    / {plan.durationLabel}
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-[#94A3B8]">
                  {plan.accounts} simultaneous {plan.accounts === 1 ? "stream" : "streams"} active at once
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-xs text-[#F8FAFC]/90">
                  {[
                    `${plan.durationLabel} full access (${plan.accounts} ${plan.accounts === 1 ? "account" : "accounts"})`,
                    "4K UHD HDR10 & 50fps Live Channels",
                    "Movies, Series VOD & 7-Day EPG",
                    "Smart TV, Apple TV, Fire TV, TiviMate & Smarters",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7A24]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <Link
                  href={orderHref}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
                    isFeatured
                      ? "bg-[#FF7A24] text-[#080D18] shadow-accent hover:bg-[#FF944D]"
                      : "border border-white/10 bg-[#080D18] text-[#F8FAFC] hover:border-[#FF7A24]/50"
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Select {plan.accounts} {plan.accounts === 1 ? "Account" : "Accounts"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dedicated Reseller Panel Offer Card ($300 for 10 Credits = 120 Months / 10 Years) */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#FF7A24]/40 bg-gradient-to-r from-[#172033] via-[#111827] to-[#172033] p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-1 text-xs font-bold text-[#FF944D]">
            <Layers className="h-3.5 w-3.5" />
            High-Stability Reseller Server Panel
          </div>
          <h3 className="font-display text-2xl font-extrabold text-[#F8FAFC] sm:text-3xl">
            {RESELLER_OFFER.credits} Credits Panel — {RESELLER_OFFER.totalMonths} Months ({RESELLER_OFFER.totalYears} Years)
          </h3>
          <p className="max-w-2xl text-sm text-[#94A3B8]">
            Manage and issue subscriber accounts cleanly from your own reseller dashboard. Receive {RESELLER_OFFER.credits} credits equal to {RESELLER_OFFER.totalMonths} months ({RESELLER_OFFER.totalYears} years total) with zero setup fee and non-expiring balance.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#F8FAFC]/90">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#FF7A24]" />
              Xtream Codes &amp; M3U Panel
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emeraldAccent-400" />
              Credits Never Expire
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 rounded-2xl border border-white/10 bg-[#080D18] p-6 lg:min-w-[240px] lg:items-end">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Reseller Server Price
          </p>
          <p className="font-display text-4xl font-extrabold text-[#FF7A24]">
            ${RESELLER_OFFER.priceUsd.toFixed(0)}
          </p>
          <p className="text-xs text-[#94A3B8]">
            10 Credits · 120 Months / 10 Years
          </p>
          <Link
            href={
              resellerPackageId
                ? `/order?product=${resellerProductSlug}&package=${resellerPackageId}`
                : `/order?product=${resellerProductSlug}`
            }
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-5 py-3 text-xs font-bold text-[#080D18] shadow-accent hover:bg-[#FF944D]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Order Reseller Panel — $300
          </Link>
        </div>
      </div>
    </div>
  );
}
