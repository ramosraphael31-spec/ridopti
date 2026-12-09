/**
 * Similarité entre deux titres normalisés (tokens séparés par des espaces).
 * Combine :
 *  - Dice sur les ensembles de tokens (robuste à l'ordre des mots),
 *  - Dice sur les bigrammes de caractères (robuste aux petites fautes : "spartan" / "spartn").
 * Les tokens contenant des chiffres (références de modèle : "rf1400", "z8", "gt") pèsent plus :
 * deux modèles d'une même marque se distinguent souvent par eux.
 */
export function titleSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ta = a.split(" ").filter(Boolean);
  const tb = b.split(" ").filter(Boolean);
  const tokenScore = weightedTokenDice(ta, tb);
  const charScore = bigramDice(ta.join(""), tb.join(""));
  const score = 0.65 * tokenScore + 0.35 * charScore;
  // Pénalité : si les nombres des deux titres n'ont rien en commun ("i71" / "i100", "K6" / "K1"),
  // ce n'est probablement pas le même modèle. On compare les nombres seuls pour rester tolérant
  // à l'écriture ("EXO-R1" / "EXOR1").
  const numA = new Set(a.match(/\d+/g) ?? []);
  const numB = new Set(b.match(/\d+/g) ?? []);
  if (numA.size && numB.size && ![...numA].some((n) => numB.has(n))) return score * 0.6;
  return score;
}

function hasDigit(t: string) {
  return /\d/.test(t);
}

function weight(t: string) {
  return hasDigit(t) ? 2 : 1;
}

function weightedTokenDice(a: string[], b: string[]): number {
  const setB = new Set(b);
  let inter = 0;
  for (const t of new Set(a)) if (setB.has(t)) inter += weight(t);
  const total = [...new Set(a)].reduce((s, t) => s + weight(t), 0) + [...setB].reduce((s, t) => s + weight(t), 0);
  return total === 0 ? 0 : (2 * inter) / total;
}

function bigrams(s: string): Map<string, number> {
  const m = new Map<string, number>();
  for (let i = 0; i < s.length - 1; i++) {
    const g = s.slice(i, i + 2);
    m.set(g, (m.get(g) ?? 0) + 1);
  }
  return m;
}

export function bigramDice(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const ga = bigrams(a);
  const gb = bigrams(b);
  let inter = 0;
  for (const [g, n] of ga) inter += Math.min(n, gb.get(g) ?? 0);
  return (2 * inter) / (a.length - 1 + (b.length - 1));
}
