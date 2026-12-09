import { hasBearer } from "@/lib/auth/secret";
import { isPrelaunch } from "@/lib/site";
import { reconcileCommissions } from "@/lib/commissions/reconcile";
import { getConfig } from "@/lib/config";
import { getDb } from "@/lib/db";

/** Réconciliation des commissions (léger : quelques centaines de transactions), lancée par Vercel Cron. */
export async function GET(request: Request) {
  if (isPrelaunch()) return Response.json({ skipped: "prelaunch" }); // pas de base en pré-lancement
  if (!hasBearer(request, getConfig().CRON_SECRET)) return new Response("Unauthorized", { status: 401 });
  return Response.json(await reconcileCommissions(getDb()));
}
