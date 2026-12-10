"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { supabaseConfigured, supabaseServer } from "@/lib/auth/supabase";
import { getConfig } from "@/lib/config";
import { getDb } from "@/lib/db";
import { feedRuns, matchCandidates, merchants, offers, priceHistory, products, variants } from "@/lib/db/schema";
import { CATALOG_TAG } from "@/lib/import/revalidate";
import { parseShippingZones } from "@/lib/market";
import { executeRun } from "@/lib/import/queue";
import { normalizeSize } from "@/lib/matching/normalize";

// ---------------------------------------------------------------------------
// Authentification
// ---------------------------------------------------------------------------

export async function signIn(form: FormData) {
  if (!supabaseConfigured()) redirect("/admin/login?erreur=config");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const admin = getConfig().ADMIN_EMAIL?.toLowerCase();
  if (!admin || email !== admin) redirect("/admin/login?erreur=1");
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?erreur=1");
  redirect("/admin");
}

export async function signOut() {
  if (supabaseConfigured()) await (await supabaseServer()).auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Flux
// ---------------------------------------------------------------------------

export async function queueImport(form: FormData) {
  await requireAdmin();
  const merchantId = String(form.get("merchantId"));
  await getDb().insert(feedRuns).values({ merchantId, tier: "full", trigger: "manual" });
  updateTag("admin");
}

/**
 * Exécute un import immédiatement dans la requête. Réservé aux petits flux / au dev :
 * en production les imports passent par le worker (limites de durée Vercel).
 */
export async function runImportNow(form: FormData) {
  await requireAdmin();
  const merchantId = String(form.get("merchantId"));
  const db = getDb();
  const [run] = await db.insert(feedRuns).values({ merchantId, tier: "full", trigger: "manual", status: "running", startedAt: new Date() }).returning();
  await executeRun(db, run);
  updateTag(CATALOG_TAG);
}

// ---------------------------------------------------------------------------
// Matching manuel
// ---------------------------------------------------------------------------

async function attachOffer(offerId: string, productId: string) {
  const db = getDb();
  const [o] = await db.select().from(offers).where(eq(offers.id, offerId));
  if (!o) return;
  const size = normalizeSize(o.size);
  const existing = await db.select().from(variants).where(eq(variants.productId, productId));
  let variant = existing.find((v) => normalizeSize(v.size) === size && (v.color ?? "").toLowerCase() === (o.color ?? "").toLowerCase());
  if (!variant) {
    const eanFree = o.ean ? (await db.select({ id: variants.id }).from(variants).where(eq(variants.ean, o.ean))).length === 0 : false;
    [variant] = await db.insert(variants).values({ productId, ean: eanFree ? o.ean : null, mpn: o.mpn, size, color: o.color }).returning();
  }
  await db.update(offers).set({ productId, variantId: variant.id, matchStatus: "manual", updatedAt: new Date() }).where(eq(offers.id, offerId));
  await db.update(priceHistory).set({ productId }).where(eq(priceHistory.offerId, offerId));
  await db
    .update(matchCandidates)
    .set({ status: sql`CASE WHEN ${matchCandidates.productId} = ${productId} THEN 'accepted' ELSE 'rejected' END`, decidedAt: new Date() })
    .where(and(eq(matchCandidates.offerId, offerId), eq(matchCandidates.status, "pending")));
}

/** Valide un candidat. Avec scope=group, toutes les tailles du même modèle chez ce marchand suivent. */
export async function acceptCandidate(form: FormData) {
  await requireAdmin();
  const db = getDb();
  const id = Number(form.get("candidateId"));
  const [c] = await db.select().from(matchCandidates).where(eq(matchCandidates.id, id));
  if (!c) return;
  const ids = [c.offerId];
  if (form.get("scope") === "group") {
    const [o] = await db.select({ merchantId: offers.merchantId, groupKey: offers.groupKey }).from(offers).where(eq(offers.id, c.offerId));
    if (o?.groupKey) {
      const siblings = await db
        .select({ offerId: matchCandidates.offerId })
        .from(matchCandidates)
        .innerJoin(offers, eq(offers.id, matchCandidates.offerId))
        .where(and(eq(matchCandidates.productId, c.productId), eq(matchCandidates.status, "pending"), eq(offers.merchantId, o.merchantId), eq(offers.groupKey, o.groupKey)));
      ids.push(...siblings.map((s) => s.offerId));
    }
  }
  for (const offerId of new Set(ids)) await attachOffer(offerId, c.productId);
  updateTag(CATALOG_TAG);
}

export async function rejectCandidate(form: FormData) {
  await requireAdmin();
  const db = getDb();
  const id = Number(form.get("candidateId"));
  const [c] = await db.update(matchCandidates).set({ status: "rejected", decidedAt: new Date() }).where(eq(matchCandidates.id, id)).returning();
  if (!c) return;
  // Plus aucun candidat en attente pour cette offre : elle ne sera plus reproposée.
  const pending = await db.select({ id: matchCandidates.id }).from(matchCandidates).where(and(eq(matchCandidates.offerId, c.offerId), eq(matchCandidates.status, "pending")));
  if (!pending.length) await db.update(offers).set({ matchStatus: "ignored" }).where(eq(offers.id, c.offerId));
  updateTag("admin");
}

/** Crée une fiche produit à partir d'une offre orpheline / candidate. */
export async function createProductFromOffer(form: FormData) {
  await requireAdmin();
  const db = getDb();
  const offerId = String(form.get("offerId"));
  const category = String(form.get("category"));
  const [o] = await db.select().from(offers).where(eq(offers.id, offerId));
  if (!o || !o.brand) return;
  const { slugify } = await import("@/lib/text");
  const { deriveModelName, displayBrand } = await import("@/lib/import/naming");
  const { normalizeBrand, normalizeTitle } = await import("@/lib/matching/normalize");
  const brand = displayBrand(o.brand);
  const model = deriveModelName(o.title, o.brand, o.size, o.color);
  let slug = slugify(`${brand} ${model}`);
  const taken = await db.select({ slug: products.slug }).from(products).where(sql`${products.slug} LIKE ${`${slug}%`}`);
  if (taken.length) slug = `${slug}-${taken.length + 1}`;
  const [p] = await db
    .insert(products)
    .values({ slug, category, brand, brandSlug: normalizeBrand(o.brand)!, model, mpn: o.mpn, normTitle: normalizeTitle(o.brand, o.title, o.size, o.color), imageUrl: o.imageUrl })
    .returning();
  await attachOffer(offerId, p.id);
  updateTag(CATALOG_TAG);
}

// ---------------------------------------------------------------------------
// Quarantaine
// ---------------------------------------------------------------------------

export async function approveQuarantine(form: FormData) {
  await requireAdmin();
  const db = getDb();
  const ids = form.getAll("offerId").map(String);
  const rows = await db.select().from(offers).where(and(inArray(offers.id, ids), eq(offers.status, "quarantined")));
  for (const o of rows) {
    if (o.pendingPriceCents == null) continue;
    const now = new Date();
    await db
      .update(offers)
      .set({ status: "active", priceCents: o.pendingPriceCents, shippingCents: o.pendingShippingCents ?? o.shippingCents, pendingPriceCents: null, pendingShippingCents: null, quarantineReason: null, priceCheckedAt: now, updatedAt: now })
      .where(eq(offers.id, o.id));
    await db.insert(priceHistory).values({ offerId: o.id, productId: o.productId, priceCents: o.pendingPriceCents, shippingCents: o.pendingShippingCents ?? o.shippingCents, inStock: o.inStock });
  }
  updateTag(CATALOG_TAG);
}

export async function rejectQuarantine(form: FormData) {
  await requireAdmin();
  const ids = form.getAll("offerId").map(String);
  await getDb()
    .update(offers)
    .set({ status: "rejected", updatedAt: new Date() })
    .where(and(inArray(offers.id, ids), eq(offers.status, "quarantined")));
  updateTag("admin");
}

// ---------------------------------------------------------------------------
// Marchands
// ---------------------------------------------------------------------------

const toCents = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
};
const toInt = (v: FormDataEntryValue | null, def: number, min: number) => {
  const n = Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) && n >= min ? n : def;
};

