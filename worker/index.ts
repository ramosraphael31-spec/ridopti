/**
 * Worker d'import Ridopti — process Node long-vivant (Railway / Fly.io / VPS).
 *
 * Pourquoi un worker séparé : un flux Awin/Kwanko peut dépasser 100k lignes et plusieurs centaines de Mo.
 * Les fonctions Vercel (durée max, mémoire) et les Supabase Edge Functions (CPU limité, Deno) ne sont pas
 * adaptées. Vercel Cron se contente d'AJOUTER des jobs dans feed_runs ; ce worker les CONSOMME.
 *
 *   npm run worker          → boucle infinie
 *   npm run worker -- --once → traite la file puis s'arrête (utile en CI / cron système)
 */
import "dotenv/config";
process.env.RIDOPTI_WORKER = "1";

import { getConfig } from "../src/lib/config";
import { closeDb, getDb } from "../src/lib/db";
import { checkAlerts, purgeUnconfirmed } from "../src/lib/alerts/service";
import { reconcileCommissions } from "../src/lib/commissions/reconcile";
import { claimNextRun, enqueueDueRuns, executeRun, failStuckRuns } from "../src/lib/import/queue";
import { notifyRevalidate } from "../src/lib/import/revalidate";

const cfg = getConfig();
const db = getDb();
const once = process.argv.includes("--once");
let stopping = false;
let lastReconcile = 0;
let lastAlertCheck = 0;

process.on("SIGTERM", () => (stopping = true));
process.on("SIGINT", () => (stopping = true));

function log(...args: unknown[]) {
  console.log(new Date().toISOString(), ...args);
}

async function drainQueue() {
  let processed = 0;
  for (;;) {
    if (stopping) break;
    const run = await claimNextRun(db);
    if (!run) break;
    log(`▶ run #${run.id} ${run.merchantId} [${run.tier}]`);
    const res = await executeRun(db, run);
    if (res.ok) {
      const { errors, ...s } = res.stats;
      log(`✔ run #${run.id} en ${res.ms} ms`, s, errors.length ? `(${errors.length} erreurs échantillonnées)` : "");
    } else {
      log(`✖ run #${run.id} : ${res.error}`);
    }
    processed++;
  }
  if (processed) await notifyRevalidate(`${processed} import(s)`);
  return processed;
}

async function tick() {
  await failStuckRuns(db);
  if (cfg.WORKER_SELF_SCHEDULE) {
    // Filet de sécurité si Vercel Cron ne tourne pas (plan Hobby limité à 1 cron/jour).
    const queued = await enqueueDueRuns(db, new Date(), "worker");
    if (queued.length) log(`+ ${queued.length} job(s) planifié(s)`, queued);
  }
  const imported = await drainQueue();
  // Alertes prix : après chaque série d'imports, et au moins toutes les heures (fraîcheur des offres).
  if (imported || Date.now() - lastAlertCheck > 3_600_000) {
    lastAlertCheck = Date.now();
    const r = await checkAlerts(db);
    if (r.checked) log("alertes prix", r);
  }
  if (Date.now() - lastReconcile > 6 * 3_600_000) {
    lastReconcile = Date.now();
    const r = await reconcileCommissions(db);
    log("commissions", r);
    await purgeUnconfirmed(db);
  }
}

log(`Worker Ridopti démarré (poll ${cfg.WORKER_POLL_SECONDS}s, fixtures=${cfg.FEEDS_USE_FIXTURES})`);
do {
  try {
    await tick();
  } catch (e) {
    log("Erreur worker :", (e as Error).message);
  }
  if (once || stopping) break;
  await new Promise((r) => setTimeout(r, cfg.WORKER_POLL_SECONDS * 1000));
} while (!stopping);

await closeDb();
log("Worker arrêté.");
