"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CopyCheck,
  Database,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Wallet,
} from "lucide-react";
import { EUROPEAN_COUNTRIES, SUPPORTED_LANGUAGES } from "@/lib/europe-config";

type AdminSection =
  | "overview"
  | "dataforseo"
  | "budget"
  | "keywords"
  | "competitors"
  | "clusters"
  | "generator"
  | "pages"
  | "duplicates"
  | "quality"
  | "countries"
  | "languages"
  | "linking"
  | "sitemaps"
  | "queue"
  | "analytics"
  | "store_catalog"
  | "store_orders";

const SECTIONS: Array<{ id: AdminSection; label: string; num: number }> = [
  { id: "store_catalog", label: "Catalog & Prices", num: 1 },
  { id: "store_orders", label: "WhatsApp Orders & Inquiries", num: 2 },
  { id: "overview", label: "SEO Overview", num: 3 },
  { id: "dataforseo", label: "DataForSEO Integration", num: 4 },
  { id: "budget", label: "API Budget Monitoring", num: 5 },
  { id: "keywords", label: "Keyword Research", num: 6 },
  { id: "competitors", label: "Competitor Analysis", num: 7 },
  { id: "clusters", label: "Keyword Clusters", num: 8 },
  { id: "generator", label: "Content Generator", num: 9 },
  { id: "pages", label: "SEO Pages Manager", num: 10 },
  { id: "duplicates", label: "Duplicate Detection", num: 11 },
  { id: "quality", label: "SEO Quality Score", num: 12 },
  { id: "countries", label: "Country Management", num: 13 },
  { id: "languages", label: "Language Management", num: 14 },
  { id: "linking", label: "Internal Linking", num: 15 },
  { id: "sitemaps", label: "Sitemap Management", num: 16 },
  { id: "queue", label: "Publishing Queue", num: 17 },
  { id: "analytics", label: "SEO Analytics", num: 18 },
];

interface OverviewData {
  budget: {
    maxBudgetUsd: number;
    spentUsd: number;
    remainingUsd: number;
    sandboxSpentUsd: number;
    totalRequests: number;
    sandboxRequests: number;
    liveRequests: number;
    cacheHits: number;
    errorCount: number;
    autoRecharge: boolean;
    hardStopEnabled: boolean;
  };
  stats: {
    totalKeywords: number;
    totalClusters: number;
    totalCompetitors: number;
    totalPages: number;
    publishedPages: number;
    approvedPages: number;
    reviewQueuePages: number;
    noindexPages: number;
    duplicatesCount: number;
    avgQualityScore: number;
  };
  pageTypeCounts: Array<{ pageType: string; _count: number }>;
  usageLogs: Array<{
    id: string;
    endpoint: string;
    isSandbox: boolean;
    estimatedCost: number;
    actualCost: number;
    keywordsCount: number;
    countryCode: string | null;
    cacheHit: boolean;
    statusCode: number;
    success: boolean;
    errorMessage: string | null;
    createdAt: string;
  }>;
  countries: Array<{
    code: string;
    name: string;
    primaryLanguageCode: string;
    googleLocationCode: number;
    currency: string;
    _count: { pages: number; keywords: number };
  }>;
  languages: Array<{
    code: string;
    name: string;
    nativeName: string;
    defaultHreflang: string;
    _count: { pages: number; keywords: number };
  }>;
  clusters: Array<{
    id: string;
    name: string;
    pillarTopic: string;
    countryCode: string;
    languageCode: string;
    intent: string;
    totalVolume: number;
    avgDifficulty: number | null;
    _count: { keywords: number; pages: number };
  }>;
  competitors: Array<{
    id: string;
    domain: string;
    countryCode: string;
    keyword: string;
    rankPosition: number | null;
    url: string;
    title: string;
    contentGaps: string[];
  }>;
  keywords: Array<{
    id: string;
    keyword: string;
    countryCode: string;
    languageCode: string;
    searchIntent: string;
    searchVolume: number | null;
    difficulty: number | null;
    researchSource: string;
    researchDate: string;
  }>;
  redirects: Array<{
    id: string;
    sourcePath: string;
    targetPath: string;
    statusCode: number;
    reason: string | null;
  }>;
  brokenLinks: Array<{
    id: string;
    sourcePath: string;
    targetPath: string;
    statusCode: number;
  }>;
  batchJobs: Array<{
    id: string;
    jobType: string;
    status: string;
    processed: number;
    succeeded: number;
    summary: Record<string, number> | null;
    startedAt: string;
  }>;
}

interface SeoPageRow {
  id: string;
  fullPath: string;
  countryCode: string;
  languageCode: string;
  pageType: string;
  title: string;
  metaDescription: string;
  h1: string;
  wordCount: number;
  qualityScore: number;
  duplicateStatus: string;
  similarityScore: number;
  status: string;
  noindex: boolean;
  indexingStatus: string;
}

interface StoreProductRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  providerName: string | null;
  availabilityStatus: string;
  creditsLabel: string;
  isPlaceholder: boolean;
  packages: Array<{
    id: string;
    name: string;
    credits: number | null;
    priceAmount: number | null;
    currency: string;
    billingNote: string;
    inStock: boolean;
    isPlaceholder: boolean;
  }>;
}

