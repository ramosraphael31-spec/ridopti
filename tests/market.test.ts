import { describe, expect, it } from "vitest";
import { ALL_MERCHANTS, REAL_MERCHANTS } from "@/config/merchants";
import { getAdapter } from "@/lib/feeds/adapters";
import { pick } from "@/lib/feeds/csv-adapter";
import { NETWORKS } from "@/lib/feeds/types";
import { formatShippingZones, parseShippingZones } from "@/lib/market";
import { offersForMarket, rankOffers, shippingForMarket } from "@/lib/pricing/engine";

const polo = { merchantCountry: "DE", shipsTo: ["FR", "BE"], shippingRates: { FR: { flatCents: 1490, freeThresholdCents: 15000 }, BE: { flatCents: 990, freeThresholdCents: null } } };

describe("shippingForMarket", () => {
  const offer = { priceCents: 11000, shippingCents: 499 };
  it("pays du marchand : port du flux", () => expect(shippingForMarket(offer, polo, "DE")).toBe(499));
  it("autre pays livré : tarif de ce pays", () => expect(shippingForMarket(offer, polo, "FR")).toBe(1490));
  it("seuil de gratuité du pays", () => expect(shippingForMarket({ priceCents: 15000, shippingCents: 0 }, polo, "FR")).toBe(0));
  it("pays non livré : masqué", () => expect(shippingForMarket(offer, polo, "IT")).toBeNull());
  it("pays listé sans tarif : masqué (le total serait faux)", () =>
    expect(shippingForMarket(offer, { merchantCountry: "DE", shipsTo: ["FR"], shippingRates: null }, "FR")).toBeNull());
  it("marchand sans zone : son pays seulement", () => {
    expect(shippingForMarket(offer, { merchantCountry: "FR" }, "FR")).toBe(499);
    expect(shippingForMarket(offer, { merchantCountry: "FR" }, "BE")).toBeNull();
  });
});

describe("offersForMarket + classement", () => {
  const now = new Date("2026-12-10T10:00:00Z");
  const base = { status: "active", inStock: true, priceCheckedAt: "2026-12-10T09:00:00Z" };
  const offers = [
    // Motoblouz : 110 € + 0 € de port, FR seulement
    { ...base, id: "a", merchantCountry: "FR", priceCents: 11000, shippingCents: 0 },
    // Polo : 100 € + 4,99 € en Allemagne, 14,90 € vers la France
    { ...base, id: "b", ...polo, priceCents: 10000, shippingCents: 499 },
  ];
  it("en France, le port vers la France change le gagnant", () => {
    const ranked = rankOffers(offersForMarket(offers, "FR"), now);
    expect(ranked.map((r) => [r.offer.id, r.totalCents])).toEqual([
      ["a", 11000],
      ["b", 11490],
    ]);
  });
  it("en Allemagne, seul Polo livre", () => {
    expect(offersForMarket(offers, "DE").map((o) => o.id)).toEqual(["b"]);
  });
  it("en Italie, personne", () => expect(offersForMarket(offers, "IT")).toEqual([]));
});

describe("zones de livraison saisies dans l'admin", () => {
  it("lit une ligne par pays", () => {
    expect(parseShippingZones("be 9,90 100\nES 12.90\n\nIT 0", "FR")).toEqual({
      shipsTo: ["BE", "ES", "IT"],
      shippingRates: {
        BE: { flatCents: 990, freeThresholdCents: 10000 },
        ES: { flatCents: 1290, freeThresholdCents: null },
        IT: { flatCents: 0, freeThresholdCents: null },
      },
    });
  });
  it("vide = aucun autre pays", () => expect(parseShippingZones("  \n", "FR")).toEqual({ shipsTo: [], shippingRates: {} }));
  it.each(["US 9,90", "FR 5", "BE", "BE abc", "BE 9,90 100 x"])("refuse « %s »", (line) => expect(parseShippingZones(line, "FR")).toBeNull());
  it("aller-retour avec l'affichage", () => {
    const parsed = parseShippingZones("BE 9,90 100\nES 12,90", "FR")!;
    expect(formatShippingZones(parsed.shippingRates)).toBe("BE 9,90 100,00\nES 12,90");
    expect(parseShippingZones(formatShippingZones(parsed.shippingRates), "FR")).toEqual(parsed);
  });
});

