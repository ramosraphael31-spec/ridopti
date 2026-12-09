/**
 * Parse un prix de flux en centimes. Gère "129.99", "129,99", "1 299,00 €", "EUR 129.99".
 * Retourne null si absent ou illisible.
 */
export function parsePriceToCents(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === "number") return Number.isFinite(input) ? Math.round(input * 100) : null;
  let s = input.trim().replace(/[^\d.,-]/g, "");
  if (s === "" || s === "-") return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    // Le dernier séparateur est le séparateur décimal.
    if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
  } else if (lastComma > -1) {
    s = s.replace(",", ".");
  }
  const n = Number.parseFloat(s);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

const formatters = new Map<string, Intl.NumberFormat>();

export function formatPrice(cents: number, currency = "EUR"): string {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("fr-FR", { style: "currency", currency, minimumFractionDigits: 2 });
    formatters.set(currency, f);
  }
  return f.format(cents / 100);
}

/** Version courte pour les badges : "249 €" si pas de centimes. */
export function formatPriceShort(cents: number): string {
  if (cents % 100 === 0) return `${(cents / 100).toLocaleString("fr-FR")} €`;
  return formatPrice(cents);
}
