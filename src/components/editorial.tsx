import type { ReactNode } from "react";
import { legalInfo } from "@/lib/site";
import { Todo } from "./legal-page";
import { Eyebrow, PillButton } from "./ui";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: ReactNode; intro?: ReactNode }) {
  return (
    <header className="space-y-6">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="font-display text-[2.6rem] font-extrabold uppercase leading-[0.9] text-asphalt-100 sm:text-7xl">{title}</h1>
      {intro && <p className="max-w-2xl text-lg leading-relaxed text-asphalt-300">{intro}</p>}
    </header>
  );
}

/** Typographie des contenus longs (guides, pages institutionnelles). */
export const proseCls =
  "space-y-4 leading-relaxed text-asphalt-300 [&_a]:text-asphalt-100 [&_a]:underline [&_a]:decoration-best/60 [&_a]:underline-offset-4 hover:[&_a]:decoration-best [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-wide [&_h2]:text-asphalt-100 [&_h3]:pt-2 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:uppercase [&_h3]:text-asphalt-100 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-asphalt-100 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li::marker]:text-best-text";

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
  return (
    <PillButton href={href} variant={variant}>
      {children}
    </PillButton>
  );
}

/** Bandeau d'appel aux marchands, réutilisé en bas des pages éditoriales. */
export function MerchantBand() {
  return (
    <section className="relative overflow-hidden rounded-[2.5rem] bg-[#0e0f11] p-8 sm:p-14">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-best/25 blur-[110px]" />
      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-4">
          <Eyebrow tone="dark">Marchands & plateformes</Eyebrow>
          <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.9] text-white sm:text-5xl">Référencez votre catalogue</h2>
          <p className="max-w-xl text-white/60">
            Ridopti travaille uniquement avec les flux officiels des programmes d&apos;affiliation, dans le respect des conditions de
            chaque marchand.
          </p>
        </div>
        <PillButton href="/marchands" variant="light">
          Devenir partenaire
        </PillButton>
      </div>
    </section>
  );
}
