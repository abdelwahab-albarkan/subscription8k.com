import { NextResponse } from "next/server";
import { ensureDbReady, prisma } from "@/lib/db";
import { RESELLER_LANDING_PAGES } from "@/lib/seo/reseller-landing-config";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

// Strictly canonical indexable country-language hubs (zero duplicate country/language clones in sitemap)
const CANONICAL_COUNTRY_HUBS = [
  "/de/de",
  "/fr/fr",
  "/es/es",
  "/it/it",
  "/gb/en",
  "/nl/nl",
  "/pt/pt",
  "/pl/pl",
];

export async function GET() {
  await ensureDbReady();

  const activeProducts = await prisma.resellerProduct.findMany({
    where: { availabilityStatus: "ACTIVE" },
    orderBy: { sortOrder: "asc" },
    select: { slug: true },
  });

  const entries: Array<{ path: string; priority: string; changefreq: string; isResellerAlt?: boolean }> = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/pricing", priority: "1.0", changefreq: "daily" },
    { path: "/panels", priority: "1.0", changefreq: "weekly" },
    ...activeProducts.map((p) => ({
      path: `/panels/${p.slug}`,
      priority: "0.95",
      changefreq: "weekly",
    })),
    { path: "/catalog", priority: "0.9", changefreq: "daily" },
    { path: "/order", priority: "0.9", changefreq: "weekly" },
    { path: "/devices", priority: "0.85", changefreq: "weekly" },
    { path: "/apps", priority: "0.85", changefreq: "weekly" },
    { path: "/guides", priority: "0.85", changefreq: "weekly" },
    { path: "/features", priority: "0.8", changefreq: "weekly" },
    { path: "/countries", priority: "0.8", changefreq: "weekly" },
    { path: "/faq", priority: "0.8", changefreq: "weekly" },
    { path: "/blog", priority: "0.8", changefreq: "weekly" },
    { path: "/about", priority: "0.75", changefreq: "monthly" },
    { path: "/support", priority: "0.75", changefreq: "weekly" },
    { path: "/contact", priority: "0.75", changefreq: "monthly" },
    { path: "/terms", priority: "0.5", changefreq: "monthly" },
    { path: "/privacy", priority: "0.5", changefreq: "monthly" },
    { path: "/refund-policy", priority: "0.5", changefreq: "monthly" },
    ...RESELLER_LANDING_PAGES.map((r) => ({
      path: r.path,
      priority: "0.9",
      changefreq: "weekly",
      isResellerAlt: true,
    })),
    ...CANONICAL_COUNTRY_HUBS.map((p) => ({
      path: p,
      priority: "0.85",
      changefreq: "weekly",
    })),
  ];

  const now = new Date().toISOString();
  const resellerAltLinks = RESELLER_LANDING_PAGES.map(
    (r) =>
      `    <xhtml:link rel="alternate" hreflang="${r.hreflang}" href="${SITE_URL}${r.path}" />`
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map((item) => {
    const alts = item.isResellerAlt ? `\n${resellerAltLinks}` : "";
    return `  <url>
    <loc>${SITE_URL}${item.path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>${alts}
  </url>`;
  })
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
