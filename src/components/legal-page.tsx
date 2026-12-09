import { isPrelaunch } from "@/lib/site";
import { proseCls } from "./editorial";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <header className="mb-8 space-y-3 border-b border-asphalt-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-best-text">Informations</p>
        <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] text-asphalt-100 sm:text-5xl">{title}</h1>
        <p className="text-sm text-asphalt-400">Dernière mise à jour : {updated}</p>
      </header>
      <div className={proseCls}>{children}</div>
    </article>
  );
}

/** Rappel affiché en tête des pages qui décrivent le comparateur tant qu'il n'est pas ouvert. */
export function PrelaunchNotice() {
  if (!isPrelaunch()) return null;
  return (
    <p className="rounded-2xl border border-best/30 bg-best/5 p-4 text-sm text-asphalt-100">
      Le comparateur Ridopti est en préparation. Cette page décrit les règles qui s&apos;appliqueront dès son ouverture.
    </p>
  );
}

/** Valeur manquante : visible en jaune tant qu'elle n'est pas renseignée (voir TODO.md). */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-warn/20 px-1 text-warn">[À COMPLÉTER : {children}]</mark>;
}

/** Affiche la valeur si elle existe, sinon le repère « à compléter ». */
export function Field({ value, todo }: { value: string | null; todo: string }) {
  return value ? <>{value}</> : <Todo>{todo}</Todo>;
}
