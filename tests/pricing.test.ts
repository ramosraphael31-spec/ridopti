import { describe, expect, it } from "vitest";
import type { NormalizedOffer } from "@/lib/feeds/types";
import { formatPrice, parsePriceToCents } from "@/lib/money";
import {
  bestOffer,
  decidePrice,
  detectAnomaly,
  formatAge,
  isStale,
  rankOffers,
  resolveShipping,
  validateOffer,
  type RankableOffer,
} from "@/lib/pricing/engine";

const now = new Date("2026-06-01T12:00:00Z");
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);

function offer(partial: Partial<NormalizedOffer> = {}): NormalizedOffer {
  return {
    merchantId: "m",
    merchantSku: "SKU1",
    groupId: null,
    ean: null,
    mpn: null,
    brand: "Shark",
    title: "Casque",
    size: "M",
    color: null,
    priceCents: 19990,
    shippingCents: null,
    currency: "EUR",
    inStock: true,
    affiliateUrl: "https://track.example/x",
    imageUrl: null,
    merchantCategory: null,
    homologation: null,
    fetchedAt: now,
    ...partial,
  };
}

describe("parsePriceToCents", () => {
  it.each([
    ["129.99", 12999],
    ["129,99", 12999],
    ["1 299,00 €", 129900],
    ["1.299,00", 129900],
    ["1,299.00", 129900],
    ["EUR 49", 4900],
    ["", null],
    [undefined, null],
    ["abc", null],
  ])("%s → %s", (input, expected) => {
    expect(parsePriceToCents(input as string | undefined)).toBe(expected);
  });
  it("formatPrice en français", () => {
    expect(formatPrice(12999).replace(/\s/g, " ")).toBe("129,99 €");
  });
});

describe("validateOffer (rejets)", () => {
  const merchant = { currency: "EUR" };
  it("accepte une offre propre", () => expect(validateOffer(offer(), merchant)).toEqual({ ok: true }));
  it("prix à 0", () => expect(validateOffer(offer({ priceCents: 0 }), merchant)).toEqual({ ok: false, reason: "zero_or_negative_price" }));
  it("prix manquant", () => expect(validateOffer(offer({ priceCents: null }), merchant)).toEqual({ ok: false, reason: "missing_price" }));
  it("prix absurde", () => expect(validateOffer(offer({ priceCents: 4_599_900 }), merchant)).toEqual({ ok: false, reason: "absurd_price" }));
  it("devise inattendue", () => expect(validateOffer(offer({ currency: "USD" }), merchant)).toEqual({ ok: false, reason: "unexpected_currency" }));
  it("devise absente → celle du marchand", () => expect(validateOffer(offer({ currency: null }), merchant)).toEqual({ ok: true }));
  it("lien affilié manquant ou invalide", () => {
    expect(validateOffer(offer({ affiliateUrl: null }), merchant)).toEqual({ ok: false, reason: "missing_affiliate_url" });
    expect(validateOffer(offer({ affiliateUrl: "javascript:alert(1)" }), merchant)).toEqual({ ok: false, reason: "invalid_affiliate_url" });
  });
});

describe("detectAnomaly", () => {
  it("baisse > 50 % → drop", () => expect(detectAnomaly(10000, 4900)?.kind).toBe("drop"));
  it("baisse de 50 % pile → ok", () => expect(detectAnomaly(10000, 5000)).toBeNull());
  it("hausse > 100 % → rise", () => expect(detectAnomaly(10000, 20100)?.kind).toBe("rise"));
  it("hausse de 100 % pile → ok", () => expect(detectAnomaly(10000, 20000)).toBeNull());
  it("pas de prix précédent → ok", () => expect(detectAnomaly(null, 1)).toBeNull());
  it("seuils configurables", () => expect(detectAnomaly(10000, 7000, { maxDrop: 0.2, maxRise: 1 })?.kind).toBe("drop"));
});

