import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { CATEGORIES, CATEGORY_IDS, LISTING_PAGES, type Category } from "@/lib/categories";
import { getAllProductPaths, getBrandCategoryCounts, getBrands, getListing } from "@/lib/queries/catalog";
import { brandCategoryPath, BUDGETS, budgetPath, MIN_PRODUCTS_INDEXED, underBudget } from "@/lib/seo-pages";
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

  const [products, brands, brandCats, ...listings] = await Promise.all([
    getAllProductPaths(),
    getBrands(),
    getBrandCategoryCounts(),
    ...CATEGORIES.map((c) => getListing(c.id, null)),
  ]);
  // Pages générées : seulement celles qui ont assez de produits (voir lib/seo-pages.ts).
  const budgetPages = CATEGORIES.flatMap((c, i) =>
    BUDGETS[c.id].filter((b) => underBudget(listings[i], b).length >= MIN_PRODUCTS_INDEXED).map((b) => budgetPath(c.id, b)),
  );
  const brandCatPages = brandCats
    .filter((r) => r.count >= MIN_PRODUCTS_INDEXED && CATEGORY_IDS.has(r.category))
    .map((r) => brandCategoryPath(r.brandSlug, r.category as Category));
  return [
    ...editorial,
    ...LISTING_PAGES.map((l) => ({ url: siteUrl(`/${l.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...brands.map((b) => ({ url: siteUrl(`/marque/${b.brandSlug}`), changeFrequency: "daily" as const, priority: 0.6 })),
    ...brandCatPages.map((p) => ({ url: siteUrl(p), changeFrequency: "daily" as const, priority: 0.6 })),
    ...budgetPages.map((p) => ({ url: siteUrl(p), changeFrequency: "daily" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: siteUrl(`/${p.category}/${p.slug}`), lastModified: p.updated_at, changeFrequency: "hourly" as const, priority: 0.7 })),
  ];
}
