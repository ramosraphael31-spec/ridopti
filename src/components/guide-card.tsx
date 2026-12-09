import Link from "next/link";
import { formatGuideDate, type Guide } from "@/content/guides";
import { Bezel } from "./ui";

export function GuideCard({ guide: g }: { guide: Guide }) {
  return (
    <Link href={`/guides/${g.slug}`} className="group block h-full transition-transform duration-700 ease-spring hover:-translate-y-1">
      <Bezel className="h-full transition-shadow duration-700 ease-spring group-hover:shadow-float" core="flex h-full flex-col gap-4 p-6 sm:p-7">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]">
          <span className="rounded-full bg-best/10 px-2.5 py-1 text-best-text">{g.category}</span>
          <span className="text-asphalt-400">{g.minutes} min</span>
        </div>
        <h2 className="font-display text-3xl font-bold uppercase leading-[0.95] text-asphalt-100">{g.short}</h2>
        <p className="flex-1 text-sm leading-relaxed text-asphalt-400">{g.description}</p>
        <div className="flex items-center justify-between border-t border-asphalt-800 pt-4 text-xs text-asphalt-400">
          <span>Mis à jour le {formatGuideDate(g.updated)}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-asphalt-850 text-asphalt-100 transition-all duration-500 ease-spring group-hover:translate-x-0.5 group-hover:bg-best group-hover:text-best-ink">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
              <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </Bezel>
    </Link>
  );
}
