import { describe, expect, it } from "vitest";
import { CatalogIndex, matchOffer, type MatchInput } from "@/lib/matching/matcher";
import { isValidGtinChecksum, normalizeBrand, normalizeEan, normalizeMpn, normalizeSize, normalizeTitle } from "@/lib/matching/normalize";
import { titleSimilarity } from "@/lib/matching/similarity";

describe("normalizeEan", () => {
  it("accepte un EAN-13 valide", () => {
    expect(normalizeEan("4006381333931")).toBe("4006381333931");
    expect(normalizeEan("3760000000000")).toBe("3760000000000");
    expect(isValidGtinChecksum("4006381333931")).toBe(true);
  });
  it("ramène un UPC-12 sur 13 chiffres", () => {
    expect(normalizeEan("036000291452")).toBe("0036000291452");
  });
  it("ramène un GTIN-14 à indicateur 0 sur 13 chiffres", () => {
    expect(normalizeEan("04006381333931")).toBe("4006381333931");
  });
  it("nettoie espaces et tirets", () => {
    expect(normalizeEan(" 4006381-333931 ")).toBe("4006381333931");
  });
  it("rejette clé de contrôle fausse, longueur invalide, zéros, notation scientifique", () => {
    expect(normalizeEan("4006381333932")).toBeNull();
    expect(normalizeEan("12345")).toBeNull();
    expect(normalizeEan("0000000000000")).toBeNull();
    expect(normalizeEan("4.00638E+12")).toBeNull();
    expect(normalizeEan(null)).toBeNull();
  });
});

describe("normalisation MPN / marque / taille / titre", () => {
  it("MPN : majuscules alphanumériques, valeurs bidon rejetées", () => {
    expect(normalizeMpn("he-1234 kma")).toBe("HE1234KMA");
    expect(normalizeMpn("SH1000 SPAR")).toBe(normalizeMpn("SH1000-SPAR"));
    expect(normalizeMpn("N/A")).toBeNull();
    expect(normalizeMpn("0000")).toBeNull();
  });
  it("marque : alias connus", () => {
    expect(normalizeBrand("REV'IT!")).toBe("revit");
    expect(normalizeBrand("Rev'it")).toBe("revit");
    expect(normalizeBrand("SHARK")).toBe("shark");
    expect(normalizeBrand("Alpinestar")).toBe("alpinestars");
  });
  it("taille", () => {
    expect(normalizeSize("Taille M")).toBe("M");
    expect(normalizeSize("2xl")).toBe("XXL");
    expect(normalizeSize("Gr. L")).toBe("L");
    expect(normalizeSize("")).toBeNull();
  });
  it("titre : sans taille, coloris, mots vides ni accents, marque en tête", () => {
    const fr = normalizeTitle("Shark", "Casque Shark Spartan GT Pro Carbon - Carbon Glossy - Taille M", "M", "Carbon Glossy");
    const de = normalizeTitle("Shark", "Shark Spartan GT Pro Carbon Integralhelm Carbon Glossy Gr. M", "M", "Carbon Glossy");
    expect(fr).toBe("shark spartan gt pro carbon");
    expect(de).toBe(fr);
  });
  it("titre : recolle les références séparées (NXR 2 = NXR2)", () => {
    expect(normalizeTitle("Shoei", "Shoei NXR 2 Helm", null, null)).toBe(normalizeTitle("Shoei", "Casque Shoei NXR2", null, null));
  });
});

describe("titleSimilarity", () => {
  it("titres identiques après normalisation → 1", () => {
    expect(titleSimilarity("shark spartan gt pro", "shark spartan gt pro")).toBe(1);
  });
  it("modèles différents d'une même marque restent sous le seuil", () => {
    expect(titleSimilarity("hjc i71", "hjc i100")).toBeLessThan(0.6);
    expect(titleSimilarity("hjc rpha71", "hjc i71")).toBeLessThan(0.6);
    expect(titleSimilarity("agv k6 s", "agv k1 s")).toBeLessThan(0.6);
  });
  it("petite variation d'écriture reste au-dessus du seuil", () => {
    expect(titleSimilarity("shoei nxr2", "shoei nxr2 helm")).toBeGreaterThan(0.6);
    expect(titleSimilarity("scorpion exo r1 evo air", "scorpion exor1 evo air")).toBeGreaterThan(0.6);
  });
});

