import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const STATIC_REDIRECTS: Record<string, string> = {
  "/tv": "/devices",
  "/plans": "/pricing",
  "/help": "/faq",
  "/de": "/de/de",
  "/fr": "/fr/fr",
  "/es": "/es/es",
  "/it": "/it/it",
  "/gb": "/gb/en",
  "/uk": "/gb/en",
  "/nl": "/nl/nl",
  "/be": "/be/nl",
  "/at": "/at/de",
  "/ch": "/ch/de",
  "/pt": "/pt/pt",
  "/se": "/se/en",
  "/dk": "/dk/en",
  "/no": "/no/en",
  "/pl": "/pl/pl",
  "/cz": "/cz/en",
  "/ie": "/ie/en",
};

const CANONICAL_COUNTRY_FOR_LANG: Record<string, string> = {
  de: "de",
  fr: "fr",
  es: "es",
  it: "it",
  en: "gb",
  nl: "nl",
  pt: "pt",
  pl: "pl",
};

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname.replace(/\/+$/, "") || "/";
  const staticTarget = STATIC_REDIRECTS[pathname];
  if (staticTarget) {
    return NextResponse.redirect(new URL(staticTarget, req.url), 301);
  }

  // Consolidate secondary/duplicate country-language sub-paths cleanly to canonical language pillars
  const match = pathname.match(/^\/([a-z]{2})\/([a-z]{2})\/([^/]+)\/([^/]+)$/i);
  if (match) {
    const country = match[1].toLowerCase();
    const lang = match[2].toLowerCase();
    const category = match[3];
    const slug = match[4];
    const canonicalCountry = CANONICAL_COUNTRY_FOR_LANG[lang];
    if (canonicalCountry && country !== canonicalCountry) {
      return NextResponse.redirect(
        new URL(`/${canonicalCountry}/${lang}/${category}/${slug}`, req.url),
        301
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/tv",
    "/plans",
    "/help",
    "/uk",
    "/de",
    "/fr",
    "/es",
    "/it",
    "/gb",
    "/nl",
    "/be",
    "/at",
    "/ch",
    "/pt",
    "/se",
    "/dk",
    "/no",
    "/pl",
    "/cz",
    "/ie",
    "/:country([a-z]{2})/:lang([a-z]{2})/:category/:slug",
  ],
};
