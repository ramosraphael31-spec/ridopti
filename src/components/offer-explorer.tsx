"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { MARKETS, type Market } from "@/lib/feeds/types";
import { DEFAULT_MARKET, MARKET_LABELS, readStoredMarket, storeMarket, subscribeMarket } from "@/lib/market";
import { formatPrice } from "@/lib/money";
import { offersForMarket, rankOffers, type RankedOffer } from "@/lib/pricing/engine";
import type { ProductOffer } from "@/lib/queries/catalog";
import { OfferLink } from "./offer-link";
import { TimeAgo } from "./time-ago";

const FLAGS: Record<string, string> = Object.fromEntries(MARKETS.map((m) => [m, MARKET_LABELS[m].flag]));

interface Props {
  offers: ProductOffer[];
  sizes: string[];
  generatedAt: string;
  staleHours: number;
  productName: string;
}

/**
 * Tableau des offres : meilleur prix en tête (visible en < 1 s), sélecteur de taille,
 * puis les autres marchands. Une ligne par marchand = sa meilleure offre pour la taille choisie.
 */
export function OfferExplorer({ offers: allOffers, sizes, generatedAt, staleHours, productName }: Props) {
  const [size, setSize] = useState<string | null>(null);
  const market = useSyncExternalStore(subscribeMarket, readStoredMarket, () => DEFAULT_MARKET);
  const now = useMemo(() => new Date(generatedAt), [generatedAt]);
  // Seules les offres livrables dans le pays choisi, avec le port vers ce pays.
  const offers = useMemo(() => offersForMarket(allOffers, market), [allOffers, market]);

  // Meilleur prix éligible par taille (pour les puces).
  const bestBySize = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rankOffers(offers, now, staleHours)) {
      if (r.bucket !== "eligible" || !r.offer.size) continue;
      if (!m.has(r.offer.size) || r.totalCents < m.get(r.offer.size)!) m.set(r.offer.size, r.totalCents);
    }
    return m;
  }, [offers, now, staleHours]);
  const cheapestSize = [...bestBySize.entries()].sort((a, b) => a[1] - b[1])[0]?.[0];

  const rows = useMemo(() => {
    const filtered = size ? offers.filter((o) => o.size === size) : offers;
    const seen = new Set<string>();
    const out: RankedOffer<ProductOffer>[] = [];
    for (const r of rankOffers(filtered, now, staleHours)) {
      if (seen.has(r.offer.merchantId)) continue;
      seen.add(r.offer.merchantId);
      out.push(r);
    }
    return out;
  }, [offers, size, now, staleHours]);

  const best = rows.find((r) => r.bucket === "eligible");
  const others = rows.filter((r) => r !== best);

  return (
    <section aria-label="Offres" className="space-y-4">
      <MarketPicker market={market} />

      {/* Meilleur prix */}
      {best ? (
        <div className="rounded-2xl border-2 border-best bg-asphalt-900 p-4">
          <p className="font-display text-sm font-bold uppercase tracking-wider text-best-text">Meilleur prix{size ? ` en ${size}` : best.offer.size ? ` (taille ${best.offer.size})` : ""}</p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-display text-5xl font-extrabold leading-none text-best-text tabular">{formatPrice(best.totalCents)}</p>
              <p className="mt-1 text-sm text-asphalt-300">
                livré {MARKET_LABELS[market].in} par <strong className="text-asphalt-100">{best.offer.merchantName}</strong> {FLAGS[best.offer.merchantCountry] ?? ""} ·{" "}
                {best.offer.shippingCents === 0 ? "port offert" : `dont ${formatPrice(best.offer.shippingCents)} de port`}
              </p>
              <p className="mt-0.5 text-xs text-asphalt-400">
                <TimeAgo iso={best.offer.priceCheckedAt} prefix="prix vérifié " />
              </p>
            </div>
            <OfferLink
              offerId={best.offer.id}
              source="product-best"
              label={`Voir l'offre ${productName} chez ${best.offer.merchantName}`}
              className="w-full rounded-xl bg-best px-6 py-3.5 text-center font-display text-lg font-bold uppercase tracking-wide text-best-ink hover:bg-best-hover sm:w-auto"
            >
              Voir l&apos;offre →
            </OfferLink>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-asphalt-700 bg-asphalt-900 p-4 text-asphalt-300">
          {offers.length === 0 && allOffers.length > 0
            ? `Aucun de nos marchands ne livre ce produit ${MARKET_LABELS[market].in} pour le moment.`
            : `Aucune offre vérifiée en stock${size ? ` en taille ${size}` : ""} pour le moment.`}
        </div>
      )}

      {/* Tailles */}
      {sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold text-asphalt-300">Prix par taille</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Choisir une taille">
            <SizeChip active={size === null} onClick={() => setSize(null)} label="Toutes" />
            {sizes.map((s) => (
              <SizeChip
                key={s}
                active={size === s}
                onClick={() => setSize(s)}
                label={s}
                price={bestBySize.get(s)}
                cheapest={s === cheapestSize && bestBySize.size > 1}
              />
            ))}
          </div>
        </div>
      )}

      {/* Autres marchands */}
      {others.length > 0 && (
        <ol className="divide-y divide-asphalt-800 overflow-hidden rounded-2xl border border-asphalt-800 bg-asphalt-900">
          {others.map((r) => (
            <OfferRow key={r.offer.id} r={r} productName={productName} />
          ))}
        </ol>
      )}
    </section>
  );
}

