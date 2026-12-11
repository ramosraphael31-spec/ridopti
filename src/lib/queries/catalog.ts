import { cacheLife, cacheTag } from "next/cache";
import { sql } from "drizzle-orm";
import { getConfig } from "../config";
import { getDb } from "../db";
import type { ShippingRate } from "../feeds/types";
import { CATALOG_TAG } from "../import/revalidate";
import { sortSizes } from "../sizes";

/**
 * Lectures publiques du catalogue, toutes mises en cache ('use cache') et étiquetées "catalog".
 * Le worker appelle /api/revalidate après chaque import → les pages se régénèrent avec les nouveaux prix.
 * cacheLife('hours') garantit en plus une régénération au moins horaire, pour que la règle
 * des 24 h (offre non vérifiée = masquée) s'applique même sans nouvel import.
 *
 * Toutes les dates sont renvoyées en chaînes ISO (sérialisables).
 */

export interface ProductSummary {
  id: string;
  slug: string;
  category: string;
  type: string | null;
  brand: string;
  brandSlug: string;
  model: string;
  imageUrl: string | null;
  homologation: string | null;
  minTotalCents: number | null;
  merchantCount: number;
  sizes: string[];
}

const ELIGIBLE = (staleHours: number) =>
  sql`o.status = 'active' AND o.in_stock AND o.price_checked_at > now() - make_interval(hours => ${staleHours})`;

function summarySelect(staleHours: number) {
  return sql`
    SELECT p.id, p.slug, p.category, p.type, p.brand, p.brand_slug AS "brandSlug", p.model,
           p.image_url AS "imageUrl", p.homologation,
           MIN(o.price_cents + o.shipping_cents) FILTER (WHERE ${ELIGIBLE(staleHours)}) AS "minTotalCents",
           COUNT(DISTINCT o.merchant_id) FILTER (WHERE o.status = 'active')::int AS "merchantCount",
           COALESCE(ARRAY_AGG(DISTINCT o.size) FILTER (WHERE ${ELIGIBLE(staleHours)} AND o.size IS NOT NULL), '{}') AS sizes
    FROM products p
    LEFT JOIN offers o ON o.product_id = p.id`;
}

function mapSummary(r: Record<string, unknown>): ProductSummary {
  return {
    ...(r as unknown as ProductSummary),
    minTotalCents: r.minTotalCents === null ? null : Number(r.minTotalCents),
    sizes: sortSizes((r.sizes as string[]) ?? []),
  };
}

/** Produits d'une catégorie (et sous-type), avec prix mini livré. */
export async function getListing(category: string, type: string | null) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const { OFFER_STALE_HOURS } = getConfig();
  const rows = await getDb().execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE p.category = ${category} ${type ? sql`AND p.type = ${type}` : sql``}
    GROUP BY p.id
    ORDER BY "minTotalCents" ASC NULLS LAST, p.brand, p.model`);
  return rows.map(mapSummary);
}

export async function getBrandProducts(brandSlug: string) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const { OFFER_STALE_HOURS } = getConfig();
  const rows = await getDb().execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE p.brand_slug = ${brandSlug}
    GROUP BY p.id
    ORDER BY p.category, "minTotalCents" ASC NULLS LAST`);
  return rows.map(mapSummary);
}

export async function searchProducts(q: string) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const { OFFER_STALE_HOURS } = getConfig();
  const terms = q
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .slice(0, 6);
  if (!terms.length) return [];
  const conds = terms.map((t) => sql`(p.norm_title || ' ' || p.brand_slug || ' ' || lower(p.model)) LIKE ${`%${t.replace(/[%_\\]/g, "")}%`}`);
  const rows = await getDb().execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE ${sql.join(conds, sql` AND `)}
    GROUP BY p.id
    ORDER BY "minTotalCents" ASC NULLS LAST
    LIMIT 40`);
  return rows.map(mapSummary);
}

export async function getBrands() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await getDb().execute<{ brand: string; brandSlug: string; count: number }>(sql`
    SELECT brand, brand_slug AS "brandSlug", COUNT(*)::int AS count FROM products GROUP BY brand, brand_slug ORDER BY brand`);
  return [...rows];
}

/** Nombre de produits par marque et catégorie (pages marque × catégorie, sitemap). */
export async function getBrandCategoryCounts() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await getDb().execute<{ brand: string; brandSlug: string; category: string; count: number }>(sql`
    SELECT brand, brand_slug AS "brandSlug", category, COUNT(*)::int AS count FROM products GROUP BY brand, brand_slug, category ORDER BY brand, category`);
  return [...rows];
}

export interface PriceDrop extends ProductSummary {
  previousTotalCents: number;
  dropRatio: number;
}

/** Plus grosses baisses de prix des dernières 24 h (offres éligibles uniquement). */
export async function getBiggestDrops(limit = 8) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const { OFFER_STALE_HOURS } = getConfig();
  const drops = await getDb().execute<{ product_id: string; prev_total: number; total: number; drop: number }>(sql`
    WITH h AS (
      SELECT ph.offer_id, ph.recorded_at, ph.price_cents + ph.shipping_cents AS total,
             LAG(ph.price_cents + ph.shipping_cents) OVER (PARTITION BY ph.offer_id ORDER BY ph.recorded_at) AS prev_total
      FROM price_history ph
      WHERE ph.recorded_at > now() - interval '90 days'
    ),
    d AS (
      SELECT DISTINCT ON (o.product_id) o.product_id, h.prev_total, h.total,
             (h.prev_total - h.total)::float / h.prev_total AS drop
      FROM h JOIN offers o ON o.id = h.offer_id
      WHERE h.recorded_at > now() - interval '24 hours'
        AND h.prev_total > h.total
        AND h.total = o.price_cents + o.shipping_cents
        AND o.product_id IS NOT NULL
        AND ${ELIGIBLE(OFFER_STALE_HOURS)}
      ORDER BY o.product_id, drop DESC
    )
    SELECT * FROM d ORDER BY drop DESC LIMIT ${limit}`);
  if (!drops.length) return [];
  const ids = drops.map((d) => d.product_id);
  const rows = await getDb().execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE p.id IN (${sql.join(ids.map((id) => sql`${id}::uuid`), sql`, `)})
    GROUP BY p.id`);
  const byId = new Map(rows.map((r) => [r.id as string, mapSummary(r)]));
  return drops
    .filter((d) => byId.has(d.product_id))
    .map((d): PriceDrop => ({ ...byId.get(d.product_id)!, previousTotalCents: Number(d.prev_total), dropRatio: Number(d.drop) }));
}

