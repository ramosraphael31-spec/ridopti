import { and, eq, inArray, isNotNull, ne, or, sql } from "drizzle-orm";
import { inferCategory } from "../categories";
import { getConfig } from "../config";
import type { DB } from "../db";
import { feedRuns, matchCandidates, merchants, offers, priceHistory, products, variants } from "../db/schema";
import { getAdapter } from "../feeds/adapters";
import type { MerchantConfig, NormalizedOffer } from "../feeds/types";
import { CatalogIndex, matchOffer, type MatchDecision } from "../matching/matcher";
import { normalizeBrand, normalizeEan, normalizeMpn, normalizeSize, normalizeTitle } from "../matching/normalize";
import { decidePrice, resolveShipping, validateOffer, type ExistingOfferState } from "../pricing/engine";
import { slugify } from "../text";
import { toMerchantConfig } from "./merchant";
import { deriveModelName, displayBrand, fallbackGroupKey } from "./naming";

const BATCH_SIZE = 500;
const MAX_ERROR_SAMPLES = 50;

export interface ImportStats {
  rowsRead: number;
  offersUpserted: number;
  priceChanges: number;
  rejected: number;
  quarantined: number;
  matchedEan: number;
  matchedMpn: number;
  seeded: number;
  candidates: number;
  orphans: number;
  gone: number;
  errors: { sku?: string; reason: string }[];
}

interface ExistingOffer extends ExistingOfferState {
  id: string;
  variantId: string | null;
  productId: string | null;
  matchStatus: string;
}

type OfferInsert = typeof offers.$inferInsert;

interface Pending {
  row: OfferInsert;
  history: boolean;
  candidate?: { productId: string; score: number };
}

/**
 * Exécute un import (job feed_runs déjà passé en "running").
 * Streaming de bout en bout : le flux est lu ligne par ligne et écrit par lots de 500.
 */
