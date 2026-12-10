import type { Metadata } from "next";
import { ContactEmail, PageHeader } from "@/components/editorial";
import { BrowserFrame, BrowserListingScreen } from "@/components/mockups";
import { CATEGORIES } from "@/lib/categories";
import { isPrelaunch } from "@/lib/site";

export const metadata: Metadata = {
  title: "Espace marchands : référencez votre catalogue",
  description:
    "Ridopti, comparateur spécialisé en équipement moto : flux officiels uniquement, classement par prix total livré, respect des conditions de chaque programme d'affiliation.",
  alternates: { canonical: "/marchands" },
};

const COMMITMENTS = [
  {
    title: "Sources officielles uniquement",
    text: "Vos prix proviennent exclusivement de votre flux produit, via votre plateforme d'affiliation ou un flux direct. Aucun scraping de votre site, jamais.",
  },
  {
    title: "Respect de vos conditions",
    text: "Aucune enchère sur vos marques en SEA sans accord écrit, aucun code promo non autorisé, pas de cashback ni d'incitation au clic.",
  },
  {
    title: "Des prix fiables",
    text: "Flux importés plusieurs fois par jour, heure de vérification affichée, offres non vérifiées depuis 24 h retirées du classement, variations anormales mises en quarantaine avant affichage.",
  },
  {
    title: "Un classement transparent",
    text: "Offres classées par prix total livré, frais de port compris. Aucune position payante. Une offre en rupture n'est jamais présentée en premier.",
  },
  {
    title: "Un tracking propre",
    text: "Liens de suivi de votre plateforme, identifiant de clic (sub-ID) pour le rapprochement des ventes, redirection immédiate. Aucun cookie déposé sans clic.",
  },
  {
    title: "Vos visuels, avec votre accord",
    text: "Les images produits ne sont affichées que si votre programme l'autorise. Sinon, la fiche reste sans visuel.",
  },
];

const FEED_FIELDS = [
  ["EAN / GTIN", "pour rattacher votre offre au bon produit"],
  ["Référence fabricant", "en complément de l'EAN"],
  ["Marque, titre, taille, couleur", "affichage et comparaison taille par taille"],
  ["Prix TTC et devise", "prix de vente affiché"],
  ["Frais de port", "ou votre grille (forfait, seuil de gratuité)"],
  ["Disponibilité", "en stock / rupture, par taille"],
  ["Lien de suivi", "fourni par la plateforme d'affiliation"],
  ["Image", "si l'usage est autorisé"],
];

export default function MerchantsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-24 overflow-x-clip px-4 py-12 sm:px-6 sm:py-24">
      <section className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <PageHeader
        eyebrow="Espace marchands"
        title={
          <>
            Un comparateur pensé pour
            <br className="hidden sm:block" /> <span className="text-best-display">l&apos;équipement moto</span>
          </>
        }
        intro="Ridopti aide les motards à trouver le bon équipement, dans la bonne taille, au meilleur prix livré. Le visiteur qui clique vers votre boutique a déjà choisi son modèle et sa taille."
      />
        <figure className="relative">
          <div aria-hidden className="pointer-events-none absolute -inset-10 rounded-full bg-best/15 blur-[90px]" />
          <div className="relative overflow-hidden rounded-2xl lg:rotate-1">
            <BrowserFrame url="ridopti.fr/casques-integraux">
              <BrowserListingScreen />
            </BrowserFrame>
          </div>
          <figcaption className="relative mt-4 text-center text-xs text-asphalt-400">Aperçu d&apos;une page catégorie · produits et marchands fictifs</figcaption>
        </figure>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Fact label="Spécialisation" value="100 % moto" text={CATEGORIES.map((c) => c.plural.toLowerCase()).join(", ") + "."} />
        <Fact label="Marchés" value="FR, BE, CH → ES, DE, IT" text="La France et les motards francophones de Belgique et de Suisse d'abord, puis l'Espagne, l'Allemagne et l'Italie." />
        <Fact label="Classement" value="Prix total livré" text="Produit + frais de port, comparés taille par taille." />
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-3xl font-extrabold uppercase text-asphalt-100">Nos engagements</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COMMITMENTS.map((c, i) => (
            <li key={c.title} className="rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-5">
              <p className="font-display text-sm font-bold text-best-text">0{i + 1}</p>
              <h3 className="mt-1 font-display text-xl font-bold uppercase text-asphalt-100">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-asphalt-300">{c.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-display text-3xl font-extrabold uppercase text-asphalt-100">Comment ça marche</h2>
          <ol className="space-y-4">
            {[
              ["Vous validez notre candidature", "sur votre programme d'affiliation (Awin, Kwanko, Effinity, Webgains, Belboon, Tradedoubler, Rakuten Advertising) ou en direct."],
              ["Nous importons votre flux", "et contrôlons le rattachement des produits, les prix et les frais de port avant toute mise en ligne."],
              ["Vos offres apparaissent", "sur les fiches produits, classées par prix total livré, avec l'heure de dernière vérification."],
              ["Les ventes sont suivies", "par votre plateforme, chaque clic portant un identifiant unique pour le rapprochement."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-best font-display font-bold text-best-ink">{i + 1}</span>
                <p className="text-asphalt-300">
                  <strong className="text-asphalt-100">{t}</strong> {d}
                </p>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-3xl font-extrabold uppercase text-asphalt-100">Données de flux utiles</h2>
          <dl className="divide-y divide-asphalt-800 rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05]">
            {FEED_FIELDS.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 px-5 py-3 text-sm">
                <dt className="font-semibold text-asphalt-100">{k}</dt>
                <dd className="text-asphalt-400">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-6 sm:p-10">
        <h2 className="font-display text-3xl font-extrabold uppercase text-asphalt-100">Où en est Ridopti ?</h2>
        <p className="max-w-3xl leading-relaxed text-asphalt-300">
          {isPrelaunch()
            ? "Le comparateur est en préparation : import des flux, rapprochement des produits et contrôle des prix sont prêts. Les premiers marchands seront intégrés dès la validation de leur programme. En attendant, nous publions des guides d'achat pour accompagner les motards dans leur choix."
            : "Le comparateur est en ligne. Les nouveaux marchands sont intégrés dès la validation de leur programme d'affiliation."}
        </p>
        <p className="text-asphalt-300">
          Responsables affiliation, chargés de compte, partenariats :{" "}
          <ContactEmail subject="Partenariat Ridopti" className="font-semibold text-best-text underline underline-offset-4" />
        </p>
      </section>
    </div>
  );
}

function Fact({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-asphalt-400">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold uppercase text-asphalt-100">{value}</p>
      <p className="mt-2 text-sm text-asphalt-300">{text}</p>
    </div>
  );
}
