import Link from "next/link";
import { formatGuideDate, type Guide } from "@/content/guides";

export function GuideCard({ guide: g }: { guide: Guide }) {
  return (
    <Link
      href={`/guides/${g.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-asphalt-800 bg-asphalt-900 p-5 transition-colors hover:border-asphalt-600"
    >
      <p className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-asphalt-400">
        <span className="text-best-text">{g.category}</span>
        <span>{g.minutes} min de lecture</span>
      </p>
      <h2 className="font-display text-2xl font-bold uppercase leading-tight text-asphalt-100">{g.short}</h2>
      <p className="flex-1 text-sm leading-relaxed text-asphalt-300">{g.description}</p>
      <p className="text-xs text-asphalt-400">
        Mis à jour le {formatGuideDate(g.updated)} · <span className="font-semibold text-asphalt-100 group-hover:text-best-text">Lire →</span>
      </p>
    </Link>
  );
}
