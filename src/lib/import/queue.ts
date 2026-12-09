import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { getConfig } from "../config";
import type { DB } from "../db";
import { clicks, feedRuns, merchants, offers, productViews, type FeedRun } from "../db/schema";
import { getAdapter } from "../feeds/adapters";
import { runImport } from "./run-import";

/**
 * Planification par paliers :
 * - full : flux complet toutes les `fullRefreshHours` (6 h par défaut, configurable par marchand)
 * - hot  : toutes les `hotRefreshMinutes`, uniquement les SKUs des N produits les plus vus/cliqués,
 *          si la plateforme permet le téléchargement partiel (ou en mode fixtures)
 * - click: rafraîchissement ciblé déclenché par la vérification au clic (flag)
 *
 * Idempotent : n'ajoute pas de job si un job du même palier est déjà en file ou en cours.
 */
export async function enqueueDueRuns(db: DB, now = new Date(), trigger = "cron") {
  const cfg = getConfig();
  const enabled = await db.select().from(merchants).where(eq(merchants.enabled, true));
  const active = await db
    .select({ merchantId: feedRuns.merchantId, tier: feedRuns.tier })
    .from(feedRuns)
    .where(inArray(feedRuns.status, ["queued", "running"]));
  const busy = new Set(active.map((a) => `${a.merchantId}|${a.tier}`));
  const queued: { merchantId: string; tier: string }[] = [];

  let hotProducts: string[] | null = null;

  for (const m of enabled) {
    const fullDue = !m.lastFullImportAt || now.getTime() - m.lastFullImportAt.getTime() >= m.fullRefreshHours * 3_600_000;
    if (fullDue && !busy.has(`${m.id}|full`)) {
      await db.insert(feedRuns).values({ merchantId: m.id, tier: "full", trigger });
      queued.push({ merchantId: m.id, tier: "full" });
      continue; // l'import complet couvre aussi les produits chauds
    }

    const adapter = getAdapter(m.network);
    const partialPossible = adapter.supportsPartial || cfg.FEEDS_USE_FIXTURES;
    const hotDue = !m.lastHotImportAt || now.getTime() - m.lastHotImportAt.getTime() >= m.hotRefreshMinutes * 60_000;
    if (!partialPossible || !hotDue || busy.has(`${m.id}|hot`) || !m.lastFullImportAt) continue;

    hotProducts ??= await topProductIds(db, cfg.HOT_PRODUCTS_LIMIT, now);
    if (!hotProducts.length) continue;
    const skus = await db
      .select({ sku: offers.merchantSku })
      .from(offers)
      .where(and(eq(offers.merchantId, m.id), inArray(offers.productId, hotProducts)));
    if (!skus.length) continue;
    await db.insert(feedRuns).values({ merchantId: m.id, tier: "hot", trigger, targetSkus: skus.map((s) => s.sku) });
    queued.push({ merchantId: m.id, tier: "hot" });
  }
  return queued;
}

/** Produits les plus consultés + cliqués sur 7 jours (un clic vaut 5 vues). */
export async function topProductIds(db: DB, limit: number, now = new Date()) {
  const since = new Date(now.getTime() - 7 * 86_400_000);
  const rows = await db.execute<{ product_id: string }>(sql`
    SELECT product_id FROM (
      SELECT product_id, SUM(views) AS score FROM ${productViews} WHERE day >= ${since.toISOString().slice(0, 10)} GROUP BY product_id
      UNION ALL
      SELECT product_id, COUNT(*) * 5 AS score FROM ${clicks} WHERE created_at >= ${since.toISOString()} AND product_id IS NOT NULL GROUP BY product_id
    ) s GROUP BY product_id ORDER BY SUM(score) DESC LIMIT ${limit}`);
  return rows.map((r) => r.product_id);
}

/** Réclame le prochain job (sûr avec plusieurs workers : FOR UPDATE SKIP LOCKED). */
export async function claimNextRun(db: DB): Promise<FeedRun | null> {
  const rows = await db.execute<{ id: number }>(sql`
    UPDATE feed_runs SET status = 'running', started_at = now(), attempts = attempts + 1
    WHERE id = (
      SELECT id FROM feed_runs WHERE status = 'queued'
      ORDER BY (tier = 'click') DESC, (tier = 'hot') DESC, queued_at
      LIMIT 1 FOR UPDATE SKIP LOCKED
    ) RETURNING id`);
  if (!rows.length) return null;
  const [run] = await db.select().from(feedRuns).where(eq(feedRuns.id, rows[0].id));
  return run ?? null;
}

/** Jobs "running" depuis trop longtemps (worker tué) : repassés en échec. */
export async function failStuckRuns(db: DB, maxMinutes = 120) {
  await db.execute(sql`
    UPDATE feed_runs SET status = 'failed', finished_at = now(), error_message = 'Interrompu (timeout worker)'
    WHERE status = 'running' AND started_at < now() - make_interval(mins => ${maxMinutes})`);
}

/** Exécute un job réclamé et journalise le résultat dans feed_runs. */
export async function executeRun(db: DB, run: FeedRun) {
  const t0 = Date.now();
  try {
    const stats = await runImport(db, run.id);
    await db
      .update(feedRuns)
      .set({ ...stats, status: "success", finishedAt: new Date() })
      .where(eq(feedRuns.id, run.id));
    return { ok: true as const, stats, ms: Date.now() - t0 };
  } catch (e) {
    const message = (e as Error).message ?? String(e);
    await db.update(feedRuns).set({ status: "failed", finishedAt: new Date(), errorMessage: message.slice(0, 2000) }).where(eq(feedRuns.id, run.id));
    return { ok: false as const, error: message, ms: Date.now() - t0 };
  }
}

/** Ajoute un rafraîchissement ciblé (vérification au clic), sans doublon récent. */
export async function enqueueClickRefresh(db: DB, merchantId: string, sku: string) {
  const recent = await db
    .select({ id: feedRuns.id })
    .from(feedRuns)
    .where(and(eq(feedRuns.merchantId, merchantId), eq(feedRuns.tier, "click"), gte(feedRuns.queuedAt, new Date(Date.now() - 15 * 60_000))))
    .orderBy(desc(feedRuns.queuedAt))
    .limit(1);
  if (recent.length) return false;
  await db.insert(feedRuns).values({ merchantId, tier: "click", trigger: "click", targetSkus: [sku] });
  return true;
}
