import crypto from "crypto";
import { prisma } from "@/lib/db";

export class BudgetLimitExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BudgetLimitExceededError";
  }
}

export class DataForSeoAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DataForSeoAuthError";
  }
}

const HARD_MAX_BUDGET_USD = 3.0;

// Conservative per-request cost estimates (USD) for pre-flight budget protection
const ENDPOINT_BASE_COST: Record<string, number> = {
  "/v3/appendix/user_data": 0.0,
  "/v3/keywords_data/google_ads/search_volume/live": 0.075,
  "/v3/keywords_data/google_ads/search_volume/task_post": 0.05,
  "/v3/keywords_data/google_ads/keywords_for_keywords/live": 0.075,
  "/v3/dataforseo_labs/google/keyword_ideas/live": 0.015,
  "/v3/dataforseo_labs/google/related_keywords/live": 0.015,
  "/v3/dataforseo_labs/google/keyword_overview/live": 0.015,
  "/v3/serp/google/organic/live/advanced": 0.002,
  "/v3/serp/google/organic/task_post": 0.0006,
  "/v3/serp/google/organic/task_get/advanced": 0.0,
};

function assertServerSide() {
  if (typeof window !== "undefined") {
    throw new Error("SECURITY VIOLATION: DataForSEO client must only execute on the server.");
  }
}

function getAuthHeader(): string {
  assertServerSide();
  const basic = process.env.DATAFORSEO_BASIC_AUTH?.trim();
  if (basic) {
    return `Basic ${basic}`;
  }
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (login && password) {
    return `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`;
  }
  throw new DataForSeoAuthError("Missing DataForSEO credentials in backend environment variables.");
}

export function getMaxBudgetUsd(): number {
  const configured = Number(process.env.DATAFORSEO_MAX_BUDGET_USD ?? "3.00");
  if (!Number.isFinite(configured) || configured <= 0) return HARD_MAX_BUDGET_USD;
  return Math.min(configured, HARD_MAX_BUDGET_USD);
}

export function estimateRequestCost(endpoint: string, tasksCount = 1, isSandbox = true): number {
  if (isSandbox) return 0.0;
  const cleanEndpoint = endpoint.split("?")[0].replace(/\/[a-f0-9-]+$/i, "");
  const base = ENDPOINT_BASE_COST[cleanEndpoint] ?? 0.05;
  return Number((base * Math.max(1, tasksCount)).toFixed(4));
}

