import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Streaming Engineering Blog & European Reseller Insights | EuroStream",
  description:
    "Engineering guides covering HEVC vs AV1 codecs, 50fps European PAL broadcasts, HDR10/HLG calibration, IXP peering, and low-latency CMAF.",
  alternates: { canonical: "/blog" },
};

const ARTICLES = [
  {
    title: "HEVC (H.265) vs AV1 Video Codecs in European Fibre Households",
    tag: "Video Compression",
    summary: "How 10-bit AV1 lowers 4K bandwidth overhead while maintaining visual fidelity on Fire TV 4K Max and modern Smart TVs.",
    href: "/gb/en/technology/hevc-vs-av1-codecs",
    img: "/images/iptv-streaming-technologie.webp",
  },
  {
    title: "Why 50fps PAL Cadence Matters for European Live Sports",
    tag: "Broadcast Engineering",
    summary: "Understanding 50Hz vs 60Hz frame-rate matching across Apple TV tvOS, Samsung Tizen, and LG webOS displays.",
    href: "/gb/en/technology/50fps-european-broadcast",
    img: "/images/home-cinema.webp",
  },
  {
    title: "HDR10, HLG & Dolby Vision Calibration for Living Room OLEDs",
    tag: "Display Calibration",
    summary: "Scene-referred HLG for live broadcasts versus dynamic metadata Dolby Vision for on-demand cinema.",
    href: "/gb/en/technology/hdr10-hlg-dolby-vision",
    img: "/images/iptv-4k-qualitaet.webp",
  },
  {
    title: "European CDN Edge Caching & IXP Peering Architecture",
    tag: "Network Topology",
    summary: "How direct interconnections at DE-CIX, AMS-IX, LINX, France-IX, and PLIX minimize evening jitter.",
    href: "/gb/en/technology/eu-cdn-peering-architecture",
    img: "/images/iptv-server-infrastruktur.webp",
  },
  {
    title: "Low-Latency Chunked CMAF Live Streaming Explained",
    tag: "Adaptive Protocols",
    summary: "Synchronizing glass-to-glass live streams across LL-HLS and CMAF MPEG-DASH clients.",
    href: "/gb/en/technology/low-latency-cmaf-guide",
    img: "/images/cable-vs-iptv.webp",
  },
];

export default function BlogPage() {
  return (
    <div className="bg-[#080D18] py-16 text-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A24]">
              Engineering Journal
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold">
              European 4K Streaming Architecture &amp; Technical Insights
            </h1>
            <p className="mt-3 text-base text-[#94A3B8]">
              Deep technical guides supporting our European reseller network and Smart TV playback ecosystem.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-card">
              <Image
                src="/images/iptv/blog/iptv-ratgeber.webp"
                alt="EuroStream engineering insights and broadcast guides"
                width={900}
                height={520}
                className="h-52 w-full object-cover"
                priority
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {ARTICLES.map((post) => (
            <article
              key={post.href}
              className="flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827] transition hover:border-[#FF7A24]/40"
            >
              <div className="relative h-48 w-full bg-[#080D18]">
                <Image
                  src={post.img}
                  alt={post.title}
                  width={800}
                  height={440}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="inline-block rounded-full border border-[#FF7A24]/30 bg-[#FF7A24]/15 px-3 py-0.5 text-xs font-semibold text-[#FF944D]">
                    {post.tag}
                  </span>
                  <h2 className="mt-3 font-display text-xl font-bold text-[#F8FAFC]">
                    <Link href={post.href} className="hover:text-[#FF7A24]">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{post.summary}</p>
                </div>
                <Link
                  href={post.href}
                  className="mt-4 inline-block text-xs font-semibold text-[#FF7A24] hover:underline"
                >
                  Read technical article →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
