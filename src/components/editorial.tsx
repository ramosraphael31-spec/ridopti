import Link from "next/link";
import type { ReactNode } from "react";
import { legalInfo } from "@/lib/site";
import { Todo } from "./legal-page";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <header className="space-y-4">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-best-text">{eyebrow}</p>}
      <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] text-asphalt-100 sm:text-5xl">{title}</h1>
      {intro && <p className="max-w-2xl text-lg leading-relaxed text-asphalt-300">{intro}</p>}
    </header>
  );
}

/** Typographie des contenus longs (guides, pages institutionnelles). */
export const proseCls =
  "space-y-4 leading-relaxed text-asphalt-300 [&_a]:text-asphalt-100 [&_a]:underline [&_a]:decoration-best/60 [&_a]:underline-offset-4 hover:[&_a]:decoration-best [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-wide [&_h2]:text-asphalt-100 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-asphalt-100 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li::marker]:text-best-text";

export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${proseCls} ${className}`}>{children}</div>;
}

export function ContactEmail({ subject, className }: { subject?: string; className?: string }) {
  const email = legalInfo().contactEmail;
  if (!email) return <Todo>email de contact (variable CONTACT_EMAIL)</Todo>;
  const href = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return (
    <a href={href} className={className}>
      {email}
    </a>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" }) {
  const cls =
    variant === "primary"
      ? "bg-best text-best-ink hover:bg-best-hover"
      : "border border-asphalt-600 text-asphalt-100 hover:border-asphalt-400 hover:bg-asphalt-850";
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors ${cls}`}>
      {children}
    </Link>
  );
}

/** Bandeau d'appel aux marchands, réutilisé en bas des pages éditoriales. */
export function MerchantBand() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-asphalt-700 bg-asphalt-900 p-6 sm:p-10">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-best/15 blur-3xl" />
      <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-best-text">Marchands & plateformes</p>
          <h2 className="font-display text-3xl font-extrabold uppercase leading-none text-asphalt-100">Référencez votre catalogue</h2>
          <p className="max-w-xl text-asphalt-300">
            Ridopti travaille uniquement avec les flux officiels des programmes d&apos;affiliation, dans le respect des conditions de
            chaque marchand.
          </p>
        </div>
        <ButtonLink href="/marchands">Devenir partenaire →</ButtonLink>
      </div>
    </section>
  );
}
