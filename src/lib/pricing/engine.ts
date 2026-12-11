import type { MerchantConfig, NormalizedOffer, ShippingRate } from "../feeds/types";

// ---------------------------------------------------------------------------
// 1. Validation (rejet pur et simple)
// ---------------------------------------------------------------------------

export type RejectReason =
  | "missing_sku"
  | "missing_title"
  | "missing_price"
  | "zero_or_negative_price"
  | "absurd_price"
  | "unexpected_currency"
  | "missing_affiliate_url"
  | "invalid_affiliate_url";

/** Au-delà, c'est une erreur de flux (prix en centimes au lieu d'euros, etc.). */
export const MAX_PRICE_CENTS = 20_000_00;

export function validateOffer(
  offer: NormalizedOffer,
  merchant: Pick<MerchantConfig, "currency">,
): { ok: true } | { ok: false; reason: RejectReason } {
  if (!offer.merchantSku) return { ok: false, reason: "missing_sku" };
  if (!offer.title?.trim()) return { ok: false, reason: "missing_title" };
  if (offer.priceCents === null || Number.isNaN(offer.priceCents)) return { ok: false, reason: "missing_price" };
  if (offer.priceCents <= 0) return { ok: false, reason: "zero_or_negative_price" };
  if (offer.priceCents > MAX_PRICE_CENTS) return { ok: false, reason: "absurd_price" };
  const currency = (offer.currency ?? merchant.currency).toUpperCase();
  if (currency !== merchant.currency.toUpperCase()) return { ok: false, reason: "unexpected_currency" };
  if (!offer.affiliateUrl) return { ok: false, reason: "missing_affiliate_url" };
  try {
    const u = new URL(offer.affiliateUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return { ok: false, reason: "invalid_affiliate_url" };
  } catch {
    return { ok: false, reason: "invalid_affiliate_url" };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 2. Détection d'anomalies (quarantaine)
// ---------------------------------------------------------------------------

export interface AnomalyThresholds {
  /** 0.5 = une baisse de plus de 50 % est suspecte. */
  maxDrop: number;
  /** 1 = une hausse de plus de 100 % est suspecte. */
  maxRise: number;
}

export const DEFAULT_THRESHOLDS: AnomalyThresholds = { maxDrop: 0.5, maxRise: 1 };

export type Anomaly = { kind: "drop" | "rise"; ratio: number } | null;

/**
 * Compare le nouveau prix au dernier prix accepté.
 * ratio = nouveau / ancien. Une baisse de 60 % donne ratio 0.4.
 */
export function detectAnomaly(previousCents: number | null | undefined, nextCents: number, t = DEFAULT_THRESHOLDS): Anomaly {
  if (!previousCents || previousCents <= 0) return null; // premier prix connu : rien à comparer
  const ratio = nextCents / previousCents;
  if (ratio < 1 - t.maxDrop) return { kind: "drop", ratio };
  if (ratio > 1 + t.maxRise) return { kind: "rise", ratio };
  return null;
}

export function describeAnomaly(a: NonNullable<Anomaly>): string {
  const pct = Math.round((a.ratio - 1) * 100);
  return a.kind === "drop" ? `Baisse de ${-pct} % vs dernier prix connu` : `Hausse de +${pct} % vs dernier prix connu`;
}

// ---------------------------------------------------------------------------
// 3. Frais de port & prix total
// ---------------------------------------------------------------------------

export function resolveShipping(
  priceCents: number,
  feedShippingCents: number | null,
  merchant: Pick<MerchantConfig, "shippingFlatCents" | "freeShippingThresholdCents">,
): { shippingCents: number; source: "feed" | "merchant_table" } {
  if (feedShippingCents !== null && feedShippingCents >= 0) return { shippingCents: feedShippingCents, source: "feed" };
  if (merchant.freeShippingThresholdCents != null && priceCents >= merchant.freeShippingThresholdCents) {
    return { shippingCents: 0, source: "merchant_table" };
  }
  return { shippingCents: merchant.shippingFlatCents ?? 0, source: "merchant_table" };
}

export function totalCents(o: { priceCents: number; shippingCents: number }) {
  return o.priceCents + o.shippingCents;
}

// ---------------------------------------------------------------------------
// 3 bis. Pays de livraison (marché du visiteur)
// ---------------------------------------------------------------------------

export interface MarketMerchant {
  merchantCountry: string;
  shipsTo?: string[] | null;
  shippingRates?: Record<string, ShippingRate> | null;
}

/**
 * Frais de port d'une offre pour un visiteur d'un pays donné, ou null si l'offre ne doit pas
 * être montrée dans ce pays.
 *
 * - Pays du marchand : port du flux (ou table du marchand), déjà stocké sur l'offre.
 * - Autre pays : seulement si le marchand y livre (`shipsTo`) ET qu'on connaît le tarif
 *   (`shippingRates`). Le port d'un flux vaut pour le pays du marchand : le réutiliser ailleurs
 *   fausserait le prix total, donc sans tarif connu l'offre est masquée.
 * - Suisse depuis l'UE : TVA suisse et frais de dédouanement en plus. Ne configurer un tarif
 *   « CH » pour un marchand UE que s'il les inclut (livraison DDP), sinon le total serait faux.
 */
export function shippingForMarket(
  offer: { priceCents: number; shippingCents: number },
  merchant: MarketMerchant,
  market: string,
): number | null {
  if (market === merchant.merchantCountry) return offer.shippingCents;
  if (!merchant.shipsTo?.includes(market)) return null;
  const rate = merchant.shippingRates?.[market];
  if (!rate) return null;
  if (rate.freeThresholdCents != null && offer.priceCents >= rate.freeThresholdCents) return 0;
  if (rate.flatCents == null) return null;
  return rate.flatCents;
}

/** Offres visibles dans un pays, avec le port recalculé pour ce pays. */
export function offersForMarket<T extends { priceCents: number; shippingCents: number } & MarketMerchant>(offers: T[], market: string): T[] {
  const out: T[] = [];
  for (const o of offers) {
    const shippingCents = shippingForMarket(o, o, market);
    if (shippingCents !== null) out.push({ ...o, shippingCents });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 4. Fraîcheur
// ---------------------------------------------------------------------------

export const DEFAULT_STALE_HOURS = 24;

export function ageHours(checkedAt: Date | string, now: Date): number {
  const t = typeof checkedAt === "string" ? new Date(checkedAt) : checkedAt;
  return Math.max(0, (now.getTime() - t.getTime()) / 3_600_000);
}

export function isStale(checkedAt: Date | string, now: Date, staleHours = DEFAULT_STALE_HOURS) {
  return ageHours(checkedAt, now) > staleHours;
}

/** "il y a 3 h", "il y a 12 min", "il y a 2 j". */
export function formatAge(checkedAt: Date | string, now: Date): string {
  const h = ageHours(checkedAt, now);
  if (h < 1 / 60) return "à l'instant";
  if (h < 1) return `il y a ${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `il y a ${Math.floor(h)} h`;
  return `il y a ${Math.floor(h / 24)} j`;
}

// ---------------------------------------------------------------------------
// 5. Classement
// ---------------------------------------------------------------------------

export interface RankableOffer {
  id: string;
  status: string; // active | quarantined | rejected | gone
  priceCents: number;
  shippingCents: number;
  inStock: boolean;
  priceCheckedAt: Date | string;
}

/**
 * - eligible : active, en stock, vérifiée il y a moins de `staleHours` → classée par prix total.
 * - outOfStock : active, vérifiée, en rupture → affichée après, jamais en tête.
 * - stale : active mais non vérifiée depuis plus de `staleHours` → grisée « prix à vérifier », hors classement.
 * Les offres en quarantaine / rejetées / disparues ne sont jamais affichées.
 */
export type OfferBucket = "eligible" | "outOfStock" | "stale";

export interface RankedOffer<T extends RankableOffer> {
  offer: T;
  bucket: OfferBucket;
  totalCents: number;
  /** 1 = meilleur prix. null hors classement. */
  rank: number | null;
}

export function rankOffers<T extends RankableOffer>(offers: T[], now: Date, staleHours = DEFAULT_STALE_HOURS): RankedOffer<T>[] {
  const visible = offers.filter((o) => o.status === "active");
  const withBucket = visible.map((offer) => {
    const bucket: OfferBucket = isStale(offer.priceCheckedAt, now, staleHours)
      ? "stale"
      : offer.inStock
        ? "eligible"
        : "outOfStock";
    return { offer, bucket, totalCents: totalCents(offer), rank: null as number | null };
  });
  const order: Record<OfferBucket, number> = { eligible: 0, outOfStock: 1, stale: 2 };
  withBucket.sort(
    (a, b) =>
      order[a.bucket] - order[b.bucket] ||
      a.totalCents - b.totalCents ||
      // À prix égal, la donnée la plus fraîche d'abord.
      new Date(b.offer.priceCheckedAt).getTime() - new Date(a.offer.priceCheckedAt).getTime(),
  );
  let rank = 0;
  for (const r of withBucket) if (r.bucket === "eligible") r.rank = ++rank;
  return withBucket;
}

/**
 * Meilleur prix total livré dans chaque pays (offres en stock et fraîches), du moins cher au plus cher.
 * Les pays sans offre livrable sont absents.
 */
export function bestByMarket<T extends RankableOffer & MarketMerchant>(
  offers: T[],
  markets: readonly string[],
  now: Date,
  staleHours = DEFAULT_STALE_HOURS,
): { market: string; best: RankedOffer<T> }[] {
  const out: { market: string; best: RankedOffer<T> }[] = [];
  for (const market of markets) {
    const best = bestOffer(offersForMarket(offers, market), now, staleHours);
    if (best) out.push({ market, best });
  }
  return out.sort((a, b) => a.best.totalCents - b.best.totalCents);
}

/** Meilleure offre affichable (en stock et fraîche), ou null. */
export function bestOffer<T extends RankableOffer>(offers: T[], now: Date, staleHours = DEFAULT_STALE_HOURS) {
  return rankOffers(offers, now, staleHours).find((r) => r.bucket === "eligible") ?? null;
}

// ---------------------------------------------------------------------------
// 6. Décision d'import pour une ligne (pure, testée)
// ---------------------------------------------------------------------------

export interface ExistingOfferState {
  priceCents: number; // dernier prix accepté
  shippingCents: number;
  inStock: boolean;
  status: string;
  pendingPriceCents: number | null;
}

export type PriceDecision =
  | {
      action: "accept";
      priceCents: number;
      shippingCents: number;
      /** Faut-il écrire une ligne dans PriceHistory ? */
      recordHistory: boolean;
      priceChanged: boolean;
    }
  | {
      action: "quarantine";
      pendingPriceCents: number;
      pendingShippingCents: number;
      reason: string;
    };

export function decidePrice(
  existing: ExistingOfferState | undefined,
  incoming: { priceCents: number; shippingCents: number; inStock: boolean },
  thresholds = DEFAULT_THRESHOLDS,
): PriceDecision {
  if (!existing) {
    return { action: "accept", priceCents: incoming.priceCents, shippingCents: incoming.shippingCents, recordHistory: true, priceChanged: false };
  }
  // On compare toujours au dernier prix ACCEPTÉ : un prix suspect rejeté dans l'admin
  // qui revient au prochain import repart en quarantaine.
  const anomaly = detectAnomaly(existing.priceCents, incoming.priceCents, thresholds);
  if (anomaly) {
    return {
      action: "quarantine",
      pendingPriceCents: incoming.priceCents,
      pendingShippingCents: incoming.shippingCents,
      reason: describeAnomaly(anomaly),
    };
  }
  const priceChanged = existing.priceCents !== incoming.priceCents || existing.shippingCents !== incoming.shippingCents;
  const stockChanged = existing.inStock !== incoming.inStock;
  return {
    action: "accept",
    priceCents: incoming.priceCents,
    shippingCents: incoming.shippingCents,
    recordHistory: priceChanged || stockChanged,
    priceChanged,
  };
}
