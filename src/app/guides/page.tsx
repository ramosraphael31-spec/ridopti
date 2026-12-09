import type { Metadata } from "next";
import { MerchantBand, PageHeader } from "@/components/editorial";
import { GuideCard } from "@/components/guide-card";
import { GUIDES } from "@/content/guides";

export const metadata: Metadata = {
  title: "Guides d'achat équipement moto",
  description: "Casque, gants, blouson, dorsale, bottes : nos guides pour comprendre les normes et choisir un équipement moto qui protège vraiment.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 sm:py-24">
      <PageHeader
        eyebrow="Guides d'achat"
        title="Bien choisir son équipement moto"
        intro="Normes, réglementation, taille et usage : l'essentiel à savoir avant d'acheter, sans jargon et sans pub déguisée."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <GuideCard guide={g} />
          </li>
        ))}
      </ul>
      <MerchantBand />
    </div>
  );
}
