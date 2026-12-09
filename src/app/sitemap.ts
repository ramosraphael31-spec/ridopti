import type { MetadataRoute } from "next";
import { LISTING_PAGES } from "@/lib/categories";
import { getAllProductPaths, getBrands } from "@/lib/queries/catalog";
import { siteUrl } from "@/lib/urls";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, brands] = await Promise.all([getAllProductPaths(), getBrands()]);
  return [
    { url: siteUrl("/"), changeFrequency: "hourly", priority: 1 },
    ...LISTING_PAGES.map((l) => ({ url: siteUrl(`/${l.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...brands.map((b) => ({ url: siteUrl(`/marque/${b.brandSlug}`), changeFrequency: "daily" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: siteUrl(`/${p.category}/${p.slug}`), lastModified: p.updated_at, changeFrequency: "hourly" as const, priority: 0.7 })),
    { url: siteUrl("/comment-on-classe-les-offres"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