export function hashRequest(endpoint: string, payload: unknown): string {
  const canonical = JSON.stringify({ endpoint, payload });
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export async function ensureBudgetConfig() {
  const maxAllowed = getMaxBudgetUsd();
  const existing = await prisma.budgetConfig.findUnique({ where: { id: "default" } });
  if (existing) {
    if (existing.maxBudgetUsd > HARD_MAX_BUDGET_USD) {
      return prisma.budgetConfig.update({
        where: { id: "default" },
        data: { maxBudgetUsd: HARD_MAX_BUDGET_USD, autoRecharge: false, hardStopEnabled: true },
      });
    }
    return existing;
  }
  return prisma.budgetConfig.create({
    data: {
      id: "default",
      maxBudgetUsd: maxAllowed,
      spentUsd: 0.0,
      sandboxSpentUsd: 0.0,
      totalRequests: 0,
      sandboxRequests: 0,
      liveRequests: 0,
      cacheHits: 0,
      errorCount: 0,
      autoRecharge: false,
      hardStopEnabled: true,
    },
  });
}

export interface DataForSeoCallOptions {
  endpoint: string;
  method?: "GET" | "POST";
  payload?: unknown;
  useSandbox?: boolean;
  countryCode?: string;
  languageCode?: string;
  cacheTtlHours?: number;
  bypassCache?: boolean;
}

export interface DataForSeoResponse<T = unknown> {
  status_code?: number;
  status_message?: string;
  cost?: number;
  tasks_count?: number;
  tasks?: Array<{
    id?: string;
    status_code?: number;
    status_message?: string;
    cost?: number;
    result_count?: number;
    result?: T[];
  }>;
  _meta?: {
    cacheHit: boolean;
    isSandbox: boolean;
    estimatedCost: number;
    actualCost: number;
    remainingBudgetUsd: number;
  };
}

let lastRequestTs = 0;

async function rateLimitDelay(minIntervalMs = 250) {
  const now = Date.now();
  const elapsed = now - lastRequestTs;
  if (elapsed < minIntervalMs) {
    await new Promise((r) => setTimeout(r, minIntervalMs - elapsed));
  }
  lastRequestTs = Date.now();
}

export async function callDataForSeo<T = unknown>(
  options: DataForSeoCallOptions
): Promise<DataForSeoResponse<T>> {
  assertServerSide();

  const {
    endpoint,
    method = "POST",
    payload = null,
    useSandbox = process.env.DATAFORSEO_USE_SANDBOX !== "false",
    countryCode,
    languageCode,
    cacheTtlHours = 168, // 7 days default cache to prevent duplicate spend
    bypassCache = false,
  } = options;

  const budget = await ensureBudgetConfig();
  const requestHash = hashRequest(`${useSandbox ? "sandbox" : "live"}:${endpoint}`, payload);

  // 1. Check request cache first ($0 cost)
  if (!bypassCache && method === "POST") {
    const cached = await prisma.apiCache.findUnique({ where: { requestHash } });
    if (cached && cached.expiresAt > new Date()) {
      await prisma.budgetConfig.update({
        where: { id: "default" },
        data: { cacheHits: { increment: 1 } },
      });
      await prisma.apiUsageLog.create({
        data: {
          endpoint,
          method,
          isSandbox: useSandbox,
          estimatedCost: 0,
          actualCost: 0,
          keywordsCount: 0,
          countryCode: countryCode ?? null,
          languageCode: languageCode ?? null,
          cacheHit: true,
          statusCode: 200,
          success: true,
          requestHash,
          durationMs: 1,
        },
      });
      const cachedData = cached.responseJson as DataForSeoResponse<T>;
      return {
        ...cachedData,
        _meta: {
          cacheHit: true,
          isSandbox: useSandbox,
          estimatedCost: 0,
          actualCost: 0,
          remainingBudgetUsd: Number((budget.maxBudgetUsd - budget.spentUsd).toFixed(4)),
        },
      };
    }
  }

  // 2. Estimate cost and enforce hard $3.00 spending cap
  const tasksCount = Array.isArray(payload) ? payload.length : 1;
  const estimatedCost = estimateRequestCost(endpoint, tasksCount, useSandbox);

  if (!useSandbox && budget.hardStopEnabled) {
    if (budget.spentUsd >= budget.maxBudgetUsd || budget.spentUsd + estimatedCost > budget.maxBudgetUsd) {
      await prisma.apiUsageLog.create({
        data: {
          endpoint,
          method,
          isSandbox: false,
          estimatedCost,
          actualCost: 0,
          keywordsCount: 0,
          countryCode: countryCode ?? null,
          languageCode: languageCode ?? null,
          cacheHit: false,
          statusCode: 402,
          success: false,
          errorMessage: `Hard budget cap reached ($${budget.spentUsd.toFixed(4)} / $${budget.maxBudgetUsd.toFixed(2)} USD). Request blocked.`,
          requestHash,
          durationMs: 0,
        },
      });
      throw new BudgetLimitExceededError(
        `DataForSEO budget limit reached ($${budget.spentUsd.toFixed(4)} spent of $${budget.maxBudgetUsd.toFixed(2)} max). Live request blocked.`
      );
    }
  }

  // 3. Execute API request with rate limiting
  await rateLimitDelay(250);
  const baseUrl = useSandbox ? "https://sandbox.dataforseo.com" : "https://api.dataforseo.com";
  const url = `${baseUrl}${endpoint}`;
  const authHeader = getAuthHeader();
  const startedAt = Date.now();

  let statusCode = 500;
  let data: DataForSeoResponse<T>;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: method === "POST" && payload !== null ? JSON.stringify(payload) : undefined,
      cache: "no-store",
    });

    statusCode = response.status;
    data = (await response.json()) as DataForSeoResponse<T>;
    const durationMs = Date.now() - startedAt;

    const apiCost = useSandbox ? 0 : Number(data.cost ?? estimatedCost);
    const isOk = response.ok && (data.status_code === undefined || data.status_code === 20000);

    // Count returned keyword items if present
    let keywordsCount = 0;
    if (Array.isArray(data.tasks)) {
      for (const task of data.tasks) {
        if (Array.isArray(task.result)) {
          for (const res of task.result) {
            if (res && typeof res === "object" && "items" in res && Array.isArray((res as { items?: unknown[] }).items)) {
              keywordsCount += (res as { items: unknown[] }).items.length;
            } else {
              keywordsCount += 1;
            }
          }
        }
      }
    }

    await prisma.apiUsageLog.create({
      data: {
        endpoint,
        method,
        isSandbox: useSandbox,
        estimatedCost,
        actualCost: apiCost,
        keywordsCount,
        countryCode: countryCode ?? null,
        languageCode: languageCode ?? null,
        cacheHit: false,
        statusCode,
        success: isOk,
        errorMessage: isOk ? null : data.status_message ?? `HTTP ${statusCode}`,
        requestHash,
        durationMs,
      },
    });

    const updatedBudget = await prisma.budgetConfig.update({
      where: { id: "default" },
      data: {
        totalRequests: { increment: 1 },
        sandboxRequests: useSandbox ? { increment: 1 } : undefined,
        liveRequests: !useSandbox ? { increment: 1 } : undefined,
        spentUsd: !useSandbox ? { increment: apiCost } : undefined,
        sandboxSpentUsd: useSandbox ? { increment: Number(data.cost ?? 0) } : undefined,
        errorCount: !isOk ? { increment: 1 } : undefined,
      },
    });

    if (isOk && method === "POST") {
      const expiresAt = new Date(Date.now() + cacheTtlHours * 3600 * 1000);
      await prisma.apiCache.upsert({
        where: { requestHash },
        update: { responseJson: data as object, expiresAt },
        create: {
          requestHash,
          endpoint,
          payloadJson: (payload ?? {}) as object,
          responseJson: data as object,
          expiresAt,
        },
      });
    }

    return {
      ...data,
      _meta: {
        cacheHit: false,
        isSandbox: useSandbox,
        estimatedCost,
        actualCost: apiCost,
        remainingBudgetUsd: Number((updatedBudget.maxBudgetUsd - updatedBudget.spentUsd).toFixed(4)),
      },
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : "Unknown DataForSEO network error";

    await prisma.apiUsageLog.create({
      data: {
        endpoint,
        method,
        isSandbox: useSandbox,
        estimatedCost,
        actualCost: 0,
        keywordsCount: 0,
        countryCode: countryCode ?? null,
        languageCode: languageCode ?? null,
        cacheHit: false,
        statusCode,
        success: false,
        errorMessage: message,
        requestHash,
        durationMs,
      },
    });

    await prisma.budgetConfig.update({
      where: { id: "default" },
      data: {
        totalRequests: { increment: 1 },
        errorCount: { increment: 1 },
      },
    });

    throw err;
  }
}

export async function getDataForSeoAccountStatus() {
  return callDataForSeo<{
    login?: string;
    money?: { balance?: number; total?: number };
    rates?: unknown;
  }>({
    endpoint: "/v3/appendix/user_data",
    method: "GET",
    useSandbox: false, // user_data is a free metadata endpoint ($0.00)
    bypassCache: true,
  });
}
