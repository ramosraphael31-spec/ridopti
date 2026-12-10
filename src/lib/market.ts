import { MARKETS, type Market, type ShippingRate } from "./feeds/types";
import { parsePriceToCents } from "./money";

export const MARKET_LABELS: Record<Market, { name: string; flag: string; in: string }> = {
  FR: { name: "France", flag: "🇫🇷", in: "en France" },
  BE: { name: "Belgique", flag: "🇧🇪", in: "en Belgique" },
  CH: { name: "Suisse", flag: "🇨🇭", in: "en Suisse" },
  ES: { name: "Espagne", flag: "🇪🇸", in: "en Espagne" },
  DE: { name: "Allemagne", flag: "🇩🇪", in: "en Allemagne" },
  IT: { name: "Italie", flag: "🇮🇹", in: "en Italie" },
};

/** Le site est en français et sur ridopti.fr : la France est le pays par défaut. */
export const DEFAULT_MARKET: Market = "FR";

const STORAGE_KEY = "ridopti-market";
const EVENT = "ridopti-market-change";

export function isMarket(v: unknown): v is Market {
  return typeof v === "string" && (MARKETS as readonly string[]).includes(v);
}

export function readStoredMarket(): Market {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isMarket(v) ? v : DEFAULT_MARKET;
  } catch {
    return DEFAULT_MARKET;
  }
}

export function storeMarket(m: Market) {
  try {
    window.localStorage.setItem(STORAGE_KEY, m);
  } catch {
    // stockage indisponible (navigation privée stricte) : le choix vaut pour la page seulement
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeMarket(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Zones de livraison saisies dans l'admin, une ligne par pays :
 *   « BE 9,90 100 » = livre en Belgique, 9,90 € de port, offert dès 100 €
 *   « BE 9,90 »     = sans seuil de gratuité
 *   « BE 0 »        = port toujours offert
 * Renvoie null si une ligne est illisible (l'admin affiche alors une erreur).
 */
export function parseShippingZones(
  text: string,
  merchantCountry: string,
): { shipsTo: string[]; shippingRates: Record<string, ShippingRate> } | null {
  const shipsTo: string[] = [];
  const shippingRates: Record<string, ShippingRate> = {};
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) continue;
    const [code, flat, free] = parts;
    const country = code.toUpperCase();
    if (!isMarket(country) || country === merchantCountry || parts.length > 3) return null;
    const flatCents = parsePriceToCents(flat ?? null);
    const freeThresholdCents = free === undefined ? null : parsePriceToCents(free);
    if (flatCents === null || flatCents < 0 || (free !== undefined && freeThresholdCents === null)) return null;
    if (!shipsTo.includes(country)) shipsTo.push(country);
    shippingRates[country] = { flatCents, freeThresholdCents };
  }
  return { shipsTo, shippingRates };
}

export function formatShippingZones(rates: Record<string, ShippingRate> | null | undefined): string {
  const euros = (c: number) => (c / 100).toFixed(2).replace(".", ",");
  return Object.entries(rates ?? {})
    .map(([country, r]) => [country, r.flatCents == null ? "" : euros(r.flatCents), r.freeThresholdCents == null ? "" : euros(r.freeThresholdCents)].join(" ").trim())
    .join("\n");
}
