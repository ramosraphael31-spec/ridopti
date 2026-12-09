import type { Metadata } from "next";
import { ButtonLink } from "@/components/editorial";
import { LogoMark } from "@/components/logo";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-24 text-center">
      <LogoMark className="h-16 w-16" />
      <p className="font-display text-7xl font-extrabold leading-none text-best-display">404</p>
      <h1 className="font-display text-3xl font-extrabold uppercase text-asphalt-100">Sortie de route</h1>
      <p className="text-asphalt-300">Cette page n&apos;existe pas, ou plus. On te remet sur la bonne trajectoire.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
        <ButtonLink href="/guides" variant="ghost">
          Guides d&apos;achat
        </ButtonLink>
      </div>
    </div>
  );
}
