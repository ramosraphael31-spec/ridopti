import { sql } from "drizzle-orm";
import { isPrelaunch } from "@/lib/site";
import { getDb } from "@/lib/db";
import { productViews } from "@/lib/db/schema";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Compteur de vues journalier par produit (aucune donnée personnelle). */
export async function POST(request: Request) {
  if (isPrelaunch()) return new Response(null, { status: 204 });
  const ua = request.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview/i.test(ua)) return new Response(null, { status: 204 });
  const body = (await request.json().catch(() => null)) as { productId?: string } | null;
  if (!body?.productId || !UUID_RE.test(body.productId)) return new Response(null, { status: 204 });
  try {
    await getDb()
      .insert(productViews)
      .values({ productId: body.productId, day: new Date().toISOString().slice(0, 10), views: 1 })
      .onConflictDoUpdate({ target: [productViews.productId, productViews.day], set: { views: sql`${productViews.views} + 1` } });
  } catch {
    // produit inexistant (FK) ou base indisponible : sans importance pour le visiteur
  }
  return new Response(null, { status: 204 });
}
