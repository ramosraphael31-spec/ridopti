import { fold } from "./text";

export type Category = "casque" | "blouson" | "gants" | "bottes" | "pantalon" | "dorsale" | "intercom";

export const CATEGORIES: { id: Category; label: string; plural: string; listing: string }[] = [
  { id: "casque", label: "Casque", plural: "Casques", listing: "casques-moto" },
  { id: "blouson", label: "Blouson", plural: "Blousons", listing: "blousons-moto" },
  { id: "gants", label: "Gants", plural: "Gants", listing: "gants-moto" },
  { id: "bottes", label: "Bottes", plural: "Bottes & baskets", listing: "bottes-moto" },
  { id: "pantalon", label: "Pantalon", plural: "Pantalons", listing: "pantalons-moto" },
  { id: "dorsale", label: "Dorsale", plural: "Dorsales", listing: "dorsales-moto" },
  { id: "intercom", label: "Intercom", plural: "Intercoms", listing: "intercoms-moto" },
];

export const CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

export function categoryInfo(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}

/** Pages catégorie publiques (SEO). `type` filtre un sous-type. */
export interface ListingPage {
  slug: string;
  category: Category;
  type?: string;
  h1: string;
  intro: string;
}

export const LISTING_PAGES: ListingPage[] = [
  ...CATEGORIES.map((c) => ({
    slug: c.listing,
    category: c.id,
    h1: `${c.plural} moto au meilleur prix`,
    intro: `Tous les ${c.plural.toLowerCase()} comparés chez les marchands moto, classés par prix total livré.`,
  })),
  { slug: "casques-integraux", category: "casque", type: "integral", h1: "Casques intégraux au meilleur prix", intro: "Les intégraux comparés taille par taille, frais de port compris." },
  { slug: "casques-modulables", category: "casque", type: "modulable", h1: "Casques modulables au meilleur prix", intro: "Modulables et crossovers : le prix le plus bas, livraison comprise." },
  { slug: "casques-jet", category: "casque", type: "jet", h1: "Casques jet au meilleur prix", intro: "Jets urbains et vintage, comparés chez tous les marchands." },
  { slug: "casques-cross", category: "casque", type: "cross", h1: "Casques cross au meilleur prix", intro: "Casques cross et enduro au meilleur prix livré." },
  { slug: "blousons-moto-ete", category: "blouson", type: "ete", h1: "Blousons moto été au meilleur prix", intro: "Blousons ventilés et mesh pour rouler au frais, prix total comparé." },
  { slug: "blousons-moto-hiver", category: "blouson", type: "hiver", h1: "Blousons moto hiver au meilleur prix", intro: "Blousons chauds et étanches pour l'hiver, au meilleur prix livré." },
  { slug: "blousons-moto-cuir", category: "blouson", type: "cuir", h1: "Blousons moto cuir au meilleur prix", intro: "Le cuir au meilleur prix, comparé taille par taille." },
  { slug: "gants-moto-ete", category: "gants", type: "ete", h1: "Gants moto été au meilleur prix", intro: "Gants légers et ventilés homologués, prix total comparé." },
  { slug: "gants-moto-hiver", category: "gants", type: "hiver", h1: "Gants moto hiver au meilleur prix", intro: "Gants chauds et étanches au meilleur prix livré." },
];

export function findListing(slug: string) {
  return LISTING_PAGES.find((l) => l.slug === slug);
}

const CATEGORY_RULES: { category: Category; words: string[] }[] = [
  { category: "intercom", words: ["intercom", "kit bluetooth", "communication", "sena", "cardo", "packtalk"] },
  { category: "dorsale", words: ["dorsale", "protection dorsale", "back protector", "ruckenprotektor", "protector espalda", "espaldera"] },
  { category: "casque", words: ["casque", "helmet", "helm ", "casco", "integral", "modulable", "klapphelm", "jet "] },
  { category: "gants", words: ["gant", "glove", "handschuh", "guante"] },
  { category: "bottes", words: ["botte", "boot", "stiefel", "bota", "basket", "chaussure", "sneaker", "zapatilla"] },
  { category: "pantalon", words: ["pantalon", "jean", "trouser", "pants", "hose", "pantalones"] },
  { category: "blouson", words: ["blouson", "veste", "jacket", "jacke", "chaqueta", "chaqueton"] },
];

const TYPE_RULES: Record<Category, { type: string; words: string[] }[]> = {
  casque: [
    { type: "modulable", words: ["modulable", "modular", "klapphelm", "flip", "crossover", "evoline", "neotec"] },
    { type: "cross", words: ["cross", "enduro", "motocross", "mx "] },
    { type: "jet", words: ["jet", "open face", "demi-jet"] },
    { type: "integral", words: ["integral", "full face", "integralhelm", "full-face"] },
  ],
  blouson: [
    { type: "cuir", words: ["cuir", "leather", "leder", "piel"] },
    { type: "ete", words: ["ete", "summer", "sommer", "verano", "mesh", "air", "vent"] },
    { type: "hiver", words: ["hiver", "winter", "invierno", "thermal", "gore-tex", "chaud"] },
  ],
  gants: [
    { type: "hiver", words: ["hiver", "winter", "invierno", "chauffant", "thermal"] },
    { type: "ete", words: ["ete", "summer", "sommer", "verano", "air", "mesh"] },
  ],
  bottes: [],
  pantalon: [],
  dorsale: [],
  intercom: [],
};

/** Déduit catégorie + sous-type depuis la catégorie marchand et le titre. */
export function inferCategory(text: string): { category: Category; type: string | null } | null {
  const t = ` ${fold(text).replace(/[^a-z0-9]+/g, " ")} `;
  // Correspondance en début de mot : "gant" couvre "gants", "helm" couvre "helmet".
  const has = (w: string) => t.includes(` ${w.trim()}`);
  for (const rule of CATEGORY_RULES) {
    if (rule.words.some(has)) {
      const typeRule = TYPE_RULES[rule.category].find((r) => r.words.some(has));
      return { category: rule.category, type: typeRule?.type ?? (rule.category === "casque" ? "integral" : null) };
    }
  }
  return null;
}
