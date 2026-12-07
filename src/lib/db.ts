import crypto from "node:crypto";
import seoPagesRaw from "@/data/seo-pages.json";
import productsRaw from "@/data/products.json";
import researchRaw from "@/data/research-data.json";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES } from "@/lib/europe-config";
import type {
  DuplicateStatus,
  JobStatus,
  PageStatus,
  PageType,
  SearchIntent,
} from "@/lib/db-types";

export interface StaticResellerPackage {
  id: string;
  productId: string;
  name: string;
  credits: number | null;
  priceAmount: number | null;
  currency: string;
  billingNote: string;
  inStock: boolean;
  isPopular: boolean;
  isPlaceholder: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaticResellerProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  providerName: string | null;
  logoUrl: string;
  availabilityStatus: string;
  creditsLabel: string;
  isPlaceholder: boolean;
  features: unknown;
  supportedServices: unknown;
  compatibility: unknown;
  targetMarkets: unknown;
  faqs: unknown;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  packages?: StaticResellerPackage[];
}

export interface StaticSeoPage {
  id: string;
  fullPath: string;
  countryCode: string;
  languageCode: string;
  pageType: PageType;
  categorySlug?: string;
  slug?: string;
  hreflangGroup: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: unknown;
  faqs: unknown;
  internalLinks: unknown;
  heroImageUrl: string;
  heroImageAlt: string;
  canonicalUrl: string;
  structuredData: unknown;
  targetKeywordText: string;
  secondaryKeywords?: unknown;
  clusterId?: string | null;
  targetKeywordId?: string | null;
  contentHash: string;
  shingleSignature: unknown;
  wordCount: number;
  qualityScore: number;
  qualityBreakdown?: unknown;
  duplicateStatus: DuplicateStatus;
  similarityScore: number;
  status: PageStatus;
  noindex: boolean;
  indexingStatus: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaticOrder {
  id: string;
  orderNumber: string;
  productId: string;
  packageId: string | null;
  requestType: string;
  durationLabel: string | null;
  connections: number | null;
  quotedPrice: number | null;
  quotedCurrency: string | null;
  customerName: string;
  customerEmail: string;
  whatsapp: string;
  countryCode: string;
  companyOrBrand: string | null;
  notes: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  product?: Partial<StaticResellerProduct> | null;
  package?: Partial<StaticResellerPackage> | null;
}

export interface StaticInquiry {
  id: string;
  name: string;
  email: string;
  countryCode: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StaticStoreState {
  seoPages: StaticSeoPage[];
  products: StaticResellerProduct[];
  packages: StaticResellerPackage[];
  keywords: Array<{
    id: string;
    keyword: string;
    countryCode: string;
    languageCode: string;
    searchIntent: SearchIntent;
    searchVolume: number | null;
    difficulty: number | null;
    competition: number | null;
    cpc: number | null;
    clusterId: string | null;
    assignedPageId: string | null;
    researchSource: string;
    researchDate: Date;
    country?: { name: string };
    cluster?: { name: string } | null;
    assignedPage?: { fullPath: string } | null;
  }>;
  clusters: Array<{
    id: string;
    name: string;
    slug?: string;
    countryCode: string;
    languageCode: string;
    pillarTopic?: string;
    totalVolume: number;
    avgDifficulty?: number | null;
    intent: SearchIntent;
    topicKey: string;
    competitorGapNotes?: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
  competitors: Array<Record<string, unknown> & { id: string; analyzedAt: Date }>;
  budget: Record<string, unknown> & {
    id: string;
    maxBudgetUsd: number;
    spentUsd: number;
    sandboxSpentUsd: number;
    totalRequests: number;
    sandboxRequests: number;
    liveRequests: number;
    cacheHits: number;
    errorCount: number;
    autoRecharge: boolean;
    hardStopEnabled: boolean;
    updatedAt: Date;
  };
  orders: StaticOrder[];
  inquiries: StaticInquiry[];
  reviews: Array<{ id: string; productId: string; approved: boolean; createdAt: Date }>;
  redirects: Array<{
    id: string;
    sourcePath: string;
    targetPath: string;
    statusCode: number;
    reason?: string | null;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>;
  linkHealthChecks: Array<{
    id: string;
    sourcePath: string;
    targetPath: string;
    statusCode: number;
    isBroken: boolean;
    checkedAt: Date;
  }>;
  qualityAuditLogs: Array<Record<string, unknown> & { id: string; pageId: string; checkedAt: Date }>;
  apiUsageLogs: Array<Record<string, unknown> & { id: string; createdAt: Date }>;
  apiCache: Array<{ id: string; requestHash: string; responseJson: unknown; expiresAt: Date }>;
  batchJobs: Array<Record<string, unknown> & { id: string; startedAt: Date; status: JobStatus }>;
}

const globalForStatic = globalThis as unknown as {
  __staticDbState?: StaticStoreState;
};

function genId(): string {
  return `st_${crypto.randomBytes(8).toString("hex")}`;
}

function toDate(val: unknown): Date {
  if (val instanceof Date) return val;
  if (typeof val === "string" || typeof val === "number") return new Date(val);
  return new Date();
}

function initStaticStore(): StaticStoreState {
  if (globalForStatic.__staticDbState) {
    return globalForStatic.__staticDbState;
  }

  const rawPages = seoPagesRaw as unknown as Array<Record<string, unknown>>;
  const seoPages: StaticSeoPage[] = rawPages.map((p) => ({
    ...(p as unknown as StaticSeoPage),
    publishedAt: p.publishedAt ? toDate(p.publishedAt) : null,
    createdAt: toDate(p.createdAt),
    updatedAt: toDate(p.updatedAt),
  }));

  const rawProducts = productsRaw as unknown as Array<Record<string, unknown>>;
  const packages: StaticResellerPackage[] = [];
  const products: StaticResellerProduct[] = rawProducts.map((prod) => {
    const rawPkgs = (prod.packages as Array<Record<string, unknown>> | undefined) ?? [];
    for (const pk of rawPkgs) {
      packages.push({
        ...(pk as unknown as StaticResellerPackage),
        createdAt: toDate(pk.createdAt),
        updatedAt: toDate(pk.updatedAt),
      });
    }
    const cleanProd = { ...(prod as unknown as StaticResellerProduct) };
    delete cleanProd.packages;
    return {
      ...cleanProd,
      createdAt: toDate(prod.createdAt),
      updatedAt: toDate(prod.updatedAt),
    };
  });

  const rawResearch = researchRaw as unknown as {
    budget: Record<string, unknown> | null;
    keywords: Array<Record<string, unknown>>;
    clusters: Array<Record<string, unknown>>;
    competitors: Array<Record<string, unknown>>;
  };

  const budgetData = rawResearch.budget ?? {};
  const state: StaticStoreState = {
    seoPages,
    products,
    packages,
    keywords: (rawResearch.keywords ?? []).map((k) => ({
      ...(k as unknown as StaticStoreState["keywords"][number]),
      researchDate: toDate(k.researchDate),
    })),
    clusters: (rawResearch.clusters ?? []).map((c) => ({
      ...(c as unknown as StaticStoreState["clusters"][number]),
      createdAt: toDate(c.createdAt),
      updatedAt: toDate(c.updatedAt),
    })),
    competitors: (rawResearch.competitors ?? []).map((comp) => ({
      ...comp,
      id: String(comp.id ?? genId()),
      analyzedAt: toDate(comp.analyzedAt),
    })),
    budget: {
      id: "default",
      maxBudgetUsd: Number(budgetData.maxBudgetUsd ?? 3.0),
      spentUsd: Number(budgetData.spentUsd ?? 0),
      sandboxSpentUsd: Number(budgetData.sandboxSpentUsd ?? 0),
      totalRequests: Number(budgetData.totalRequests ?? 0),
      sandboxRequests: Number(budgetData.sandboxRequests ?? 0),
      liveRequests: Number(budgetData.liveRequests ?? 0),
      cacheHits: Number(budgetData.cacheHits ?? 0),
      errorCount: Number(budgetData.errorCount ?? 0),
      autoRecharge: Boolean(budgetData.autoRecharge ?? false),
      hardStopEnabled: Boolean(budgetData.hardStopEnabled ?? true),
      updatedAt: toDate(budgetData.updatedAt),
    },
    orders: [],
    inquiries: [],
    reviews: [],
    redirects: [],
    linkHealthChecks: [],
    qualityAuditLogs: [],
    apiUsageLogs: [],
    apiCache: [],
    batchJobs: [],
  };

  globalForStatic.__staticDbState = state;
  return state;
}

function matchCondition(val: unknown, cond: unknown): boolean {
  if (cond === undefined) return true;
  if (cond === null || typeof cond !== "object" || cond instanceof Date) {
    if (cond instanceof Date && val instanceof Date) return val.getTime() === cond.getTime();
    return val === cond;
  }
  const c = cond as Record<string, unknown>;
  const strVal = val === null || val === undefined ? "" : String(val);

  if ("equals" in c) {
    if (c.mode === "insensitive") {
      return strVal.toLowerCase() === String(c.equals ?? "").toLowerCase();
    }
    return val === c.equals;
  }
  if ("not" in c) {
    return val !== c.not;
  }
  if ("in" in c && Array.isArray(c.in)) {
    return c.in.includes(val);
  }
  if ("contains" in c) {
    const needle = String(c.contains ?? "");
    return c.mode === "insensitive"
      ? strVal.toLowerCase().includes(needle.toLowerCase())
      : strVal.includes(needle);
  }
  if ("gte" in c) {
    const a = val instanceof Date ? val.getTime() : Number(val);
    const b = c.gte instanceof Date ? c.gte.getTime() : Number(c.gte);
    return a >= b;
  }
  if ("gt" in c) {
    const a = val instanceof Date ? val.getTime() : Number(val);
    const b = c.gt instanceof Date ? c.gt.getTime() : Number(c.gt);
    return a > b;
  }
  if ("lte" in c) {
    const a = val instanceof Date ? val.getTime() : Number(val);
    const b = c.lte instanceof Date ? c.lte.getTime() : Number(c.lte);
    return a <= b;
  }
  if ("lt" in c) {
    const a = val instanceof Date ? val.getTime() : Number(val);
    const b = c.lt instanceof Date ? c.lt.getTime() : Number(c.lt);
    return a < b;
  }
  return true;
}

function matchesWhere<T extends Record<string, unknown>>(row: T, where?: Record<string, unknown>): boolean {
  if (!where) return true;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === "OR" && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesWhere(row, sub as Record<string, unknown>))) return false;
      continue;
    }
    if (key === "AND" && Array.isArray(cond)) {
      if (!cond.every((sub) => matchesWhere(row, sub as Record<string, unknown>))) return false;
      continue;
    }
    if (!matchCondition(row[key], cond)) return false;
  }
  return true;
}

