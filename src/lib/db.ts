import fs from "fs";
import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPGlite } from "pglite-prisma-adapter";
import { PrismaClient } from "@prisma/client";

const globalForDb = globalThis as unknown as {
  __prismaClient?: PrismaClient;
  __pgliteInstance?: PGlite;
  __pgliteInitPromise?: Promise<void>;
};

function getOrCreatePrismaClient(): PrismaClient {
  if (globalForDb.__prismaClient) {
    return globalForDb.__prismaClient;
  }

  const usePglite = process.env.USE_PGLITE === "true";

  if (!usePglite) {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
    globalForDb.__prismaClient = client;
    return client;
  }

  const dataDir = path.resolve(process.cwd(), process.env.PGLITE_DATA_DIR || "./prisma/pgdata");
  fs.mkdirSync(path.dirname(dataDir), { recursive: true });

  const pglite = globalForDb.__pgliteInstance ?? new PGlite(dataDir);
  globalForDb.__pgliteInstance = pglite;

  const adapter = new PrismaPGlite(pglite);
  const client = new PrismaClient({
    adapter: adapter as unknown as NonNullable<ConstructorParameters<typeof PrismaClient>[0]>["adapter"],
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  globalForDb.__prismaClient = client;
  return client;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getOrCreatePrismaClient();
    const value = Reflect.get(client, prop);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export async function ensureDbReady(): Promise<void> {
  if (process.env.USE_PGLITE !== "true") {
    return;
  }
  getOrCreatePrismaClient();
  if (!globalForDb.__pgliteInstance) {
    return;
  }
  if (!globalForDb.__pgliteInitPromise) {
    globalForDb.__pgliteInitPromise = (async () => {
      const pg = globalForDb.__pgliteInstance!;
      await pg.waitReady;
      const check = await pg.query<{ exists: string | null }>(
        `SELECT to_regclass('public."Country"') as exists;`
      );
      if (!check.rows[0]?.exists) {
        const sqlPath = path.resolve(process.cwd(), "prisma", "init-pglite.sql");
        if (fs.existsSync(sqlPath)) {
          const ddl = fs.readFileSync(sqlPath, "utf8");
          await pg.exec(ddl);
        }
      } else {
        const storeCheck = await pg.query<{ exists: string | null }>(
          `SELECT to_regclass('public."ResellerProduct"') as exists;`
        );
        if (!storeCheck.rows[0]?.exists) {
          const storeSqlPath = path.resolve(process.cwd(), "prisma", "store-migration.sql");
          if (fs.existsSync(storeSqlPath)) {
            const storeDdl = fs.readFileSync(storeSqlPath, "utf8");
            await pg.exec(storeDdl);
          }
        }
        // Idempotent column additions for WhatsApp-based ordering (preserves all historical orders)
        await pg.exec(`
          ALTER TABLE "ResellerOrder" ADD COLUMN IF NOT EXISTS "requestType" TEXT NOT NULL DEFAULT 'SUBSCRIPTION';
          ALTER TABLE "ResellerOrder" ADD COLUMN IF NOT EXISTS "durationLabel" TEXT;
          ALTER TABLE "ResellerOrder" ADD COLUMN IF NOT EXISTS "connections" INTEGER;
          ALTER TABLE "ResellerOrder" ADD COLUMN IF NOT EXISTS "quotedPrice" DOUBLE PRECISION;
          ALTER TABLE "ResellerOrder" ADD COLUMN IF NOT EXISTS "quotedCurrency" TEXT;
        `);
      }
    })();
  }
  return globalForDb.__pgliteInitPromise;
}
