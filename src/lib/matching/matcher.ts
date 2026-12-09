import { normalizeSize } from "./normalize";
import { titleSimilarity } from "./similarity";

export const TITLE_CANDIDATE_THRESHOLD = 0.6;

export interface MatchInput {
  merchantId: string;
  /** Regroupement du marchand : son ID de modèle parent, sinon son titre exact normalisé. */
  groupKey: string | null;
  ean: string | null; // déjà normalisé
  mpn: string | null; // déjà normalisé
  brandSlug: string | null;
  normTitle: string;
}

export type MatchDecision =
  | { kind: "ean"; productId: string; variantId: string }
  | { kind: "mpn"; productId: string }
  | { kind: "group"; productId: string }
  | { kind: "candidate"; productId: string; score: number }
  | { kind: "seed" }
  | { kind: "orphan" };

export interface IndexedProduct {
  id: string;
  brandSlug: string;
  mpn: string | null;
  normTitle: string;
}

export interface IndexedVariant {
  id: string;
  productId: string;
  ean: string | null;
  size: string | null;
  color: string | null;
}

/**
 * Index mémoire du catalogue, chargé au début d'un import et enrichi au fil de l'eau
 * (les produits créés pendant l'import deviennent immédiatement "matchables").
 */
export class CatalogIndex {
  private byEan = new Map<string, IndexedVariant>();
  private byBrandMpn = new Map<string, IndexedProduct>();
  private byBrand = new Map<string, IndexedProduct[]>();
  private variantsByProduct = new Map<string, IndexedVariant[]>();
  private byMerchantGroup = new Map<string, string>();

  /** Mémorise à quel produit un groupe (modèle parent) d'un marchand est rattaché. */
  setGroup(merchantId: string, groupKey: string, productId: string) {
    this.byMerchantGroup.set(`${merchantId}|${groupKey}`, productId);
  }

  productByGroup(merchantId: string, groupKey: string) {
    return this.byMerchantGroup.get(`${merchantId}|${groupKey}`);
  }

  addProduct(p: IndexedProduct) {
    if (p.mpn) this.byBrandMpn.set(`${p.brandSlug}|${p.mpn}`, p);
    const list = this.byBrand.get(p.brandSlug) ?? [];
    list.push(p);
    this.byBrand.set(p.brandSlug, list);
  }

  addVariant(v: IndexedVariant) {
    if (v.ean) this.byEan.set(v.ean, v);
    const list = this.variantsByProduct.get(v.productId) ?? [];
    list.push(v);
    this.variantsByProduct.set(v.productId, list);
  }

  variantByEan(ean: string) {
    return this.byEan.get(ean);
  }

  productByBrandMpn(brandSlug: string, mpn: string) {
    return this.byBrandMpn.get(`${brandSlug}|${mpn}`);
  }

  productsByBrand(brandSlug: string) {
    return this.byBrand.get(brandSlug) ?? [];
  }

  /** Variante existante d'un produit pour une taille + coloris (comparaison normalisée). */
  findVariant(productId: string, size: string | null, color: string | null) {
    const s = normalizeSize(size);
    const c = color?.trim().toLowerCase() || null;
    return (this.variantsByProduct.get(productId) ?? []).find(
      (v) => normalizeSize(v.size) === s && (v.color?.trim().toLowerCase() || null) === c,
    );
  }
}

/**
 * Ordre de priorité :
 * 1. EAN identique → match auto
 * 2. Marque + MPN → match auto
 *    (2 bis) Même marchand, même groupe (ID parent du flux ou titre strictement identique)
 *    → les autres tailles d'un modèle déjà rattaché suivent leur sœur. Ce n'est pas un
 *    rapprochement entre marchands, seulement le regroupement fourni par le marchand lui-même.
 * 3. Similarité de titre ≥ seuil (même marque) → file de validation manuelle, jamais auto
 * 4. Sinon : si l'offre est identifiable (EAN ou marque+MPN) → nouvelle fiche produit ("seed"),
 *    sinon orpheline (visible seulement dans l'admin).
 */
export function matchOffer(input: MatchInput, index: CatalogIndex, threshold = TITLE_CANDIDATE_THRESHOLD): MatchDecision {
  if (input.ean) {
    const v = index.variantByEan(input.ean);
    if (v) return { kind: "ean", productId: v.productId, variantId: v.id };
  }
  if (input.brandSlug && input.mpn) {
    const p = index.productByBrandMpn(input.brandSlug, input.mpn);
    if (p) return { kind: "mpn", productId: p.id };
  }
  if (input.groupKey) {
    const productId = index.productByGroup(input.merchantId, input.groupKey);
    if (productId) return { kind: "group", productId };
  }
  if (input.brandSlug && input.normTitle) {
    let best: { id: string; score: number } | null = null;
    for (const p of index.productsByBrand(input.brandSlug)) {
      // Même marque, références fabricant différentes : produits différents, pas un candidat.
      if (input.mpn && p.mpn && input.mpn !== p.mpn) continue;
      const score = titleSimilarity(input.normTitle, p.normTitle);
      if (!best || score > best.score) best = { id: p.id, score };
    }
    if (best && best.score >= threshold) return { kind: "candidate", productId: best.id, score: round(best.score) };
  }
  if (input.ean || (input.brandSlug && input.mpn)) return { kind: "seed" };
  return { kind: "orphan" };
}

function round(n: number) {
  return Math.round(n * 1000) / 1000;
}