function applySort<T extends Record<string, unknown>>(rows: T[], orderBy?: unknown): T[] {
  if (!orderBy) return rows;
  const list = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const rule of list) {
      if (!rule || typeof rule !== "object") continue;
      for (const [k, dir] of Object.entries(rule as Record<string, "asc" | "desc">)) {
        const av = a[k];
        const bv = b[k];
        if (av === bv) continue;
        const an = av instanceof Date ? av.getTime() : av;
        const bn = bv instanceof Date ? bv.getTime() : bv;
        let cmp = 0;
        if (an === null || an === undefined) cmp = 1;
        else if (bn === null || bn === undefined) cmp = -1;
        else if (typeof an === "number" && typeof bn === "number") cmp = an - bn;
        else cmp = String(an).localeCompare(String(bn));
        if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function applySelect<T extends Record<string, unknown>>(row: T, select?: Record<string, unknown>): Partial<T> {
  if (!select) return { ...row };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = row[k];
  }
  return out as Partial<T>;
}

function paginate<T>(rows: T[], args?: { skip?: number; take?: number }): T[] {
  let res = rows;
  if (args?.skip) res = res.slice(args.skip);
  if (typeof args?.take === "number") res = res.slice(0, args.take);
  return res;
}

function cleanUpdateData(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v && typeof v === "object" && "increment" in (v as Record<string, unknown>)) continue;
    out[k] = v;
  }
  return out;
}

