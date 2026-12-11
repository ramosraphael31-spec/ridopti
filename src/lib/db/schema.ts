import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { ShippingRate } from "../feeds/types";

/**
 * Conventions :
 * - Montants en centimes (integer) pour éviter les flottants.
 * - Horodatages en timestamptz.
 * - Les identifiants marchands sont des slugs lisibles (ex. "motoblouz").
 */

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const merchants = pgTable("merchants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(), // FR | ES | DE …
  network: text("network").notNull(), // awin | kwanko | effinity | webgains | belboon | tradedoubler | rakuten | direct
  networkMerchantId: text("network_merchant_id"),
  feedUrl: text("feed_url"),
  fixturePath: text("fixture_path"),
  enabled: boolean("enabled").notNull().default(false),
  fullRefreshHours: integer("full_refresh_hours").notNull().default(6),
  hotRefreshMinutes: integer("hot_refresh_minutes").notNull().default(60),
  currency: text("currency").notNull().default("EUR"),
  shippingFlatCents: integer("shipping_flat_cents"),
  freeShippingThresholdCents: integer("free_shipping_threshold_cents"),
  /** Pays livrés en plus du pays du marchand (voir MerchantConfig.shipsTo). */
  shipsTo: text("ships_to").array(),
  /** { "FR": { flatCents, freeThresholdCents }, … } */
  shippingRates: jsonb("shipping_rates").$type<Record<string, ShippingRate>>(),
  commissionRate: real("commission_rate"),
  clickRefParam: text("click_ref_param"),
  comparatorAllowed: boolean("comparator_allowed"),
  notes: text("notes"),
  lastFullImportAt: timestamp("last_full_import_at", { withTimezone: true }),
  lastHotImportAt: timestamp("last_hot_import_at", { withTimezone: true }),
  ...timestamps,
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    category: text("category").notNull(), // casque | blouson | gants | bottes | pantalon | dorsale | intercom
    type: text("type"), // integral | modulable | jet | cross | ete | hiver | cuir | ...
    brand: text("brand").notNull(),
    brandSlug: text("brand_slug").notNull(),
    model: text("model").notNull(),
    mpn: text("mpn"), // MPN normalisé (niveau modèle)
    normTitle: text("norm_title").notNull(),
    imageUrl: text("image_url"),
    homologation: text("homologation"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("products_slug_uq").on(t.slug),
    index("products_brand_mpn_idx").on(t.brandSlug, t.mpn),
    index("products_category_idx").on(t.category, t.type),
  ],
);

export const variants = pgTable(
  "variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    ean: text("ean"),
    mpn: text("mpn"),
    size: text("size"),
    color: text("color"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("variants_ean_uq").on(t.ean),
    index("variants_product_idx").on(t.productId),
  ],
);

