import { CATEGORIES, type Category } from "./categories";

/**
 * Pages générées pour le référencement à partir du catalogue :
 * - marque × catégorie : /marque/shark/casques-moto
 * - budget : /casques-moto/moins-de-200-euros
 * Une page n'est indexée (et listée dans le sitemap) qu'à partir de MIN_PRODUCTS_INDEXED produits :
 * pas de pages vides ou quasi vides, que Google pénalise.
 */
export const MIN_PRODUCTS_INDEXED = 3;

/** Paliers de budget (euros, prix total livré) par catégorie. */
export const BUDGETS: Record<Category, number[]> = {
  casque: [150, 200, 300, 500],
  blouson: [150, 250, 400],
  gants: [50, 80, 120],
  bottes: [150, 250],
  pantalon: [150, 250],
  dorsale: [50, 100],
  intercom: [150, 300],
};

export function budgetSlug(euros: number) {
  return `moins-de-${euros}-euros`;
}

/** « moins-de-200-euros » → 200, seulement pour un palier prévu dans BUDGETS. */
export function parseBudget(category: Category, slug: string): number | null {
  const m = /^moins-de-(\d{2,4})-euros$/.exec(slug);
  if (!m) return null;
  const n = Number(m[1]);
  return BUDGETS[category].includes(n) ? n : null;
}

/** Catégorie d'une page catégorie principale (« casques-moto » → casque), sinon null. */
export function categoryFromListingSlug(slug: string): (typeof CATEGORIES)[number] | null {
  return CATEGORIES.find((c) => c.listing === slug) ?? null;
}

export function budgetPath(category: Category, euros: number) {
  const c = CATEGORIES.find((x) => x.id === category)!;
  return `/${c.listing}/${budgetSlug(euros)}`;
}

export function brandCategoryPath(brandSlug: string, category: Category) {
  const c = CATEGORIES.find((x) => x.id === category)!;
  return `/marque/${brandSlug}/${c.listing}`;
}

/** Les produits sous un budget (prix total livré connu), du moins cher au plus cher. */
export function underBudget<T extends { minTotalCents: number | null }>(products: T[], euros: number): T[] {
  return products.filter((p) => p.minTotalCents !== null && p.minTotalCents <= euros * 100).sort((a, b) => a.minTotalCents! - b.minTotalCents!);
}
