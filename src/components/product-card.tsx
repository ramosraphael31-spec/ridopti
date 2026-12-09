import Link from "next/link";
import type { ProductSummary } from "@/lib/queries/catalog";
import { productPath } from "@/lib/urls";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ p, badge }: { p: ProductSummary; badge?: React.ReactNode }) {
  return (
    <Link
      href={productPath(p)}
      className="group flex flex-col gap-2 rounded-2xl border border-asphalt-800 bg-asphalt-900 p-3 transition hover:border-asphalt-600"
    >
      <div className="relative">
        <ProductImage src={p.imageUrl} alt={`${p.brand} ${p.model}`} category={p.category} />
        {badge && <div className="absolute left-2 top-2">{badge}</div>}
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-asphalt-400">{p.brand}</p>
        <p className="line-clamp-2 font-medium leading-snug text-asphalt-100">{p.model}</p>
      </div>
      <div className="mt-auto">
        {p.minTotalCents !== null ? (
          <>
            <p className="text-xs text-asphalt-400">dès, livré</p>
            <Price cents={p.minTotalCents} className="font-display text-2xl font-bold text-best-text" />
            <p className="text-xs text-asphalt-400">
              {p.merchantCount} marchand{p.merchantCount > 1 ? "s" : ""}
            </p>
          </>
        ) : (
          <p className="text-sm text-asphalt-400">Pas d&apos;offre vérifiée en stock</p>
        )}
      </div>
    </Link>
  );
}