const getState = () => initStaticStore();

const staticPrisma = {
  seoPage: {
    async findUnique(args: { where: { id?: string; fullPath?: string }; select?: Record<string, unknown>; include?: Record<string, unknown> }) {
      const s = getState();
      const found = s.seoPages.find(
        (p) => (args.where.id && p.id === args.where.id) || (args.where.fullPath && p.fullPath === args.where.fullPath)
      );
      if (!found) return null;
      const base = applySelect(found as unknown as Record<string, unknown>, args.select) as unknown as StaticSeoPage & { qualityAudits?: unknown[] };
      if (args.include?.qualityAudits) {
        base.qualityAudits = s.qualityAuditLogs
          .filter((q) => q.pageId === found.id)
          .sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime())
          .slice(0, 5);
      }
      return base;
    },
    async findMany(args?: { where?: Record<string, unknown>; select?: Record<string, unknown>; orderBy?: unknown; skip?: number; take?: number }) {
      const s = getState();
      let rows = s.seoPages.filter((p) => matchesWhere(p as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticSeoPage[];
      rows = paginate(rows, args);
      return args?.select ? rows.map((r) => applySelect(r as unknown as Record<string, unknown>, args.select)) : rows;
    },
    async count(args?: { where?: Record<string, unknown> }) {
      const s = getState();
      if (!args?.where) return s.seoPages.length;
      return s.seoPages.filter((p) => matchesWhere(p as unknown as Record<string, unknown>, args.where)).length;
    },
    async groupBy(args: { by: string[]; where?: Record<string, unknown> }) {
      const s = getState();
      const field = args.by[0];
      const rows = s.seoPages.filter((p) => matchesWhere(p as unknown as Record<string, unknown>, args.where));
      const map = new Map<string, number>();
      for (const r of rows) {
        const key = String((r as unknown as Record<string, unknown>)[field] ?? "");
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return Array.from(map.entries()).map(([val, _count]) => ({ [field]: val, _count }));
    },
    async aggregate(args?: { where?: Record<string, unknown> }) {
      const s = getState();
      const rows = s.seoPages.filter((p) => matchesWhere(p as unknown as Record<string, unknown>, args?.where));
      const avg = rows.length ? rows.reduce((sum, p) => sum + p.qualityScore, 0) / rows.length : 0;
      return { _avg: { qualityScore: avg } };
    },
    async update(args: { where: { id?: string; fullPath?: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.seoPages.findIndex(
        (p) => (args.where.id && p.id === args.where.id) || (args.where.fullPath && p.fullPath === args.where.fullPath)
      );
      if (idx === -1) throw new Error("SeoPage not found");
      s.seoPages[idx] = { ...s.seoPages[idx], ...cleanUpdateData(args.data), updatedAt: new Date() } as StaticSeoPage;
      return s.seoPages[idx];
    },
    async upsert(args: { where: { fullPath: string }; create: Record<string, unknown>; update: Record<string, unknown> }) {
      const s = getState();
      const idx = s.seoPages.findIndex((p) => p.fullPath === args.where.fullPath);
      if (idx !== -1) {
        s.seoPages[idx] = { ...s.seoPages[idx], ...cleanUpdateData(args.update), updatedAt: new Date() } as StaticSeoPage;
        return s.seoPages[idx];
      }
      const created = { id: genId(), ...args.create, createdAt: new Date(), updatedAt: new Date() } as unknown as StaticSeoPage;
      s.seoPages.push(created);
      return created;
    },
  },

  resellerProduct: {
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: unknown; include?: { packages?: boolean | Record<string, unknown> } }) {
      const s = getState();
      let rows = s.products.filter((p) => matchesWhere(p as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticResellerProduct[];
      return rows.map((prod) => {
        if (!args?.include?.packages) return prod;
        const pkgOpts = typeof args.include.packages === "object" ? args.include.packages : {};
        const pkgs = applySort(
          s.packages.filter((pk) => pk.productId === prod.id) as unknown as Array<Record<string, unknown>>,
          (pkgOpts as { orderBy?: unknown }).orderBy ?? { sortOrder: "asc" }
        ) as unknown as StaticResellerPackage[];
        return { ...prod, packages: pkgs };
      });
    },
    async findUnique(args: { where: { id?: string; slug?: string }; include?: { packages?: unknown } }) {
      const s = getState();
      const prod = s.products.find(
        (p) => (args.where.id && p.id === args.where.id) || (args.where.slug && p.slug === args.where.slug)
      );
      if (!prod) return null;
      if (!args.include?.packages) return prod;
      const pkgs = applySort(
        s.packages.filter((pk) => pk.productId === prod.id) as unknown as Array<Record<string, unknown>>,
        { sortOrder: "asc" }
      ) as unknown as StaticResellerPackage[];
      return { ...prod, packages: pkgs };
    },
    async count() {
      return getState().products.length;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.products.findIndex((p) => p.id === args.where.id);
      if (idx === -1) throw new Error("ResellerProduct not found");
      s.products[idx] = { ...s.products[idx], ...cleanUpdateData(args.data), updatedAt: new Date() } as StaticResellerProduct;
      return s.products[idx];
    },
  },

  resellerPackage: {
    async count() {
      return getState().packages.length;
    },
    async findUnique(args: { where: { id: string } }) {
      return getState().packages.find((p) => p.id === args.where.id) ?? null;
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const pkg: StaticResellerPackage = {
        id: genId(),
        productId: String(args.data.productId),
        name: String(args.data.name),
        credits: (args.data.credits as number | null) ?? null,
        priceAmount: (args.data.priceAmount as number | null) ?? null,
        currency: String(args.data.currency ?? "USD"),
        billingNote: String(args.data.billingNote ?? ""),
        inStock: Boolean(args.data.inStock ?? true),
        isPopular: Boolean(args.data.isPopular ?? false),
        isPlaceholder: Boolean(args.data.isPlaceholder ?? false),
        sortOrder: s.packages.length + 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      s.packages.push(pkg);
      return pkg;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.packages.findIndex((p) => p.id === args.where.id);
      if (idx === -1) throw new Error("ResellerPackage not found");
      s.packages[idx] = { ...s.packages[idx], ...cleanUpdateData(args.data), updatedAt: new Date() } as StaticResellerPackage;
      return s.packages[idx];
    },
  },

  resellerOrder: {
    async findFirst(args: { where?: Record<string, unknown>; orderBy?: unknown; include?: Record<string, unknown> }) {
      const s = getState();
      let rows = s.orders.filter((o) => matchesWhere(o as unknown as Record<string, unknown>, args.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args.orderBy) as unknown as StaticOrder[];
      const row = rows[0];
      if (!row) return null;
      return attachOrderIncludes(s, row, args.include);
    },
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: unknown; take?: number; include?: Record<string, unknown> }) {
      const s = getState();
      let rows = s.orders.filter((o) => matchesWhere(o as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticOrder[];
      rows = paginate(rows, args);
      return rows.map((r) => attachOrderIncludes(s, r, args?.include));
    },
    async create(args: { data: Record<string, unknown>; include?: Record<string, unknown> }) {
      const s = getState();
      const order: StaticOrder = {
        id: genId(),
        orderNumber: String(args.data.orderNumber),
        productId: String(args.data.productId),
        packageId: (args.data.packageId as string | null) ?? null,
        requestType: String(args.data.requestType ?? "SUBSCRIPTION"),
        durationLabel: (args.data.durationLabel as string | null) ?? null,
        connections: (args.data.connections as number | null) ?? null,
        quotedPrice: (args.data.quotedPrice as number | null) ?? null,
        quotedCurrency: (args.data.quotedCurrency as string | null) ?? null,
        customerName: String(args.data.customerName),
        customerEmail: String(args.data.customerEmail),
        whatsapp: String(args.data.whatsapp),
        countryCode: String(args.data.countryCode ?? "de"),
        companyOrBrand: (args.data.companyOrBrand as string | null) ?? null,
        notes: (args.data.notes as string | null) ?? null,
        status: String(args.data.status ?? "WHATSAPP_PENDING"),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      s.orders.unshift(order);
      return attachOrderIncludes(s, order, args.include);
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.orders.findIndex((o) => o.id === args.where.id);
      if (idx === -1) throw new Error("ResellerOrder not found");
      s.orders[idx] = { ...s.orders[idx], ...cleanUpdateData(args.data), updatedAt: new Date() };
      return s.orders[idx];
    },
  },

  customerInquiry: {
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: unknown; take?: number }) {
      const s = getState();
      let rows = s.inquiries.filter((i) => matchesWhere(i as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticInquiry[];
      return paginate(rows, args);
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const item: StaticInquiry = {
        id: genId(),
        name: String(args.data.name),
        email: String(args.data.email),
        countryCode: (args.data.countryCode as string | null) ?? null,
        subject: String(args.data.subject),
        message: String(args.data.message),
        status: String(args.data.status ?? "NEW"),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      s.inquiries.unshift(item);
      return item;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.inquiries.findIndex((i) => i.id === args.where.id);
      if (idx === -1) throw new Error("CustomerInquiry not found");
      s.inquiries[idx] = { ...s.inquiries[idx], ...cleanUpdateData(args.data), updatedAt: new Date() };
      return s.inquiries[idx];
    },
  },

  customerReview: {
    async count() {
      return getState().reviews.length;
    },
    async findMany() {
      return getState().reviews;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      return { id: args.where.id, approved: Boolean(args.data.approved) };
    },
  },

  country: {
    async count() {
      return EUROPEAN_COUNTRIES.length;
    },
    async findMany(args?: { orderBy?: unknown; include?: { _count?: { select?: { pages?: boolean; keywords?: boolean } } } }) {
      const s = getState();
      let rows = EUROPEAN_COUNTRIES.map((c) => {
        const base: Record<string, unknown> = { ...c, active: true };
        if (args?.include?._count) {
          base._count = {
            pages: s.seoPages.filter((p) => p.countryCode === c.code).length,
            keywords: s.keywords.filter((k) => k.countryCode === c.code).length,
          };
        }
        return base;
      });
      rows = applySort(rows, args?.orderBy);
      return rows;
    },
  },

  language: {
    async count() {
      return SUPPORTED_LANGUAGES.length;
    },
    async findMany(args?: { orderBy?: unknown; include?: { _count?: { select?: { pages?: boolean; keywords?: boolean } } } }) {
      const s = getState();
      let rows = SUPPORTED_LANGUAGES.map((l) => {
        const base: Record<string, unknown> = { ...l, active: true };
        if (args?.include?._count) {
          base._count = {
            pages: s.seoPages.filter((p) => p.languageCode === l.code).length,
            keywords: s.keywords.filter((k) => k.languageCode === l.code).length,
          };
        }
        return base;
      });
      rows = applySort(rows, args?.orderBy);
      return rows;
    },
  },

  keyword: {
    async count(args?: { where?: Record<string, unknown> }) {
      const s = getState();
      if (!args?.where) return s.keywords.length;
      return s.keywords.filter((k) => matchesWhere(k as unknown as Record<string, unknown>, args.where)).length;
    },
    async groupBy(args: { by: string[] }) {
      const s = getState();
      const field = args.by[0];
      const map = new Map<string, number>();
      for (const r of s.keywords) {
        const key = String((r as unknown as Record<string, unknown>)[field] ?? "");
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return Array.from(map.entries()).map(([val, _count]) => ({ [field]: val, _count }));
    },
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: unknown; take?: number; include?: Record<string, unknown> }) {
      const s = getState();
      let rows = s.keywords.filter((k) => matchesWhere(k as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticStoreState["keywords"];
      rows = paginate(rows, args);
      return rows.map((k) => {
        const item = { ...k };
        if (args?.include?.cluster) {
          const cl = s.clusters.find((c) => c.id === k.clusterId);
          item.cluster = cl ? { name: cl.name } : null;
        }
        if (args?.include?.assignedPage) {
          const pg = s.seoPages.find((p) => p.id === k.assignedPageId);
          item.assignedPage = pg ? { fullPath: pg.fullPath } : null;
        }
        if (args?.include?.country) {
          const ct = EUROPEAN_COUNTRIES.find((c) => c.code === k.countryCode);
          item.country = { name: ct?.name ?? k.countryCode.toUpperCase() };
        }
        return item;
      });
    },
    async findUnique(args: { where: { id?: string } }) {
      return getState().keywords.find((k) => k.id === args.where.id) ?? null;
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const row = { id: genId(), ...args.data, researchDate: new Date() } as unknown as StaticStoreState["keywords"][number];
      s.keywords.push(row);
      return row;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.keywords.findIndex((k) => k.id === args.where.id);
      if (idx === -1) return null;
      s.keywords[idx] = { ...s.keywords[idx], ...cleanUpdateData(args.data) };
      return s.keywords[idx];
    },
  },

  keywordCluster: {
    async count() {
      return getState().clusters.length;
    },
    async findMany(args?: { where?: Record<string, unknown>; orderBy?: unknown; take?: number; include?: Record<string, unknown> }) {
      const s = getState();
      let rows = s.clusters.filter((c) => matchesWhere(c as unknown as Record<string, unknown>, args?.where));
      rows = applySort(rows as unknown as Array<Record<string, unknown>>, args?.orderBy) as unknown as StaticStoreState["clusters"];
      rows = paginate(rows, args);
      return rows.map((cl) => {
        const out: Record<string, unknown> = { ...cl };
        if (args?.include?._count) {
          out._count = {
            keywords: s.keywords.filter((k) => k.clusterId === cl.id).length,
            pages: s.seoPages.filter((p) => p.clusterId === cl.id).length,
          };
        }
        if (args?.include?.keywords) {
          out.keywords = s.keywords.filter((k) => k.clusterId === cl.id);
        }
        return out;
      });
    },
    async upsert(args: { where: Record<string, unknown>; create: Record<string, unknown>; update: Record<string, unknown> }) {
      const s = getState();
      const idx = s.clusters.findIndex((c) => c.slug && c.slug === args.where.slug);
      if (idx !== -1) {
        s.clusters[idx] = { ...s.clusters[idx], ...cleanUpdateData(args.update), updatedAt: new Date() };
        return s.clusters[idx];
      }
      const created = { id: genId(), ...args.create, createdAt: new Date(), updatedAt: new Date() } as unknown as StaticStoreState["clusters"][number];
      s.clusters.push(created);
      return created;
    },
  },

  competitorAnalysis: {
    async count() {
      return getState().competitors.length;
    },
    async findMany(args?: { orderBy?: unknown; take?: number }) {
      const s = getState();
      const rows = applySort(s.competitors, args?.orderBy);
      return paginate(rows, args);
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const item = { id: genId(), ...args.data, analyzedAt: new Date() };
      s.competitors.unshift(item);
      return item;
    },
  },

  budgetConfig: {
    async findUnique() {
      return getState().budget;
    },
    async upsert(args: { create: Record<string, unknown>; update: Record<string, unknown> }) {
      const s = getState();
      s.budget = { ...s.budget, ...cleanUpdateData(args.update), updatedAt: new Date() };
      return s.budget;
    },
    async update(args: { data: Record<string, unknown> }) {
      const s = getState();
      s.budget = { ...s.budget, ...cleanUpdateData(args.data), updatedAt: new Date() };
      return s.budget;
    },
  },

  apiUsageLog: {
    async findMany(args?: { orderBy?: unknown; take?: number }) {
      const s = getState();
      return paginate(applySort(s.apiUsageLogs, args?.orderBy), args);
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const item = { id: genId(), ...args.data, createdAt: new Date() };
      s.apiUsageLogs.unshift(item);
      return item;
    },
  },

  apiCache: {
    async findUnique(args: { where: { requestHash?: string } }) {
      return getState().apiCache.find((c) => c.requestHash === args.where.requestHash) ?? null;
    },
    async upsert(args: { where: { requestHash: string }; create: Record<string, unknown>; update: Record<string, unknown> }) {
      const s = getState();
      const idx = s.apiCache.findIndex((c) => c.requestHash === args.where.requestHash);
      if (idx !== -1) {
        s.apiCache[idx] = { ...s.apiCache[idx], ...args.update } as StaticStoreState["apiCache"][number];
        return s.apiCache[idx];
      }
      const created = { id: genId(), ...args.create } as StaticStoreState["apiCache"][number];
      s.apiCache.push(created);
      return created;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.apiCache.findIndex((c) => c.id === args.where.id);
      if (idx !== -1) {
        s.apiCache[idx] = { ...s.apiCache[idx], ...cleanUpdateData(args.data) };
        return s.apiCache[idx];
      }
      return null;
    },
  },

  redirectRule: {
    async findMany(args?: { orderBy?: unknown }) {
      return applySort(getState().redirects, args?.orderBy);
    },
    async upsert(args: { where: { sourcePath: string }; create: Record<string, unknown>; update: Record<string, unknown> }) {
      const s = getState();
      const idx = s.redirects.findIndex((r) => r.sourcePath === args.where.sourcePath);
      if (idx !== -1) {
        s.redirects[idx] = { ...s.redirects[idx], ...cleanUpdateData(args.update), updatedAt: new Date() };
        return s.redirects[idx];
      }
      const created = {
        id: genId(),
        sourcePath: args.where.sourcePath,
        targetPath: String(args.create.targetPath),
        statusCode: Number(args.create.statusCode ?? 301),
        reason: (args.create.reason as string | null) ?? null,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      s.redirects.unshift(created);
      return created;
    },
  },

  linkHealthCheck: {
    async findMany(args?: { where?: Record<string, unknown>; take?: number }) {
      const s = getState();
      const rows = s.linkHealthChecks.filter((l) => matchesWhere(l as unknown as Record<string, unknown>, args?.where));
      return paginate(rows, args);
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const row = {
        id: genId(),
        sourcePath: String(args.data.sourcePath),
        targetPath: String(args.data.targetPath),
        statusCode: Number(args.data.statusCode ?? 200),
        isBroken: Boolean(args.data.isBroken ?? false),
        checkedAt: new Date(),
      };
      s.linkHealthChecks.push(row);
      return row;
    },
    async deleteMany() {
      const s = getState();
      const count = s.linkHealthChecks.length;
      s.linkHealthChecks = [];
      return { count };
    },
  },

  qualityAuditLog: {
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const row = { id: genId(), pageId: String(args.data.pageId), ...args.data, checkedAt: new Date() };
      s.qualityAuditLogs.push(row);
      return row;
    },
  },

  batchJob: {
    async findMany(args?: { orderBy?: unknown; take?: number }) {
      return paginate(applySort(getState().batchJobs, args?.orderBy), args);
    },
    async create(args: { data: Record<string, unknown> }) {
      const s = getState();
      const row = { id: genId(), ...args.data, status: (args.data.status as JobStatus) ?? "RUNNING", startedAt: new Date() };
      s.batchJobs.unshift(row);
      return row;
    },
    async update(args: { where: { id: string }; data: Record<string, unknown> }) {
      const s = getState();
      const idx = s.batchJobs.findIndex((b) => b.id === args.where.id);
      if (idx === -1) return null;
      s.batchJobs[idx] = { ...s.batchJobs[idx], ...cleanUpdateData(args.data) };
      return s.batchJobs[idx];
    },
  },
};

// The JSON store mimics the subset of the Prisma Client API this app uses.
// Results are typed loosely (like untyped Prisma rows) so existing call sites keep working.
/* eslint-disable @typescript-eslint/no-explicit-any */
type LooseQuery = (args?: any) => Promise<any>;
type LooseListQuery = (args?: any) => Promise<any[]>;
type LooseModel = { findMany: LooseListQuery; groupBy: LooseListQuery; [method: string]: LooseQuery };
export type StaticProductWithPackages = StaticResellerProduct & {
  packages: StaticResellerPackage[];
  setupFeeLabel?: string | null;
  creditsExpire?: boolean;
};
type ProductModel = {
  findMany: (args?: any) => Promise<StaticProductWithPackages[]>;
  findUnique: (args?: any) => Promise<StaticProductWithPackages | null>;
  [method: string]: LooseQuery;
};
/* eslint-enable @typescript-eslint/no-explicit-any */
export const prisma = staticPrisma as unknown as Record<Exclude<keyof typeof staticPrisma, "resellerProduct">, LooseModel> & {
  resellerProduct: ProductModel;
};

function attachOrderIncludes(s: StaticStoreState, order: StaticOrder, include?: Record<string, unknown>): StaticOrder {
  const out = { ...order };
  if (include?.product) {
    out.product = s.products.find((p) => p.id === order.productId) ?? null;
  }
  if (include?.package && order.packageId) {
    out.package = s.packages.find((pk) => pk.id === order.packageId) ?? null;
  }
  return out;
}

export async function ensureDbReady(): Promise<void> {
  initStaticStore();
}