interface StoreOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  whatsapp: string | null;
  countryCode: string;
  requestType: string;
  durationLabel: string | null;
  connections: number | null;
  quotedPrice: number | null;
  quotedCurrency: string | null;
  status: string;
  createdAt: string;
  product: { name: string; slug: string };
  package: { name: string; credits: number | null; priceAmount: number | null; currency: string } | null;
}

interface StoreInquiryRow {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface StoreReviewRow {
  id: string;
  authorName: string;
  countryCode: string;
  rating: number;
  comment: string;
  approved: boolean;
}

export function AdminDashboardClient() {
  const [active, setActive] = useState<AdminSection>("store_catalog");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Commercial Store State
  const [storeProducts, setStoreProducts] = useState<StoreProductRow[]>([]);
  const [storeOrders, setStoreOrders] = useState<StoreOrderRow[]>([]);
  const [storeInquiries, setStoreInquiries] = useState<StoreInquiryRow[]>([]);
  const [storeReviews, setStoreReviews] = useState<StoreReviewRow[]>([]);
  const [editingProduct, setEditingProduct] = useState<StoreProductRow | null>(null);
  const [editProviderName, setEditProviderName] = useState("");
  const [editProdStatus, setEditProdStatus] = useState<"ACTIVE" | "CONFIG_PENDING" | "OUT_OF_STOCK">("CONFIG_PENDING");
  const [editCreditsLabel, setEditCreditsLabel] = useState("");
  const [editingPkg, setEditingPkg] = useState<StoreProductRow["packages"][0] | null>(null);
  const [editPkgCredits, setEditPkgCredits] = useState("");
  const [editPkgPrice, setEditPkgPrice] = useState("");
  const [editPkgCurrency, setEditPkgCurrency] = useState("EUR");
  const [editPkgNote, setEditPkgNote] = useState("");

  // DataForSEO research form
  const [dfsCountry, setDfsCountry] = useState("de");
  const [dfsLang, setDfsLang] = useState("de");
  const [dfsSandbox, setDfsSandbox] = useState(true);
  const [dfsSeeds, setDfsSeeds] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  // Pages Manager filters
  const [orderFilter, setOrderFilter] = useState<"ALL" | "WHATSAPP_PENDING" | "FREE_TEST">("ALL");
  const [pagesData, setPagesData] = useState<{
    total: number;
    page: number;
    totalPages: number;
    items: SeoPageRow[];
  }>({ total: 0, page: 1, totalPages: 1, items: [] });
  const [pageSearch, setPageSearch] = useState("");
  const [filterCountry, setFilterCountry] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDup, setFilterDup] = useState("");
  const [pageNum, setPageNum] = useState(1);

