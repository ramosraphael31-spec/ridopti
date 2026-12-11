import type { Metadata } from "next";
import { isPrelaunch } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { brandCategoryPath } from "@/lib/seo-pages";
import { RankingDisclosure } from "@/components/disclosure";
import { ListingExplorer } from "@/components/listing-explorer";
import { getBrandProducts, getBrands } from "@/lib/queries/catalog";

export async function generateStaticParams() {
  if (isPrelaunch()) return [{ brand: "shark" }];
  const brands = await getBrands();
  // generateStaticParams ne peut pas être vide avec Cache Components : marque de repli si base vide.
  return brands.length ? brands.map((b) => ({ brand: b.brandSlug })) : [{ brand: "shark" }];
}

export async function generateMetadata({ params }: PageProps<"/marque/[brand]">): Promise<Metadata> {
  if (isPrelaunch()) return {};
  const { brand } = await params;
  const products = await getBrandProducts(brand);
  if (!products.length) return { title: "Marque introuvable" };
  const name = products[0].brand;
  return {
    title: `${name} : tous les équipements au meilleur prix`,
    description: `${products.length} équipements ${name} comparés chez les marchands moto, prix total livré, taille par taille.`,
    alternates: { canonical: `/marque/${brand}` },
  };
}

/** Vérification hors Suspense : une marque inconnue renvoie un vrai 404. */
export default async function BrandPage({ params }: PageProps<"/marque/[brand]">) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  const { brand } = await params;
  const products = await getBrandProducts(brand);
  if (!products.length) notFound();
  const name = products[0].brand;
  const categories = CATEGORIES.filter((c) => products.some((p) => p.category === c.id));
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <header>
        <p className="text-sm uppercase tracking-wide text-asphalt-400">Marque</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">{name}</h1>
        <p className="text-asphalt-300">
          {products.length} équipement{products.length > 1 ? "s" : ""} {name} comparé{products.length > 1 ? "s" : ""}, prix total livré.
        </p>
        {categories.length > 1 && (
          <nav aria-label="Par catégorie" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {categories.map((c) => (
              <Link key={c.id} href={brandCategoryPath(brand, c.id)} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
                {c.plural} {name}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <RankingDisclosure />
      <ListingExplorer products={products} showHomologation />
    </div>
  );
}
