import { ensureDbReady, prisma } from "../src/lib/db";
import { getHeroImageForTopic, RESELLER_PRODUCT_IMAGES } from "../src/lib/media-assets";

async function main() {
  await ensureDbReady();

  // 1. Update ResellerProduct images
  let productsUpdated = 0;
  for (const [slug, logoUrl] of Object.entries(RESELLER_PRODUCT_IMAGES)) {
    const res = await prisma.resellerProduct.updateMany({
      where: { slug },
      data: { logoUrl },
    });
    productsUpdated += res.count;
  }

  // 2. Update all SeoPage heroImageUrl records by topicKey in batched transactions
  const topicKeys = await prisma.seoPage.findMany({
    distinct: ["topicKey"],
    select: { topicKey: true },
  });

  let pagesUpdated = 0;
  for (const { topicKey } of topicKeys) {
    const heroImageUrl = getHeroImageForTopic(topicKey);
    const res = await prisma.seoPage.updateMany({
      where: { topicKey },
      data: { heroImageUrl },
    });
    pagesUpdated += res.count;
  }

  console.log({
    productsUpdated,
    topicKeysProcessed: topicKeys.length,
    pagesUpdated,
  });
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed syncing media images:", err);
    process.exit(1);
  });