describe("lecture des colonnes", () => {
  it("ignore la casse des en-têtes", () => {
    expect(pick({ PRODUCT_TITLE: "Casque" }, ["Product_Title"])).toBe("Casque");
    expect(pick({ product_title: "", Product_Name: "Gants" }, ["product_title", "product_name"])).toBe("Gants");
  });
});

describe("adaptateurs des nouvelles plateformes", () => {
  const fetchedAt = new Date("2026-12-10T10:00:00Z");
  const merchant = { ...REAL_MERCHANTS[0], currency: "EUR" };

  it("Webgains", () => {
    const o = getAdapter("webgains").normalize(
      {
        product_id: "WG-1", product_name: "Gants été", price: "59.90", delivery_cost: "4.95", currency: "EUR",
        deeplink: "https://track.webgains.com/click.html?wgcampaignid=1&wgprogramid=2&product=1", image_url: "https://img/1.jpg",
        brand: "Held", ean: "4049462000000", in_stock: "1", size: "M", colour: "Noir", merchant_category: "Gants",
      },
      merchant,
      fetchedAt,
    );
    expect(o).toMatchObject({ merchantSku: "WG-1", priceCents: 5990, shippingCents: 495, brand: "Held", size: "M", color: "Noir", inStock: true, ean: "4049462000000" });
    expect(o.affiliateUrl).toContain("webgains");
  });

  it("Belboon (en-têtes en casse mixte)", () => {
    const o = getAdapter("belboon").normalize(
      {
        Merchant_ProductNumber: "L-77", Product_Title: "Blouson cuir", Price: "299,00", Shipping: "0,00", Currency: "EUR",
        DeepLink_URL: "https://www1.belboon.de/adtracking/abc", Image_Large_URL: "https://img/2.jpg", Brand: "Vanucci",
        EAN_Code: "4053000000000", Availability: "auf lager", Merchant_Product_Category_Path: "Bekleidung > Jacken",
      },
      merchant,
      fetchedAt,
    );
    expect(o).toMatchObject({ merchantSku: "L-77", priceCents: 29900, shippingCents: 0, brand: "Vanucci", inStock: true, merchantCategory: "Bekleidung > Jacken" });
  });

  it("Effinity (noms français)", () => {
    const o = getAdapter("effinity").normalize(
      { id_produit: "E-9", nom: "Casque modulable", prix: "189,90", frais_de_port: "6,90", url_produit: "https://track.effiliation.com/x", url_image: "https://img/3.jpg", marque: "Shark", disponibilite: "en stock", categorie: "Casques" },
      merchant,
      fetchedAt,
    );
    expect(o).toMatchObject({ merchantSku: "E-9", title: "Casque modulable", priceCents: 18990, shippingCents: 690, brand: "Shark", inStock: true });
  });

  it("anciens noms de plateforme en base", () => {
    expect(getAdapter("effiliation").network).toBe("effinity");
    expect(getAdapter("netaffiliation").network).toBe("kwanko");
  });
});

describe("registre des marchands", () => {
  it("chaque marchand a un adaptateur et un identifiant unique", () => {
    const ids = ALL_MERCHANTS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of ALL_MERCHANTS) {
      expect(NETWORKS).toContain(m.network);
      expect(() => getAdapter(m.network)).not.toThrow();
    }
  });
  it("aucun marchand réel n'est activé tant que le programme n'est pas accepté", () => {
    expect(REAL_MERCHANTS.filter((m) => m.enabled)).toEqual([]);
  });
});
