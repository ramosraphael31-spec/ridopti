import type { Metadata } from "next";
import { ContactEmail, PageHeader } from "@/components/editorial";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter Ridopti : partenariats marchands, signalement d'une erreur de prix, presse et questions générales.",
  alternates: { canonical: "/contact" },
};

const TOPICS = [
  { title: "Marchands et plateformes", text: "Partenariat, programme d'affiliation, flux produit.", subject: "Partenariat Ridopti" },
  { title: "Signaler une erreur", text: "Un prix, une taille ou une fiche qui ne colle pas ? Dis-le-nous, on corrige.", subject: "Signalement Ridopti" },
  { title: "Presse et questions", text: "Tout le reste : presse, suggestions, données personnelles.", subject: "Contact Ridopti" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-24">
      <PageHeader eyebrow="Contact" title="Écris-nous" intro="Une seule adresse, lue par une vraie personne." />
      <ul className="grid gap-4 sm:grid-cols-3">
        {TOPICS.map((t) => (
          <li key={t.title} className="flex flex-col gap-3 rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-5">
            <h2 className="font-display text-xl font-bold uppercase text-asphalt-100">{t.title}</h2>
            <p className="flex-1 text-sm leading-relaxed text-asphalt-300">{t.text}</p>
            <ContactEmail subject={t.subject} className="break-all text-sm font-semibold text-best-text underline underline-offset-4" />
          </li>
        ))}
      </ul>
      <p className="rounded-2xl border border-asphalt-800 p-5 text-sm leading-relaxed text-asphalt-400">
        Ridopti ne vend aucun produit. Pour une commande, une livraison, un retour ou une garantie, contacte directement le marchand
        chez qui tu as acheté.
      </p>
    </div>
  );
}