export async function getCatalogStats() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const [r] = await getDb().execute<{ products: number; merchants: number; offers: number }>(sql`
    SELECT (SELECT COUNT(*) FROM products)::int AS products,
           (SELECT COUNT(*) FROM merchants WHERE enabled)::int AS merchants,
           (SELECT COUNT(*) FROM offers WHERE status = 'active')::int AS offers`);
  return r;
}

// ---------------------------------------------------------------------------
// Fiche produit
// ---------------------------------------------------------------------------

export type ProductOffer = {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantCountry: string;
  /** Pays livrés en plus du pays du marchand. */
  shipsTo: string[] | null;
  shippingRates: Record<string, ShippingRate> | null;
  size: string | null;
  color: string | null;
  priceCents: number;
  shippingCents: number;
  shippingSource: string;
  inStock: boolean;
  status: string;
  priceCheckedAt: string;
};

export interface ProductPage {
  product: ProductSummary & { normTitle: string };
  offers: ProductOffer[];
  /** Minimum quotidien du prix total livré (offres en stock), 90 derniers jours. */
  history: { day: string; minTotalCents: number }[];
  related: ProductSummary[];
  /** Instant de calcul : sert au classement (fraîcheur) de façon cohérente avec le cache. */
  generatedAt: string;
}

export async function getProductPage(category: string, slug: string): Promise<ProductPage | null> {
  "use cache";
  cacheTag(CATALOG_TAG, `product:${slug}`);
  cacheLife("hours");
  const db = getDb();
  const { OFFER_STALE_HOURS } = getConfig();
  const [row] = await db.execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE p.slug = ${slug} AND p.category = ${category}
    GROUP BY p.id`);
  if (!row) return null;
  const product = mapSummary(row);
  const [{ norm_title }] = await db.execute<{ norm_title: string }>(sql`SELECT norm_title FROM products WHERE id = ${product.id}`);

  const offerRows = await db.execute<ProductOffer>(sql`
    SELECT o.id, o.merchant_id AS "merchantId", m.name AS "merchantName", m.country AS "merchantCountry",
           m.ships_to AS "shipsTo", m.shipping_rates AS "shippingRates",
           o.size, o.color, o.price_cents AS "priceCents", o.shipping_cents AS "shippingCents",
           o.shipping_source AS "shippingSource", o.in_stock AS "inStock", o.status,
           to_char(o.price_checked_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "priceCheckedAt"
    FROM offers o JOIN merchants m ON m.id = o.merchant_id
    WHERE o.product_id = ${product.id} AND o.status = 'active' AND m.enabled`);

  const history = await db.execute<{ day: string; min_total: number }>(sql`
    SELECT to_char(date_trunc('day', recorded_at), 'YYYY-MM-DD') AS day, MIN(price_cents + shipping_cents) AS min_total
    FROM price_history
    WHERE product_id = ${product.id} AND in_stock AND recorded_at > now() - interval '90 days'
    GROUP BY 1 ORDER BY 1`);

  const related = await db.execute(sql`
    ${summarySelect(OFFER_STALE_HOURS)}
    WHERE p.category = ${category} AND p.id <> ${product.id} AND (p.brand_slug = ${product.brandSlug} OR p.type IS NOT DISTINCT FROM ${product.type})
    GROUP BY p.id
    HAVING MIN(o.price_cents + o.shipping_cents) FILTER (WHERE ${ELIGIBLE(OFFER_STALE_HOURS)}) IS NOT NULL
    ORDER BY (p.brand_slug = ${product.brandSlug}) DESC, "minTotalCents" ASC
    LIMIT 4`);

  return {
    product: { ...product, normTitle: norm_title },
    offers: offerRows.map((o) => ({ ...o, priceCents: Number(o.priceCents), shippingCents: Number(o.shippingCents) })),
    history: history.map((h) => ({ day: h.day, minTotalCents: Number(h.min_total) })),
    related: related.map(mapSummary),
    generatedAt: new Date().toISOString(),
  };
}

/** Pour le sitemap. */
export async function getAllProductPaths() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  const rows = await getDb().execute<{ category: string; slug: string; updated_at: string }>(sql`
    SELECT p.category, p.slug, to_char(GREATEST(p.updated_at, MAX(o.price_checked_at)), 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS updated_at
    FROM products p LEFT JOIN offers o ON o.product_id = p.id
    GROUP BY p.id`);
  return [...rows];
}
