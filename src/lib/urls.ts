export function productPath(p: { category: string; slug: string }) {
  return `/${p.category}/${p.slug}`;
}

export function brandPath(brandSlug: string) {
  return `/marque/${brandSlug}`;
}

export function siteUrl(path = "/") {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}
