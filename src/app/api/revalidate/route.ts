import { revalidateTag } from "next/cache";
import { hasBearer } from "@/lib/auth/secret";
import { getConfig } from "@/lib/config";
import { CATALOG_TAG } from "@/lib/import/revalidate";

/**
 * Appelé par le worker après chaque import. Invalide le cache du catalogue :
 * expire immédiatement (expire: 0) pour qu'aucun visiteur ne voie un prix périmé après un import.
 */
export async function POST(request: Request) {
  if (!hasBearer(request, getConfig().REVALIDATE_SECRET)) return new Response("Unauthorized", { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { tag?: string };
  const tag = body.tag === CATALOG_TAG || body.tag?.startsWith("product:") ? body.tag : CATALOG_TAG;
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tag, at: new Date().toISOString() });
}
