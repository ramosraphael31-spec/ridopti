import { getConfig } from "../config";

export const CATALOG_TAG = "catalog";

/**
 * Demande au site Next.js d'invalider le cache du catalogue (pages produit, catégories, accueil).
 * Appelé par le worker (process séparé) après chaque import réussi.
 * Ne lève jamais : une revalidation ratée ne doit pas faire échouer un import.
 */
export async function notifyRevalidate(reason: string) {
  const cfg = getConfig();
  try {
    const res = await fetch(new URL("/api/revalidate", cfg.NEXT_PUBLIC_SITE_URL), {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${cfg.REVALIDATE_SECRET}` },
      body: JSON.stringify({ tag: CATALOG_TAG, reason }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.warn(`[revalidate] HTTP ${res.status}`);
  } catch (e) {
    console.warn(`[revalidate] site injoignable : ${(e as Error).message}`);
  }
}
