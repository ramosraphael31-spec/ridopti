"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { createAlertAction, joinWaitlistAction, type FormState } from "@/app/alertes/actions";
import { DEFAULT_MARKET, MARKET_LABELS, readStoredMarket, subscribeMarket } from "@/lib/market";

const IDLE: FormState = { status: "idle" };
const field = "w-full rounded-xl border border-asphalt-700 bg-asphalt-900 px-4 py-3 text-asphalt-100 placeholder:text-asphalt-400";

/** Champ piège : invisible pour un humain, rempli par les robots. */
function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Site web <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Feedback({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-warn" : "text-sm font-semibold text-asphalt-100"}>
      {state.message}
    </p>
  );
}

function Consent({ children }: { children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-xs leading-relaxed text-asphalt-400">
      <input type="checkbox" name="consent" required className="mt-0.5 size-4 shrink-0 accent-[var(--color-best)]" />
      <span>
        {children} Désinscription en un clic dans chaque email.{" "}
        <Link href="/confidentialite" className="underline hover:text-asphalt-100">Confidentialité</Link>
      </span>
    </label>
  );
}

/** Alerte prix sur la fiche produit : taille, pays de livraison et prix cible. */
export function PriceAlertForm({ productId, productName, sizes, suggestedCents }: { productId: string; productName: string; sizes: string[]; suggestedCents: number | null }) {
  const [state, action, pending] = useActionState(createAlertAction, IDLE);
  const market = useSyncExternalStore(subscribeMarket, readStoredMarket, () => DEFAULT_MARKET);
  if (state.status === "ok") return <Feedback state={state} />;
  const suggested = suggestedCents ? Math.max(1, Math.floor((suggestedCents * 0.9) / 100)) : "";
  return (
    <form action={action} className="relative space-y-3">
      <Honeypot />
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="market" value={market} />
      <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="space-y-1 text-sm">
          <span className="text-asphalt-300">Votre email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="vous@exemple.fr" className={field} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-asphalt-300">Taille</span>
          <select name="size" className={field} defaultValue="">
            <option value="">Toutes</option>
            {sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-asphalt-300">Prix cible (€)</span>
          <input name="target" inputMode="decimal" required defaultValue={suggested} placeholder="250" className={field} />
        </label>
      </div>
      <p className="text-xs text-asphalt-400">
        Prix total livré {MARKET_LABELS[market].in} (pays choisi dans « Livraison »), au maximum un email par jour.
      </p>
      <Consent>J&apos;accepte de recevoir par email les baisses de prix du {productName}.</Consent>
      <Feedback state={state} />
      <button disabled={pending} className="rounded-full bg-asphalt-100 px-6 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Un instant…" : "Créer l'alerte"}
      </button>
    </form>
  );
}

/** « Prévenez-moi au lancement » (mode bientôt disponible). */
export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlistAction, IDLE);
  if (state.status === "ok") return <Feedback state={state} />;
  return (
    <form action={action} className="relative mx-auto max-w-md space-y-3 text-left">
      <Honeypot />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="waitlist-email">Votre email</label>
        <input id="waitlist-email" name="email" type="email" required autoComplete="email" placeholder="vous@exemple.fr" className={`${field} rounded-full`} />
        <button disabled={pending} className="shrink-0 rounded-full bg-asphalt-100 px-6 py-3 font-semibold text-white disabled:opacity-60">
          {pending ? "Un instant…" : "Prévenez-moi"}
        </button>
      </div>
      <Consent>J&apos;accepte de recevoir un email au lancement du comparateur.</Consent>
      <Feedback state={state} />
    </form>
  );
}
