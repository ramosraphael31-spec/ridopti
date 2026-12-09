import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { isPrelaunch } from "@/lib/site";
import { Logo } from "./logo";

export const PRELAUNCH_NAV = [
  { href: "/guides", label: "Guides d'achat" },
  { href: "/comment-on-classe-les-offres", label: "Notre méthode" },
  { href: "/marchands", label: "Marchands" },
  { href: "/contact", label: "Contact" },
];

function PrelaunchHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-asphalt-800 bg-asphalt-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Logo />
        <nav aria-label="Navigation principale" className="ml-auto hidden items-center gap-6 text-sm font-medium text-asphalt-300 md:flex">
          {PRELAUNCH_NAV.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-asphalt-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="ml-auto rounded-full border border-best/40 bg-best/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-best-text md:ml-0">
          Bientôt disponible
        </span>
      </div>
      <nav aria-label="Navigation principale" className="no-scrollbar mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-3 text-sm font-medium text-asphalt-300 md:hidden">
        {PRELAUNCH_NAV.map((l) => (
          <Link key={l.href} href={l.href} className="shrink-0 hover:text-asphalt-100">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteHeader() {
  if (isPrelaunch()) return <PrelaunchHeader />;
  return (
    <header className="sticky top-0 z-30 border-b border-asphalt-800 bg-asphalt-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Logo />
        <form action="/recherche" className="ml-auto flex min-w-0 flex-1 justify-end sm:max-w-md" role="search">
          <label htmlFor="q-header" className="sr-only">
            Rechercher un équipement
          </label>
          <input
            id="q-header"
            name="q"
            type="search"
            placeholder="Shark Spartan, gants été…"
            className="w-full min-w-0 rounded-full border border-asphalt-700 bg-asphalt-850 px-4 py-2 text-sm placeholder:text-asphalt-400 focus:border-asphalt-400 focus:outline-none"
          />
        </form>
      </div>
      <nav aria-label="Catégories" className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/${c.listing}`}
            className="shrink-0 rounded-full border border-asphalt-700 px-3 py-1 text-sm text-asphalt-300 hover:border-asphalt-400 hover:text-asphalt-100"
          >
            {c.plural}
          </Link>
        ))}
      </nav>
    </header>
  );
}