export const offers = pgTable(
  "offers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    merchantId: text("merchant_id")
      .notNull()
      .references(() => merchants.id),
    merchantSku: text("merchant_sku").notNull(),
    variantId: uuid("variant_id").references(() => variants.id, { onDelete: "set null" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    /** matched_ean | matched_mpn | seeded | manual | candidate | orphan */
    matchStatus: text("match_status").notNull().default("orphan"),
    /** Groupe du marchand (ID parent du flux, sinon titre normalisé) : regroupe les tailles d'un modèle. */
    groupKey: text("group_key"),
    ean: text("ean"),
    mpn: text("mpn"),
    brand: text("brand"),
    title: text("title").notNull(),
    size: text("size"),
    color: text("color"),
    /** Dernier prix accepté (affiché). */
    priceCents: integer("price_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull().default(0),
    /** feed | merchant_table */
    shippingSource: text("shipping_source").notNull().default("feed"),
    currency: text("currency").notNull().default("EUR"),
    inStock: boolean("in_stock").notNull().default(true),
    affiliateUrl: text("affiliate_url").notNull(),
    imageUrl: text("image_url"),
    /** active | quarantined | rejected | gone */
    status: text("status").notNull().default("active"),
    /** Prix suspect en attente de validation (quarantaine). */
    pendingPriceCents: integer("pending_price_cents"),
    pendingShippingCents: integer("pending_shipping_cents"),
    quarantineReason: text("quarantine_reason"),
    /** Dernière fois que le flux a confirmé ce prix. */
    priceCheckedAt: timestamp("price_checked_at", { withTimezone: true }).notNull(),
    lastSeenRunId: integer("last_seen_run_id"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("offers_merchant_sku_uq").on(t.merchantId, t.merchantSku),
    index("offers_product_idx").on(t.productId),
    index("offers_variant_idx").on(t.variantId),
    index("offers_status_idx").on(t.status),
  ],
);

export const priceHistory = pgTable(
  "price_history",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => offers.id, { onDelete: "cascade" }),
    productId: uuid("product_id"),
    priceCents: integer("price_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull(),
    inStock: boolean("in_stock").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("price_history_offer_idx").on(t.offerId, t.recordedAt),
    index("price_history_product_idx").on(t.productId, t.recordedAt),
  ],
);

export const clicks = pgTable(
  "clicks",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    /** Identifiant transmis au réseau (clickref / sub-ID). Aléatoire, non personnel. */
    subId: text("sub_id").notNull(),
    offerId: uuid("offer_id").references(() => offers.id, { onDelete: "set null" }),
    productId: uuid("product_id"),
    merchantId: text("merchant_id"),
    priceCents: integer("price_cents"),
    sourcePage: text("source_page"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    device: text("device"), // mobile | tablet | desktop
    referrerHost: text("referrer_host"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("clicks_sub_id_uq").on(t.subId),
    index("clicks_product_idx").on(t.productId, t.createdAt),
    index("clicks_merchant_idx").on(t.merchantId, t.createdAt),
  ],
);

export const productViews = pgTable(
  "product_views",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    views: integer("views").notNull().default(0),
  },
  (t) => [uniqueIndex("product_views_uq").on(t.productId, t.day)],
);

export const commissions = pgTable(
  "commissions",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    network: text("network").notNull(),
    transactionId: text("transaction_id").notNull(),
    merchantId: text("merchant_id"),
    subId: text("sub_id"),
    clickId: integer("click_id"),
    saleAmountCents: integer("sale_amount_cents").notNull(),
    commissionCents: integer("commission_cents").notNull(),
    currency: text("currency").notNull().default("EUR"),
    /** pending | approved | declined */
    status: text("status").notNull(),
    transactionAt: timestamp("transaction_at", { withTimezone: true }).notNull(),
    raw: jsonb("raw"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("commissions_tx_uq").on(t.network, t.transactionId),
    index("commissions_merchant_idx").on(t.merchantId, t.transactionAt),
  ],
);

export const matchCandidates = pgTable(
  "match_candidates",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => offers.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    score: real("score").notNull(),
    /** pending | accepted | rejected */
    status: text("status").notNull().default("pending"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("match_candidates_uq").on(t.offerId, t.productId),
    index("match_candidates_status_idx").on(t.status),
  ],
);

/**
 * Journal ET file d'attente des imports :
 * queued → running → success | failed.
 * Le worker réclame les jobs avec FOR UPDATE SKIP LOCKED.
 */
export const feedRuns = pgTable(
  "feed_runs",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    merchantId: text("merchant_id")
      .notNull()
      .references(() => merchants.id),
    /** full | hot | click */
    tier: text("tier").notNull(),
    status: text("status").notNull().default("queued"),
    /** SKUs ciblés (tiers hot / click). */
    targetSkus: jsonb("target_skus").$type<string[]>(),
    fixtureVariant: text("fixture_variant"),
    trigger: text("trigger"), // cron | worker | manual | click
    attempts: integer("attempts").notNull().default(0),
    queuedAt: timestamp("queued_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    rowsRead: integer("rows_read").notNull().default(0),
    offersUpserted: integer("offers_upserted").notNull().default(0),
    priceChanges: integer("price_changes").notNull().default(0),
    rejected: integer("rejected").notNull().default(0),
    quarantined: integer("quarantined").notNull().default(0),
    matchedEan: integer("matched_ean").notNull().default(0),
    matchedMpn: integer("matched_mpn").notNull().default(0),
    seeded: integer("seeded").notNull().default(0),
    candidates: integer("candidates").notNull().default(0),
    orphans: integer("orphans").notNull().default(0),
    gone: integer("gone").notNull().default(0),
    errors: jsonb("errors").$type<{ sku?: string; reason: string }[]>().default(sql`'[]'::jsonb`),
    errorMessage: text("error_message"),
  },
  (t) => [
    index("feed_runs_status_idx").on(t.status, t.queuedAt),
    index("feed_runs_merchant_idx").on(t.merchantId, t.queuedAt),
  ],
);

export type Merchant = typeof merchants.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Variant = typeof variants.$inferSelect;
export type Offer = typeof offers.$inferSelect;
export type FeedRun = typeof feedRuns.$inferSelect;

/**
 * Alertes prix (double opt-in). L'email n'est actif qu'après clic sur le lien de confirmation.
 * Les liens des emails sont signés (HMAC, voir lib/alerts/tokens.ts) : aucun jeton en base.
 */
export const priceAlerts = pgTable(
  "price_alerts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    /** null = toutes tailles. */
    size: text("size"),
    /** Pays de livraison du visiteur (FR, BE, CH, ES, DE, IT). */
    market: text("market").notNull().default("FR"),
    targetCents: integer("target_cents").notNull(),
    status: text("status").notNull().default("pending"), // pending | active | unsubscribed
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
    lastNotifiedAt: timestamp("last_notified_at", { withTimezone: true }),
    lastNotifiedTotalCents: integer("last_notified_total_cents"),
  },
  (t) => [
    index("price_alerts_active_idx").on(t.status, t.productId),
    index("price_alerts_email_idx").on(t.email),
  ],
);

/** Inscrits « prévenez-moi au lancement » (double opt-in, même principe que les alertes). */
export const launchSubscribers = pgTable(
  "launch_subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    status: text("status").notNull().default("pending"), // pending | active | unsubscribed
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("launch_subscribers_email_idx").on(t.email)],
);

export type PriceAlert = typeof priceAlerts.$inferSelect;
