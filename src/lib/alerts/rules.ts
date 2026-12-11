import { isMarket } from "../market";
import { parsePriceToCents } from "../money";

export const MAX_ALERTS_PER_EMAIL = 20;
/** Pas plus d'un email par alerte et par 20 h, même si le prix baisse plusieurs fois. */
export const MIN_HOURS_BETWEEN_EMAILS = 20;

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254) return null;
  // Volontairement simple : la vraie vérification est le clic de confirmation.
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

export type AlertInput = { email: string; productId: string; size: string | null; market: string; targetCents: number };

export function parseAlertForm(form: FormData): { ok: true; value: AlertInput } | { ok: false; error: string } {
  const email = normalizeEmail(form.get("email"));
  if (!email) return { ok: false, error: "Adresse email invalide." };
  const productId = String(form.get("productId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(productId)) return { ok: false, error: "Produit inconnu." };
  const sizeRaw = String(form.get("size") ?? "").trim();
  const size = sizeRaw === "" ? null : sizeRaw.slice(0, 20);
  const market = String(form.get("market") ?? "FR");
  if (!isMarket(market)) return { ok: false, error: "Pays inconnu." };
  const targetCents = parsePriceToCents(String(form.get("target") ?? ""));
  if (targetCents === null || targetCents < 100 || targetCents > 1_000_000) return { ok: false, error: "Indiquez un prix cible entre 1 € et 10 000 €." };
  if (form.get("consent") !== "on") return { ok: false, error: "Cochez la case pour recevoir l'alerte." };
  return { ok: true, value: { email, productId, size, market, targetCents } };
}

/**
 * Faut-il envoyer un email pour cette alerte ?
 * - le meilleur prix total livré (taille et pays de l'alerte) est sous le prix cible ;
 * - et il est plus bas que lors du dernier email (on ne répète pas le même prix) ;
 * - et le dernier email date d'au moins MIN_HOURS_BETWEEN_EMAILS.
 */
export function shouldNotify(
  alert: { targetCents: number; lastNotifiedAt: Date | null; lastNotifiedTotalCents: number | null },
  bestTotalCents: number | null,
  now: Date,
): boolean {
  if (bestTotalCents === null || bestTotalCents > alert.targetCents) return false;
  if (alert.lastNotifiedTotalCents !== null && bestTotalCents >= alert.lastNotifiedTotalCents) return false;
  if (alert.lastNotifiedAt && now.getTime() - alert.lastNotifiedAt.getTime() < MIN_HOURS_BETWEEN_EMAILS * 3_600_000) return false;
  return true;
}