export async function updateMerchant(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const rate = String(form.get("commissionRate") ?? "").trim().replace(",", ".");
  const comparator = String(form.get("comparatorAllowed") ?? "");
  const db = getDb();
  const [current] = await db.select({ country: merchants.country }).from(merchants).where(eq(merchants.id, id));
  if (!current) throw new Error(`Marchand inconnu : ${id}`);
  const zones = parseShippingZones(String(form.get("shippingZones") ?? ""), current.country);
  if (!zones) {
    throw new Error("Livraison vers d'autres pays : une ligne par pays, au format « BE 9,90 100 » (pays, port, offert dès). Pays possibles : FR, BE, CH, ES, DE, IT, hors pays du marchand.");
  }
  await db
    .update(merchants)
    .set({
      enabled: form.get("enabled") === "on",
      fullRefreshHours: toInt(form.get("fullRefreshHours"), 6, 1),
      hotRefreshMinutes: toInt(form.get("hotRefreshMinutes"), 60, 15),
      shippingFlatCents: toCents(form.get("shippingFlat")),
      freeShippingThresholdCents: toCents(form.get("freeShippingThreshold")),
      shipsTo: zones.shipsTo,
      shippingRates: zones.shippingRates,
      commissionRate: rate ? Number(rate) / 100 : null,
      clickRefParam: String(form.get("clickRefParam") ?? "").trim() || null,
      networkMerchantId: String(form.get("networkMerchantId") ?? "").trim() || null,
      feedUrl: String(form.get("feedUrl") ?? "").trim() || null,
      comparatorAllowed: comparator === "" ? null : comparator === "yes",
      notes: String(form.get("notes") ?? "").trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(merchants.id, id));
  updateTag(CATALOG_TAG);
}
