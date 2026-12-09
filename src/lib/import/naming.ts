import { fold } from "../text";

const CATEGORY_WORDS = [
  "casque", "casco", "helm", "integralhelm", "klapphelm", "jethelm", "blouson", "veste", "chaqueta", "jacke",
  "gants", "gant", "guantes", "handschuhe", "bottes", "botas", "stiefel", "pantalon", "pantalón", "hose",
  "dorsale", "protector espalda", "rückenprotektor", "intercom", "intercomunicador", "kommunikationssystem", "moto",
];

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Nom d'affichage de la marque : "SHARK" → "Shark", "REV'IT!" → "Rev'it", sigles courts conservés (HJC, AGV, LS2). */
export function displayBrand(brand: string): string {
  const b = brand.trim().replace(/!+$/, "");
  if (b === b.toUpperCase() && b.replace(/[^A-Z]/g, "").length > 4) {
    return b.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, p, c) => p + c.toUpperCase());
  }
  return b;
}

/**
 * Nom du modèle à partir d'un titre de flux : retire marque, catégorie, coloris et taille.
 * "Casque Shark Spartan GT Pro Carbon - Carbon Glossy - Taille XS" → "Spartan GT Pro Carbon"
 */
export function deriveModelName(title: string, brand: string | null, size: string | null, color: string | null): string {
  let s = ` ${title} `;
  if (color) {
    const re = new RegExp(`(.*)${escapeRe(color)}`, "i"); // dernière occurrence
    s = s.replace(re, "$1");
  }
  if (size) {
    s = s.replace(new RegExp(`\\b(taille|talla|size|gr\\.?|größe)\\s*:?\\s*${escapeRe(size)}\\b`, "i"), " ");
    s = s.replace(new RegExp(`[\\s-]${escapeRe(size)}\\s*$`, "i"), " ");
  }
  if (brand) {
    const variants = [brand, brand.replace(/!+$/, "")];
    for (const v of variants) s = s.replace(new RegExp(escapeRe(v), "i"), " ");
  }
  for (const w of CATEGORY_WORDS) {
    s = s.replace(new RegExp(`(^|\\s)${escapeRe(w)}(?=\\s|$)`, "gi"), " ");
  }
  s = s.replace(/\s+-\s+(?=-|\s*$)/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–|,]+|[\s\-–|,]+$/g, "");
  return s || title.trim();
}

/** Clé de regroupement de secours (titre normalisé) quand le flux ne fournit pas d'ID parent. */
export function fallbackGroupKey(normTitle: string) {
  return `t:${fold(normTitle)}`;
}
