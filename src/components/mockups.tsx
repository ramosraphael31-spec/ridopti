import type { ReactNode } from "react";
import { LogoMark } from "./logo";

/**
 * Mockups illustratifs de l'interface (vitrine « bientôt disponible »).
 * Tout est dessiné en code : produits et marchands FICTIFS, données d'exemple.
 * Ne jamais y mettre une vraie marque ou un vrai marchand tant qu'aucun partenariat n'existe.
 */

/** Casque intégral stylisé, vue de profil. */
export function HelmetArt({ color = "#16181b", accent = "#ff6a13", className = "" }: { color?: string; accent?: string; className?: string }) {
  const id = color.replace("#", "");
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden>
      <defs>
        <linearGradient id={`shell-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.82" />
          <stop offset="0.55" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3f46" />
          <stop offset="0.5" stopColor="#0b0c0e" />
          <stop offset="1" stopColor="#26292e" />
        </linearGradient>
      </defs>
      <ellipse cx="108" cy="146" rx="76" ry="6" fill="#000" opacity="0.08" />
      <path d="M28 108C22 64 52 26 100 24c42-2 70 18 80 46l8 34c2 14-6 26-20 30l-102 2c-22 0-34-10-38-28Z" fill={color} />
      <path d="M28 108C22 64 52 26 100 24c42-2 70 18 80 46l8 34c2 14-6 26-20 30l-102 2c-22 0-34-10-38-28Z" fill={`url(#shell-${id})`} />
      <path d="M46 66c24-26 66-34 106-26" fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />
      <path d="M118 54c24-6 52 0 64 16l4 22c-20 4-48 4-66-2-12-6-14-28-2-36Z" fill="url(#visor)" />
      <path d="M124 60c18-4 38-1 50 8" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M116 92c22 6 50 6 70 1" fill="none" stroke="#000" strokeOpacity="0.4" strokeWidth="2" />
      <path d="M172 108h10M170 116h10" stroke="#000" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 128c30-8 80-8 110 0v6l-102 2Z" fill="#000" opacity="0.45" />
      <circle cx="112" cy="84" r="4" fill="#000" opacity="0.25" />
      <ellipse cx="80" cy="42" rx="28" ry="8" fill="#fff" opacity="0.2" transform="rotate(-16 80 42)" />
    </svg>
  );
}

/** Mini courbe de prix (90 jours) avec point bas annoté. */
export function Sparkline({ className = "" }: { className?: string }) {
  const pts = [62, 60, 61, 58, 59, 55, 57, 52, 54, 50, 51, 46, 48, 44, 47, 40, 42, 36, 39, 34, 37, 33];
  const w = 220;
  const h = 70;
  const step = w / (pts.length - 1);
  const d = pts.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)} ${v - 4}`).join(" ");
  const low = pts.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6a13" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff6a13" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h}Z`} fill="url(#spark-fill)" />
      <path d={d} fill="none" stroke="#f2660f" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={low * step} cy={pts[low] - 4} r="3.5" fill="#f2660f" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

/** Cadre de téléphone (îlot dynamique, bords arrondis, reflet). */
export function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative w-[270px] rounded-[2.75rem] bg-[#16181b] p-[9px] shadow-float ring-1 ring-black/20 ${className}`}>
      <div className="pointer-events-none absolute inset-0 rounded-[2.75rem] shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.12)]" />
      <div className="relative h-[560px] overflow-hidden rounded-[2.2rem] bg-asphalt-950">
        <div className="absolute left-1/2 top-2.5 z-10 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#0b0c0e]" />
        {children}
      </div>
    </div>
  );
}