describe("matchOffer", () => {
  function setup() {
    const index = new CatalogIndex();
    index.addProduct({ id: "p-shark", brandSlug: "shark", mpn: "SH1000SPAR", normTitle: "shark spartan gt pro" });
    index.addVariant({ id: "v-shark-m", productId: "p-shark", ean: "2110001000034", size: "M", color: "Carbon Glossy" });
    index.addProduct({ id: "p-hjc", brandSlug: "hjc", mpn: null, normTitle: "hjc i71" });
    return index;
  }
  const base: MatchInput = { merchantId: "m1", groupKey: null, ean: null, mpn: null, brandSlug: null, normTitle: "" };

  it("1. EAN identique → match auto sur la variante", () => {
    expect(matchOffer({ ...base, ean: "2110001000034", brandSlug: "shark", normTitle: "autre chose" }, setup())).toEqual({
      kind: "ean",
      productId: "p-shark",
      variantId: "v-shark-m",
    });
  });

  it("2. marque + MPN → match auto sur le produit", () => {
    expect(matchOffer({ ...base, mpn: "SH1000SPAR", brandSlug: "shark", normTitle: "x" }, setup())).toEqual({ kind: "mpn", productId: "p-shark" });
  });

  it("2. le MPN seul ne suffit pas si la marque diffère", () => {
    const d = matchOffer({ ...base, mpn: "SH1000SPAR", brandSlug: "nolan", normTitle: "nolan n80" }, setup());
    expect(d.kind).toBe("seed");
  });

  it("2 bis. même marchand + même groupe → suit le produit du groupe", () => {
    const index = setup();
    index.setGroup("m1", "MP-001", "p-shark");
    expect(matchOffer({ ...base, groupKey: "MP-001", ean: "2110001000041", brandSlug: "shark", normTitle: "shark spartan gt pro" }, index)).toEqual({
      kind: "group",
      productId: "p-shark",
    });
    // Un autre marchand avec la même clé de groupe n'en profite pas.
    expect(matchOffer({ ...base, merchantId: "m2", groupKey: "MP-001", brandSlug: "shark", normTitle: "shark spartan gt pro" }, index).kind).toBe("candidate");
  });

  it("3. titre similaire → candidat pour validation manuelle, jamais auto", () => {
    const d = matchOffer({ ...base, brandSlug: "shark", normTitle: "shark spartan gt pro carbon" }, setup());
    expect(d.kind).toBe("candidate");
    if (d.kind === "candidate") {
      expect(d.productId).toBe("p-shark");
      expect(d.score).toBeGreaterThanOrEqual(0.6);
    }
  });

  it("3. titre similaire mais EAN inconnu → candidat (pas de création de doublon)", () => {
    expect(matchOffer({ ...base, ean: "4006381333931", brandSlug: "shark", normTitle: "shark spartan gt pro" }, setup()).kind).toBe("candidate");
  });

  it("3. titre proche mais MPN différent de la même marque → pas candidat, nouvelle fiche", () => {
    const d = matchOffer({ ...base, ean: "4006381333931", mpn: "SH9999OTHER", brandSlug: "shark", normTitle: "shark spartan gt pro" }, setup());
    expect(d.kind).toBe("seed");
  });

  it("4. identifiable mais inconnu → nouvelle fiche (seed)", () => {
    expect(matchOffer({ ...base, ean: "4006381333931", brandSlug: "arai", normTitle: "arai quantic" }, setup()).kind).toBe("seed");
  });

  it("4. ni EAN ni MPN ni titre proche → orphelin", () => {
    expect(matchOffer({ ...base, brandSlug: "hjc", normTitle: "hjc rpha71" }, setup()).kind).toBe("orphan");
    expect(matchOffer({ ...base, normTitle: "cagoule coton" }, setup()).kind).toBe("orphan");
  });

  it("findVariant compare taille et coloris normalisés", () => {
    const index = setup();
    expect(index.findVariant("p-shark", "taille m", "carbon glossy")?.id).toBe("v-shark-m");
    expect(index.findVariant("p-shark", "L", "Carbon Glossy")).toBeUndefined();
  });
});
