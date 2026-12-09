"use client";

import { useEffect, useState } from "react";
import { formatAge } from "@/lib/pricing/engine";

/**
 * "il y a 3 h" calculé côté navigateur : la page est servie depuis le cache,
 * l'âge affiché doit rester juste au moment où on la lit.
 */
export function TimeAgo({ iso, prefix = "" }: { iso: string; prefix?: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setLabel(formatAge(iso, new Date()));
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, [iso]);
  const date = new Date(iso);
  return (
    <time dateTime={iso} title={date.toLocaleString("fr-FR")} suppressHydrationWarning>
      {prefix}
      {label ?? `le ${date.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}`}
    </time>
  );
}
