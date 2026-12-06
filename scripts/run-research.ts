import { ensureDbReady, prisma } from "../src/lib/db";
import { getDataForSeoAccountStatus } from "../src/lib/dataforseo/client";
import { runDataForSeoKeywordResearch } from "../src/lib/dataforseo/research-engine";
import { EUROPEAN_COUNTRIES } from "../src/lib/europe-config";

async function main() {
  await ensureDbReady();

  console.log("Checking DataForSEO account status (free /v3/appendix/user_data endpoint)...");
  try {
    const account = await getDataForSeoAccountStatus();
    const money = account.tasks?.[0]?.result?.[0]?.money;
    console.log("Account connected! Balance info:", money ?? "OK", "status:", account.status_message);
  } catch (err) {
    console.warn("DataForSEO user_data check note:", err instanceof Error ? err.message : err);
  }

  const useSandbox = process.env.DATAFORSEO_USE_SANDBOX !== "false";
  console.log(`Running European keyword research (useSandbox=${useSandbox})...`);

  // Run sandbox research across all 16 countries (or live on small subset within $3 cap)
  const targetCountries = useSandbox ? EUROPEAN_COUNTRIES : EUROPEAN_COUNTRIES.slice(0, 4);

  for (const country of targetCountries) {
    const lang = country.primaryLanguageCode;
    try {
      const res = await runDataForSeoKeywordResearch({
        countryCode: country.code,
        languageCode: lang,
        useSandbox,
        includeSerpCompetitors: true,
      });
      console.log(`[${country.code}/${lang}]`, res);
    } catch (err) {
      console.error(`[${country.code}/${lang}] error:`, err instanceof Error ? err.message : err);
    }
  }

  const totalKeywords = await prisma.keyword.count();
  const totalClusters = await prisma.keywordCluster.count();
  const totalCompetitors = await prisma.competitorAnalysis.count();
  const budget = await prisma.budgetConfig.findUnique({ where: { id: "default" } });

  console.log("Research Summary:", {
    totalKeywords,
    totalClusters,
    totalCompetitors,
    spentUsd: budget?.spentUsd ?? 0,
    maxBudgetUsd: budget?.maxBudgetUsd ?? 3.0,
    totalRequests: budget?.totalRequests ?? 0,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Research script failed:", err);
    process.exit(1);
  });
