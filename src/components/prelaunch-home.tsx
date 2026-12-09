import { GUIDES } from "@/content/guides";
import { CATEGORIES } from "@/lib/categories";
import { SITE } from "@/lib/site";
import { ButtonLink, MerchantBand } from "./editorial";
import { GuideCard } from "./guide-card";

/** Accueil en mode « bientôt disponible » : vitrine crédible pour les visiteurs et les programmes d'affiliation. */
export function PrelaunchHome() {
  return (
    <div className="overflow-x-clip">
      <Hero />
      <div className="mx-auto max-w-6xl space-y-24 px-4 pb-6">
        <HowItWorks />
        <Commitments />
        <Categories />
        <Guides />
        <MerchantBand />
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[480px] max-w-4xl rounded-full bg-best/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-asphalt-700 bg-asphalt-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-asphalt-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-best opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-best" />
            </span>
            Comparateur bientôt disponible
          </p>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-tight text-asphalt-100 sm:text-7xl">
            Ton équipement moto,
            <br />
            <span className="text-best-display">au vrai meilleur prix.</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-asphalt-300">
            Ridopti va comparer les prix des marchands moto spécialisés, <strong className="text-asphalt-100">taille par taille</strong>{" "}
            et <strong className="text-asphalt-100">frais de port compris</strong>. Le moins cher livré en haut, point.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/guides">Lire les guides d&apos;achat</ButtonLink>
            <ButtonLink href="/comment-on-classe-les-offres" variant="ghost">
              Notre méthode
            </ButtonLink>
          </div>
          <p className="text-sm text-asphalt-400">{SITE.countries.join(" · ")} — la France d&apos;abord.</p>
        </div>
        <PreviewCard />
      </div>
    </section>
  );
}

const PREVIEW = [
  { merchant: "Marchand A", price: "249,90 €", detail: "Livraison offerte", best: true },
  { merchant: "Marchand B", price: "256,80 €", detail: "249,90 € + 6,90 € de port" },
  { merchant: "Marchand C", price: "264,00 €", detail: "Livraison offerte" },
];

/** Aperçu illustratif de l'interface : données d'exemple, clairement signalées comme telles. */
function PreviewCard() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div className="rounded-3xl border border-asphalt-700 bg-asphalt-900 p-5 shadow-xl shadow-black/5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-asphalt-400">Casque intégral</p>
            <p className="font-display text-2xl font-bold uppercase leading-tight text-asphalt-100">Modèle d&apos;exemple</p>
          </div>
          <span className="rounded-full bg-asphalt-800 px-2.5 py-1 text-[11px] font-semibold text-asphalt-300">ECE 22.06</span>
        </div>
        <div className="mt-4 flex gap-2" aria-hidden>
          {["S", "M", "L", "XL"].map((s) => (
            <span
              key={s}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${s === "M" ? "border-best bg-best/10 text-best-text" : "border-asphalt-700 text-asphalt-300"}`}
            >
              {s}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-best p-4 text-best-ink">
          <p className="text-xs font-bold uppercase tracking-wider opacity-80">Meilleur prix livré · taille M</p>
          <p className="font-display text-5xl font-extrabold leading-none tabular">249,90 €</p>
          <p className="mt-1 text-sm font-semibold">Marchand A · livraison offerte · vérifié il y a 2 h</p>
        </div>
        <ul className="mt-3 divide-y divide-asphalt-800">
          {PREVIEW.slice(1).map((o) => (
            <li key={o.merchant} className="flex items-center justify-between py-2.5 text-sm">
              <span>
                <span className="font-semibold text-asphalt-100">{o.merchant}</span>
                <span className="block text-xs text-asphalt-400">{o.detail}</span>
              </span>
              <span className="font-display text-xl font-bold text-asphalt-100 tabular">{o.price}</span>
            </li>
          ))}
          <li className="flex items-center justify-between py-2.5 text-sm opacity-50">
            <span>
              <span className="font-semibold text-asphalt-100">Marchand D</span>
              <span className="block text-xs text-asphalt-400">Rupture de stock en M</span>
            </span>
            <span className="font-display text-xl font-bold text-asphalt-100 tabular">239,00 €</span>
          </li>
        </ul>
      </div>
      <figcaption className="mt-3 text-center text-xs text-asphalt-400">Aperçu de l&apos;interface · données d&apos;exemple</figcaption>
    </figure>
  );
}

const STEPS = [
  {
    title: "Prix total livré",
    text: "Le prix du produit plus les frais de port du marchand. C'est ce que tu paies vraiment, c'est ce qu'on classe.",
  },
  {
    title: "Taille par taille",
    text: "Choisis ta taille : le meilleur prix se recalcule, uniquement parmi les marchands qui l'ont en stock.",
  },
  {
    title: "Prix vérifiés",
    text: "Chaque offre affiche l'heure de sa dernière vérification. Plus de 24 h sans mise à jour : elle sort du classement.",
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how" className="space-y-8">
      <SectionTitle id="how" eyebrow="Comment ça marche" title="Trois règles, zéro astuce" />
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="rounded-2xl border border-asphalt-800 bg-asphalt-900 p-6">
            <p className="font-display text-5xl font-extrabold leading-none text-best-text">{i + 1}</p>
            <h3 className="mt-4 font-display text-2xl font-bold uppercase text-asphalt-100">{s.title}</h3>
            <p className="mt-2 leading-relaxed text-asphalt-300">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const PROMISES = [
  "Aucune place achetable : le classement ne dépend que du prix total livré.",
  "Une offre en rupture n'est jamais affichée en premier.",
  "Les prix viennent uniquement des flux officiels des marchands.",
  "Les variations de prix suspectes sont vérifiées avant d'être affichées.",
  "Rémunération par affiliation, annoncée sur chaque page : ton prix ne change pas.",
];

function Commitments() {
  return (
    <section aria-labelledby="promise" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
      <SectionTitle
        id="promise"
        eyebrow="Nos engagements"
        title="Pas de pub déguisée"
        intro="Un comparateur ne vaut que par la confiance qu'on lui accorde. Voilà ce sur quoi on s'engage."
      />
      <ul className="space-y-3">
        {PROMISES.map((p) => (
          <li key={p} className="flex gap-3 rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4">
            <svg viewBox="0 0 20 20" aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-best-text">
              <path d="M4 10.5 8 14.5 16 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-asphalt-100">{p}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Categories() {
  return (
    <section aria-labelledby="cats" className="space-y-8">
      <SectionTitle id="cats" eyebrow="Au lancement" title="Tout l'équipement du motard" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {CATEGORIES.map((c) => (
          <li
            key={c.id}
            className="flex aspect-[4/3] items-end rounded-2xl border border-asphalt-800 bg-gradient-to-br from-asphalt-850 to-asphalt-900 p-4 font-display text-xl font-bold uppercase leading-none text-asphalt-100"
          >
            {c.plural}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Guides() {
  return (
    <section aria-labelledby="guides" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle id="guides" eyebrow="Guides d'achat" title="Bien choisir avant de comparer" />
        <ButtonLink href="/guides" variant="ghost">
          Tous les guides →
        </ButtonLink>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.slice(0, 3).map((g) => (
          <li key={g.slug}>
            <GuideCard guide={g} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionTitle({ id, eyebrow, title, intro }: { id: string; eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-best-text">{eyebrow}</p>
      <h2 id={id} className="font-display text-4xl font-extrabold uppercase leading-[0.95] text-asphalt-100 sm:text-5xl">
        {title}
      </h2>
      {intro && <p className="max-w-lg text-lg leading-relaxed text-asphalt-300">{intro}</p>}
    </div>
  );
}