  // Page Editor modal
  const [editingPage, setEditingPage] = useState<SeoPageRow | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editMeta, setEditMeta] = useState("");
  const [editH1, setEditH1] = useState("");

  // Batch generator controls
  const [genLimit, setGenLimit] = useState(50);
  const [genCountry, setGenCountry] = useState("");

  // Redirect form
  const [redSource, setRedSource] = useState("");
  const [redTarget, setRedTarget] = useState("");

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (res.ok) setOverview(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPages = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(pageNum),
      limit: "20",
    });
    if (pageSearch) params.set("search", pageSearch);
    if (filterCountry) params.set("country", filterCountry);
    if (filterStatus) params.set("status", filterStatus);
    if (filterDup) params.set("duplicateStatus", filterDup);

    const res = await fetch(`/api/admin/pages?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setPagesData(data);
    }
  }, [pageNum, pageSearch, filterCountry, filterStatus, filterDup]);

  const fetchStoreData = useCallback(async () => {
    const res = await fetch("/api/admin/store");
    if (res.ok) {
      const data = await res.json();
      setStoreProducts(data.products ?? []);
      setStoreOrders(data.orders ?? []);
      setStoreInquiries(data.inquiries ?? []);
      setStoreReviews(data.reviews ?? []);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchStoreData();
  }, [fetchOverview, fetchStoreData]);

  useEffect(() => {
    if (["pages", "duplicates", "queue", "quality"].includes(active)) {
      fetchPages();
    }
  }, [active, fetchPages]);

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    setBusyAction(true);
    try {
      const res = await fetch("/api/admin/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "product",
          id: editingProduct.id,
          providerName: editProviderName.trim() || null,
          availabilityStatus: editProdStatus,
          creditsLabel: editCreditsLabel,
          isPlaceholder: !editProviderName.trim() || editProdStatus === "CONFIG_PENDING",
        }),
      });
      if (res.ok) {
        notify("Reseller panel updated.");
        setEditingProduct(null);
        await fetchStoreData();
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleSavePackage = async () => {
    if (!editingPkg) return;
    setBusyAction(true);
    try {
      const creditsVal = editPkgCredits.trim() ? Number(editPkgCredits) : null;
      const priceVal = editPkgPrice.trim() ? Number(editPkgPrice) : null;
      const res = await fetch("/api/admin/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "package",
          id: editingPkg.id,
          credits: creditsVal,
          priceAmount: priceVal,
          currency: editPkgCurrency,
          billingNote: editPkgNote,
          isPlaceholder: creditsVal === null || priceVal === null,
        }),
      });
      if (res.ok) {
        notify("Reseller package pricing & credits updated.");
        setEditingPkg(null);
        await fetchStoreData();
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleOrderStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "order", id, status }),
    });
    if (res.ok) {
      notify(`Order updated to ${status}`);
      await fetchStoreData();
    }
  };

  const handleInquiryStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "inquiry", id, status }),
    });
    if (res.ok) {
      notify(`Inquiry marked ${status}`);
      await fetchStoreData();
    }
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  };

  const handleDataForSeoResearch = async (action: "check_account" | "research_market") => {
    setBusyAction(true);
    try {
      const payload =
        action === "check_account"
          ? { action: "check_account" }
          : {
              action: "research_market",
              countryCode: dfsCountry,
              languageCode: dfsLang,
              useSandbox: dfsSandbox,
              includeSerpCompetitors: true,
              seedKeywords: dfsSeeds
                ? dfsSeeds.split(",").map((s) => s.trim()).filter(Boolean)
                : undefined,
            };
      const res = await fetch("/api/admin/dataforseo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(`Error: ${data.error}`);
      } else if (action === "check_account") {
        notify(`DataForSEO Account Connected (${data.statusMessage}) — Balance: $${data.balance}`);
      } else {
        notify(
          `Research done: ${data.result.keywordsUpserted} keywords, ${data.result.competitorsSaved} competitors, Cost $${data.result.costUsd}`
        );
      }
      await fetchOverview();
    } finally {
      setBusyAction(false);
    }
  };

  const handlePageBatchAction = async (action: "generate_batch" | "scan_corpus" | "check_links") => {
    setBusyAction(true);
    try {
      const payload =
        action === "generate_batch"
          ? {
              action,
              limit: genLimit,
              countryCodes: genCountry ? [genCountry] : undefined,
              autoApproveAbove85: true,
            }
          : { action };
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        notify(`${action} completed: ${JSON.stringify(data.result)}`);
        await fetchOverview();
        await fetchPages();
      } else {
        notify(`Error: ${data.error}`);
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdatePage = async (action?: "approve" | "reject" | "merge" | "recalculate") => {
    if (!editingPage) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/admin/pages/${editingPage.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          metaDescription: editMeta,
          h1: editH1,
          action,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        notify(`Page updated (${data.page.status}, Score: ${data.page.qualityScore}/100)`);
        setEditingPage(null);
        await fetchOverview();
        await fetchPages();
      } else {
        notify(`Blocked: ${data.error}`);
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/redirects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourcePath: redSource, targetPath: redTarget, statusCode: 301 }),
    });
    if (res.ok) {
      setRedSource("");
      setRedTarget("");
      notify("Redirect rule saved.");
      await fetchOverview();
    }
  };

  if (loading && !overview) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-600">
        Loading Enterprise SEO Administration Console...
      </div>
    );
  }

  const budget = overview?.budget;
  const stats = overview?.stats;
  const budgetPct = budget ? Math.min(100, (budget.spentUsd / budget.maxBudgetUsd) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {toast && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-brand-500/30 bg-obsidian-900 px-4 py-3 text-sm text-white shadow-lg">
          <span>{toast}</span>
          <button onClick={() => setToast(null)} className="text-xs text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar: 16 Admin Sections */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                Enterprise SEO Console
              </p>
              <h1 className="font-display text-lg font-bold text-slate-900">
                European 4K Streaming — EuroStream Control
              </h1>
            </div>
            <nav className="mt-3 space-y-1">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setActive(s.id);
                    if (s.id === "duplicates") setFilterDup("NEAR_DUPLICATE");
                    else if (s.id === "queue") setFilterStatus("REVIEW_QUEUE");
                    else if (s.id === "pages") {
                      setFilterDup("");
                      setFilterStatus("");
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    active === s.id
                      ? "bg-obsidian-900 text-white"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <span>
                    <span className="mr-1.5 opacity-60">{s.num}.</span>
                    {s.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="space-y-6 lg:col-span-9">
          {/* Top persistent Budget + Health bar */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>SEO Pages</span>
                <FileText className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {stats?.totalPages.toLocaleString() ?? 0}
              </p>
              <p className="mt-1 text-xs text-emeraldAccent-600">
                {stats?.publishedPages.toLocaleString() ?? 0} Published · {stats?.reviewQueuePages ?? 0} Queue
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Avg Quality Score</span>
                <Sparkles className="h-4 w-4 text-emeraldAccent-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {stats?.avgQualityScore ?? 0} / 100
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Gate threshold: &ge; 85 required
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Keywords &amp; Clusters</span>
                <Database className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {stats?.totalKeywords.toLocaleString() ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {stats?.totalClusters ?? 0} Clusters · {stats?.totalCompetitors ?? 0} SERP hits
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-obsidian-950 p-4 text-white shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>DataForSEO Hard Cap</span>
                <Wallet className="h-4 w-4 text-emeraldAccent-400" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-emeraldAccent-400">
                ${budget?.remainingUsd.toFixed(2) ?? "3.00"} left
              </p>
              <p className="mt-1 text-xs text-slate-400">
                ${budget?.spentUsd.toFixed(4) ?? "0.0000"} / ${budget?.maxBudgetUsd.toFixed(2) ?? "3.00"} spent
              </p>
            </div>
          </div>

          {/* 1. OVERVIEW */}
          {active === "overview" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  1. Platform Overview &amp; Quality Health
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Real-time telemetry from PostgreSQL/PGlite, DataForSEO budget controller, and the anti-duplicate validation engine.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3 text-sm">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Duplicates Flagged</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">{stats?.duplicatesCount ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Noindex Held Pages</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">{stats?.noindexPages ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">API Cache Hits ($0 saved)</p>
                    <p className="mt-1 text-xl font-bold text-emeraldAccent-600">{budget?.cacheHits ?? 0}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => handlePageBatchAction("scan_corpus")}
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 rounded-xl bg-obsidian-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Re-run Anti-Duplicate &amp; Quality Audit
                  </button>
                  <button
                    onClick={() => handlePageBatchAction("check_links")}
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    Scan Broken Internal Links
                  </button>
                  <button
                    type="button"
                    onClick={() => window.location.assign("/api/admin/keywords/export")}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export Keywords CSV
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. DATAFORSEO INTEGRATION */}
          {active === "dataforseo" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    2. DataForSEO Secure Backend Integration
                  </h2>
                  <p className="text-sm text-slate-600">
                    Credentials stored exclusively in server environment variables. Sandbox mode runs at $0.00 before live credits.
                  </p>
                </div>
                <button
                  onClick={() => handleDataForSeoResearch("check_account")}
                  disabled={busyAction}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Verify Account Balance ($0.00)
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Target Country</label>
                  <select
                    value={dfsCountry}
                    onChange={(e) => {
                      setDfsCountry(e.target.value);
                      const c = EUROPEAN_COUNTRIES.find((x) => x.code === e.target.value);
                      if (c) setDfsLang(c.primaryLanguageCode);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {EUROPEAN_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} (Loc {c.googleLocationCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">Language</label>
                  <select
                    value={dfsLang}
                    onChange={(e) => setDfsLang(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.name} ({l.nativeName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">Endpoint Mode</label>
                  <select
                    value={dfsSandbox ? "sandbox" : "live"}
                    onChange={(e) => setDfsSandbox(e.target.value === "sandbox")}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="sandbox">Free Sandbox ($0.00)</option>
                    <option value="live">Live API (Hard Cap $3.00)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Optional Seed Keywords (comma-separated, deduplicated automatically)
                </label>
                <input
                  type="text"
                  value={dfsSeeds}
                  onChange={(e) => setDfsSeeds(e.target.value)}
                  placeholder="e.g. 4k streaming smart tv, apple tv streaming app"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={() => handleDataForSeoResearch("research_market")}
                disabled={busyAction}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                Run Market Research &amp; SERP Competitor Scan
              </button>
            </div>
          )}

          {/* 3. API BUDGET MONITORING */}
          {active === "budget" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    3. API Budget Monitoring &amp; Hard Limit ($3.00 Cap)
                  </h2>
                  <p className="text-sm text-slate-600">
                    Auto-recharge disabled. All live paid calls halt automatically at $3.00 USD.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Hard Stop: {budget?.hardStopEnabled ? "ACTIVE" : "OFF"} · Auto-Recharge: OFF
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Live Spend: ${budget?.spentUsd.toFixed(4)}</span>
                  <span>Remaining: ${budget?.remainingUsd.toFixed(4)} / ${budget?.maxBudgetUsd.toFixed(2)}</span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full bg-brand-600 transition-all" style={{ width: `${budgetPct}%` }} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-5 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-500">Total Requests</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{budget?.totalRequests ?? 0}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-500">Sandbox Calls</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{budget?.sandboxRequests ?? 0}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-500">Live Paid Calls</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{budget?.liveRequests ?? 0}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-500">Cache Hits</p>
                  <p className="mt-1 text-lg font-bold text-emeraldAccent-600">{budget?.cacheHits ?? 0}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-slate-500">API Errors</p>
                  <p className="mt-1 text-lg font-bold text-amber-600">{budget?.errorCount ?? 0}</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Endpoint</th>
                      <th className="px-3 py-2.5">Mode</th>
                      <th className="px-3 py-2.5">Country</th>
                      <th className="px-3 py-2.5">Items</th>
                      <th className="px-3 py-2.5">Cost</th>
                      <th className="px-3 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview?.usageLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-3 py-2 font-mono text-[11px]">{log.endpoint}</td>
                        <td className="px-3 py-2">{log.cacheHit ? "CACHE" : log.isSandbox ? "SANDBOX" : "LIVE"}</td>
                        <td className="px-3 py-2 uppercase">{log.countryCode ?? "—"}</td>
                        <td className="px-3 py-2">{log.keywordsCount}</td>
                        <td className="px-3 py-2">${log.actualCost.toFixed(4)}</td>
                        <td className="px-3 py-2">
                          <span className={log.success ? "text-emerald-600 font-semibold" : "text-red-600 font-semibold"}>
                            {log.success ? `OK (${log.statusCode})` : `ERR (${log.statusCode})`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. KEYWORD RESEARCH */}
          {active === "keywords" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  4. Keyword Intelligence ({overview?.stats.totalKeywords ?? 0} Stored)
                </h2>
                <button
                  type="button"
                  onClick={() => window.location.assign("/api/admin/keywords/export")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-obsidian-900 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Metrics show &ldquo;—&rdquo; where not returned by DataForSEO (never invented).
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Keyword</th>
                      <th className="px-3 py-2.5">Market</th>
                      <th className="px-3 py-2.5">Intent</th>
                      <th className="px-3 py-2.5">Volume</th>
                      <th className="px-3 py-2.5">KD</th>
                      <th className="px-3 py-2.5">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview?.keywords.map((k) => (
                      <tr key={k.id}>
                        <td className="px-3 py-2 font-medium text-slate-900">{k.keyword}</td>
                        <td className="px-3 py-2 uppercase">{k.countryCode}/{k.languageCode}</td>
                        <td className="px-3 py-2">{k.searchIntent}</td>
                        <td className="px-3 py-2">{k.searchVolume !== null ? k.searchVolume.toLocaleString() : "—"}</td>
                        <td className="px-3 py-2">{k.difficulty !== null ? k.difficulty : "—"}</td>
                        <td className="px-3 py-2 text-slate-500">{k.researchSource}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. COMPETITOR ANALYSIS */}
          {active === "competitors" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                5. SERP Competitor Analysis ({overview?.stats.totalCompetitors ?? 0} Records)
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Rank</th>
                      <th className="px-3 py-2.5">Domain</th>
                      <th className="px-3 py-2.5">Market</th>
                      <th className="px-3 py-2.5">Keyword</th>
                      <th className="px-3 py-2.5">Title &amp; Content Gaps</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview?.competitors.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-2 font-bold">#{c.rankPosition ?? "—"}</td>
                        <td className="px-3 py-2 font-semibold text-brand-600">{c.domain}</td>
                        <td className="px-3 py-2 uppercase">{c.countryCode}</td>
                        <td className="px-3 py-2">{c.keyword}</td>
                        <td className="px-3 py-2">
                          <p className="font-medium text-slate-900 line-clamp-1">{c.title}</p>
                          <p className="text-[11px] text-slate-500">{c.contentGaps?.[0] ?? ""}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. KEYWORD CLUSTERS */}
          {active === "clusters" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                6. Topical Keyword Clusters ({overview?.stats.totalClusters ?? 0})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {overview?.clusters.map((cl) => (
                  <div key={cl.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{cl.name}</span>
                      <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                        {cl.intent}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Pillar: {cl.pillarTopic} · {cl.countryCode.toUpperCase()}/{cl.languageCode}
                    </p>
                    <p className="mt-2 text-xs text-slate-700">
                      Keywords: <strong>{cl._count.keywords}</strong> · Assigned Pages: <strong>{cl._count.pages}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. CONTENT GENERATOR */}
          {active === "generator" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  7. Batch SEO Content Generator
                </h2>
                <p className="text-sm text-slate-600">
                  Generates localized, quality-checked landing pages with automated duplicate checks and schema validation.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Filter Country (Optional)</label>
                  <select
                    value={genCountry}
                    onChange={(e) => setGenCountry(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">All 16 European Countries</option>
                    {EUROPEAN_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Batch Size Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    value={genLimit}
                    onChange={(e) => setGenLimit(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                onClick={() => handlePageBatchAction("generate_batch")}
                disabled={busyAction}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <Layers className="h-4 w-4" />
                Generate &amp; Validate Batch
              </button>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="text-sm font-bold text-slate-900">Recent Batch Jobs</h3>
                <div className="mt-2 space-y-2 text-xs">
                  {overview?.batchJobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <span>{j.jobType} ({j.status})</span>
                      <span className="font-mono text-slate-600">Processed: {j.processed} · Succeeded: {j.succeeded}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8, 9, 10, 15. PAGES MANAGER / DUPLICATES / QUALITY / QUEUE */}
          {["pages", "duplicates", "quality", "queue"].includes(active) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {active === "duplicates"
                      ? "9. Anti-Duplicate Engine"
                      : active === "quality"
                      ? "10. SEO Quality Score Inspector"
                      : active === "queue"
                      ? "15. Publishing Review Queue (<85 or Flagged)"
                      : `8. 1,500 Pages Manager (${pagesData.total} Total)`}
                  </h2>
                </div>
                <button
                  onClick={() => handlePageBatchAction("scan_corpus")}
                  disabled={busyAction}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-obsidian-900 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <CopyCheck className="h-3.5 w-3.5" />
                  Run Full Duplicate &amp; Quality Scan
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={pageSearch}
                    onChange={(e) => {
                      setPageSearch(e.target.value);
                      setPageNum(1);
                    }}
                    placeholder="Search title or slug..."
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <select
                  value={filterCountry}
                  onChange={(e) => {
                    setFilterCountry(e.target.value);
                    setPageNum(1);
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">All Countries</option>
                  {EUROPEAN_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setPageNum(1);
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">All Statuses</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REVIEW_QUEUE">REVIEW_QUEUE</option>
                  <option value="NOINDEX">NOINDEX</option>
                  <option value="MERGED">MERGED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
                <select
                  value={filterDup}
                  onChange={(e) => {
                    setFilterDup(e.target.value);
                    setPageNum(1);
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="">All Duplicate States</option>
                  <option value="UNIQUE">UNIQUE</option>
                  <option value="NEAR_DUPLICATE">NEAR_DUPLICATE</option>
                  <option value="EXACT_DUPLICATE">EXACT_DUPLICATE</option>
                  <option value="DUPLICATE_TITLE">DUPLICATE_TITLE</option>
                  <option value="DUPLICATE_META">DUPLICATE_META</option>
                  <option value="CANNIBALIZATION_RISK">CANNIBALIZATION_RISK</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Title &amp; Path</th>
                      <th className="px-3 py-2.5">Market</th>
                      <th className="px-3 py-2.5">Words</th>
                      <th className="px-3 py-2.5">Score</th>
                      <th className="px-3 py-2.5">Duplicate</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagesData.items.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-slate-900 line-clamp-1">{p.title}</p>
                          <p className="font-mono text-[11px] text-slate-500">{p.fullPath}</p>
                        </td>
                        <td className="px-3 py-2.5 uppercase">{p.countryCode}/{p.languageCode}</td>
                        <td className="px-3 py-2.5">{p.wordCount}</td>
                        <td className="px-3 py-2.5">
                          <span className={`font-bold ${p.qualityScore >= 85 ? "text-emerald-600" : "text-amber-600"}`}>
                            {p.qualityScore}/100
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={p.duplicateStatus === "UNIQUE" ? "text-emerald-600" : "text-red-600 font-semibold"}>
                            {p.duplicateStatus} ({(p.similarityScore * 100).toFixed(0)}%)
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-semibold">{p.status}</td>
                        <td className="px-3 py-2.5 flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingPage(p);
                              setEditTitle(p.title);
                              setEditMeta(p.metaDescription);
                              setEditH1(p.h1);
                            }}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-100"
                          >
                            Edit / Review
                          </button>
                          <Link
                            href={p.fullPath}
                            target="_blank"
                            className="text-brand-600 hover:underline"
                            title="Open Live Page"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page {pagesData.page} of {pagesData.totalPages} ({pagesData.total} matching records)
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={pageNum <= 1}
                    onClick={() => setPageNum((n) => Math.max(1, n - 1))}
                    className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    disabled={pageNum >= pagesData.totalPages}
                    onClick={() => setPageNum((n) => n + 1)}
                    className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 11. COUNTRY MANAGEMENT */}
          {active === "countries" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                11. European Country Management (16 Markets)
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Country</th>
                      <th className="px-3 py-2.5">Location Code</th>
                      <th className="px-3 py-2.5">Currency</th>
                      <th className="px-3 py-2.5">SEO Pages</th>
                      <th className="px-3 py-2.5">Keywords</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview?.countries.map((c) => (
                      <tr key={c.code}>
                        <td className="px-3 py-2 font-semibold">{c.name} ({c.code.toUpperCase()})</td>
                        <td className="px-3 py-2 font-mono">{c.googleLocationCode}</td>
                        <td className="px-3 py-2">{c.currency}</td>
                        <td className="px-3 py-2">{c._count.pages}</td>
                        <td className="px-3 py-2">{c._count.keywords}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. LANGUAGE MANAGEMENT */}
          {active === "languages" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                12. Multilingual Architecture (8 Languages)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {overview?.languages.map((l) => (
                  <div key={l.code} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{l.name} ({l.nativeName})</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono">{l.defaultHreflang}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      Pages: <strong>{l._count.pages}</strong> · Keywords: <strong>{l._count.keywords}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. INTERNAL LINKING & REDIRECTS */}
          {active === "linking" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  13. Internal Linking &amp; Redirect Management
                </h2>
                <button
                  onClick={() => handlePageBatchAction("check_links")}
                  className="rounded-xl bg-obsidian-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Run Broken Link Scan
                </button>
              </div>
              <p className="text-sm text-slate-600">
                Broken links detected: <strong>{overview?.brokenLinks.length ?? 0}</strong>
              </p>

              <form onSubmit={handleCreateRedirect} className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={redSource}
                  onChange={(e) => setRedSource(e.target.value)}
                  placeholder="/old-path"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={redTarget}
                  onChange={(e) => setRedTarget(e.target.value)}
                  placeholder="/new-path"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                  Add 301 Redirect Rule
                </button>
              </form>

              <div className="space-y-2 text-xs">
                {overview?.redirects.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span className="font-mono">{r.sourcePath} &rarr; {r.targetPath}</span>
                    <span className="font-semibold text-slate-600">{r.statusCode}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 14. SITEMAP MANAGEMENT */}
          {active === "sitemaps" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                14. Dynamic XML Sitemaps &amp; Robots.txt
              </h2>
              <p className="text-sm text-slate-600">
                Only published pages passing &ge; 85/100 quality and uniqueness checks are exposed in XML sitemaps.
              </p>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <Link href="/sitemap.xml" target="_blank" className="rounded-xl border border-slate-200 p-3 font-semibold text-brand-600 hover:bg-slate-50">
                  /sitemap.xml (Index) &rarr;
                </Link>
                <Link href="/robots.txt" target="_blank" className="rounded-xl border border-slate-200 p-3 font-semibold text-brand-600 hover:bg-slate-50">
                  /robots.txt &rarr;
                </Link>
                <Link href="/sitemaps/country-de.xml" target="_blank" className="rounded-xl border border-slate-200 p-3 font-semibold text-brand-600 hover:bg-slate-50">
                  /sitemaps/country-de.xml &rarr;
                </Link>
              </div>
            </div>
          )}

          {/* 16. SEO ANALYTICS */}
          {active === "analytics" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                18. SEO Distribution &amp; Content Analytics
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {overview?.pageTypeCounts.map((pt) => (
                  <div key={pt.pageType} className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold text-slate-500">{pt.pageType.replace(/_/g, " ")}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-slate-900">{pt._count}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMMERCIAL STORE: PRODUCTS, PACKAGES & PRICES */}
          {active === "store_catalog" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    1. Reseller Panels, Packages &amp; Wholesale Prices
                  </h2>
                  <p className="text-sm text-slate-600">
                    Configure real provider identities, availability status, package credits, and EUR/GBP prices. Placeholders update live across the commercial store.
                  </p>
                </div>

                <div className="space-y-6">
                  {storeProducts.map((prod) => (
                    <div key={prod.id} className="rounded-2xl border border-slate-200 p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-slate-900">{prod.name}</h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                prod.availabilityStatus === "ACTIVE"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {prod.availabilityStatus}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Provider: <strong>{prod.providerName ?? "Admin Placeholder (Not Set)"}</strong> · {prod.creditsLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setEditProviderName(prod.providerName ?? "");
                            setEditProdStatus(prod.availabilityStatus as "ACTIVE" | "CONFIG_PENDING" | "OUT_OF_STOCK");
                            setEditCreditsLabel(prod.creditsLabel);
                          }}
                          className="rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Configure Panel
                        </button>
                      </div>

                      <div className="grid gap-3 md:grid-cols-3">
                        {prod.packages.map((pkg) => (
                          <div key={pkg.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between">
                            <div>
                              <p className="font-semibold text-sm text-slate-900">{pkg.name}</p>
                              <p className="mt-1 text-xs text-slate-600">
                                Credits: <strong>{pkg.credits !== null ? pkg.credits : "Placeholder"}</strong> · Price:{" "}
                                <strong>{pkg.priceAmount !== null ? `${pkg.currency} ${pkg.priceAmount.toFixed(2)}` : "Placeholder"}</strong>
                              </p>
                              <p className="mt-1 text-[11px] text-slate-500">{pkg.billingNote}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPkg(pkg);
                                setEditPkgCredits(pkg.credits !== null ? String(pkg.credits) : "");
                                setEditPkgPrice(pkg.priceAmount !== null ? String(pkg.priceAmount) : "");
                                setEditPkgCurrency(pkg.currency);
                                setEditPkgNote(pkg.billingNote);
                              }}
                              className="mt-3 rounded-lg bg-obsidian-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                            >
                              Edit Credits &amp; Price
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* COMMERCIAL STORE: WHATSAPP ORDERS, HISTORICAL ORDERS & INQUIRIES */}
          {active === "store_orders" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      2. WhatsApp Orders &amp; Store Requests ({storeOrders.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      New WhatsApp checkout submissions are logged under WHATSAPP_PENDING and never auto-marked paid. Historical records remain preserved.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "ALL" as const, label: `All (${storeOrders.length})` },
                      {
                        id: "WHATSAPP_PENDING" as const,
                        label: `WhatsApp Pending (${storeOrders.filter((o) => o.status === "WHATSAPP_PENDING").length})`,
                      },
                      {
                        id: "FREE_TEST" as const,
                        label: `Free Test (${storeOrders.filter((o) => o.requestType === "FREE_TEST").length})`,
                      },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setOrderFilter(pill.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          orderFilter === pill.id
                            ? "bg-obsidian-900 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>

                {storeOrders.length === 0 ? (
                  <p className="text-sm text-slate-500">No WhatsApp or store orders submitted yet.</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-3 py-2.5">Reference</th>
                          <th className="px-3 py-2.5">Customer &amp; WhatsApp</th>
                          <th className="px-3 py-2.5">Product &amp; Package</th>
                          <th className="px-3 py-2.5">Type / Duration / Price</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {storeOrders
                          .filter((o) => {
                            if (orderFilter === "WHATSAPP_PENDING") return o.status === "WHATSAPP_PENDING";
                            if (orderFilter === "FREE_TEST") return o.requestType === "FREE_TEST";
                            return true;
                          })
                          .map((o) => (
                            <tr key={o.id}>
                              <td className="px-3 py-2.5 font-mono font-bold text-slate-900">
                                {o.orderNumber}
                              </td>
                              <td className="px-3 py-2.5">
                                <p className="font-semibold text-slate-900">{o.customerName}</p>
                                <p className="text-slate-500">{o.customerEmail}</p>
                                {o.whatsapp && (
                                  <p className="font-medium text-emerald-700">{o.whatsapp}</p>
                                )}
                              </td>
                              <td className="px-3 py-2.5">
                                <p className="font-medium text-slate-900">{o.product.name}</p>
                                <p className="text-slate-500">
                                  {o.package?.name ?? (o.requestType === "FREE_TEST" ? "Free Test Request" : "Custom")}
                                </p>
                              </td>
                              <td className="px-3 py-2.5">
                                <span
                                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    o.requestType === "FREE_TEST"
                                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                                      : "bg-amber-50 text-amber-800 border border-amber-200"
                                  }`}
                                >
                                  {o.requestType}
                                </span>
                                {o.durationLabel && (
                                  <p className="mt-1 text-slate-700">{o.durationLabel}</p>
                                )}
                                {o.connections !== null && (
                                  <p className="text-slate-500">
                                    {o.product.slug === "client-iptv-subscription"
                                      ? `${o.connections} Connections`
                                      : `${o.connections} Credits`}
                                  </p>
                                )}
                                {o.quotedPrice !== null && (
                                  <p className="font-bold text-slate-900">
                                    {o.quotedCurrency === "USD" ? "$" : `${o.quotedCurrency ?? ""} `}
                                    {o.quotedPrice.toFixed(2)}
                                  </p>
                                )}
                              </td>
                              <td className="px-3 py-2.5">
                                <select
                                  value={o.status}
                                  onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                                  className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                                >
                                  <option value="WHATSAPP_PENDING">WHATSAPP_PENDING</option>
                                  <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                                  <option value="TEST_COORDINATED">TEST_COORDINATED</option>
                                  <option value="AWAITING_PAYMENT">AWAITING_PAYMENT</option>
                                  <option value="COMPLETED">COMPLETED</option>
                                  <option value="CANCELLED">CANCELLED</option>
                                </select>
                              </td>
                              <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                                {new Date(o.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Customer Inquiries ({storeInquiries.length}) &amp; Verified Reviews ({storeReviews.length})
                </h2>
                {storeInquiries.length === 0 ? (
                  <p className="text-sm text-slate-500">No customer inquiries submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {storeInquiries.map((inq) => (
                      <div key={inq.id} className="rounded-xl border border-slate-200 p-4 text-xs flex flex-wrap justify-between gap-3">
                        <div>
                          <p className="font-bold text-slate-900">{inq.subject} — {inq.name} ({inq.email})</p>
                          <p className="mt-1 text-slate-600">{inq.message}</p>
                        </div>
                        <select
                          value={inq.status}
                          onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                          className="h-8 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                        >
                          <option value="NEW">NEW</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Config Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">Configure {editingProduct.name}</h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Authorized Provider Name</label>
                <input
                  value={editProviderName}
                  onChange={(e) => setEditProviderName(e.target.value)}
                  placeholder="Leave blank to show Admin Placeholder"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Availability Status</label>
                <select
                  value={editProdStatus}
                  onChange={(e) => setEditProdStatus(e.target.value as "ACTIVE" | "CONFIG_PENDING" | "OUT_OF_STOCK")}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="CONFIG_PENDING">CONFIG_PENDING (Admin Placeholder)</option>
                  <option value="ACTIVE">ACTIVE (Available)</option>
                  <option value="OUT_OF_STOCK">OUT_OF_STOCK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Credits Summary Label</label>
                <input
                  value={editCreditsLabel}
                  onChange={(e) => setEditCreditsLabel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingProduct(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button onClick={handleSaveProduct} disabled={busyAction} className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                Save Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Package Price & Credits Modal */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">Edit {editingPkg.name}</h3>
            <div className="grid gap-3 sm:grid-cols-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Credits</label>
                <input
                  type="number"
                  value={editPkgCredits}
                  onChange={(e) => setEditPkgCredits(e.target.value)}
                  placeholder="e.g. 120"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Price Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={editPkgPrice}
                  onChange={(e) => setEditPkgPrice(e.target.value)}
                  placeholder="e.g. 299.00"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Currency</label>
                <select
                  value={editPkgCurrency}
                  onChange={(e) => setEditPkgCurrency(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CHF">CHF</option>
                  <option value="PLN">PLN</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Billing Note</label>
              <input
                value={editPkgNote}
                onChange={(e) => setEditPkgNote(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingPkg(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button onClick={handleSavePackage} disabled={busyAction} className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
                Save Package
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Editor & Quality Gate Modal */}
      {editingPage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Edit &amp; Quality Review</h3>
                <p className="font-mono text-xs text-slate-500">{editingPage.fullPath}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                Score: {editingPage.qualityScore}/100 · {editingPage.duplicateStatus}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600">SEO Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Meta Description</label>
                <textarea
                  rows={2}
                  value={editMeta}
                  onChange={(e) => setEditMeta(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">H1 Heading</label>
                <input
                  value={editH1}
                  onChange={(e) => setEditH1(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setEditingPage(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleUpdatePage("recalculate")}
                  disabled={busyAction}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800"
                >
                  Save &amp; Rescore
                </button>
                <button
                  onClick={() => handleUpdatePage("merge")}
                  disabled={busyAction}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Mark Merged (Noindex)
                </button>
                <button
                  onClick={() => handleUpdatePage("reject")}
                  disabled={busyAction}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleUpdatePage("approve")}
                  disabled={busyAction}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Approve &amp; Publish (&ge;85)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
