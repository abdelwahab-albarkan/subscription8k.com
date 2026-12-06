"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [topic, setTopic] = useState("Reseller Panel Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/store/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          whatsapp: whatsapp || null,
          subject: topic,
          message,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to send inquiry.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emeraldAccent-500/30 bg-[#111827] p-8 text-center text-[#F8FAFC]">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emeraldAccent-400" />
        <h3 className="mt-3 font-display text-xl font-bold">Inquiry Logged</h3>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Your message under <strong className="text-[#F8FAFC]">{topic}</strong> has been stored for our partner support team. Browse{" "}
          <Link href="/panels" className="font-semibold text-[#FF7A24] underline">
            reseller panels
          </Link>{" "}
          or{" "}
          <Link href="/order" className="font-semibold text-[#F8FAFC] underline">
            request an order
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#111827] p-7 text-[#F8FAFC] shadow-card"
    >
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Weber"
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.eu"
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Inquiry Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#FF7A24] focus:outline-none"
          >
            <option>Reseller Panel Inquiry</option>
            <option>Credit Pricing &amp; Wholesale Quote</option>
            <option>Technical Support &amp; Player Setup</option>
            <option>Licensing &amp; Distribution Verification</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            WhatsApp / Phone (Optional)
          </label>
          <input
            type="text"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+49 170 ..."
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Message
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your European market, device compatibility question, or panel inquiry..."
          className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080D18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#FF7A24] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A24] px-6 py-3.5 text-sm font-bold text-[#080D18] shadow-accent transition hover:bg-[#FF944D] disabled:opacity-50"
      >
        <Mail className="h-4 w-4" />
        {submitting ? "Sending Inquiry..." : "Send Message"}
      </button>
    </form>
  );
}
