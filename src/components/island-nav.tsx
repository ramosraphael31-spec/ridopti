"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark, Wordmark } from "./logo";

type NavLink = { href: string; label: string };

/** Navigation flottante en « îlot » + menu plein écran sur mobile (liens révélés en cascade). */
export function IslandNav({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-5">
        <nav
          aria-label="Navigation principale"
          className="flex w-full max-w-5xl items-center gap-2 rounded-full bg-white/95 py-1.5 pl-4 pr-1.5 shadow-soft ring-1 ring-black/[0.06] md:bg-white/75 md:backdrop-blur-xl"
        >
          <Link href="/" className="flex items-center gap-2" aria-label="Ridopti, accueil" onClick={() => setOpen(false)}>
            <LogoMark className="h-7 w-7" />
            <Wordmark className="text-xl" />
          </Link>
          <ul className="mx-auto hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-500 ease-spring ${
                      active ? "bg-asphalt-850 text-asphalt-100" : "text-asphalt-300 hover:text-asphalt-100"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <span className="ml-auto hidden items-center gap-2 rounded-full bg-asphalt-100 px-4 py-2 text-xs font-semibold text-white md:ml-0 md:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-best opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-best" />
            </span>
            Bientôt disponible
          </span>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className="relative ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-asphalt-100 text-white transition-transform duration-500 ease-spring active:scale-95 md:hidden"
          >
            <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-spring ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
            <span className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-spring ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
          </button>
        </nav>
      </div>

      <div
        id="menu-mobile"
        className={`fixed inset-0 z-30 bg-asphalt-950/95 transition-opacity duration-500 ease-spring md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
      >
        <ul className="flex h-full flex-col justify-center gap-2 px-8">
          {[{ href: "/", label: "Accueil" }, ...links].map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <Link
                href={l.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                className={`block py-2 font-display text-5xl font-extrabold uppercase leading-none text-asphalt-100 transition-[opacity,transform] duration-500 ease-spring ${
                  open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li
            style={{ transitionDelay: open ? "300ms" : "0ms" }}
            className={`pt-8 text-sm text-asphalt-400 transition-opacity duration-500 ease-spring ${open ? "opacity-100" : "opacity-0"}`}
          >
            Comparateur bientôt disponible · France, Belgique, Suisse, Espagne, Allemagne, Italie
          </li>
        </ul>
      </div>
      {/* Réserve la place de la barre flottante */}
      <div aria-hidden className="h-20 sm:h-24" />
    </>
  );
}
