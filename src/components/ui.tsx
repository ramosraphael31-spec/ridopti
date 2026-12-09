import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Carte « double bord » : une coque discrète (outer shell) qui enchâsse le contenu (inner core),
 * avec des rayons concentriques. Donne l'aspect d'une pièce usinée plutôt qu'un bloc posé à plat.
 */
export function Bezel({ children, className = "", core = "", tone = "light" }: { children: ReactNode; className?: string; core?: string; tone?: "light" | "dark" }) {
  const shell = tone === "dark" ? "bg-white/[0.06] ring-1 ring-white/10" : "bg-black/[0.03] ring-1 ring-black/[0.05]";
  const inner =
    tone === "dark"
      ? "bg-[#121417] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      : "bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(22,24,27,0.04)]";
  return (
    <div className={`rounded-[2rem] p-1.5 ${shell} ${className}`}>
      <div className={`h-full rounded-[calc(2rem-0.375rem)] ${inner} ${core}`}>{children}</div>
    </div>
  );
}

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${
        tone === "dark" ? "bg-white/[0.06] text-best ring-1 ring-white/10" : "bg-white text-best-text shadow-soft ring-1 ring-black/[0.05]"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-best" aria-hidden />
      {children}
    </span>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Bouton pilule avec flèche nichée dans sa propre pastille (button-in-button). */
export function PillButton({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "light" }) {
  const styles = {
    primary: ["bg-best text-best-ink shadow-glow hover:bg-best-hover", "bg-best-ink/10"],
    ghost: ["bg-white text-asphalt-100 shadow-soft ring-1 ring-black/[0.06] hover:ring-black/15", "bg-asphalt-850"],
    light: ["bg-white text-asphalt-100 hover:bg-asphalt-950", "bg-asphalt-850"],
  }[variant];
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 text-sm font-semibold transition-all duration-500 ease-spring active:scale-[0.98] ${styles[0]}`}
    >
      {children}
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-500 ease-spring group-hover:-translate-y-px group-hover:translate-x-0.5 group-hover:scale-105 ${styles[1]}`}
      >
        <Arrow />
      </span>
    </Link>
  );
}
