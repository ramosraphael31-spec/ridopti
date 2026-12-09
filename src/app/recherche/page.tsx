import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isPrelaunch } from "@/lib/site";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { searchProducts } from "@/lib/queries/catalog";

export const metadata: Metadata = {
  title: "Recherche",
  robots: { index: false, follow: true },
};

export default function SearchPage(props: PageProps<"/recherche">) {
  if (isPrelaunch()) notFound(); // mode « bientôt disponible » : catalogue fermé
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <Suspense fallback={<p className="text-asphalt-400">Recherche…</p>}>
        <Results {...props} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: PageProps<"/recherche">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 80) ?? "";
  const results = q ? await searchProducts(q) : [];
  return (
    <>
      <form action="/recherche" role="search" className="flex gap-2">
        <label htmlFor="q-page" className="sr-only">Rechercher</label>
        <input
          id="q-page"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Marque, modèle…"
          className="min-w-0 flex-1 rounded-xl border border-asphalt-700 bg-asphalt-850 px-4 py-3"
        />
        <button className="rounded-xl bg-asphalt-100 px-5 font-semibold text-asphalt-950">Chercher</button>
      </form>
      {q && (
        <p className="text-asphalt-300">
          {results.length} résultat{results.length > 1 ? "s" : ""} pour « {q} »
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {results.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </>
  );
}
