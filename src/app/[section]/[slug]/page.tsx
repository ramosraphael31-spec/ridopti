import type { Metadata } from "next";
import { isPrelaunch } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RankingDisclosure } from "@/components/disclosure";
import { PriceAlertForm } from "@/components/email-forms";
import { OfferExplorer } from "@/components/offer-explorer";
import { PriceChart } from "@/components/price-chart";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { ViewBeacon } from "@/components/view-beacon";
import { ListingExplorer } from "@/components/listing-explorer";
import { CATEGORIES, categoryInfo, CATEGORY_IDS, LISTING_PAGES } from "@/lib/categories";
import { getConfig } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import { DEFAULT_MARKET } from "@/lib/market";
import { MARKETS } from "@/lib/feeds/types";
import { MARKET_LABELS } from "@/lib/market";
import { bestByMarket, offersForMarket, rankOffers } from "@/lib/pricing/engine";
import { getAllProductPaths, getListing, getProductPage, type ProductPage } from "@/lib/queries/catalog";
import { BUDGETS, budgetPath, budgetSlug, categoryFromListingSlug, MIN_PRODUCTS_INDEXED, parseBudget, underBudget } from "@/lib/seo-pages";
import { brandPath, productPath, siteUrl } from "@/lib/urls";

async function load(params: PageProps<"/[section]/[slug]">["params"]) {
  const { section, slug } = await params;
  if (!CATEGORY_IDS.has(section)) return null;
  return getProductPage(section, slug);
}

/** /casques-moto/moins-de-200-euros : page budget (même route que les fiches, préfixe différent). */
async function loadBudget(params: PageProps<"/[section]/[slug]">["params"]) {
  const { section, slug } = await params;
  const cat = categoryFromListingSlug(section);
  if (!cat) return null;
  const euros = parseBudget(cat.id, slug);
  if (euros === null) return null;
  const products = underBudget(await getListing(cat.id, null), euros);
  return { cat, euros, products };
}

export async function generateMetadata({ params }: PageProps<"/[section]/[slug]">): Promise<Metadata> {
  if (isPrelaunch()) return {};
  const budget = await loadBudget(params);
  if (budget) return budgetMetadata(budget);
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
  const budgets = CATEGORIES.flatMap((c) => BUDGETS[c.id].map((b) => ({ section: c.listing, slug: budgetSlug(b) })));
  return [...paths.map((r) => ({ section: r.category, slug: r.slug })), ...budgets];
}

/**
 * Lecture de la fiche HORS Suspense : une URL inconnue appelle notFound() avant le début du
 * streaming et renvoie un vrai 404 (pas une « soft 404 » 200 + noindex). La lecture est en cache.
 */
export default async function ProductRoute({ params }: PageProps<"/[section]/[slug]">) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  const budget = await loadBudget(params);
  if (budget) return <BudgetContent {...budget} />;
  const data = await load(params);
  if (!data) notFound();
  return <ProductContent data={data} />;
}

type Budget = NonNullable<Awaited<ReturnType<typeof loadBudget>>>;

function budgetMetadata({ cat, euros, products }: Budget): Metadata {
  const title = `${cat.plural} moto à moins de ${euros} € livrés`;
  return {
    title,
    description: `${products.length} ${cat.plural.toLowerCase()} à moins de ${euros} €, frais de port compris, classés du moins cher au plus cher. Prix vérifiés chez les marchands moto.`,
    alternates: { canonical: budgetPath(cat.id, euros) },
    robots: products.length < MIN_PRODUCTS_INDEXED ? { index: false, follow: true } : undefined,
  };
}

function BudgetContent({ cat, euros, products }: Budget) {
  const others = BUDGETS[cat.id].filter((b) => b !== euros);
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-asphalt-400">
        <Link href="/" className="hover:text-asphalt-100">Accueil</Link>
        {" / "}
        <Link href={`/${cat.listing}`} className="hover:text-asphalt-100">{cat.plural}</Link>
      </nav>
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl">
          {cat.plural} moto à moins de {euros}&nbsp;€
        </h1>
        <p className="text-asphalt-300">
          {products.length
            ? `${products.length} modèle${products.length > 1 ? "s" : ""} disponible${products.length > 1 ? "s" : ""} à moins de ${euros} €, frais de port compris, du moins cher au plus cher.`
            : `Aucun modèle n'est disponible à moins de ${euros} € livré pour le moment.`}
        </p>
        <nav aria-label="Autres budgets" className="no-scrollbar flex gap-2 overflow-x-auto">
          {others.map((b) => (
            <Link key={b} href={budgetPath(cat.id, b)} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
              Moins de {b}&nbsp;€
            </Link>
          ))}
          <Link href={`/${cat.listing}`} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 text-sm text-asphalt-300 hover:text-asphalt-100">
            Tous les prix
          </Link>
        </nav>
      </header>
      <RankingDisclosure />
      {products.length > 0 && <ListingExplorer products={products} showHomologation={cat.id === "casque"} />}
    </div>
  );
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

      <CountryPrices data={data} name={name} />

      <section className="mt-8 space-y-3" aria-labelledby="alert">
        <h2 id="alert" className="font-display text-2xl font-bold uppercase">Alerte prix</h2>
        <div className="rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4">
          <p className="mb-3 text-sm text-asphalt-300">On vous prévient par email quand le {name} passe sous votre prix, dans votre taille.</p>
          <PriceAlertForm productId={p.id} productName={name} sizes={p.sizes} suggestedCents={p.minTotalCents} />
        </div>
      </section>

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

/** Meilleur prix livré pays par pays : la comparaison que les comparateurs généralistes ne font pas. */
function CountryPrices({ data, name }: { data: ProductPage; name: string }) {
  const rows = bestByMarket(data.offers, MARKETS, new Date(data.generatedAt), getConfig().OFFER_STALE_HOURS);
  if (rows.length < 2) return null; // un seul pays : rien à comparer
  const cheapest = rows[0].best.totalCents;
  return (
    <section className="mt-8 space-y-3" aria-labelledby="pays">
      <h2 id="pays" className="font-display text-2xl font-bold uppercase">Prix selon le pays de livraison</h2>
      <p className="text-sm text-asphalt-300">
        Meilleur prix total du {name}, frais de port vers chaque pays compris. Seuls les marchands qui livrent ce pays et dont le
        port vers ce pays est connu sont pris en compte.
      </p>
      <table className="w-full overflow-hidden rounded-2xl border border-asphalt-800 bg-asphalt-900 text-sm">
        <thead className="text-left text-asphalt-400">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">Livraison</th>
            <th scope="col" className="px-4 py-2 font-medium">Meilleur prix livré</th>
            <th scope="col" className="hidden px-4 py-2 font-medium sm:table-cell">Chez</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-asphalt-800">
          {rows.map(({ market, best }) => {
            const label = MARKET_LABELS[market as keyof typeof MARKET_LABELS];
            const diff = best.totalCents - cheapest;
            return (
              <tr key={market}>
                <th scope="row" className="px-4 py-2 text-left font-medium">
                  <span aria-hidden>{label.flag}</span> {label.name}
                </th>
                <td className="px-4 py-2 tabular">
                  <strong>{formatPrice(best.totalCents)}</strong>
                  {diff > 0 && <span className="ml-2 text-xs text-asphalt-400">+{formatPrice(diff)}</span>}
                </td>
                <td className="hidden px-4 py-2 text-asphalt-300 sm:table-cell">{best.offer.merchantName}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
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
