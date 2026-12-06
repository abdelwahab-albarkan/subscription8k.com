/**
 * EuroStream Fast Indexing Protocol (IndexNow)
 * Production domain: https://iptv-subscription8k.com
 *
 * Usage:
 *   npm run seo:indexnow
 *   npm run seo:indexnow -- --dry-run
 *   npm run seo:indexnow -- --source=http://localhost:3021/sitemap.xml --dry-run
 *   npm run seo:indexnow -- https://iptv-subscription8k.com/ https://iptv-subscription8k.com/pricing
 */

import fs from "node:fs";
import path from "node:path";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://iptv-subscription8k.com").replace(/\/$/, "");
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "iptv-subscription8k-indexnow-2026-key").trim();
const HOST = new URL(SITE_URL).hostname;
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

const INDEXNOW_ENGINES = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow",
];

function extractXmlLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) =>
    m[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .trim()
  );
}

async function fetchXmlText(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "EuroStream-IndexNow-Client/1.0 (+https://iptv-subscription8k.com)",
        Accept: "application/xml, text/xml, */*",
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while fetching ${url}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

async function collectSitemapUrls(entrySitemapUrl, rewriteLocalBase) {
  console.log(`Fetching sitemap from: ${entrySitemapUrl}`);
  const rootXml = await fetchXmlText(entrySitemapUrl);

  const uniqueUrls = new Set();

  if (/<sitemapindex[\s>]/i.test(rootXml)) {
    const childSitemaps = extractXmlLocs(rootXml);
    console.log(`Discovered sitemapindex with ${childSitemaps.length} child sitemaps.`);
    for (const childUrl of childSitemaps) {
      let fetchTarget = childUrl;
      if (rewriteLocalBase) {
        const parsed = new URL(childUrl);
        fetchTarget = `${rewriteLocalBase.replace(/\/$/, "")}${parsed.pathname}`;
      }
      const childXml = await fetchXmlText(fetchTarget);
      const locs = extractXmlLocs(childXml);
      for (const u of locs) {
        if (u.startsWith("http")) uniqueUrls.add(u);
      }
    }
  } else if (/<urlset[\s>]/i.test(rootXml)) {
    for (const u of extractXmlLocs(rootXml)) {
      if (u.startsWith("http")) uniqueUrls.add(u);
    }
  } else {
    throw new Error(`Unrecognized XML structure at ${entrySitemapUrl}`);
  }

  return Array.from(uniqueUrls);
}

async function submitBatchToEngine(engine, urlList) {
  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  const res = await fetch(engine, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (res.ok || res.status === 202) {
    console.log(`SUCCESS: ${engine} accepted ${urlList.length} URL(s) (HTTP ${res.status})`);
    return true;
  }

  const body = await res.text().catch(() => "");
  console.warn(`WARNING: ${engine} returned HTTP ${res.status}${body ? ` — ${body.slice(0, 180)}` : ""}`);
  return false;
}

async function submitToIndexNow(urls, { dryRun }) {
  const batchSize = 1000;
  console.log(`\nPreparing IndexNow submission (${urls.length} URLs, host=${HOST}, keyLocation=${KEY_LOCATION})`);

  if (dryRun) {
    console.log("DRY RUN enabled — skipping HTTP POST to IndexNow endpoints.");
    console.log("Sample URLs:", urls.slice(0, 5));
    return;
  }

  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    for (const engine of INDEXNOW_ENGINES) {
      try {
        await submitBatchToEngine(engine, batch);
      } catch (err) {
        console.error(`ERROR submitting batch to ${engine}:`, err.message);
      }
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const sourceArg = args.find((a) => a.startsWith("--source="));
  const specificUrls = args.filter((a) => a.startsWith("http://") || a.startsWith("https://"));

  // Verify local key file presence before submitting
  const keyFilePath = path.join(process.cwd(), "public", `${INDEXNOW_KEY}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Missing IndexNow verification file: ${keyFilePath}`);
  }
  const keyFileContent = fs.readFileSync(keyFilePath, "utf8").trim();
  if (keyFileContent !== INDEXNOW_KEY) {
    throw new Error(`Key file mismatch in ${keyFilePath}`);
  }

  console.log("Starting EuroStream IndexNow Fast Indexing Protocol...");

  let urls = [];
  if (specificUrls.length > 0) {
    console.log(`Submitting ${specificUrls.length} explicit URL(s)...`);
    urls = Array.from(new Set(specificUrls));
  } else {
    const sitemapSource = sourceArg ? sourceArg.slice("--source=".length) : `${SITE_URL}/sitemap.xml`;
    const localBase = sourceArg ? new URL(sitemapSource).origin : null;
    urls = await collectSitemapUrls(sitemapSource, localBase);
    console.log(`Collected ${urls.length} unique URLs from sitemap.`);
  }

  if (urls.length === 0) {
    throw new Error("No URLs collected for IndexNow submission.");
  }

  await submitToIndexNow(urls, { dryRun });
  console.log("\nDone.");
}

main().catch((err) => {
  console.error("Fatal IndexNow Error:", err.message);
  process.exit(1);
});
