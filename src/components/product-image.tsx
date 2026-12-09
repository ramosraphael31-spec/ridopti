import { categoryInfo } from "@/lib/categories";

/**
 * Visuel produit. Les images marchands sont affichées telles quelles (usage des visuels à
 * vérifier dans chaque programme). Sans visuel : un placeholder sobre aux couleurs du site.
 */
export function ProductImage({
  src,
  alt,
  category,
  className = "",
  compactOnMobile = false,
}: {
  src: string | null;
  alt: string;
  category: string;
  className?: string;
  /** Fiche produit mobile : visuel réduit, placeholder masqué → le meilleur prix reste au-dessus de la ligne de flottaison. */
  compactOnMobile?: boolean;
}) {
  if (src) {
    if (compactOnMobile) className += " max-h-44 lg:max-h-none";
    // eslint-disable-next-line @next/next/no-img-element -- domaines marchands variables, pas d'optimisation Next nécessaire
    return <img src={src} alt={alt} loading="lazy" className={`aspect-square w-full rounded-xl bg-white object-contain ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`${compactOnMobile ? "hidden lg:flex" : "flex"} aspect-square w-full items-center justify-center rounded-xl bg-gradient-to-br from-asphalt-800 to-asphalt-900 ${className}`}
    >
      <span className="font-display text-lg font-bold uppercase tracking-widest text-asphalt-600">{categoryInfo(category)?.label ?? "Moto"}</span>
    </div>
  );
}
