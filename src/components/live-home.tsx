import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { LISTING_PAGES } from "@/lib/categories";
import { getBiggestDrops, getCatalogStats } from "@/lib/queries/catalog";

export async function LiveHome() {
  const [drops, stats] = await Promise.all([getBiggestDrops(8), getCatalogStats()]);
  const featured = ["casques-integraux", "casques-modulables", "blousons-moto-ete", "gants-moto-ete", "bottes-moto", "intercoms-moto"]
    .map((s) => LISTING_PAGES.find((l) => l.slug === s)!)
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-6">
      <section className="space-y-4 pt-2">
        <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
          Ton équipement moto,
          <br />
          <span className="text-best-text">au vrai meilleur prix.</span>
        </h1>
        <p className="max-w-xl text-asphalt-300">
          On compare les marchands moto taille par taille, <strong className="text-asphalt-100">frais de port compris</strong>. Pas
          de pub déguisée : le moins cher livré est en haut, point.
        </p>
        <form action="/recherche" role="search" className="flex max-w-xl gap-2">
          <label htmlFor="q-home" className="sr-only">Rechercher un équipement</label>
          <input
            id="q-home"
            name="q"
            type="search"
            placeholder="Shark Spartan, Alpinestars SMX-6…"
            className="min-w-0 flex-1 rounded-xl border border-asphalt-700 bg-asphalt-850 px-4 py-3 placeholder:text-asphalt-400"
          />
          <button className="rounded-xl bg-asphalt-100 px-5 font-semibold text-asphalt-950 hover:bg-asphalt-300">Go</button>
        </form>
        {stats && (
          <p className="text-sm text-asphalt-400 tabular">
            {stats.products} produits · {stats.offers} offres · {stats.merchants} marchands
          </p>
        )}
      </section>

      <section aria-labelledby="drops" className="space-y-3">
        <div className="flex items-end justify-between">
          <h2 id="drops" className="font-display text-2xl font-bold uppercase">Plus grosses baisses du jour</h2>
        </div>
        {drops.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {drops.map((d) => (
              <ProductCard
                key={d.id}
                p={d}
                badge={<span className="rounded-md bg-best px-2 py-0.5 font-display text-sm font-bold text-best-ink tabular">−{Math.round(d.dropRatio * 100)} %</span>}
              />
            ))}
          </div>
        ) : (
          <p className="text-asphalt-400">Pas de baisse notable sur les dernières 24 h. Repasse après le prochain import.</p>
        )}
      </section>

      <section aria-labelledby="cats" className="space-y-3">
        <h2 id="cats" className="font-display text-2xl font-bold uppercase">Par catégorie</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {featured.map((l) => (
            <Link key={l.slug} href={`/${l.slug}`} className="rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4 font-display text-lg font-bold uppercase hover:border-asphalt-600">
              {l.h1.replace(" au meilleur prix", "")} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