export async function runImport(db: DB, runId: number): Promise<ImportStats> {
  const cfg = getConfig();
  const [run] = await db.select().from(feedRuns).where(eq(feedRuns.id, runId));
  if (!run) throw new Error(`feed_run ${runId} introuvable`);
  const [merchantRow] = await db.select().from(merchants).where(eq(merchants.id, run.merchantId));
  if (!merchantRow) throw new Error(`Marchand ${run.merchantId} introuvable`);
  const merchant = toMerchantConfig(merchantRow);
  const adapter = getAdapter(merchant.network);
  const isFull = run.tier === "full";
  const fetchedAt = new Date();

  const stats: ImportStats = {
    rowsRead: 0, offersUpserted: 0, priceChanges: 0, rejected: 0, quarantined: 0,
    matchedEan: 0, matchedMpn: 0, seeded: 0, candidates: 0, orphans: 0, gone: 0, errors: [],
  };
  const addError = (reason: string, sku?: string) => {
    if (stats.errors.length < MAX_ERROR_SAMPLES) stats.errors.push({ sku, reason });
  };

  const { index, slugs } = await loadCatalogIndex(db);
  const existing = await loadExistingOffers(db, merchant.id, isFull ? undefined : (run.targetSkus ?? []));
  const thresholds = { maxDrop: cfg.ANOMALY_MAX_DROP, maxRise: cfg.ANOMALY_MAX_RISE };
  const seenSkus = new Set<string>();

  let buffer: Pending[] = [];
  const flush = async () => {
    if (!buffer.length) return;
    const batch = buffer;
    buffer = [];
    await writeBatch(db, batch, stats);
  };

  for await (const raw of adapter.fetch(merchant, { skus: isFull ? undefined : (run.targetSkus ?? []), fixtureVariant: run.fixtureVariant })) {
    stats.rowsRead++;
    let n: NormalizedOffer;
    try {
      n = adapter.normalize(raw, merchant, fetchedAt);
    } catch (e) {
      stats.rejected++;
      addError(`normalisation : ${(e as Error).message}`);
      continue;
    }
    const valid = validateOffer(n, merchant);
    if (!valid.ok) {
      stats.rejected++;
      addError(valid.reason, n.merchantSku);
      continue;
    }
    if (seenSkus.has(n.merchantSku)) {
      stats.rejected++;
      addError("duplicate_sku", n.merchantSku);
      continue;
    }
    seenSkus.add(n.merchantSku);

    const prev = existing.get(n.merchantSku);
    const shipping = resolveShipping(n.priceCents!, n.shippingCents, merchant);
    const decision = decidePrice(prev, { priceCents: n.priceCents!, shippingCents: shipping.shippingCents, inStock: n.inStock }, thresholds);

    // --- Rapprochement -------------------------------------------------------
    const ean = normalizeEan(n.ean);
    const mpn = normalizeMpn(n.mpn);
    const brandSlug = normalizeBrand(n.brand);
    const normTitle = normalizeTitle(n.brand, n.title, n.size, n.color);
    const groupKey = n.groupId ? `g:${n.groupId}` : fallbackGroupKey(normTitle);

    let variantId = prev?.variantId ?? null;
    let productId = prev?.productId ?? null;
    let matchStatus = prev?.matchStatus ?? "orphan";
    let candidate: Pending["candidate"];

    // Un rapprochement déjà établi (ou une décision admin "ignorer") n'est pas recalculé à chaque import.
    const sticky =
      prev && ((prev.productId && ["matched_ean", "matched_mpn", "matched_group", "seeded", "manual"].includes(prev.matchStatus)) || prev.matchStatus === "ignored");
    if (!sticky) {
      const d: MatchDecision = matchOffer({ merchantId: merchant.id, groupKey, ean, mpn, brandSlug, normTitle }, index);
      const resolved = await applyDecision(db, d, { n, ean, mpn, brandSlug, normTitle, merchant, index, slugs });
      variantId = resolved.variantId;
      productId = resolved.productId;
      matchStatus = resolved.matchStatus;
      candidate = resolved.candidate;
      if (matchStatus === "matched_ean") stats.matchedEan++;
      else if (matchStatus === "matched_mpn" || matchStatus === "matched_group") stats.matchedMpn++;
      else if (matchStatus === "seeded") stats.seeded++;
      else if (matchStatus === "candidate") stats.candidates++;
      else stats.orphans++;
    }
    if (productId && matchStatus !== "candidate") index.setGroup(merchant.id, groupKey, productId);

    // --- Prix -----------------------------------------------------------------
    const base: OfferInsert = {
      id: prev?.id,
      merchantId: merchant.id,
      merchantSku: n.merchantSku,
      variantId,
      productId,
      matchStatus,
      groupKey,
      ean,
      mpn,
      brand: n.brand,
      title: n.title,
      size: normalizeSize(n.size),
      color: n.color,
      currency: (n.currency ?? merchant.currency).toUpperCase(),
      inStock: n.inStock,
      affiliateUrl: n.affiliateUrl!,
      imageUrl: n.imageUrl,
      lastSeenRunId: run.id,
      updatedAt: fetchedAt,
      priceCents: 0,
      priceCheckedAt: fetchedAt,
    };

    let row: OfferInsert;
    if (decision.action === "quarantine") {
      stats.quarantined++;
      row = {
        ...base,
        priceCents: prev!.priceCents,
        shippingCents: prev!.shippingCents,
        status: "quarantined",
        pendingPriceCents: decision.pendingPriceCents,
        pendingShippingCents: decision.pendingShippingCents,
        quarantineReason: decision.reason,
        // (l'UPSERT conserve l'ancienne date de vérification pour une offre en quarantaine)
      };
    } else {
      if (decision.priceChanged) stats.priceChanges++;
      row = {
        ...base,
        priceCents: decision.priceCents,
        shippingCents: decision.shippingCents,
        shippingSource: shipping.source,
        status: "active",
        pendingPriceCents: null,
        pendingShippingCents: null,
        quarantineReason: null,
      };
    }
    buffer.push({ row, history: decision.action === "accept" && decision.recordHistory, candidate });
    if (buffer.length >= BATCH_SIZE) await flush();
  }
  await flush();

  if (isFull) {
    // Offres absentes du flux complet : disparues (plus vendues), masquées.
    const goneRes = await db
      .update(offers)
      .set({ status: "gone", updatedAt: fetchedAt })
      .where(and(eq(offers.merchantId, merchant.id), ne(offers.status, "gone"), or(sql`${offers.lastSeenRunId} IS NULL`, ne(offers.lastSeenRunId, run.id))))
      .returning({ id: offers.id });
    stats.gone = goneRes.length;
  }

  // Images : un produit sans visuel reprend celui d'une de ses offres.
  await db.execute(sql`
    UPDATE products p SET image_url = o.image_url, updated_at = now()
    FROM (SELECT DISTINCT ON (product_id) product_id, image_url FROM offers
          WHERE merchant_id = ${merchant.id} AND product_id IS NOT NULL AND image_url IS NOT NULL) o
    WHERE p.id = o.product_id AND p.image_url IS NULL`);

  await db
    .update(merchants)
    .set(isFull ? { lastFullImportAt: fetchedAt, updatedAt: fetchedAt } : { lastHotImportAt: fetchedAt, updatedAt: fetchedAt })
    .where(eq(merchants.id, merchant.id));

  return stats;
}

