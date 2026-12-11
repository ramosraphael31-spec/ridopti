import type { ReactNode } from "react";
import { GUIDES } from "@/content/guides";
import { CATEGORIES } from "@/lib/categories";
import { WaitlistForm } from "./email-forms";
import { GuideCard } from "./guide-card";
import { BrowserFrame, BrowserListingScreen, FloatingChip, icons, PhoneFrame, PhoneProductScreen, Sparkline } from "./mockups";
import { Reveal } from "./reveal";
import { Bezel, Eyebrow, PillButton } from "./ui";

/** Accueil en mode « bientôt disponible ». Les mockups utilisent des produits et marchands fictifs. */
export function PrelaunchHome({ waitlist = false }: { waitlist?: boolean }) {
  return (
    <div className="overflow-x-clip">
      <Hero />
      <Stats />
      <Marquee />
      <Bento />
      <MerchantsSection />
      <Guides />
      <FinalCta waitlist={waitlist} />
    </div>
  );
}

/* ---------------------------------------------------------------- Hero */

function Hero() {
  return (
    <section className="relative">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 -top-24 h-[900px]" />
      <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full bg-best/20 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute left-[-15%] top-[30%] h-[420px] w-[420px] rounded-full bg-[#ffd9bf]/60 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:pb-28">
        <div className="space-y-8">
          <Reveal>
            <Eyebrow>Comparateur bientôt disponible</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="font-display text-[3.4rem] font-extrabold uppercase leading-[0.88] tracking-tight text-asphalt-100 sm:text-7xl lg:text-[5rem] xl:text-[5.75rem]">
              Ton équipement moto,
              <span className="block text-best-display">au vrai meilleur prix.</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="max-w-lg text-lg leading-relaxed text-asphalt-300 sm:text-xl">
              Casques, blousons, gants, bottes : Ridopti compare les marchands moto spécialisés,{" "}
              <strong className="font-semibold text-asphalt-100">taille par taille</strong> et{" "}
              <strong className="font-semibold text-asphalt-100">frais de port compris</strong>.
            </p>
          </Reveal>
          <Reveal delay={240} className="flex flex-wrap gap-3">
            <PillButton href="/guides">Lire les guides d&apos;achat</PillButton>
            <PillButton href="/comment-on-classe-les-offres" variant="ghost">
              Notre méthode
            </PillButton>
          </Reveal>
          <Reveal delay={320}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-asphalt-400">
              {["Flux officiels uniquement", "Aucune place payante", "Prix total livré"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-best-text">{icons.check}</span>
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <HeroMockups />
        </Reveal>
      </div>
    </section>
  );
}

function HeroMockups() {
  return (
    <figure className="relative">
      <div className="relative mx-auto h-[620px] w-full max-w-[640px] md:h-[640px]" aria-hidden>
        {/* Navigateur : derrière, légèrement incliné (tablette et +) */}
        <div className="absolute left-0 top-10 hidden w-[580px] origin-top-left -rotate-[1.5deg] md:block">
          <BrowserFrame url="ridopti.fr/casques-integraux">
            <BrowserListingScreen />
          </BrowserFrame>
        </div>
        {/* Téléphone : devant, en bas à droite */}
        <div className="absolute left-1/2 top-0 -translate-x-1/2 md:left-auto md:right-0 md:top-[70px] md:translate-x-0">
          <div className="animate-float md:rotate-[4deg]">
            <PhoneFrame>
              <PhoneProductScreen />
            </PhoneFrame>
          </div>
        </div>
        {/* Notifications flottantes */}
        <div className="animate-float-slow absolute left-2 top-24 hidden sm:block md:left-6 md:top-auto md:bottom-28">
          <FloatingChip icon={icons.down} title="Baisse de prix · −12 %" text="Apex R, taille M · il y a 3 h" />
        </div>
        <div className="animate-float absolute -right-1 bottom-16 sm:right-2 md:bottom-6 md:left-24 md:right-auto">
          <FloatingChip icon={icons.check} title="Prix vérifié" text="il y a 2 h · flux officiel" />
        </div>
        <div className="animate-float-slow absolute -top-2 left-[300px] hidden xl:block">
          <FloatingChip icon={icons.truck} title="Port compris" text="dans chaque prix affiché" />
        </div>
      </div>
      <figcaption className="mt-4 text-center text-xs text-asphalt-400">Aperçu de l&apos;interface · produits et marchands fictifs</figcaption>
    </figure>
  );
}

/* --------------------------------------------------------------- Stats */

const STATS = [
  ["7", "catégories d'équipement"],
  ["6", "pays : France, Belgique, Suisse, Espagne, Allemagne, Italie"],
  ["24 h", "âge maximum d'un prix classé"],
  ["0", "place vendue dans le classement"],
];

function Stats() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <Bezel core="grid grid-cols-2 divide-asphalt-800 lg:grid-cols-4 lg:divide-x">
        {STATS.map(([v, l], i) => (
          <Reveal key={l} delay={i * 80} className={`p-6 sm:p-8 ${i < 2 ? "border-b border-asphalt-800 lg:border-b-0" : ""} ${i % 2 === 0 ? "border-r border-asphalt-800 lg:border-r-0" : ""}`}>
            <p className="font-display text-5xl font-extrabold leading-none text-asphalt-100 sm:text-6xl">{v}</p>
            <p className="mt-2 text-sm text-asphalt-400">{l}</p>
          </Reveal>
        ))}
      </Bezel>
    </section>
  );
}

/* ------------------------------------------------------------- Marquee */

function Marquee() {
  const row = CATEGORIES.map((c) => c.plural);
  return (
    <section aria-label="Catégories couvertes" className="relative mt-24 overflow-hidden py-4 sm:mt-32">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-asphalt-950 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-asphalt-950 to-transparent" />
      <div className="animate-marquee flex w-max gap-10 will-change-transform">
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0 items-center gap-10" aria-hidden={k === 1}>
            {row.map((c) => (
              <li key={c} className="flex items-center gap-10 font-display text-6xl font-extrabold uppercase leading-none text-asphalt-100 sm:text-8xl">
                {c}
                <span className="h-3 w-3 rotate-45 rounded-[3px] bg-best" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Bento */

function SectionIntro({ eyebrow, title, text, tone = "light" }: { eyebrow: string; title: ReactNode; text?: string; tone?: "light" | "dark" }) {
  return (
    <Reveal className="max-w-3xl space-y-5">
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h2 className={`font-display text-5xl font-extrabold uppercase leading-[0.9] sm:text-7xl ${tone === "dark" ? "text-white" : "text-asphalt-100"}`}>{title}</h2>
      {text && <p className={`max-w-xl text-lg leading-relaxed ${tone === "dark" ? "text-white/60" : "text-asphalt-300"}`}>{text}</p>}
    </Reveal>
  );
}

function BentoCard({ title, text, children, className = "", delay = 0 }: { title: string; text: string; children: ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={`col-span-1 ${className}`}>
      <Bezel className="h-full" core="flex h-full flex-col gap-6 p-6 sm:p-8">
        <div className="flex-1">{children}</div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-bold uppercase leading-none text-asphalt-100 sm:text-3xl">{title}</h3>
          <p className="max-w-md leading-relaxed text-asphalt-400">{text}</p>
        </div>
      </Bezel>
    </Reveal>
  );
}

function Bento() {
  return (
    <section className="mx-auto max-w-7xl space-y-14 px-4 py-24 sm:px-6 sm:py-36">
      <SectionIntro
        eyebrow="Le comparateur"
        title={
          <>
            Pensé comme un outil,
            <span className="block text-best-display">pas comme une vitrine.</span>
          </>
        }
        text="Six règles simples, appliquées à chaque offre. Pas d'astuce, pas de position achetée."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <BentoCard className="lg:col-span-7" title="Le prix total livré" text="Le prix affiché le plus bas n'est pas toujours le moins cher une fois le port ajouté. On classe ce que tu paies vraiment.">
          <div className="space-y-2.5">
            {[
              { m: "Marchand B", p: "244,90 €", s: "+ 12,90 € de port", t: "257,80 €", win: false },
              { m: "Marchand A", p: "249,90 €", s: "port offert", t: "249,90 €", win: true },
            ].map((r) => (
              <div key={r.m} className={`flex items-center justify-between gap-4 rounded-2xl p-4 ring-1 ${r.win ? "bg-best/[0.07] ring-best/40" : "bg-asphalt-950 ring-black/[0.04]"}`}>
                <div>
                  <p className="font-semibold text-asphalt-100">{r.m}</p>
                  <p className="text-sm text-asphalt-400">
                    {r.p} <span className="text-asphalt-600">·</span> {r.s}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`whitespace-nowrap font-display text-2xl font-extrabold leading-none tabular sm:text-3xl ${r.win ? "text-best-text" : "text-asphalt-300"}`}>{r.t}</p>
                  <p className="text-xs text-asphalt-400">{r.win ? "le moins cher livré" : "total livré"}</p>
                </div>
              </div>
            ))}
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-5" delay={80} title="Taille par taille" text="Les promos ne concernent pas toujours ta taille. Le meilleur prix se recalcule pour celle que tu choisis.">
          <div className="grid grid-cols-4 gap-2">
            {[
              ["S", "254 €"],
              ["M", "249 €"],
              ["L", "259 €"],
              ["XL", "—"],
            ].map(([s, p]) => (
              <div key={s} className={`rounded-2xl p-3 text-center ring-1 ${s === "M" ? "bg-best text-best-ink shadow-glow ring-best" : "bg-asphalt-950 ring-black/[0.04]"}`}>
                <p className="text-xs font-semibold opacity-70">{s}</p>
                <p className="font-display text-xl font-bold tabular">{p}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-asphalt-400">XL : en rupture chez tous les marchands, jamais classée en tête.</p>
        </BentoCard>

        <BentoCard className="lg:col-span-5" delay={0} title="L'historique des prix" text="90 jours de courbe pour savoir si la promo du moment en est vraiment une.">
          <div className="rounded-2xl bg-asphalt-950 p-4 ring-1 ring-black/[0.04]">
            <div className="flex items-baseline justify-between">
              <p className="text-xs text-asphalt-400">Prix le plus bas · 90 jours</p>
              <p className="rounded-full bg-best/10 px-2 py-0.5 text-xs font-semibold text-best-text">−18 %</p>
            </div>
            <Sparkline className="mt-3 h-24 w-full" />
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-7" delay={80} title="Des prix frais, ou rien" text="Chaque offre affiche l'heure de sa dernière vérification. Au-delà de 24 h, elle sort du classement.">
          <ul className="divide-y divide-asphalt-800 rounded-2xl bg-asphalt-950 px-4 ring-1 ring-black/[0.04]">
            {[
              ["Marchand A", "vérifié il y a 12 min", true],
              ["Marchand C", "vérifié il y a 2 h", true],
              ["Marchand E", "non vérifié depuis 26 h · masqué", false],
            ].map(([m, t, ok]) => (
              <li key={m as string} className={`flex items-center justify-between py-3 text-sm ${ok ? "" : "opacity-45"}`}>
                <span className="whitespace-nowrap font-semibold text-asphalt-100">{m}</span>
                <span className="flex items-center gap-2 text-right text-xs text-asphalt-400 sm:text-sm">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${ok ? "bg-ok" : "bg-asphalt-600"}`} />
                  {t}
                </span>
              </li>
            ))}
          </ul>
        </BentoCard>

        <BentoCard className="lg:col-span-6" delay={0} title="Anti faux prix" text="Une baisse de plus de 50 % ou une hausse de plus de 100 % d'un coup ? L'offre est vérifiée avant d'être affichée.">
          <div className="flex items-center gap-4 rounded-2xl bg-asphalt-950 p-4 ring-1 ring-black/[0.04]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-warn/10 text-warn">{icons.shield}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-asphalt-100">Variation suspecte · −72 %</p>
              <p className="text-sm text-asphalt-400">En vérification, l&apos;ancien prix reste affiché</p>
            </div>
            <span className="hidden rounded-full bg-warn/10 px-3 py-1 text-xs font-semibold text-warn sm:inline">En attente</span>
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-6" delay={80} title="Zéro place payante" text="Le classement dépend uniquement du prix total livré. Ridopti est rémunéré par affiliation, et le dit sur chaque page.">
          <ol className="space-y-2">
            {["Moins cher livré", "Deuxième prix", "Troisième prix"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-asphalt-950 p-3 ring-1 ring-black/[0.04]">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full font-display font-bold ${i === 0 ? "bg-best text-best-ink" : "bg-white text-asphalt-300 ring-1 ring-black/[0.06]"}`}>{i + 1}</span>
                <span className="text-sm font-medium text-asphalt-100">{t}</span>
                <span className="ml-auto h-1.5 rounded-full bg-asphalt-800" style={{ width: `${70 - i * 18}px` }} />
              </li>
            ))}
          </ol>
        </BentoCard>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Marchands */

const MERCHANT_POINTS = [
  ["Sources officielles", "Vos prix viennent uniquement de votre flux produit. Aucun scraping."],
  ["Vos conditions respectées", "Pas d'enchères sur vos marques, pas de codes non autorisés, pas de cashback."],
  ["Un trafic qualifié", "Le visiteur arrive chez vous avec son modèle et sa taille déjà choisis."],
  ["Un suivi propre", "Liens de votre plateforme, identifiant de clic pour chaque vente."],
];

function MerchantsSection() {
  return (
    <section className="px-2 sm:px-4">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2.5rem] bg-[#0e0f11] px-4 py-24 sm:rounded-[3rem] sm:px-10 sm:py-32">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-best/25 blur-[140px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-52 -left-40 h-[460px] w-[460px] rounded-full bg-best/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end">
          <div className="space-y-8">
            <SectionIntro
              tone="dark"
              eyebrow="Marchands & plateformes"
              title={
                <>
                  Votre catalogue,
                  <span className="block text-best">au bon endroit.</span>
                </>
              }
              text="Un comparateur 100 % moto, construit sur vos flux officiels et dans le respect des conditions de votre programme d'affiliation."
            />
            <Reveal delay={120}>
              <PillButton href="/marchands" variant="light">
                Espace marchands
              </PillButton>
            </Reveal>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {MERCHANT_POINTS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 80}>
                <Bezel tone="dark" className="h-full" core="p-6">
                  <p className="font-display text-sm font-bold text-best">0{i + 1}</p>
                  <p className="mt-2 font-display text-2xl font-bold uppercase leading-none text-white">{t}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{d}</p>
                </Bezel>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Guides */

function Guides() {
  return (
    <section className="mx-auto max-w-7xl space-y-14 px-4 py-24 sm:px-6 sm:py-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionIntro eyebrow="Guides d'achat" title={<>Bien choisir,<span className="block text-best-display">avant de comparer.</span></>} />
        <Reveal>
          <PillButton href="/guides" variant="ghost">
            Tous les guides
          </PillButton>
        </Reveal>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {GUIDES.slice(0, 3).map((g, i) => (
          <Reveal as="li" key={g.slug} delay={i * 80}>
            <GuideCard guide={g} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------- CTA final */

function FinalCta({ waitlist }: { waitlist: boolean }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
      <Reveal>
        <Bezel core="relative overflow-hidden px-6 py-20 text-center sm:py-28">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-full h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-best/25 blur-[100px]" />
          <div className="relative mx-auto max-w-3xl space-y-8">
            <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.9] text-asphalt-100 sm:text-7xl">
              Le meilleur prix,
              <span className="block text-best-display">sans détour.</span>
            </h2>
            <p className="mx-auto max-w-xl text-lg text-asphalt-300">
              {waitlist
                ? "Le comparateur ouvre bientôt. Laisse ton email pour être prévenu du lancement, et lis nos guides en attendant."
                : "Le comparateur ouvre bientôt. En attendant, nos guides t'aident à choisir un équipement qui protège vraiment."}
            </p>
            {waitlist && <WaitlistForm />}
            <div className="flex flex-wrap justify-center gap-3">
              <PillButton href="/guides">Lire les guides</PillButton>
              <PillButton href="/a-propos" variant="ghost">
                Qui sommes-nous
              </PillButton>
            </div>
          </div>
        </Bezel>
      </Reveal>
    </section>
  );
}
