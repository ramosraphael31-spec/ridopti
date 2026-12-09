import Link from "next/link";

/**
 * Emblème Ridopti : un compteur dont l'aiguille orange pointe le meilleur prix.
 * Même dessin que src/app/icon.svg (favicon) : garder les deux synchronisés.
 */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="15" fill="#17191c" />
      <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#2a2e33" strokeWidth="2" />
      <path d="M15.5 47.5A19 19 0 1 1 48.5 47.5" fill="none" stroke="#e9e7e3" strokeWidth="6" strokeLinecap="round" />
      <path d="M38.5 20.15A19 19 0 0 1 47.56 27.1" fill="none" stroke="#ff6a13" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 38 39.1 29.6" stroke="#ff6a13" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="38" r="5" fill="#ff6a13" />
    </svg>
  );
}

export function Wordmark({ className = "text-2xl" }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold uppercase italic leading-none tracking-tight text-asphalt-100 ${className}`}>
      Rid<span className="text-best-display">opti</span>
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Ridopti, accueil">
      <LogoMark />
      <Wordmark />
    </Link>
  );
}
