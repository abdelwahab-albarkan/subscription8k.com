const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type TmdbMediaFilter = "all" | "movie" | "tv";

export interface TmdbCatalogItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string;
  voteAverage: number;
  popularity: number;
}

export interface TmdbCatalogResult {
  ok: boolean;
  items: TmdbCatalogItem[];
  source: "tmdb_live" | "tmdb_cached" | "unavailable";
  region: string;
  language: string;
  error?: string;
}

interface RawTmdbEntry {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  popularity?: number;
}

const REGION_TO_LANG: Record<string, string> = {
  DE: "de-DE",
  FR: "fr-FR",
  ES: "es-ES",
  IT: "it-IT",
  GB: "en-GB",
  NL: "nl-NL",
  BE: "nl-BE",
  AT: "de-AT",
  CH: "de-CH",
  PT: "pt-PT",
  SE: "sv-SE",
  DK: "da-DK",
  NO: "nb-NO",
  PL: "pl-PL",
  CZ: "cs-CZ",
  IE: "en-IE",
};

interface CacheBucket {
  expiresAt: number;
  items: TmdbCatalogItem[];
}

const MEMORY_CACHE = new Map<string, CacheBucket>();
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

function getAuthHeaders(): HeadersInit | null {
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  if (token) {
    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    };
  }
  return null;
}

function buildUrl(path: string, params: Record<string, string>): string {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }
  if (!process.env.TMDB_ACCESS_TOKEN?.trim() && process.env.TMDB_API_KEY?.trim()) {
    url.searchParams.set("api_key", process.env.TMDB_API_KEY.trim());
  }
  return url.toString();
}

function mapRawItems(rows: RawTmdbEntry[], forcedType?: "movie" | "tv"): TmdbCatalogItem[] {
  return rows
    .filter((r) => (forcedType ? true : r.media_type === "movie" || r.media_type === "tv"))
    .filter((r) => Boolean(r.poster_path))
    .slice(0, 12)
    .map((r) => ({
      id: r.id,
      mediaType: forcedType ?? (r.media_type === "tv" ? "tv" : "movie"),
      title: (r.title ?? r.name ?? "Untitled").trim(),
      overview: (r.overview ?? "").trim(),
      posterUrl: r.poster_path ? `${TMDB_IMAGE_BASE}/w342${r.poster_path}` : null,
      backdropUrl: r.backdrop_path ? `${TMDB_IMAGE_BASE}/w780${r.backdrop_path}` : null,
      releaseDate: r.release_date ?? r.first_air_date ?? "",
      voteAverage: Number((r.vote_average ?? 0).toFixed(1)),
      popularity: Math.round(r.popularity ?? 0),
    }));
}

export async function fetchTmdbCatalog(options?: {
  type?: TmdbMediaFilter;
  region?: string;
  language?: string;
  query?: string;
}): Promise<TmdbCatalogResult> {
  const type: TmdbMediaFilter = options?.type ?? "all";
  const region = (options?.region ?? "DE").toUpperCase().slice(0, 2);
  const language = options?.language ?? REGION_TO_LANG[region] ?? "en-US";
  const query = options?.query?.trim() ?? "";

  if (!process.env.TMDB_ACCESS_TOKEN?.trim() && !process.env.TMDB_API_KEY?.trim()) {
    return {
      ok: false,
      items: [],
      source: "unavailable",
      region,
      language,
      error: "TMDB credentials not configured.",
    };
  }

  const cacheKey = `${type}:${region}:${language}:${query.toLowerCase()}`;
  const cached = MEMORY_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      ok: true,
      items: cached.items,
      source: "tmdb_cached",
      region,
      language,
    };
  }

  const headers = getAuthHeaders() ?? { Accept: "application/json" };
  let endpointPath = "/trending/all/week";
  const params: Record<string, string> = { language, region };
  let forcedType: "movie" | "tv" | undefined;

  if (query.length >= 2) {
    endpointPath = type === "tv" ? "/search/tv" : type === "movie" ? "/search/movie" : "/search/multi";
    params.query = query;
    params.include_adult = "false";
    if (type === "movie" || type === "tv") forcedType = type;
  } else if (type === "movie") {
    endpointPath = "/trending/movie/week";
    forcedType = "movie";
  } else if (type === "tv") {
    endpointPath = "/trending/tv/week";
    forcedType = "tv";
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(buildUrl(endpointPath, params), {
      headers,
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      if (cached) {
        return { ok: true, items: cached.items, source: "tmdb_cached", region, language };
      }
      return {
        ok: false,
        items: [],
        source: "unavailable",
        region,
        language,
        error: `TMDB returned status ${res.status}`,
      };
    }

    const json = (await res.json()) as { results?: RawTmdbEntry[] };
    const items = mapRawItems(json.results ?? [], forcedType);
    MEMORY_CACHE.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, items });

    return {
      ok: true,
      items,
      source: "tmdb_live",
      region,
      language,
    };
  } catch (err) {
    if (cached) {
      return { ok: true, items: cached.items, source: "tmdb_cached", region, language };
    }
    return {
      ok: false,
      items: [],
      source: "unavailable",
      region,
      language,
      error: err instanceof Error ? err.message : "TMDB fetch failed",
    };
  }
}
