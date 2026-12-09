import { fold, slugify } from "../text";

/**
 * Normalise un EAN/GTIN : chiffres uniquement, GTIN-8/12/13/14 acceptés,
 * ramené sur 13 chiffres (GTIN-12 UPC → zéro en tête, GTIN-14 avec indicateur 0 → 13).
 * Retourne null si la clé de contrôle est fausse : un EAN invalide ne doit jamais matcher.
 */
export function normalizeEan(input: string | null | undefined): string | null {
  if (!input) return null;
  let digits = String(input).trim();
  // Certains flux exportent l'EAN en notation scientifique (Excel) : inutilisable.
  if (/e\+/i.test(digits)) return null;
  digits = digits.replace(/\D/g, "");
  if (![8, 12, 13, 14].includes(digits.length)) return null;
  if (!/[1-9]/.test(digits)) return null;
  if (!isValidGtinChecksum(digits)) return null;
  if (digits.length === 12) digits = `0${digits}`;
  if (digits.length === 14) {
    if (!digits.startsWith("0")) return digits; // GTIN-14 avec indicateur logistique : garder tel quel
    digits = digits.slice(1);
  }
  return digits;
}

export function isValidGtinChecksum(digits: string): boolean {
  const body = digits.slice(0, -1);
  const check = Number(digits.at(-1));
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    // Poids 3 / 1 en partant de la droite.
    const weight = (body.length - i) % 2 === 1 ? 3 : 1;
    sum += Number(body[i]) * weight;
  }
  return (10 - (sum % 10)) % 10 === check;
}

/** Référence fabricant : majuscules, alphanumérique seulement ("HE-1234 KMA" → "HE1234KMA"). */
export function normalizeMpn(input: string | null | undefined): string | null {
  if (!input) return null;
  const s = fold(String(input)).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (s.length < 3) return null;
  // Valeurs bidon fréquentes dans les flux.
  if (/^(NA|NONE|NULL|0+|UNKNOWN|NC)$/.test(s)) return null;
  return s;
}

const BRAND_ALIASES: Record<string, string> = {
  "rev-it": "revit",
  "rev-it-": "revit",
  "revit": "revit",
  "alpinestar": "alpinestars",
  "alpine-stars": "alpinestars",
  "hjc-helmets": "hjc",
  "shark-helmets": "shark",
  "scorpion-exo": "scorpion",
  "x-lite": "x-lite",
  "ls-2": "ls2",
  "dainese-d-air": "dainese",
};

/** Marque normalisée sous forme de slug, avec alias connus. */
export function normalizeBrand(input: string | null | undefined): string | null {
  if (!input) return null;
  const slug = slugify(input);
  if (!slug) return null;
  return BRAND_ALIASES[slug] ?? slug;
}

const SIZE_TOKENS = new Set([
  "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "2xl", "3xl", "4xl", "5xl", "2xs", "3xs",
  "taille", "size", "talla", "grosse", "gr",
]);

const STOP_WORDS = new Set([
  // FR
  "casque", "moto", "integral", "blouson", "veste", "gants", "gant", "bottes", "botte", "pantalon",
  "homme", "femme", "mixte", "de", "du", "la", "le", "les", "et", "en", "pour", "avec", "coloris",
  "couleur", "dorsale", "protection", "intercom", "kit", "textile", "cuir", "ete", "hiver",
  // EN / ES / DE
  "helmet", "motorcycle", "jacket", "gloves", "boots", "pants", "men", "women", "with", "and", "the",
  "casco", "chaqueta", "guantes", "botas", "hombre", "mujer", "con", "y",
  "helm", "integralhelm", "jacke", "handschuhe", "stiefel", "herren", "damen", "mit", "und", "motorrad",
]);

/**
 * Tokens significatifs d'un titre : sans accents, sans mots vides.
 * - `removePhrases` (taille, coloris) sont retirés en tant que SÉQUENCE complète, à leur dernière
 *   occurrence : "Spartan GT Pro Carbon - Carbon Glossy" garde "carbon" (nom du modèle).
 * - Un nombre isolé est recollé au mot précédent : "NXR 2" = "NXR2", "RPHA 71" = "RPHA71".
 */
export function titleTokens(title: string, removePhrases: string[] = []): string[] {
  let tokens = tokenize(title);
  for (const phrase of removePhrases) {
    const p = tokenize(phrase);
    if (!p.length) continue;
    for (let i = tokens.length - p.length; i >= 0; i--) {
      if (p.every((t, j) => tokens[i + j] === t)) {
        tokens = [...tokens.slice(0, i), ...tokens.slice(i + p.length)];
        break;
      }
    }
  }
  const merged: string[] = [];
  for (const t of tokens) {
    const prev = merged.at(-1);
    if (/^\d{1,3}$/.test(t) && prev && /[a-z]$/.test(prev) && !STOP_WORDS.has(prev)) merged[merged.length - 1] = prev + t;
    else merged.push(t);
  }
  return merged
    .filter((t) => !STOP_WORDS.has(t) && !SIZE_TOKENS.has(t))
    .filter((t, i, arr) => arr.indexOf(t) === i);
}

function tokenize(s: string) {
  return fold(s)
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean);
}

/** Titre normalisé stocké sur le produit (sert à la similarité). */
export function normalizeTitle(brand: string | null, title: string, size?: string | null, color?: string | null) {
  const remove = [color, size ? `taille ${size}` : null, size ? `gr ${size}` : null, size ? `talla ${size}` : null, size].filter(
    (x): x is string => !!x,
  );
  const tokens = titleTokens(title, remove);
  const b = normalizeBrand(brand);
  const withBrand = b ? [b, ...tokens.filter((t) => t !== b)] : tokens;
  return withBrand.join(" ");
}

/** Nettoie la taille pour l'affichage et la comparaison ("Taille M" → "M", "xl" → "XL"). */
export function normalizeSize(input: string | null | undefined): string | null {
  if (!input) return null;
  const s = String(input)
    .trim()
    .replace(/^(taille|size|talla|grö(ss|ß)e|gr\.?)\s*:?\s*/i, "")
    .toUpperCase()
    .replace(/\s+/g, "");
  if (!s) return null;
  const map: Record<string, string> = { "2XL": "XXL", "3XL": "XXXL", "2XS": "XXS" };
  return map[s] ?? s;
}
