import { hasBearer } from "@/lib/auth/secret";
import { isPrelaunch } from "@/lib/site";
import { getConfig } from "@/lib/config";
import { getDb } from "@/lib/db";
import { enqueueDueRuns, failStuckRuns } from "@/lib/import/queue";

/**
 * Vercel Cron (voir vercel.json) : ajoute dans la file les imports dus (palier 6 h / palier horaire).
 * Ne fait AUCUN import lourd ici : le worker (Railway/Fly) consomme la file.
 * Vercel envoie automatiquement "Authorization: Bearer $CRON_SECRET".
 */
export async function GET(request: Request) {
  if (isPrelaunch()) return Response.json({ skipped: "prelaunch" }); // pas de base en pré-lancement
  if (!hasBearer(request, getConfig().CRON_SECRET)) return new Response("Unauthorized", { status: 401 });
  const db = getDb();
  await failStuckRuns(db);
  const queued = await enqueueDueRuns(db, new Date(), "cron");
  return Response.json({ queued });
}
