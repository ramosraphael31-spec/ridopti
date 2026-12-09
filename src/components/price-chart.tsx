"use client";

import { useRef, useState } from "react";
import { formatPrice } from "@/lib/money";

/**
 * Historique du prix mini livré (une série → pas de légende).
 * Ligne 2 px orange validée sur fond sombre, grille discrète, crosshair + infobulle qui
 * s'accroche au jour le plus proche, et vue tableau accessible sans survol.
 */
export function PriceChart({ points }: { points: { day: string; minTotalCents: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  if (points.length < 2) {
    return <p className="text-sm text-asphalt-400">Pas encore assez d&apos;historique pour tracer une courbe.</p>;
  }

  const W = 400;
  const H = 170;
  const pad = { l: 4, r: 62, t: 12, b: 24 };
  const times = points.map((p) => new Date(p.day).getTime());
  const values = points.map((p) => p.minTotalCents);
  const tMin = times[0];
  const tMax = times.at(-1)!;
  const vMin = Math.min(...values);
  const vMax = Math.max(...values);
  const span = Math.max(vMax - vMin, vMax * 0.05);
  const yLo = vMin - span * 0.15;
  const yHi = vMax + span * 0.15;
  const x = (t: number) => pad.l + ((t - tMin) / Math.max(1, tMax - tMin)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - yLo) / (yHi - yLo)) * (H - pad.t - pad.b);

  // Ligne en escalier : un prix reste valable jusqu'au changement suivant.
  let d = `M${x(times[0])},${y(values[0])}`;
  for (let i = 1; i < points.length; i++) d += ` H${x(times[i])} V${y(values[i])}`;

  const ticks = [vMin, vMax];
  const minIdx = values.indexOf(vMin);
  const fmtDay = (s: string) => new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

  const onMove = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    for (let i = 1; i < times.length; i++) if (Math.abs(x(times[i]) - px) < Math.abs(x(times[best]) - px)) best = i;
    setHover(best);
  };

  const h = hover !== null ? points[hover] : null;

  return (
    <figure className="space-y-2">
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-pan-y"
          role="img"
          aria-label={`Prix le plus bas sur 90 jours : de ${formatPrice(vMin)} à ${formatPrice(vMax)}`}
          onPointerMove={(e) => onMove(e.clientX)}
          onPointerDown={(e) => onMove(e.clientX)}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#d3d0ca" strokeWidth={1} strokeDasharray="2 4" />
              <text x={W - pad.r + 6} y={y(v) + 4} fill="#61656c" fontSize={12} className="tabular">
                {formatPrice(v)}
              </text>
            </g>
          ))}
          <path d={d} fill="none" stroke="var(--color-best-line)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {/* Point bas annoté (étiquette sélective) */}
          <circle cx={x(times[minIdx])} cy={y(vMin)} r={4} fill="var(--color-best-line)" stroke="#ffffff" strokeWidth={2} />
          <text x={pad.l} y={H - 6} fill="#61656c" fontSize={12}>
            {fmtDay(points[0].day)}
          </text>
          <text x={W - pad.r} y={H - 6} fill="#61656c" fontSize={12} textAnchor="end">
            {fmtDay(points.at(-1)!.day)}
          </text>
          {h && hover !== null && (
            <g pointerEvents="none">
              <line x1={x(times[hover])} x2={x(times[hover])} y1={pad.t} y2={H - pad.b} stroke="#61656c" strokeWidth={1} />
              <circle cx={x(times[hover])} cy={y(values[hover])} r={5} fill="var(--color-best-line)" stroke="#ffffff" strokeWidth={2} />
            </g>
          )}
          {/* Zone de survol plus grande que la ligne */}
          <rect x={0} y={0} width={W} height={H} fill="transparent" />
        </svg>
        {h && hover !== null && (
          <div
            className="pointer-events-none absolute top-0 rounded-lg border border-asphalt-700 bg-asphalt-850 px-2.5 py-1.5 text-xs shadow-lg"
            style={{ left: `${Math.min(75, (x(times[hover]) / W) * 100)}%` }}
          >
            <p className="font-semibold text-asphalt-100 tabular">{formatPrice(h.minTotalCents)}</p>
            <p className="text-asphalt-400">{fmtDay(h.day)}</p>
          </div>
        )}
      </div>
      <figcaption className="text-xs text-asphalt-400">
        Prix total livré le plus bas observé chaque jour, toutes tailles, offres en stock. Plus bas sur la période :{" "}
        <strong className="text-asphalt-100 tabular">{formatPrice(vMin)}</strong> le {fmtDay(points[minIdx].day)}
      </figcaption>
      <details className="text-xs text-asphalt-400">
        <summary className="cursor-pointer hover:text-asphalt-100">Voir les données</summary>
        <table className="mt-2 w-full max-w-xs">
          <thead>
            <tr className="text-left">
              <th className="py-1 font-medium">Jour</th>
              <th className="py-1 text-right font-medium">Prix mini livré</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.day} className="border-t border-asphalt-800">
                <td className="py-1">{fmtDay(p.day)}</td>
                <td className="py-1 text-right tabular text-asphalt-100">{formatPrice(p.minTotalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
