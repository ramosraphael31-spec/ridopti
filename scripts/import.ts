/**
 * Import manuel d'un marchand (sans passer par la file).
 *
 *   npm run import -- --merchant motopiste-fr
 *   npm run import -- --merchant motopiste-fr --variant update   (fixture .update.csv)
 *   npm run import -- --all
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { closeDb, getDb } from "../src/lib/db";
import { feedRuns, merchants } from "../src/lib/db/schema";
import { executeRun } from "../src/lib/import/queue";
import { notifyRevalidate } from "../src/lib/import/revalidate";

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const db = getDb();
const ids = args.includes("--all")
  ? (await db.select({ id: merchants.id }).from(merchants).where(eq(merchants.enabled, true))).map((m) => m.id)
  : [arg("merchant")].filter((x): x is string => !!x);

if (!ids.length) {
  console.error("Usage : npm run import -- --merchant <id> [--variant update] | --all");
  process.exit(1);
}

for (const merchantId of ids) {
  const [run] = await db
    .insert(feedRuns)
    .values({ merchantId, tier: "full", trigger: "manual", fixtureVariant: arg("variant") ?? null, status: "running", startedAt: new Date() })
    .returning();
  const res = await executeRun(db, run);
  console.log(merchantId, res.ok ? res.stats : `ÉCHEC : ${res.error}`);
}
await notifyRevalidate("import manuel");
await closeDb();
