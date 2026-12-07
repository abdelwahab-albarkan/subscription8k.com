import { NextResponse } from "next/server";
import { PageType } from "@/lib/db-types";
import { ensureDbReady, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://iptv-subscription8k.com").replace(/\/$/, "");

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  const cleanKey = key.replace(/\.xml$/i, "");

  await ensureDbReady();

  let pages: Array<{
    fullPath: string;
    hreflangGroup: string;
    countryCode: string;
    languageCode: string;
    heroImageUrl: string;
    h1: string;
    updatedAt: Date;
  }> = [];

  if (cleanKey.startsWith("country-")) {
    const countryCode = cleanKey.slice("country-".length).toLowerCase();
    pages = await prisma.seoPage.findMany({
      where: {
        countryCode,
        status: "PUBLISHED",
        noindex: false,
      },
      select: {
        fullPath: true,
        hreflangGroup: true,
        countryCode: true,
        languageCode: true,
        heroImageUrl: true,
        h1: true,
        updatedAt: true,
      },
      orderBy: { fullPath: "asc" },
    });
  } else if (cleanKey.startsWith("type-")) {
    const typeName = cleanKey.slice("type-".length).toUpperCase() as PageType;
    if (!Object.values(PageType).includes(typeName)) {
      return new NextResponse("Invalid sitemap type", { status: 404 });
    }
    pages = await prisma.seoPage.findMany({
      where: {
        pageType: typeName,
        status: "PUBLISHED",
        noindex: false,
      },
      select: {
        fullPath: true,
        hreflangGroup: true,
        countryCode: true,
        languageCode: true,
        heroImageUrl: true,
        h1: true,
        updatedAt: true,
      },
      orderBy: { fullPath: "asc" },
    });
  } else {
    return new NextResponse("Sitemap not found", { status: 404 });
  }

  const allIndexable = await prisma.seoPage.findMany({
    where: {
      hreflangGroup: { in: Array.from(new Set(pages.map((p) => p.hreflangGroup))) },
      status: "PUBLISHED",
      noindex: false,
    },
    select: {
      hreflangGroup: true,
      countryCode: true,
      languageCode: true,
      fullPath: true,
    },
  });

  const groupMap = new Map<string, typeof allIndexable>();
  for (const row of allIndexable) {
    const arr = groupMap.get(row.hreflangGroup) ?? [];
    arr.push(row);
    groupMap.set(row.hreflangGroup, arr);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages
  .map((p) => {
    const alts = groupMap.get(p.hreflangGroup) ?? [];
    const altXml = alts
      .map(
        (a) =>
          `    <xhtml:link rel="alternate" hreflang="${a.languageCode}-${a.countryCode.toUpperCase()}" href="${escapeXml(SITE_URL + a.fullPath)}" />`
      )
      .join("\n");
    const imgXml = p.heroImageUrl
      ? `\n    <image:image>\n      <image:loc>${escapeXml(SITE_URL + p.heroImageUrl)}</image:loc>\n      <image:title>${escapeXml(p.h1)}</image:title>\n    </image:image>`
      : "";
    return `  <url>
    <loc>${escapeXml(SITE_URL + p.fullPath)}</loc>
    <lastmod>${p.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
${altXml}${imgXml}
  </url>`;
  })
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800",
    },
  });
}