describe("decidePrice", () => {
  const existing = { priceCents: 20000, shippingCents: 0, inStock: true, status: "active", pendingPriceCents: null };
  it("nouvelle offre → acceptée + historique", () => {
    expect(decidePrice(undefined, { priceCents: 100, shippingCents: 0, inStock: true })).toMatchObject({ action: "accept", recordHistory: true });
  });
  it("prix inchangé → pas d'historique", () => {
    expect(decidePrice(existing, { priceCents: 20000, shippingCents: 0, inStock: true })).toMatchObject({ action: "accept", recordHistory: false, priceChanged: false });
  });
  it("baisse normale → historique", () => {
    expect(decidePrice(existing, { priceCents: 17000, shippingCents: 0, inStock: true })).toMatchObject({ action: "accept", recordHistory: true, priceChanged: true });
  });
  it("passage en rupture → historique sans changement de prix", () => {
    expect(decidePrice(existing, { priceCents: 20000, shippingCents: 0, inStock: false })).toMatchObject({ recordHistory: true, priceChanged: false });
  });
  it("-60 % → quarantaine, le prix affiché ne bouge pas", () => {
    const d = decidePrice(existing, { priceCents: 8000, shippingCents: 0, inStock: true });
    expect(d).toMatchObject({ action: "quarantine", pendingPriceCents: 8000 });
    if (d.action === "quarantine") expect(d.reason).toContain("Baisse de 60 %");
  });
  it("+150 % → quarantaine", () => {
    expect(decidePrice(existing, { priceCents: 50000, shippingCents: 0, inStock: true }).action).toBe("quarantine");
  });
});

describe("resolveShipping (prix total)", () => {
  const merchant = { shippingFlatCents: 690, freeShippingThresholdCents: 9900 };
  it("frais fournis par le flux prioritaires", () => expect(resolveShipping(5000, 300, merchant)).toEqual({ shippingCents: 300, source: "feed" }));
  it("frais du flux à 0 = livraison offerte", () => expect(resolveShipping(5000, 0, merchant)).toEqual({ shippingCents: 0, source: "feed" }));
  it("table marchand sous le seuil", () => expect(resolveShipping(5000, null, merchant)).toEqual({ shippingCents: 690, source: "merchant_table" }));
  it("table marchand au-dessus du seuil", () => expect(resolveShipping(9900, null, merchant)).toEqual({ shippingCents: 0, source: "merchant_table" }));
  it("aucune info → 0", () => expect(resolveShipping(5000, null, {})).toEqual({ shippingCents: 0, source: "merchant_table" }));
});

describe("fraîcheur", () => {
  it("isStale au-delà de 24 h", () => {
    expect(isStale(hoursAgo(23.9), now)).toBe(false);
    expect(isStale(hoursAgo(24.1), now)).toBe(true);
  });
  it("formatAge", () => {
    expect(formatAge(hoursAgo(0.0001), now)).toBe("à l'instant");
    expect(formatAge(hoursAgo(0.5), now)).toBe("il y a 30 min");
    expect(formatAge(hoursAgo(3.7), now)).toBe("il y a 3 h");
    expect(formatAge(hoursAgo(72), now)).toBe("il y a 3 j");
  });
});

describe("rankOffers", () => {
  const o = (id: string, priceCents: number, shippingCents: number, extra: Partial<RankableOffer> = {}): RankableOffer => ({
    id,
    status: "active",
    priceCents,
    shippingCents,
    inStock: true,
    priceCheckedAt: hoursAgo(1),
    ...extra,
  });

  it("classe par prix total (produit + port), pas par prix produit", () => {
    const ranked = rankOffers([o("a", 10000, 1500), o("b", 10500, 0), o("c", 9900, 0)], now);
    expect(ranked.map((r) => r.offer.id)).toEqual(["c", "b", "a"]);
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3]);
  });

  it("une offre en rupture n'est jamais classée en premier, même moins chère", () => {
    const ranked = rankOffers([o("cheap-oos", 5000, 0, { inStock: false }), o("ok", 9000, 0)], now);
    expect(ranked[0].offer.id).toBe("ok");
    expect(ranked[1]).toMatchObject({ bucket: "outOfStock", rank: null });
  });

  it("offre non vérifiée depuis > 24 h : hors classement, en dernier", () => {
    const ranked = rankOffers([o("stale", 1000, 0, { priceCheckedAt: hoursAgo(30) }), o("fresh", 9000, 0)], now);
    expect(ranked.map((r) => [r.offer.id, r.bucket, r.rank])).toEqual([
      ["fresh", "eligible", 1],
      ["stale", "stale", null],
    ]);
  });

  it("quarantaine, rejet et disparition ne sont jamais affichés", () => {
    const ranked = rankOffers([o("q", 1, 0, { status: "quarantined" }), o("r", 1, 0, { status: "rejected" }), o("g", 1, 0, { status: "gone" }), o("a", 100, 0)], now);
    expect(ranked.map((r) => r.offer.id)).toEqual(["a"]);
  });

  it("bestOffer null si rien d'éligible", () => {
    expect(bestOffer([o("x", 100, 0, { inStock: false })], now)).toBeNull();
    expect(bestOffer([o("x", 100, 0), o("y", 90, 20)], now)?.offer.id).toBe("x");
  });
});
