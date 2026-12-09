import { randomBytes } from "node:crypto";

/**
 * Sub-ID / clickref : identifiant aléatoire transmis à la plateforme d'affiliation,
 * renvoyé dans les transactions → relie une commission à un clic. Ne contient aucune donnée personnelle.
 * "r" + 16 caractères hexadécimaux (les plateformes limitent souvent à ~50 caractères alphanumériques).
 */
export function newSubId(): string {
  return `r${randomBytes(8).toString("hex")}`;
}

/** Ajoute le sub-ID au lien affilié si le marchand / la plateforme le permet. */
export function withSubId(affiliateUrl: string, param: string | null | undefined, subId: string): string {
  if (!param) return affiliateUrl;
  try {
    const url = new URL(affiliateUrl);
    url.searchParams.set(param, subId);
    return url.toString();
  } catch {
    return affiliateUrl;
  }
}

/** Catégorie d'appareil grossière depuis le User-Agent (on ne stocke pas le UA lui-même). */
export function deviceFromUserAgent(ua: string | null): "mobile" | "tablet" | "desktop" | "unknown" {
  if (!ua) return "unknown";
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

/** Robots / prévisualisations de liens : on redirige mais on ne compte pas le clic. */
export function isBot(ua: string | null): boolean {
  if (!ua) return true;
  return /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|curl|wget/i.test(ua);
}

/** Domaine du référent uniquement (pas d'URL complète). */
export function referrerHost(ref: string | null): string | null {
  if (!ref) return null;
  try {
    return new URL(ref).hostname.slice(0, 100);
  } catch {
    return null;
  }
}

/** Valeur UTM bornée, caractères sûrs. */
export function cleanParam(v: string | null): string | null {
  if (!v) return null;
  const s = v.replace(/[^\w.\-+ ]/g, "").slice(0, 80);
  return s || null;
}
