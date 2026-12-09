import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RankingDisclosure } from "@/components/disclosure";
import { ListingExplorer } from "@/components/listing-explorer";
import { findListing, LISTING_PAGES } from "@/lib/categories";
import { formatPrice } from "@/lib/money";
import { getListing } from "@/lib/queries/catalog";

export function generateStaticParams() {
  return LISTING_PAGES.map((l) => ({ section: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[section]">): Promise<Metadata> {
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

export default function ListingPage(props: PageProps<"/[section]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-asphalt-400">Chargement…</div>}>
      <Listing {...props} />
    </Suspense>
  );
}

async function Listing({ params }: PageProps<"/[section]">) {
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
