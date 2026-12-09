export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-8 leading-relaxed text-asphalt-300 [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:text-asphalt-100 [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-asphalt-100">
      <h1 className="font-display text-4xl font-extrabold uppercase text-asphalt-100">{title}</h1>
      <p className="text-sm text-asphalt-400">Dernière mise à jour : {updated}</p>
      {children}
    </article>
  );
}

/** Champ à compléter : visible en jaune tant qu'il n'est pas rempli (voir TODO.md). */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-warn/20 px-1 text-warn">[À COMPLÉTER : {children}]</mark>;
}
