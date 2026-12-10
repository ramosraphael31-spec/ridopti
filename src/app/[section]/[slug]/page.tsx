import type { Metadata } from "next";
import { isPrelaunch } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RankingDisclosure } from "@/components/disclosure";
import { OfferExplorer } from "@/components/offer-explorer";
import { PriceChart } from "@/components/price-chart";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { ViewBeacon } from "@/components/view-beacon";
import { categoryInfo, CATEGORY_IDS, LISTING_PAGES } from "@/lib/categories";
import { getConfig } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import { DEFAULT_MARKET } from "@/lib/market";
import { offersForMarket, rankOffers } from "@/lib/pricing/engine";
import { getAllProductPaths, getProductPage, type ProductPage } from "@/lib/queries/catalog";
import { brandPath, productPath, siteUrl } from "@/lib/urls";

async function load(params: PageProps<"/[section]/[slug]">["params"]) {
  const { section, slug } = await params;
  if (!CATEGORY_IDS.has(section)) return null;
  return getProductPage(section, slug);
}

export async function generateMetadata({ params }: PageProps<"/[section]/[slug]">): Promise<Metadata> {
  if (isPrelaunch()) return {};
  const data = await load(params);
  if (!data) return { title: "Produit introuvable" };
  const { product: p } = data;
  const name = `${p.brand} ${p.model}`;
  const price = p.minTotalCents !== null ? formatPrice(p.minTotalCents) : null;
  return {
    title: `${name} au meilleur prix`,
    description: price
      ? `${name} dès ${price} livré. Prix comparés chez ${p.merchantCount} marchand${p.merchantCount > 1 ? "s" : ""}, taille par taille, frais de port compris.`
      : `${name} : comparez les prix des marchands moto, taille par taille, frais de port compris.`,
    alternates: { canonical: productPath(p) },
    openGraph: { title: `${name} au meilleur prix${price ? ` : ${price}` : ""}`, images: p.imageUrl ? [p.imageUrl] : undefined },
  };
}

/**
 * Fiches connues au build : prérendues. Les autres sont rendues à la première visite puis mises en cache.
 * generateStaticParams ne peut pas être vide avec Cache Components : fiche de repli si base vide.
 */
export async function generateStaticParams() {
  if (isPrelaunch()) return [{ section: "casque", slug: "__aucun-produit__" }];
  const paths = await getAllProductPaths();
  return paths.length ? paths.map((r) => ({ section: r.category, slug: r.slug })) : [{ section: "casque", slug: "__aucun-produit__" }];
}

/**
 * Lecture de la fiche HORS Suspense : une URL inconnue appelle notFound() avant le début du
 * streaming et renvoie un vrai 404 (pas une « soft 404 » 200 + noindex). La lecture est en cache.
 */
export default async function ProductRoute({ params }: PageProps<"/[section]/[slug]">) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  const data = await load(params);
  if (!data) notFound();
  return <ProductContent data={data} />;
}

function ProductContent({ data }: { data: ProductPage }) {
  const { product: p, offers, history, related, generatedAt } = data;
  const staleHours = getConfig().OFFER_STALE_HOURS;
  const name = `${p.brand} ${p.model}`;
  const cat = categoryInfo(p.category);
  const listing = LISTING_PAGES.find((l) => l.category === p.category && l.type === p.type) ?? LISTING_PAGES.find((l) => l.category === p.category && !l.type);

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <ViewBeacon productId={p.id} />
      <JsonLd data={data} />
      <nav aria-label="Fil d'Ariane" className="mb-3 text-sm text-asphalt-400">
        <Link href="/" className="hover:text-asphalt-100">Accueil</Link>
        {listing && (
          <>
            {" / "}
            <Link href={`/${listing.slug}`} className="hover:text-asphalt-100">{listing.h1.replace(" au meilleur prix", "")}</Link>
          </>
        )}
        {" / "}
        <Link href={brandPath(p.brandSlug)} className="hover:text-asphalt-100">{p.brand}</Link>
      </nav>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
        <div className="space-y-3">
          <header className="space-y-1 lg:hidden">
            <Title p={p} name={name} />
          </header>
          <ProductImage src={p.imageUrl} alt={name} category={p.category} compactOnMobile />
          <ul className="flex flex-wrap gap-2 text-xs text-asphalt-300">
            {cat && <li className="rounded-full bg-asphalt-850 px-2.5 py-1">{cat.label}</li>}
            {p.homologation && <li className="rounded-full bg-asphalt-850 px-2.5 py-1">Homologation {p.homologation}</li>}
            <li className="rounded-full bg-asphalt-850 px-2.5 py-1">{p.merchantCount} marchand{p.merchantCount > 1 ? "s" : ""}</li>
          </ul>
        </div>

        <div className="space-y-5">
          <header className="hidden space-y-1 lg:block">
            <Title p={p} name={name} />
          </header>
          <OfferExplorer offers={offers} sizes={p.sizes} generatedAt={generatedAt} staleHours={staleHours} productName={name} />
          <RankingDisclosure />
        </div>
      </div>

      <section className="mt-8 space-y-3" aria-labelledby="hist">
        <h2 id="hist" className="font-display text-2xl font-bold uppercase">Historique du prix</h2>
        <div className="rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4">
          <PriceChart points={history} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-8 space-y-3" aria-labelledby="related">
          <h2 id="related" className="font-display text-2xl font-bold uppercase">À comparer aussi</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Title({ p, name }: { p: ProductPage["product"]; name: string }) {
  return (
    <>
      <p className="text-sm uppercase tracking-wide text-asphalt-400">
        <Link href={brandPath(p.brandSlug)} className="hover:text-asphalt-100">{p.brand}</Link>
      </p>
      <h1 className="font-display text-3xl font-extrabold uppercase leading-none break-words sm:text-4xl">
        {name} <span className="block text-lg text-asphalt-400 sm:inline sm:text-4xl">au meilleur prix</span>
      </h1>
    </>
  );
}

/** Schema.org Product + AggregateOffer, calculé sur les offres réellement affichées. */
function JsonLd({ data }: { data: ProductPage }) {
  const { product: p, offers, generatedAt } = data;
  // ridopti.fr : les données structurées décrivent les offres livrables en France.
  const ranked = rankOffers(offersForMarket(offers, DEFAULT_MARKET), new Date(generatedAt), getConfig().OFFER_STALE_HOURS).filter(
    (r) => r.bucket !== "stale",
  );
  const eligible = ranked.filter((r) => r.bucket === "eligible");
  const pool = eligible.length ? eligible : ranked;
  if (!pool.length) return null;
  const totals = pool.map((r) => r.totalCents);
  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.model}`,
    brand: { "@type": "Brand", name: p.brand },
    image: p.imageUrl ?? undefined,
    url: siteUrl(productPath(p)),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: (Math.min(...totals) / 100).toFixed(2),
      highPrice: (Math.max(...totals) / 100).toFixed(2),
      offerCount: new Set(pool.map((r) => r.offer.merchantId)).size,
      availability: eligible.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  // JSON.stringify n'échappe pas "<" : on le fait pour éviter toute injection de balise.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}
