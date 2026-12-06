import { NextRequest, NextResponse } from "next/server";

const rateBucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function validateAdminRequest(req: NextRequest): { ok: true } | { ok: false; response: NextResponse } {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`admin:${ip}`, 60, 60_000)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Rate limit exceeded. Please wait a minute." }, { status: 429 }),
    };
  }

  const configuredKey = process.env.ADMIN_API_KEY?.trim();
  const providedKey = req.headers.get("x-admin-key")?.trim();

  // If x-admin-key header is explicitly supplied, validate it strictly
  if (providedKey) {
    if (!configuredKey || providedKey !== configuredKey) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Invalid admin API key." }, { status: 401 }),
      };
    }
    return { ok: true };
  }

  // Otherwise enforce same-origin browser request check (blocks cross-site CSRF)
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return {
          ok: false,
          response: NextResponse.json({ error: "Cross-origin admin request rejected." }, { status: 403 }),
        };
      }
    } catch {
      return {
        ok: false,
        response: NextResponse.json({ error: "Invalid request origin." }, { status: 403 }),
      };
    }
  }

  return { ok: true };
}
