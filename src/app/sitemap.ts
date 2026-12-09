import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { LISTING_PAGES } from "@/lib/categories";
import { getAllProductPaths, getBrands } from "@/lib/queries/catalog";
import { isPrelaunch } from "@/lib/site";
import { siteUrl } from "@/lib/urls";

const EDITORIAL = ["/guides", "/comment-on-classe-les-offres", "/marchands", "/a-propos", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const editorial: MetadataRoute.Sitemap = [
    { url: siteUrl("/"), changeFrequency: isPrelaunch() ? "weekly" : "hourly", priority: 1 },
    ...EDITORIAL.map((p) => ({ url: siteUrl(p), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...GUIDES.map((g) => ({ url: siteUrl(`/guides/${g.slug}`), lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
  if (isPrelaunch()) return editorial;

  const [products, brands] = await Promise.all([getAllProductPaths(), getBrands()]);
  return [
    ...editorial,
    ...LISTING_PAGES.map((l) => ({ url: siteUrl(`/${l.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...brands.map((b) => ({ url: siteUrl(`/marque/${b.brandSlug}`), changeFrequency: "daily" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: siteUrl(`/${p.category}/${p.slug}`), lastModified: p.updated_at, changeFrequency: "hourly" as const, priority: 0.7 })),
  ];
}