/** Fenêtre de navigateur (barre d'adresse, boutons). */
export function BrowserFrame({ url, children, className = "" }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-black/[0.07] ${className}`}>
      <div className="flex items-center gap-3 border-b border-asphalt-800 bg-asphalt-950/80 px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto flex w-1/2 min-w-0 items-center justify-center gap-1.5 rounded-md bg-asphalt-850 px-3 py-1 text-[11px] text-asphalt-400">
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0" aria-hidden>
            <path d="M3 5.5V4a3 3 0 0 1 6 0v1.5M2.5 5.5h7v5h-7z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="truncate">{url}</span>
        </div>
        <span className="w-10" />
      </div>
      {children}
    </div>
  );
}

/** Écran téléphone : fiche produit avec meilleur prix livré. */
export function PhoneProductScreen() {
  return (
    <div className="flex h-full flex-col text-asphalt-100">
      <div className="flex items-center justify-between px-6 pb-2 pt-3 text-[11px] font-semibold">
        <span>9:41</span>
        <span className="flex items-center gap-1" aria-hidden>
          <span className="h-2 w-3 rounded-[2px] bg-asphalt-100" />
          <span className="h-2 w-4 rounded-[2px] border border-asphalt-100" />
        </span>
      </div>
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <span className="flex items-center gap-1.5">
          <LogoMark className="h-5 w-5" />
          <span className="font-display text-sm font-extrabold uppercase italic">
            Rid<span className="text-best-display">opti</span>
          </span>
        </span>
        <span className="h-6 w-6 rounded-full bg-asphalt-850" />
      </div>
      <div className="mx-3 rounded-2xl bg-gradient-to-br from-white to-asphalt-850 px-6 pb-2 pt-3">
        <HelmetArt className="mx-auto h-28 w-auto" />
      </div>
      <div className="space-y-2.5 px-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-asphalt-400">Casque intégral</p>
            <p className="font-display text-lg font-bold uppercase leading-tight">Apex R · Carbon</p>
          </div>
          <span className="rounded-full bg-asphalt-850 px-2 py-0.5 text-[9px] font-semibold text-asphalt-300">ECE 22.06</span>
        </div>
        <div className="flex gap-1.5">
          {["S", "M", "L", "XL"].map((s) => (
            <span key={s} className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ring-1 ${s === "M" ? "bg-best/10 text-best-text ring-best" : "bg-white text-asphalt-300 ring-black/10"}`}>
              {s}
            </span>
          ))}
        </div>
        <div className="rounded-2xl bg-best p-3 text-best-ink shadow-glow">
          <p className="text-[9px] font-bold uppercase tracking-wider opacity-75">Meilleur prix livré · taille M</p>
          <p className="font-display text-[34px] font-extrabold leading-none tabular">249,90 €</p>
          <p className="mt-0.5 text-[10px] font-semibold">Marchand A · port offert · vérifié il y a 2 h</p>
        </div>
        <div className="divide-y divide-asphalt-800 rounded-xl bg-white px-3 ring-1 ring-black/[0.05]">
          {[
            ["Marchand B", "+ 6,90 € de port", "256,80 €"],
            ["Marchand C", "Port offert", "264,00 €"],
          ].map(([m, d, p]) => (
            <div key={m} className="flex items-center justify-between py-2 text-[11px]">
              <span>
                <span className="block font-semibold">{m}</span>
                <span className="text-[9px] text-asphalt-400">{d}</span>
              </span>
              <span className="font-display text-sm font-bold tabular">{p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const LISTING = [
  { name: "Apex R", color: "#16181b", price: "249,90 €", merchants: 4, drop: "−12 %" },
  { name: "Strada GT", color: "#e9e7e3", price: "189,00 €", merchants: 3 },
  { name: "Vortex", color: "#c2410c", price: "319,00 €", merchants: 5, drop: "−8 %" },
  { name: "Nomad", color: "#2b4c7e", price: "229,90 €", merchants: 2 },
  { name: "Pulse", color: "#5d6b4f", price: "159,90 €", merchants: 4 },
  { name: "Circuit", color: "#7a1f2b", price: "399,00 €", merchants: 3 },
];

/** Écran navigateur : page catégorie avec filtres et grille de produits. */
export function BrowserListingScreen() {
  return (
    <div className="grid grid-cols-1 gap-5 bg-asphalt-950 p-4 text-asphalt-100 sm:grid-cols-[150px_1fr] sm:p-5">
      <aside className="hidden space-y-4 text-[11px] sm:block">
        <p className="font-display text-base font-bold uppercase leading-none">Filtres</p>
        {[
          ["Taille", ["S", "M", "L", "XL"]],
          ["Homologation", ["ECE 22.06"]],
        ].map(([t, opts]) => (
          <div key={t as string} className="space-y-1.5">
            <p className="font-semibold text-asphalt-400">{t}</p>
            <div className="flex flex-wrap gap-1">
              {(opts as string[]).map((o) => (
                <span key={o} className={`rounded-md px-1.5 py-0.5 ring-1 ${o === "M" || o === "ECE 22.06" ? "bg-best/10 text-best-text ring-best/60" : "bg-white ring-black/10"}`}>
                  {o}
                </span>
              ))}
            </div>
          </div>
        ))}
        <div className="space-y-1.5">
          <p className="font-semibold text-asphalt-400">Prix max</p>
          <div className="h-1 rounded-full bg-asphalt-800">
            <div className="h-1 w-2/3 rounded-full bg-best" />
          </div>
          <p className="text-asphalt-400">350 €</p>
        </div>
      </aside>
      <div className="space-y-3">
        <div className="flex items-end justify-between">
          <p className="font-display text-xl font-extrabold uppercase leading-none">Casques intégraux</p>
          <p className="hidden text-[10px] text-asphalt-400 sm:block">Trié par prix total livré</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {LISTING.map((p) => (
            <div key={p.name} className="relative rounded-xl bg-white p-2 ring-1 ring-black/[0.05]">
              {p.drop && <span className="absolute left-2 top-2 rounded-md bg-best px-1.5 py-0.5 font-display text-[10px] font-bold text-best-ink">{p.drop}</span>}
              <div className="rounded-lg bg-gradient-to-br from-white to-asphalt-850 p-2">
                <HelmetArt color={p.color} className="mx-auto h-14 w-auto" />
              </div>
              <p className="mt-1.5 text-[11px] font-semibold">{p.name}</p>
              <p className="text-[10px] text-asphalt-400">
                dès <span className="font-display text-sm font-bold text-best-text tabular">{p.price}</span>
              </p>
              <p className="text-[9px] text-asphalt-400">{p.merchants} marchands</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Petite notification flottante (verre dépoli léger). */
export function FloatingChip({ icon, title, text, className = "" }: { icon: ReactNode; title: string; text: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-white/90 p-2.5 pr-4 shadow-float ring-1 ring-black/[0.06] ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-best/10 text-best-text">{icon}</span>
      <span className="leading-tight">
        <span className="block text-[12px] font-semibold text-asphalt-100">{title}</span>
        <span className="block text-[11px] text-asphalt-400">{text}</span>
      </span>
    </div>
  );
}

export const icons = {
  down: (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      <path d="M3 6l5.5 5.5 3-3L17 14M17 14h-4.5M17 14V9.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6.75 10.25 9 12.5l4.25-4.75" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  truck: (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      <path d="M2.5 5.5h9v8h-9zM11.5 8.5h3l2.5 2.75v2.25h-5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="6" cy="14.5" r="1.5" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14.5" cy="14.5" r="1.5" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      <path d="M10 2.75 16 5v4.5c0 3.75-2.5 6.5-6 7.75C6.5 16 4 13.25 4 9.5V5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
};
