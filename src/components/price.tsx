import { formatPrice } from "@/lib/money";

/** Prix formaté, chiffres tabulaires. */
export function Price({ cents, className = "" }: { cents: number; className?: string }) {
  return <span className={`tabular whitespace-nowrap ${className}`}>{formatPrice(cents)}</span>;
}
