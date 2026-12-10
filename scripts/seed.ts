/**
 * Insère les marchands du registre (src/config/merchants.ts) s'ils n'existent pas.
 *
 *   npm run db:seed            → marchands seulement
 *   npm run db:seed -- --demo  → + imports des fixtures, second import "update" (quarantaine,
 *                                baisses), historique de prix simulé sur 60 jours, clics et commissions de démo
 */
import "dotenv/config";
import { eq, sql } from "drizzle-orm";
import { ALL_MERCHANTS, DEMO_MERCHANTS } from "../src/config/merchants";
import { closeDb, getDb } from "../src/lib/db";
import { clicks, feedRuns, merchants, offers, priceHistory } from "../src/lib/db/schema";
import { executeRun } from "../src/lib/import/queue";
import { reconcileCommissions } from "../src/lib/commissions/reconcile";

const db = getDb();
const demo = process.argv.includes("--demo");

let inserted = 0;
for (const m of ALL_MERCHANTS) {
  const res = await db
    .insert(merchants)
    .values({
      id: m.id,
      name: m.name,
      country: m.country,
      network: m.network,
      networkMerchantId: m.networkMerchantId ?? null,
      feedUrl: m.feedUrl ?? null,
      fixturePath: m.fixturePath ?? null,
      enabled: m.enabled,
      fullRefreshHours: m.fullRefreshHours,
      hotRefreshMinutes: m.hotRefreshMinutes,
      currency: m.currency,
      shippingFlatCents: m.shippingFlatCents ?? null,
      freeShippingThresholdCents: m.freeShippingThresholdCents ?? null,
      shipsTo: m.shipsTo ?? null,
      shippingRates: m.shippingRates ?? null,
      commissionRate: m.commissionRate ?? null,
      clickRefParam: m.clickRefParam ?? null,
      comparatorAllowed: m.comparatorAllowed ?? null,
      notes: m.notes ?? null,
    })
    .onConflictDoNothing()
    .returning({ id: merchants.id });
  inserted += res.length;
}
console.log(`${inserted} marchand(s) ajouté(s), ${ALL_MERCHANTS.length - inserted} déjà présent(s).`);

if (demo) {
  async function importNow(merchantId: string, fixtureVariant?: string) {
    const [run] = await db
      .insert(feedRuns)
      .values({ merchantId, tier: "full", trigger: "manual", fixtureVariant, status: "running", startedAt: new Date() })
      .returning();
    const res = await executeRun(db, run);
    console.log(`  ${merchantId}${fixtureVariant ? ` (${fixtureVariant})` : ""} →`, res.ok ? summarize(res.stats) : `ÉCHEC ${res.error}`);
  }

  console.log("Imports des fixtures…");
  for (const m of DEMO_MERCHANTS) await importNow(m.id);

  console.log("Historique de prix simulé (60 jours)…");
  await backfillHistory();

  console.log("Second import (variantes .update)…");
  await importNow("motopiste-fr", "update");
  await importNow("kurvenwerk-de", "update");

  console.log("Clics et commissions de démo…");
  await demoClicks();
  const rec = await reconcileCommissions(db);
  console.log("  commissions :", rec);
}

await closeDb();

function summarize(s: { errors: unknown[] }) {
  const { errors, ...rest } = s;
  return { ...rest, errorSamples: errors.length };
}

/**
 * Démo uniquement : fabrique un historique plausible (ancien prix un peu plus haut, quelques promos)
 * pour que les courbes s'affichent. Les dates sont dans le passé, la dernière valeur reste la vraie.
 */
async function backfillHistory() {
  const rows = await db.select({ id: offers.id, productId: offers.productId, priceCents: offers.priceCents, shippingCents: offers.shippingCents }).from(offers).where(eq(offers.status, "active"));
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const values: (typeof priceHistory.$inferInsert)[] = [];
  for (const o of rows) {
    let price = Math.round(o.priceCents * (1.05 + rand() * 0.12));
    for (let d = 60; d >= 5; d -= 5 + Math.floor(rand() * 10)) {
      if (rand() < 0.5) price = Math.round(price * (0.96 + rand() * 0.06));
      values.push({ offerId: o.id, productId: o.productId, priceCents: Math.max(price, o.priceCents), shippingCents: o.shippingCents, inStock: true, recordedAt: new Date(Date.now() - d * 86_400_000) });
    }
  }
  for (let i = 0; i < values.length; i += 1000) await db.insert(priceHistory).values(values.slice(i, i + 1000));
  console.log(`  ${values.length} points`);
}

/** Quelques clics fictifs, dont les sub-IDs sont repris par la fixture de transactions. */
async function demoClicks() {
  const sample = await db.select({ id: offers.id, productId: offers.productId, merchantId: offers.merchantId, priceCents: offers.priceCents }).from(offers).where(sql`${offers.status} = 'active' AND ${offers.productId} IS NOT NULL`).limit(40);
  const devices = ["mobile", "mobile", "mobile", "desktop", "tablet"];
  const sources = ["tiktok", "instagram", "google", null];
  const values = sample.map((o, i) => ({
    subId: `demo${String(i + 1).padStart(4, "0")}`,
    offerId: o.id,
    productId: o.productId,
    merchantId: o.merchantId,
    priceCents: o.priceCents,
    sourcePage: "product",
    utmSource: sources[i % sources.length],
    device: devices[i % devices.length],
    createdAt: new Date(Date.now() - (i % 10) * 86_400_000),
  }));
  if (values.length) await db.insert(clicks).values(values).onConflictDoNothing();
  console.log(`  ${values.length} clics`);
}