function MarketPicker({ market }: { market: Market }) {
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-asphalt-300">
      Livraison
      <select
        value={market}
        onChange={(e) => storeMarket(e.target.value as Market)}
        className="rounded-lg border border-asphalt-700 bg-asphalt-900 px-2 py-1 font-semibold text-asphalt-100"
      >
        {MARKETS.map((m) => (
          <option key={m} value={m}>
            {MARKET_LABELS[m].flag} {MARKET_LABELS[m].name}
          </option>
        ))}
      </select>
      <span className="text-xs text-asphalt-400">prix total port compris vers ce pays</span>
    </label>
  );
}

function SizeChip({ active, onClick, label, price, cheapest }: { active: boolean; onClick: () => void; label: string; price?: number; cheapest?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex min-w-14 flex-col items-center rounded-xl border px-3 py-1.5 text-sm transition ${
        active ? "border-asphalt-100 bg-asphalt-100 text-asphalt-950" : "border-asphalt-700 bg-asphalt-900 text-asphalt-100 hover:border-asphalt-400"
      }`}
    >
      <span className="font-semibold">{label}</span>
      {price !== undefined && (
        <span className={`tabular text-xs ${cheapest && !active ? "font-bold text-best-text" : active ? "text-asphalt-800" : "text-asphalt-400"}`}>
          {formatPrice(price)}
        </span>
      )}
      {label !== "Toutes" && price === undefined && <span className="text-xs text-asphalt-600">—</span>}
    </button>
  );
}

function OfferRow({ r, productName }: { r: RankedOffer<ProductOffer>; productName: string }) {
  const o = r.offer;
  const dim = r.bucket !== "eligible";
  return (
    <li className={`flex items-center gap-3 px-4 py-3 ${dim ? "opacity-60" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">
          {o.merchantName} <span aria-hidden>{FLAGS[o.merchantCountry] ?? ""}</span>
        </p>
        <p className="text-xs text-asphalt-400">
          {r.bucket === "stale" ? (
            <span className="text-warn">Prix à vérifier · <TimeAgo iso={o.priceCheckedAt} prefix="dernière vérif. " /></span>
          ) : r.bucket === "outOfStock" ? (
            <span>Rupture{o.size ? ` en ${o.size}` : ""}</span>
          ) : (
            <>
              {o.size ? `Taille ${o.size} · ` : ""}
              {o.shippingCents === 0 ? "port offert" : `port ${formatPrice(o.shippingCents)}`} · <TimeAgo iso={o.priceCheckedAt} prefix="vérifié " />
            </>
          )}
        </p>
      </div>
      <p className={`font-display text-2xl font-bold tabular ${dim ? "text-asphalt-400" : "text-asphalt-100"}`}>{formatPrice(r.totalCents)}</p>
      <OfferLink
        offerId={o.id}
        source="product-list"
        label={`Voir l'offre ${productName} chez ${o.merchantName}`}
        className="shrink-0 rounded-lg border border-asphalt-600 px-3 py-2 text-sm font-semibold hover:border-asphalt-100"
      >
        Voir
      </OfferLink>
    </li>
  );
}
