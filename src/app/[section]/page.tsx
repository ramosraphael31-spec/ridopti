import type { Metadata } from "next";
import { isPrelaunch } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RankingDisclosure } from "@/components/disclosure";
import { ListingExplorer } from "@/components/listing-explorer";
import { findListing, LISTING_PAGES } from "@/lib/categories";
import { formatPrice } from "@/lib/money";
import { getListing } from "@/lib/queries/catalog";
import { BUDGETS, budgetPath } from "@/lib/seo-pages";

export function generateStaticParams() {
  if (isPrelaunch()) return [{ section: LISTING_PAGES[0].slug }];
  return LISTING_PAGES.map((l) => ({ section: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
  if (isPrelaunch()) return {};
  const { section } = await params;
  const listing = findListing(section);
  if (!listing) return {};
  const products = await getListing(listing.category, listing.type ?? null);
  const min = products.find((p) => p.minTotalCents !== null)?.minTotalCents;
  return {
    title: listing.h1,
    description: `${listing.intro}${min ? ` À partir de ${formatPrice(min)} livré.` : ""} ${products.length} modèles comparés.`,
    alternates: { canonical: `/${listing.slug}` },
  };
}

/** Vérification hors Suspense : une catégorie inconnue renvoie un vrai 404. */
export default async function ListingPage({ params }: PageProps<"/[section]">) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  const { section } = await params;
  const listing = findListing(section);
  if (!listing) notFound();
  const products = await getListing(listing.category, listing.type ?? null);
  const siblings = LISTING_PAGES.filter((l) => l.category === listing.category && l.slug !== listing.slug);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl">{listing.h1}</h1>
        <p className="text-asphalt-300">{listing.intro}</p>
        {!listing.type && (
          <nav aria-label="Par budget" className="no-scrollbar flex gap-2 overflow-x-auto">
            {BUDGETS[listing.category].map((b) => (
              <Link key={b} href={budgetPath(listing.category, b)} className="shrink-0 rounded-full border border-asphalt-700 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
                Moins de {b}&nbsp;€
              </Link>
            ))}
          </nav>
        )}
        {siblings.length > 0 && (
          <nav aria-label="Sous-catégories" className="no-scrollbar flex gap-2 overflow-x-auto">
            {siblings.map((s) => (
              <Link key={s.slug} href={`/${s.slug}`} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
                {s.h1.replace(" au meilleur prix", "")}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <RankingDisclosure />
      {products.length ? (
        <ListingExplorer products={products} showHomologation={listing.category === "casque"} />
      ) : (
        <p className="text-asphalt-400">Aucun produit pour l&apos;instant dans cette catégorie.</p>
      )}
    </div>
  );
}
