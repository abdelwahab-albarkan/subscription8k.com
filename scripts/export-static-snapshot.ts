import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPGlite } from "pglite-prisma-adapter";
import { PrismaClient } from "@prisma/client";

async function main() {
  const dataDir = path.resolve(process.cwd(), "./prisma/pgdata");
  const pg = new PGlite(dataDir);
  await pg.waitReady;
  const prisma = new PrismaClient({
    adapter: new PrismaPGlite(pg) as unknown as NonNullable<ConstructorParameters<typeof PrismaClient>[0]>["adapter"],
  });

  const [seoPages, products, keywords, clusters, competitors, budget] = await Promise.all([
    prisma.seoPage.findMany({ orderBy: { fullPath: "asc" } }),
    prisma.resellerProduct.findMany({
      orderBy: { sortOrder: "asc" },
      include: { packages: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.keyword.findMany({
      orderBy: [{ countryCode: "asc" }, { searchVolume: "desc" }],
      select: {
        id: true,
        keyword: true,
        countryCode: true,
        languageCode: true,
        searchIntent: true,
        searchVolume: true,
        difficulty: true,
        competition: true,
        cpc: true,
        clusterId: true,
        assignedPageId: true,
        researchSource: true,
        researchDate: true,
      },
    }),
    prisma.keywordCluster.findMany({
      orderBy: { totalVolume: "desc" },
    }),
    prisma.competitorAnalysis.findMany({
      orderBy: { analyzedAt: "desc" },
      take: 50,
    }),
    prisma.budgetConfig.findUnique({ where: { id: "default" } }),
  ]);

  const outDir = path.resolve(process.cwd(), "src/data");
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, "seo-pages.json"), JSON.stringify(seoPages));
  fs.writeFileSync(path.join(outDir, "products.json"), JSON.stringify(products, null, 2));
  fs.writeFileSync(
    path.join(outDir, "research-data.json"),
    JSON.stringify({ budget, keywords, clusters, competitors })
  );

  console.log({
    seoPages: seoPages.length,
    products: products.length,
    totalPackages: products.reduce((n, p) => n + p.packages.length, 0),
    keywords: keywords.length,
    clusters: clusters.length,
    competitors: competitors.length,
    seoPagesSizeKB: Math.round(fs.statSync(path.join(outDir, "seo-pages.json")).size / 1024),
    productsSizeKB: Math.round(fs.statSync(path.join(outDir, "products.json")).size / 1024),
    researchSizeKB: Math.round(fs.statSync(path.join(outDir, "research-data.json")).size / 1024),
  });

  await prisma.$disconnect();
  await pg.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
