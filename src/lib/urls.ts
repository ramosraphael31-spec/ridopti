export function productPath(p: { category: string; slug: string }) {
  return `/${p.category}/${p.slug}`;
}

export function brandPath(brandSlug: string) {
  return `/marque/${brandSlug}`;
}

/**
 * URL publique du site : NEXT_PUBLIC_SITE_URL si défini (ton domaine), sinon l'URL de
 * production fournie automatiquement par Vercel, sinon localhost en développement.
 */
export function siteBaseUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function siteUrl(path = "/") {
  return new URL(path, siteBaseUrl()).toString();
}
