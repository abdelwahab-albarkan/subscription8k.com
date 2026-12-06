"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  KeyRound,
  MessageSquare,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

interface DashboardOrderResponse {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    isPaid: boolean;
    customerName: string;
    customerEmail: string;
    whatsapp: string | null;
    countryCode: string;
    companyOrBrand: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
    product: {
      name: string;
      slug: string;
      creditsLabel: string;
      creditsExpire: boolean;
      providerName: string | null;
    };
    package: {
      id: string;
      name: string;
      credits: number | null;
      priceAmount: number | null;
      currency: string;
    } | null;
  };
  relatedOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    createdAt: string;
    product: { name: string; slug: string };
    package: { name: string; credits: number | null; priceAmount: number | null; currency: string } | null;
  }>;
  inquiries: Array<{
    id: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
}

const STATUS_BADGE: Record<string, string> = {
  WHATSAPP_PENDING: "border-[#FF7A24]/40 bg-[#FF7A24]/15 text-[#FF944D]",
  PENDING_REVIEW: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  TEST_COORDINATED: "border-blue-500/30 bg-blue-500/15 text-blue-300",
  AWAITING_PAYMENT: "border-[#FF7A24]/40 bg-[#FF7A24]/15 text-[#FF944D]",
  COMPLETED: "border-emeraldAccent-500/40 bg-emeraldAccent-500/15 text-emeraldAccent-400",
  CANCELLED: "border-red-500/30 bg-red-500/15 text-red-300",
};

