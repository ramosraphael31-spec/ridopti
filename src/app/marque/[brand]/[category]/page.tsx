import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RankingDisclosure } from "@/components/disclosure";
import { ListingExplorer } from "@/components/listing-explorer";
import { CATEGORIES } from "@/lib/categories";
import { formatPrice } from "@/lib/money";
import { getBrandCategoryCounts, getBrandProducts } from "@/lib/queries/catalog";
import { BUDGETS, budgetPath, categoryFromListingSlug, MIN_PRODUCTS_INDEXED } from "@/lib/seo-pages";
import { isPrelaunch } from "@/lib/site";
import { brandPath } from "@/lib/urls";

type Props = PageProps<"/marque/[brand]/[category]">;

async function load(params: Props["params"]) {
  const { brand, category } = await params;
  const cat = categoryFromListingSlug(category);
  if (!cat) return null;
  const products = (await getBrandProducts(brand)).filter((p) => p.category === cat.id);
  if (!products.length) return null;
  return { cat, products, name: products[0].brand, brandSlug: brand };
}

export async function generateStaticParams() {
  if (isPrelaunch()) return [{ brand: "shark", category: "casques-moto" }];
  const rows = await getBrandCategoryCounts();
  const params = rows
    .filter((r) => r.count >= MIN_PRODUCTS_INDEXED)
    .map((r) => ({ brand: r.brandSlug, category: CATEGORIES.find((c) => c.id === r.category)?.listing ?? "" }))
    .filter((p) => p.category);
  return params.length ? params : [{ brand: "shark", category: "casques-moto" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (isPrelaunch()) return {};
  const data = await load(params);
  if (!data) return { title: "Page introuvable" };
  const { cat, products, name } = data;
  const min = products.find((p) => p.minTotalCents !== null)?.minTotalCents;
  const { category } = await params;
  return {
    title: `${cat.plural} ${name} au meilleur prix`,
    description: `${products.length} ${cat.plural.toLowerCase()} ${name} comparés chez les marchands moto${min ? `, dès ${formatPrice(min)} livré` : ""}. Prix total frais de port compris, taille par taille.`,
    alternates: { canonical: `/marque/${data.brandSlug}/${category}` },
    // Trop peu de modèles : page utile au visiteur, mais pas assez riche pour l'index Google.
    robots: products.length < MIN_PRODUCTS_INDEXED ? { index: false, follow: true } : undefined,
  };
}

/** Vérification hors Suspense : une combinaison inconnue renvoie un vrai 404. */
export default async function BrandCategoryPage({ params }: Props) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  const data = await load(params);
  if (!data) notFound();
  const { cat, products, name, brandSlug } = data;
  const priced = products.filter((p) => p.minTotalCents !== null);
  const min = priced[0]?.minTotalCents ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-asphalt-400">
        <Link href="/" className="hover:text-asphalt-100">Accueil</Link>
        {" / "}
        <Link href={brandPath(brandSlug)} className="hover:text-asphalt-100">{name}</Link>
        {" / "}
        <Link href={`/${cat.listing}`} className="hover:text-asphalt-100">{cat.plural}</Link>
      </nav>
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl">
          {cat.plural} {name} au meilleur prix
        </h1>
        <p className="text-asphalt-300">
          {products.length} modèle{products.length > 1 ? "s" : ""} {name} comparé{products.length > 1 ? "s" : ""} chez les marchands moto
          {min !== null ? <>, à partir de <strong className="text-asphalt-100">{formatPrice(min)}</strong> livré</> : null}. Classement par
          prix total, frais de port compris.
        </p>
        <nav aria-label="Par budget" className="no-scrollbar flex gap-2 overflow-x-auto">
          {BUDGETS[cat.id].map((b) => (
            <Link key={b} href={budgetPath(cat.id, b)} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
              {cat.plural} à moins de {b}&nbsp;€
            </Link>
          ))}
        </nav>
      </header>
      <RankingDisclosure />
      <ListingExplorer products={products} showHomologation={cat.id === "casque"} />
    </div>
  );
}