async function writeBatch(db: DB, batch: Pending[], stats: ImportStats) {
  const rows = batch.map((p) => p.row);
  const upserted = await db
    .insert(offers)
    .values(rows)
    .onConflictDoUpdate({
      target: [offers.merchantId, offers.merchantSku],
      set: {
        variantId: sql`excluded.variant_id`,
        productId: sql`excluded.product_id`,
        matchStatus: sql`excluded.match_status`,
        groupKey: sql`excluded.group_key`,
        ean: sql`excluded.ean`,
        mpn: sql`excluded.mpn`,
        brand: sql`excluded.brand`,
        title: sql`excluded.title`,
        size: sql`excluded.size`,
        color: sql`excluded.color`,
        priceCents: sql`excluded.price_cents`,
        shippingCents: sql`excluded.shipping_cents`,
        shippingSource: sql`excluded.shipping_source`,
        currency: sql`excluded.currency`,
        inStock: sql`excluded.in_stock`,
        affiliateUrl: sql`excluded.affiliate_url`,
        imageUrl: sql`excluded.image_url`,
        status: sql`excluded.status`,
        pendingPriceCents: sql`excluded.pending_price_cents`,
        pendingShippingCents: sql`excluded.pending_shipping_cents`,
        quarantineReason: sql`excluded.quarantine_reason`,
        // En quarantaine, la date de vérification du prix affiché n'avance pas.
        priceCheckedAt: sql`CASE WHEN excluded.status = 'quarantined' THEN ${offers.priceCheckedAt} ELSE excluded.price_checked_at END`,
        lastSeenRunId: sql`excluded.last_seen_run_id`,
        updatedAt: sql`excluded.updated_at`,
      },
    })
    .returning({ id: offers.id, merchantSku: offers.merchantSku });
  stats.offersUpserted += upserted.length;

  const idBySku = new Map(upserted.map((u) => [u.merchantSku, u.id]));
  const history = batch
    .filter((p) => p.history)
    .map((p) => ({
      offerId: idBySku.get(p.row.merchantSku)!,
      productId: p.row.productId ?? null,
      priceCents: p.row.priceCents,
      shippingCents: p.row.shippingCents ?? 0,
      inStock: p.row.inStock ?? true,
    }));
  if (history.length) await db.insert(priceHistory).values(history);

  const cands = batch
    .filter((p) => p.candidate)
    .map((p) => ({ offerId: idBySku.get(p.row.merchantSku)!, productId: p.candidate!.productId, score: p.candidate!.score }));
  if (cands.length) await db.insert(matchCandidates).values(cands).onConflictDoNothing();
}

// ---------------------------------------------------------------------------

async function loadCatalogIndex(db: DB) {
  const index = new CatalogIndex();
  const slugs = new Set<string>();
  const prods = await db.select({ id: products.id, brandSlug: products.brandSlug, mpn: products.mpn, normTitle: products.normTitle, slug: products.slug }).from(products);
  for (const p of prods) {
    index.addProduct(p);
    slugs.add(p.slug);
  }
  const vars = await db.select({ id: variants.id, productId: variants.productId, ean: variants.ean, size: variants.size, color: variants.color }).from(variants);
  for (const v of vars) index.addVariant(v);
  const groups = await db
    .selectDistinct({ merchantId: offers.merchantId, groupKey: offers.groupKey, productId: offers.productId })
    .from(offers)
    .where(and(isNotNull(offers.productId), isNotNull(offers.groupKey), inArray(offers.matchStatus, ["matched_ean", "matched_mpn", "matched_group", "seeded", "manual"])));
  for (const g of groups) index.setGroup(g.merchantId, g.groupKey!, g.productId!);
  return { index, slugs };
}

