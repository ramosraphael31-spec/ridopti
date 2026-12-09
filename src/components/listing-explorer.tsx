"use client";

import { useMemo, useState } from "react";
import type { ProductSummary } from "@/lib/queries/catalog";
import { sortSizes } from "@/lib/sizes";
import { ProductCard } from "./product-card";

/**
 * Filtres côté navigateur : la liste complète d'une catégorie est servie depuis le cache
 * (page statique, rapide sur mobile), le filtrage est instantané sans aller-retour serveur.
 */
export function ListingExplorer({ products, showHomologation }: { products: ProductSummary[]; showHomologation: boolean }) {
  const [brand, setBrand] = useState("");
  const [size, setSize] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [homologation, setHomologation] = useState("");
  const [sort, setSort] = useState<"price" | "name">("price");

  const brands = useMemo(() => [...new Map(products.map((p) => [p.brandSlug, p.brand])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [products]);
  const sizes = useMemo(() => sortSizes([...new Set(products.flatMap((p) => p.sizes))]), [products]);
  const homologations = useMemo(() => [...new Set(products.map((p) => p.homologation).filter((h): h is string => !!h))].sort(), [products]);

  const filtered = useMemo(() => {
    const max = maxPrice ? Number(maxPrice) * 100 : null;
    const list = products.filter(
      (p) =>
        (!brand || p.brandSlug === brand) &&
        (!size || p.sizes.includes(size)) &&
        (!homologation || p.homologation === homologation) &&
        (max === null || (p.minTotalCents !== null && p.minTotalCents <= max)),
    );
    return sort === "price"
      ? list.sort((a, b) => (a.minTotalCents ?? Infinity) - (b.minTotalCents ?? Infinity))
      : list.sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));
  }, [products, brand, size, maxPrice, homologation, sort]);

  const select = "min-w-0 rounded-xl border border-asphalt-700 bg-asphalt-850 px-3 py-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <label className="sr-only" htmlFor="f-brand">Marque</label>
        <select id="f-brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={select}>
          <option value="">Toutes marques</option>
          {brands.map(([slug, name]) => (
            <option key={slug} value={slug}>{name}</option>
          ))}
        </select>
        {sizes.length > 0 && (
          <>
            <label className="sr-only" htmlFor="f-size">Taille disponible</label>
            <select id="f-size" value={size} onChange={(e) => setSize(e.target.value)} className={select}>
              <option value="">Toutes tailles</option>
              {sizes.map((s) => (
                <option key={s} value={s}>Dispo en {s}</option>
              ))}
            </select>
          </>
        )}
        <label className="sr-only" htmlFor="f-price">Prix maximum</label>
        <select id="f-price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={select}>
          <option value="">Tous prix</option>
          {[100, 150, 200, 300, 400, 600].map((v) => (
            <option key={v} value={v}>Jusqu&apos;à {v} €</option>
          ))}
        </select>
        {showHomologation && homologations.length > 0 && (
          <>
            <label className="sr-only" htmlFor="f-homol">Homologation</label>
            <select id="f-homol" value={homologation} onChange={(e) => setHomologation(e.target.value)} className={select}>
              <option value="">Toute homologation</option>
              {homologations.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </>
        )}
        <label className="sr-only" htmlFor="f-sort">Trier</label>
        <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value as "price" | "name")} className={select}>
          <option value="price">Prix croissant</option>
          <option value="name">Nom</option>
        </select>
      </div>
      <p className="text-sm text-asphalt-400" aria-live="polite">
        {filtered.length} produit{filtered.length > 1 ? "s" : ""}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}
