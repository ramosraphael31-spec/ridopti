import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RankingDisclosure } from "@/components/disclosure";
import { ListingExplorer } from "@/components/listing-explorer";
import { getBrandProducts, getBrands } from "@/lib/queries/catalog";

export async function generateStaticParams() {
  const brands = await getBrands();
  // generateStaticParams ne peut pas être vide avec Cache Components : marque de repli si base vide.
  return brands.length ? brands.map((b) => ({ brand: b.brandSlug })) : [{ brand: "shark" }];
}

export async function generateMetadata({ params }: PageProps<"/marque/[brand]">): Promise<Metadata> {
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

export default function BrandPage(props: PageProps<"/marque/[brand]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-asphalt-400">Chargement…</div>}>
      <Brand {...props} />
    </Suspense>
  );
}

async function Brand({ params }: PageProps<"/marque/[brand]">) {
  const { brand } = await params;
  const products = await getBrandProducts(brand);
  if (!products.length) notFound();
  const name = products[0].brand;
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <header>
        <p className="text-sm uppercase tracking-wide text-asphalt-400">Marque</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">{name}</h1>
        <p className="text-asphalt-300">
          {products.length} équipement{products.length > 1 ? "s" : ""} {name} comparé{products.length > 1 ? "s" : ""}, prix total livré.
        </p>
      </header>
      <RankingDisclosure />
      <ListingExplorer products={products} showHomologation />
    </div>
  );
}
