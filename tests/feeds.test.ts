import { describe, expect, it } from "vitest";
import { DEMO_MERCHANTS } from "@/config/merchants";
import { getAdapter } from "@/lib/feeds/adapters";
import { parseStock } from "@/lib/feeds/csv-adapter";
import type { NormalizedOffer } from "@/lib/feeds/types";

const fetchedAt = new Date("2026-06-01T12:00:00Z");

async function load(merchantId: string, opts: { skus?: string[]; fixtureVariant?: string } = {}) {
  const merchant = DEMO_MERCHANTS.find((m) => m.id === merchantId)!;
  const adapter = getAdapter(merchant.network);
  const out: NormalizedOffer[] = [];
  for await (const raw of adapter.fetch(merchant, opts)) out.push(adapter.normalize(raw, merchant, fetchedAt));
  return out;
}

describe("parseStock", () => {
  it.each([
    ["en stock", null, true],
    ["rupture", null, false],
    ["1", null, true],
    ["0", null, false],
    [null, null, true],
    ["in stock", "0", false],
    [null, "12", true],
  ])("%s / qty %s → %s", (v, q, expected) => expect(parseStock(v, q)).toBe(expected));
});

describe("adaptateur Kwanko (fixture motopiste-fr, CSV ;)", () => {
  it("lit et normalise le flux en streaming", async () => {
    const offers = await load("motopiste-fr");
    expect(offers.length).toBeGreaterThan(250);
    const first = offers[0];
    expect(first).toMatchObject({
      merchantId: "motopiste-fr",
      merchantSku: "MP-001-1",
      groupId: "MP-001",
      brand: "Shark",
      size: "XS",
      color: "Carbon Glossy",
      currency: "EUR",
      shippingCents: null, // non fourni → table marchand
    });
    expect(first.ean).toMatch(/^\d{13}$/);
    expect(first.priceCents).toBeGreaterThan(0);
    expect(first.affiliateUrl).toMatch(/^https:\/\//);
    expect(offers.some((o) => !o.inStock)).toBe(true);
  });

  it("filtre par SKU (palier horaire)", async () => {
    const offers = await load("motopiste-fr", { skus: ["MP-001-1", "MP-002-3"] });
    expect(offers.map((o) => o.merchantSku).sort()).toEqual(["MP-001-1", "MP-002-3"]);
  });

  it("lit la variante 'update' de la fixture", async () => {
    const [base] = await load("motopiste-fr", { skus: ["MP-001-1"] });
    const [upd] = await load("motopiste-fr", { skus: ["MP-001-1"], fixtureVariant: "update" });
    expect(upd.priceCents!).toBeLessThan(base.priceCents! * 0.5);
  });
});

describe("adaptateur Awin (fixtures rutamoto-es / kurvenwerk-de, CSV ,)", () => {
  it("normalise les colonnes Awin", async () => {
    const offers = await load("rutamoto-es");
    const withShipping = offers.find((o) => o.shippingCents !== null);
    expect(withShipping).toBeDefined();
    expect(offers.some((o) => !o.ean && o.mpn)).toBe(true); // lignes sans EAN, avec MPN
    expect(offers[0].groupId).toMatch(/^RM/);
  });

  it("contient les anomalies attendues", async () => {
    const de = await load("kurvenwerk-de");
    expect(de.some((o) => o.priceCents === 0)).toBe(true);
    const es = await load("rutamoto-es");
    expect(es.some((o) => !o.affiliateUrl)).toBe(true);
  });
});
