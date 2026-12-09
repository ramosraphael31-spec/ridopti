import type { Metadata } from "next";
import { MerchantBand, PageHeader, Prose } from "@/components/editorial";

export const metadata: Metadata = {
  title: "À propos",
  description: "Ridopti est un comparateur de prix indépendant, spécialisé dans l'équipement moto. Notre approche : prix total livré, sources officielles, classement transparent.",
  alternates: { canonical: "/a-propos" },
};

const VALUES = [
  ["Indépendant", "Aucune marque ni aucun marchand ne peut acheter sa place dans le classement."],
  ["Transparent", "Ridopti est rémunéré par affiliation, et le dit sur chaque page. Ça ne change ni ton prix, ni l'ordre des offres."],
  ["Utile", "Le prix total livré, dans ta taille, chez des marchands sérieux. Rien de plus, rien de moins."],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-24">
      <PageHeader
        eyebrow="À propos"
        title="Pensé pour les motards"
        intro="Ridopti est un comparateur de prix indépendant, spécialisé dans l'équipement moto : casques, blousons, gants, bottes, pantalons, dorsales et intercoms."
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Prose className="text-[17px]">
          <p>
            Acheter son équipement en ligne, c&apos;est jongler entre les onglets. Le prix affiché ne dit pas tout : les frais de
            port changent d&apos;un marchand à l&apos;autre, la promo ne concerne pas toujours ta taille, et le stock n&apos;est pas
            toujours à jour.
          </p>
          <p>
            Ridopti répond à une question simple : <strong>combien va me coûter ce casque, dans ma taille, livré chez moi ?</strong>{" "}
            Pour y répondre honnêtement, on s&apos;appuie uniquement sur les flux officiels des marchands, on affiche l&apos;heure de
            chaque vérification de prix et on écarte les offres qui ne sont plus à jour.
          </p>
          <p>
            On publie aussi des guides d&apos;achat pour comprendre les normes et bien choisir, parce que le moins cher n&apos;est une
            bonne affaire que s&apos;il protège.
          </p>
        </Prose>
        <ul className="space-y-4">
          {VALUES.map(([t, d]) => (
            <li key={t} className="rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-5">
              <p className="font-display text-xl font-bold uppercase text-best-text">{t}</p>
              <p className="mt-1 text-sm leading-relaxed text-asphalt-300">{d}</p>
            </li>
          ))}
        </ul>
      </div>
      <MerchantBand />
    </div>
  );
}
