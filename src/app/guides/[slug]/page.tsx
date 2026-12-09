import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, MerchantBand, Prose } from "@/components/editorial";
import { findGuide, formatGuideDate, GUIDES } from "@/content/guides";
import { isPrelaunch } from "@/lib/site";
import { siteUrl } from "@/lib/urls";
import { GuideCard } from "@/components/guide-card";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = findGuide((await params).slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, modifiedTime: g.updated },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = findGuide((await params).slug);
  if (!g) notFound();
  const others = GUIDES.filter((o) => o.slug !== g.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    dateModified: g.updated,
    inLanguage: "fr-FR",
    author: { "@type": "Organization", name: "Ridopti" },
    publisher: { "@type": "Organization", name: "Ridopti", logo: { "@type": "ImageObject", url: siteUrl("/icon-512.png") } },
    mainEntityOfPage: siteUrl(`/guides/${g.slug}`),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-asphalt-400">
        <Link href="/" className="hover:text-asphalt-100">Accueil</Link> / <Link href="/guides" className="hover:text-asphalt-100">Guides</Link>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0 space-y-6">
          <header className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-best-text">{g.category} · {g.minutes} min de lecture</p>
            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] text-asphalt-100 sm:text-5xl">{g.title}</h1>
            <p className="text-sm text-asphalt-400">Par la rédaction Ridopti · mis à jour le {formatGuideDate(g.updated)}</p>
          </header>
          <aside className="rounded-2xl border border-best/30 bg-best/5 p-5">
            <p className="mb-3 font-display text-lg font-bold uppercase tracking-wide text-best-text">À retenir</p>
            <ul className="space-y-2 text-asphalt-100">
              {g.keyPoints.map((k) => (
                <li key={k} className="flex gap-3">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-best" />
                  <span>{k}</span>
                </li>
              ))}
            </ul>
          </aside>
          <Prose className="text-[17px]">{g.body()}</Prose>
          <p className="border-t border-asphalt-800 pt-6 text-sm text-asphalt-400">
            Ce guide n&apos;est ni sponsorisé ni rédigé par une marque. Les informations réglementaires sont données à titre indicatif :
            en cas de doute, réfère-toi aux textes officiels et aux notices des fabricants.
          </p>
        </article>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.75rem] bg-white shadow-soft ring-1 ring-black/[0.05] p-5">
            <p className="font-display text-xl font-bold uppercase text-asphalt-100">
              {isPrelaunch() ? "Le comparateur arrive" : "Compare les prix"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-asphalt-300">
              {isPrelaunch()
                ? "Bientôt, Ridopti comparera les prix des marchands moto, frais de port compris, taille par taille."
                : "Ridopti compare les prix des marchands moto, frais de port compris, taille par taille."}
            </p>
            <div className="mt-4">
              <ButtonLink href={isPrelaunch() ? "/comment-on-classe-les-offres" : "/"} variant="ghost">
                {isPrelaunch() ? "Découvrir la méthode" : "Voir le comparateur"}
              </ButtonLink>
            </div>
          </div>
        </aside>
      </div>
      <section className="mt-16 space-y-5">
        <h2 className="font-display text-2xl font-bold uppercase text-asphalt-100">Autres guides</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <GuideCard guide={o} />
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-16">
        <MerchantBand />
      </div>
    </div>
  );
}
