import { NextResponse } from "next/server";
import { ensureDbReady, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

export async function GET() {
  await ensureDbReady();
  const now = new Date().toISOString();

  // Group strictly by canonical countryCode — never emit overlapping type-* sitemaps that duplicate URLs
  const countryGroups = await prisma.seoPage.groupBy({
    by: ["countryCode"],
    where: { status: "PUBLISHED", noindex: false },
    _count: true,
  });

  const sitemaps: string[] = [`${SITE_URL}/sitemaps/static.xml`];

  for (const row of countryGroups.sort((a, b) => a.countryCode.localeCompare(b.countryCode))) {
    if (row._count > 0) {
      sitemaps.push(`${SITE_URL}/sitemaps/country-${row.countryCode.toLowerCase()}.xml`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
