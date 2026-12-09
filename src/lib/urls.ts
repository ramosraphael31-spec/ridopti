export function productPath(p: { category: string; slug: string }) {
  return `/${p.category}/${p.slug}`;
}

export function brandPath(brandSlug: string) {
  return `/marque/${brandSlug}`;
}

/** Domaine officiel du site. */
export const CANONICAL_ORIGIN = "https://ridopti.fr";

/**
 * URL publique du site : NEXT_PUBLIC_SITE_URL si défini, sinon ridopti.fr en production Vercel,
 * sinon l'URL Vercel du déploiement (préversions), sinon localhost en développement.
 */
export function siteBaseUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit;
  if (process.env.VERCEL_ENV === "production") return CANONICAL_ORIGIN;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function siteUrl(path = "/") {
  return new URL(path, siteBaseUrl()).toString();
}
