import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="font-display text-2xl font-extrabold uppercase italic tracking-tight text-asphalt-100" aria-label="Ridopti, accueil">
      Rid<span className="text-best">opti</span>
    </Link>
  );
}
