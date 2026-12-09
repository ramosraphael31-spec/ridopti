import { desc, sql } from "drizzle-orm";
import { getDb } from "../db";
import { feedRuns, merchants } from "../db/schema";

/** Requêtes admin : jamais mises en cache (données de pilotage). */

export async function getFeedStatus() {
  const db = getDb();
  const rows = await db.execute<{
    id: string; name: string; network: string; country: string; enabled: boolean;
    last_full_import_at: string | null; last_hot_import_at: string | null;
    active: number; quarantined: number; gone: number; stale: number;
    last_status: string | null; last_rows: number | null; last_rejected: number | null; last_error: string | null;
  }>(sql`
    SELECT m.id, m.name, m.network, m.country, m.enabled, m.last_full_import_at, m.last_hot_import_at,
      COUNT(o.id) FILTER (WHERE o.status = 'active')::int AS active,
      COUNT(o.id) FILTER (WHERE o.status = 'quarantined')::int AS quarantined,
      COUNT(o.id) FILTER (WHERE o.status = 'gone')::int AS gone,
      COUNT(o.id) FILTER (WHERE o.status = 'active' AND o.price_checked_at < now() - interval '24 hours')::int AS stale,
      r.status AS last_status, r.rows_read AS last_rows, r.rejected AS last_rejected, r.error_message AS last_error
    FROM merchants m
    LEFT JOIN offers o ON o.merchant_id = m.id
    LEFT JOIN LATERAL (SELECT * FROM feed_runs fr WHERE fr.merchant_id = m.id AND fr.status IN ('success','failed') ORDER BY fr.id DESC LIMIT 1) r ON true
    GROUP BY m.id, r.status, r.rows_read, r.rejected, r.error_message
    ORDER BY m.enabled DESC, m.name`);
  return [...rows];
}

export async function getRecentRuns(limit = 25) {
  return getDb().select().from(feedRuns).orderBy(desc(feedRuns.id)).limit(limit);
}