async function loadExistingOffers(db: DB, merchantId: string, skus?: string[]) {
  const where = skus ? and(eq(offers.merchantId, merchantId), inArray(offers.merchantSku, skus.length ? skus : ["__none__"])) : eq(offers.merchantId, merchantId);
  const rows = await db
    .select({
      id: offers.id,
      sku: offers.merchantSku,
      variantId: offers.variantId,
      productId: offers.productId,
      matchStatus: offers.matchStatus,
      priceCents: offers.priceCents,
      shippingCents: offers.shippingCents,
      inStock: offers.inStock,
      status: offers.status,
      pendingPriceCents: offers.pendingPriceCents,
    })
    .from(offers)
    .where(where);
  const map = new Map<string, ExistingOffer>();
  for (const r of rows) {
    // Une offre disparue qui revient n'a pas de "dernier prix accepté" fiable si elle est très ancienne,
    // mais on garde la comparaison : c'est le comportement le plus prudent.
    map.set(r.sku, r);
  }
  return map;
}

interface ApplyCtx {
  n: NormalizedOffer;
  ean: string | null;
  mpn: string | null;
  brandSlug: string | null;
  normTitle: string;
  merchant: MerchantConfig;
  index: CatalogIndex;
  slugs: Set<string>;
}

async function applyDecision(
  db: DB,
  d: MatchDecision,
  ctx: ApplyCtx,
): Promise<{ variantId: string | null; productId: string | null; matchStatus: string; candidate?: { productId: string; score: number } }> {
  switch (d.kind) {
    case "ean":
      return { variantId: d.variantId, productId: d.productId, matchStatus: "matched_ean" };
    case "mpn":
    case "group": {
      const variantId = await ensureVariant(db, d.productId, ctx);
      return { variantId, productId: d.productId, matchStatus: d.kind === "mpn" ? "matched_mpn" : "matched_group" };
    }
    case "candidate":
      return { variantId: null, productId: null, matchStatus: "candidate", candidate: { productId: d.productId, score: d.score } };
    case "seed": {
      const productId = await createProduct(db, ctx);
      if (!productId) return { variantId: null, productId: null, matchStatus: "orphan" };
      const variantId = await ensureVariant(db, productId, ctx);
      return { variantId, productId, matchStatus: "seeded" };
    }
    default:
      return { variantId: null, productId: null, matchStatus: "orphan" };
  }
}

async function ensureVariant(db: DB, productId: string, ctx: ApplyCtx): Promise<string> {
  const { n, ean, mpn, index } = ctx;
  const size = normalizeSize(n.size);
  const existing = index.findVariant(productId, size, n.color);
  if (existing) {
    // Complète l'EAN d'une variante créée sans (ex. via MPN) si personne ne l'utilise.
    if (!existing.ean && ean && !index.variantByEan(ean)) {
      await db.update(variants).set({ ean, updatedAt: new Date() }).where(eq(variants.id, existing.id));
      existing.ean = ean;
      index.addVariant({ ...existing });
    }
    return existing.id;
  }
  const eanToStore = ean && !index.variantByEan(ean) ? ean : null;
  const [v] = await db
    .insert(variants)
    .values({ productId, ean: eanToStore, mpn, size, color: n.color })
    .returning({ id: variants.id });
  index.addVariant({ id: v.id, productId, ean: eanToStore, size, color: n.color });
  return v.id;
}

async function createProduct(db: DB, ctx: ApplyCtx): Promise<string | null> {
  const { n, mpn, brandSlug, normTitle, index, slugs } = ctx;
  if (!brandSlug || !n.brand) return null;
  const cat = inferCategory(n.merchantCategory ?? "") ?? inferCategory(n.title);
  if (!cat) return null; // hors périmètre (accessoires…) : reste orphelin
  const brand = displayBrand(n.brand);
  const model = deriveModelName(n.title, n.brand, n.size, n.color);
  let slug = slugify(`${brand} ${model}`);
  for (let i = 2; slugs.has(slug); i++) slug = `${slugify(`${brand} ${model}`)}-${i}`;
  slugs.add(slug);
  const [p] = await db
    .insert(products)
    .values({
      slug,
      category: cat.category,
      type: cat.type,
      brand,
      brandSlug,
      model,
      mpn,
      normTitle,
      imageUrl: n.imageUrl,
      homologation: n.homologation,
    })
    .returning({ id: products.id });
  index.addProduct({ id: p.id, brandSlug, mpn, normTitle });
  return p.id;
}