export function PartnerDashboardClient() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardOrderResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "support" | "settings">("overview");
  const [supportSubject, setSupportSubject] = useState("Activation & Setup Question");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSending, setSupportSending] = useState(false);
  const [supportNotice, setSupportNotice] = useState<string | null>(null);
  const [preferredApp, setPreferredApp] = useState("TiviMate IPTV Player");

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/store/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Unable to locate order.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while fetching dashboard details.");
    } finally {
      setLoading(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSupportSending(true);
    setSupportNotice(null);
    try {
      const res = await fetch("/api/store/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.order.customerName,
          email: data.order.customerEmail,
          whatsapp: data.order.whatsapp,
          countryCode: data.order.countryCode,
          subject: `[${data.order.orderNumber}] ${supportSubject}`,
          message: supportMessage,
        }),
      });
      if (res.ok) {
        setSupportMessage("");
        setSupportNotice("Support ticket logged in the database.");
        const refresh = await fetch("/api/store/dashboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber: data.order.orderNumber, email: data.order.customerEmail }),
        });
        if (refresh.ok) {
          setData(await refresh.json());
        }
      } else {
        setSupportNotice("Unable to submit support message.");
      }
    } finally {
      setSupportSending(false);
    }
  };

  if (!data) {
    return (
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleLookup}
          className="lg:col-span-7 space-y-5 rounded-3xl border border-white/[0.08] bg-[#111827] p-7 sm:p-8 shadow-card"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/10 px-3 py-1 text-xs font-semibold text-[#FF944D]">
              <KeyRound className="h-3.5 w-3.5" />
              Order &amp; Partner Portal
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC]">
              Access Your Order &amp; Panel Status
            </h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Enter the Order Reference generated at checkout (e.g., <code className="text-[#F8FAFC]">ES-A1B2C3</code>) and your contact email to inspect live backend order state, expiration policy, and support tickets.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Order Reference ID *
              </label>
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="ES-XXXXXX"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Contact Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@example.eu"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3.5 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D] disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            {loading ? "Verifying Records..." : "Load Partner Dashboard"}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4 rounded-3xl border border-white/[0.08] bg-[#111827] p-7">
          <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
            Transparent Verification Policy
          </h3>
          <ul className="space-y-3 text-xs leading-relaxed text-[#94A3B8]">
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A24]" />
              <span>
                Status values reflect live database state: orders never display as Paid or Active until confirmed in backend fulfillment.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emeraldAccent-400" />
              <span>
                Track evaluation coordination, credit bundle terms, and renewal options in one interface.
              </span>
            </li>
          </ul>
          <div className="pt-2 border-t border-white/[0.08]">
            <p className="text-xs text-[#94A3B8]">Need to submit a new reseller order first?</p>
            <Link
              href="/order"
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#172033] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#FF7A24]"
            >
              <ShoppingBag className="h-4 w-4 text-[#FF7A24]" />
              Submit New Order Request →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { order, relatedOrders, inquiries } = data;
  const badgeStyle = STATUS_BADGE[order.status] ?? "border-white/15 bg-[#172033] text-[#F8FAFC]";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/[0.08] bg-[#111827] p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Authenticated Order Session · {order.customerEmail}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
            Welcome back, {order.customerName}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full border px-3.5 py-1 text-xs font-bold ${badgeStyle}`}>
            Status: {order.status}
          </span>
          <button
            type="button"
            onClick={() => setData(null)}
            className="rounded-xl border border-white/10 bg-[#172033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-white/25"
          >
            Switch Account
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {[
          { key: "overview", label: "Subscription & Activation", icon: ShieldCheck },
          { key: "orders", label: `Orders (${relatedOrders.length})`, icon: ShoppingBag },
          { key: "support", label: `Support Requests (${inquiries.length})`, icon: MessageSquare },
          { key: "settings", label: "Account Settings", icon: Settings },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.key
                ? "bg-[#FF7A24] text-[#080D18]"
                : "border border-white/[0.08] bg-[#111827] text-[#94A3B8] hover:text-[#F8FAFC]"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A24]">
              Selected Panel &amp; Package
            </p>
            <h3 className="font-display text-xl font-bold text-[#F8FAFC]">{order.product.name}</h3>
            <p className="text-xs text-[#94A3B8]">
              Package: <strong className="text-[#F8FAFC]">{order.package?.name ?? "Standard Request"}</strong>
            </p>
            <p className="text-xs text-[#94A3B8]">
              Credits:{" "}
              <strong className="text-[#F8FAFC]">
                {order.package?.credits !== null && order.package?.credits !== undefined
                  ? `${order.package.credits} Credits`
                  : order.product.creditsLabel}
              </strong>
            </p>
            <p className="text-xs text-[#94A3B8]">
              Expiration:{" "}
              <strong className="text-[#F8FAFC]">
                {order.product.creditsExpire ? "Per provider expiration schedule" : "Non-expiring balance"}
              </strong>
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A24]">
              Order &amp; Onboarding State
            </p>
            <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
              {order.isPaid ? "Confirmed & Active" : "Awaiting WhatsApp Confirmation"}
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              {order.isPaid
                ? "Your order is active. Credentials are coordinated directly with our desk."
                : "Current backend status: " +
                  order.status +
                  ". Requests remain in pending state until coordinated directly with our WhatsApp support desk."}
            </p>
            <p className="text-xs text-[#94A3B8]">
              Order Reference: <strong className="text-[#F8FAFC]">{order.orderNumber}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#172033] p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-emeraldAccent-400">
                Renewal &amp; Expansion
              </p>
              <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                Need Additional Credits or Another Panel?
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Submit a quick renewal or bundle top-up request linked to your existing panel selection.
              </p>
            </div>
            <Link
              href={`/order?product=${order.product.slug}${order.package ? `&package=${order.package.id}` : ""}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-4 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Request Renewal / Top-Up
            </Link>
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#111827]">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-white/[0.08] bg-[#080D18] text-xs uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Panel / Tier</th>
                <th className="px-5 py-4">Order Status</th>
                <th className="px-5 py-4">Logged Date</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {relatedOrders.map((row) => (
                <tr key={row.id}>
                  <td className="px-5 py-4 font-bold text-[#F8FAFC]">{row.orderNumber}</td>
                  <td className="px-5 py-4 text-[#94A3B8]">
                    {row.product.name} · {row.package?.name ?? "Standard"}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[row.status] ?? "border-white/10 text-[#F8FAFC]"}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#94A3B8]">
                    {new Date(row.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/order?product=${row.product.slug}`}
                      className="text-xs font-semibold text-[#FF7A24] hover:underline"
                    >
                      Renew →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "support" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSupportSubmit}
            className="lg:col-span-5 space-y-4 rounded-2xl border border-white/[0.08] bg-[#111827] p-6"
          >
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">Log a Partner Support Ticket</h3>
            {supportNotice && (
              <div className="flex items-center gap-2 rounded-xl border border-emeraldAccent-500/30 bg-emeraldAccent-500/10 px-3 py-2 text-xs text-emeraldAccent-400">
                <CheckCircle2 className="h-4 w-4" />
                {supportNotice}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Topic
              </label>
              <select
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3 py-2.5 text-sm text-[#F8FAFC]"
              >
                <option>Activation &amp; Setup Question</option>
                <option>Evaluation Test Coordination</option>
                <option>Smart TV Player Configuration</option>
                <option>Credit Renewal / Billing Quote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                placeholder="Describe your device, app, or question..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3 py-2.5 text-sm text-[#F8FAFC]"
              />
            </div>
            <button
              type="submit"
              disabled={supportSending}
              className="w-full rounded-xl bg-[#FF7A24] px-4 py-2.5 text-xs font-bold text-[#080D18] hover:bg-[#FF944D]"
            >
              {supportSending ? "Submitting..." : "Submit Support Request"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6 text-sm text-[#94A3B8]">
                No prior support messages found for {order.customerEmail}.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-[#F8FAFC]">{inq.subject}</h4>
                    <span className="rounded-full border border-white/10 bg-[#080D18] px-2.5 py-0.5 text-[11px] font-semibold text-[#FF7A24]">
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{inq.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-6 space-y-5 max-w-2xl">
          <h3 className="font-display text-lg font-bold text-[#F8FAFC]">Partner Preferences &amp; Privacy</h3>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-white/[0.08] bg-[#080D18] p-4">
              <p className="text-[#94A3B8]">Registered Email</p>
              <p className="mt-1 font-semibold text-[#F8FAFC]">{order.customerEmail}</p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#080D18] p-4">
              <p className="text-[#94A3B8]">Target European Market</p>
              <p className="mt-1 font-semibold uppercase text-[#F8FAFC]">{order.countryCode}</p>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Default Player Preference
            </label>
            <select
              value={preferredApp}
              onChange={(e) => setPreferredApp(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
            >
              <option>TiviMate IPTV Player</option>
              <option>IPTV Smarters Pro</option>
              <option>IBO Player Pro</option>
              <option>Smart IPTV (SIPTV)</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/privacy" className="text-xs font-semibold text-[#FF7A24] hover:underline">
              GDPR Privacy Policy →
            </Link>
            <Link href="/refund-policy" className="text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]">
              Review &amp; Refund Policy →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
