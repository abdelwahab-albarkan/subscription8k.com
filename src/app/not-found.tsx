import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-[#080D18] text-[#F8FAFC]">
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-28 text-center">
        <span className="rounded-full border border-white/10 bg-[#111827] px-3.5 py-1 text-xs font-semibold text-[#FF7A24]">
          HTTP 404
        </span>
        <h1 className="mt-4 font-display text-4xl font-extrabold">
          European 4K Streaming — Page not found
        </h1>
        <p className="mt-3 text-base text-[#94A3B8]">
          The requested page or regional guide could not be located. Browse our reseller catalog, pricing tiers, or country hubs.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-xl bg-[#FF7A24] px-5 py-2.5 text-sm font-bold text-[#080D18]">
            Return Home
          </Link>
          <Link href="/panels" className="rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC]">
            Reseller Panels
          </Link>
          <Link href="/countries" className="rounded-xl border border-white/10 bg-[#111827] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC]">
            16 EU Markets
          </Link>
        </div>
      </div>
    </div>
  );
}
