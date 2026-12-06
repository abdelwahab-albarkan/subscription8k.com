import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "EuroStream — European 4K Streaming & Authorized Reseller Platform",
    template: "%s",
  },
  description:
    "European multi-device streaming architecture, subscription plans, and wholesale reseller panels across 16 European markets in 8 languages.",
  openGraph: {
    type: "website",
    siteName: "EuroStream",
    title: "EuroStream — European 4K Streaming & Reseller Storefront",
    description:
      "Multi-screen European streaming architecture, Xtream Codes & M3U compatibility, Smart TV setup, and reseller panel workflows.",
    url: SITE_URL,
    images: [
      {
        url: "/images/og/iptvsubs8k-social-share-banner-1200x630.webp",
        width: 1200,
        height: 630,
        alt: "EuroStream European 4K Streaming & Reseller Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EuroStream — European 4K Streaming & Reseller Storefront",
    description:
      "Streaming across Samsung Tizen, LG webOS, Apple TV 4K, Fire TV, and TiviMate in 16 European countries.",
    images: ["/images/og/iptvsubs8k-social-share-banner-1200x630.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "EuroStream",
        url: SITE_URL,
        logo: `${SITE_URL}/images/packimages2/lucid-origin_App_icon_512x512_dark_navy_background_070a14_with_a_glowing_blue-to-cyan_play_bu-0.webp`,
        description:
          "European multi-device streaming platform and reseller marketplace serving 16 European markets in 8 languages.",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "support@eurostream.eu",
          telephone: "+212625218443",
          areaServed: ["DE", "FR", "ES", "IT", "GB", "NL", "BE", "AT", "CH", "PT", "SE", "DK", "NO", "PL", "CZ", "IE"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "EuroStream",
        url: SITE_URL,
        inLanguage: ["en", "de", "fr", "es", "it", "nl", "pt", "pl"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://image.tmdb.org" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://image.tmdb.org" />
      </head>
      <body className="flex min-h-screen flex-col bg-[#080D18] font-sans text-[#F8FAFC] antialiased selection:bg-[#FF7A24]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredGraph) }}
        />
        <SiteHeader />
        <main className="min-w-0 flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