export async function getPendingCandidates(limit = 200) {
  const rows = await getDb().execute<{
    id: number; score: number; offer_id: string; offer_title: string; merchant_id: string; ean: string | null; mpn: string | null;
    size: string | null; color: string | null; price_cents: number; group_key: string | null; group_count: number;
    product_id: string; product_name: string; product_slug: string; category: string;
  }>(sql`
    SELECT c.id, c.score, o.id AS offer_id, o.title AS offer_title, o.merchant_id, o.ean, o.mpn, o.size, o.color, o.price_cents, o.group_key,
      (SELECT COUNT(*) FROM match_candidates c2 JOIN offers o2 ON o2.id = c2.offer_id
        WHERE c2.status = 'pending' AND c2.product_id = c.product_id AND o2.merchant_id = o.merchant_id AND o2.group_key = o.group_key)::int AS group_count,
      p.id AS product_id, p.brand || ' ' || p.model AS product_name, p.slug AS product_slug, p.category
    FROM match_candidates c
    JOIN offers o ON o.id = c.offer_id
    JOIN products p ON p.id = c.product_id
    WHERE c.status = 'pending'
    ORDER BY o.merchant_id, o.group_key, c.score DESC
    LIMIT ${limit}`);
  // Une ligne par groupe (modèle) suffit à l'écran : les tailles suivent avec "valider le groupe".
  const seen = new Set<string>();
  return rows.filter((r) => {
    const k = `${r.merchant_id}|${r.group_key ?? r.offer_id}|${r.product_id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function getOrphans(limit = 100) {
  const rows = await getDb().execute<{ id: string; merchant_id: string; title: string; brand: string | null; ean: string | null; mpn: string | null; price_cents: number }>(sql`
    SELECT id, merchant_id, title, brand, ean, mpn, price_cents FROM offers
    WHERE product_id IS NULL AND match_status IN ('orphan', 'ignored') AND status <> 'gone'
    ORDER BY merchant_id, title LIMIT ${limit}`);
  return [...rows];
}

export async function getQuarantined() {
  const rows = await getDb().execute<{
    id: string; merchant_id: string; title: string; price_cents: number; pending_price_cents: number;
    shipping_cents: number; pending_shipping_cents: number | null; quarantine_reason: string | null; updated_at: string; product_slug: string | null; category: string | null;
  }>(sql`
    SELECT o.id, o.merchant_id, o.title, o.price_cents, o.pending_price_cents, o.shipping_cents, o.pending_shipping_cents,
           o.quarantine_reason, o.updated_at, p.slug AS product_slug, p.category
    FROM offers o LEFT JOIN products p ON p.id = o.product_id
    WHERE o.status = 'quarantined'
    ORDER BY o.updated_at DESC, o.merchant_id, o.title`);
  return [...rows];
}

export async function getClickStats(days = 30) {
  const db = getDb();
  const byMerchant = await db.execute<{
    merchant_id: string; clicks: number; mobile: number; sales: number; pending_cents: number; approved_cents: number; declined_cents: number;
  }>(sql`
    WITH c AS (
      SELECT merchant_id, COUNT(*)::int AS clicks, COUNT(*) FILTER (WHERE device = 'mobile')::int AS mobile
      FROM clicks WHERE created_at > now() - make_interval(days => ${days}) GROUP BY merchant_id
    ), k AS (
      SELECT merchant_id, COUNT(*)::int AS sales,
        COALESCE(SUM(commission_cents) FILTER (WHERE status = 'pending'), 0)::int AS pending_cents,
        COALESCE(SUM(commission_cents) FILTER (WHERE status = 'approved'), 0)::int AS approved_cents,
        COALESCE(SUM(commission_cents) FILTER (WHERE status = 'declined'), 0)::int AS declined_cents
      FROM commissions WHERE transaction_at > now() - make_interval(days => ${days}) GROUP BY merchant_id
    )
    SELECT COALESCE(c.merchant_id, k.merchant_id) AS merchant_id, COALESCE(c.clicks, 0) AS clicks, COALESCE(c.mobile, 0) AS mobile,
           COALESCE(k.sales, 0) AS sales, COALESCE(k.pending_cents, 0) AS pending_cents, COALESCE(k.approved_cents, 0) AS approved_cents,
           COALESCE(k.declined_cents, 0) AS declined_cents
    FROM c FULL JOIN k ON k.merchant_id = c.merchant_id
    ORDER BY clicks DESC`);
  const byProduct = await db.execute<{ product_id: string; name: string; slug: string; category: string; clicks: number; sales: number; commission_cents: number }>(sql`
    SELECT p.id AS product_id, p.brand || ' ' || p.model AS name, p.slug, p.category, COUNT(DISTINCT cl.id)::int AS clicks,
           COUNT(DISTINCT co.id)::int AS sales, COALESCE(SUM(co.commission_cents) FILTER (WHERE co.status <> 'declined'), 0)::int AS commission_cents
    FROM clicks cl JOIN products p ON p.id = cl.product_id
    LEFT JOIN commissions co ON co.click_id = cl.id
    WHERE cl.created_at > now() - make_interval(days => ${days})
    GROUP BY p.id ORDER BY clicks DESC LIMIT 20`);
  const bySource = await db.execute<{ source: string; clicks: number }>(sql`
    SELECT COALESCE(utm_source, 'direct') AS source, COUNT(*)::int AS clicks FROM clicks
    WHERE created_at > now() - make_interval(days => ${days}) GROUP BY 1 ORDER BY 2 DESC`);
  const unlinked = await db.execute<{ n: number }>(sql`SELECT COUNT(*)::int AS n FROM commissions WHERE click_id IS NULL`);
  return { byMerchant: [...byMerchant], byProduct: [...byProduct], bySource: [...bySource], unlinked: unlinked[0]?.n ?? 0 };
}

export async function getMerchants() {
  return getDb().select().from(merchants).orderBy(desc(merchants.enabled), merchants.name);
}
