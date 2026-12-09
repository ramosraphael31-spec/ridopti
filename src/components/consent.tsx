"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Consentement cookies conforme aux recommandations CNIL :
 * - « Refuser » aussi visible et accessible que « Accepter » ;
 * - aucun traceur non exempté avant le choix ;
 * - choix conservé 6 mois, modifiable à tout moment (lien « Gérer les cookies » du pied de page).
 *
 * Ce que fait Ridopti sans consentement : rien qui dépose un traceur. Le comptage des clics /go
 * est anonyme (pas de cookie, pas d'IP stockée) et sert au fonctionnement du service.
 * Les cookies d'affiliation sont déposés par le MARCHAND / la plateforme après redirection,
 * sous leur responsabilité.
 * Avec consentement : chargement du script d'analytics (NEXT_PUBLIC_ANALYTICS_*) s'il est configuré.
 */

const KEY = "ridopti-consent";
const MAX_AGE_MS = 182 * 86_400_000;
const EVENT = "ridopti:consent-open";

type Consent = { analytics: boolean; at: number };

export function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    return Date.now() - c.at > MAX_AGE_MS ? null : c;
  } catch {
    return null;
  }
}

// Petit store externe autour de localStorage (lu sans setState dans un effet, sans écart d'hydratation).
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const SERVER = "__server__";
function snapshot() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function ConsentBanner() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => SERVER);
  const [forced, setForced] = useState(false);
  const consent = raw === SERVER ? null : readConsent();
  const open = raw !== SERVER && (forced || !consent);

  useEffect(() => {
    const reopen = () => setForced(true);
    window.addEventListener(EVENT, reopen);
    return () => window.removeEventListener(EVENT, reopen);
  }, []);

  useEffect(() => {
    if (consent?.analytics) loadAnalytics();
  }, [consent?.analytics]);

  const choose = (analytics: boolean) => {
    localStorage.setItem(KEY, JSON.stringify({ analytics, at: Date.now() }));
    setForced(false);
    for (const l of listeners) l();
  };

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title" className="fixed inset-x-0 bottom-0 z-50 p-2 sm:p-4">
      <div className="mx-auto max-w-2xl rounded-2xl border border-asphalt-700 bg-asphalt-850 p-3 shadow-2xl sm:p-4">
        <p id="consent-title" className="text-xs text-asphalt-300 sm:text-sm">
          <strong className="text-asphalt-100">Cookies ?</strong> On aimerait mesurer l&apos;audience (stats anonymisées). Rien
          n&apos;est déposé sans ton accord, refuser ne change rien au service.{" "}
          <Link href="/confidentialite" className="underline">
            Détails
          </Link>
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => choose(false)} className="rounded-xl border border-asphalt-400 px-4 py-2 text-sm font-semibold text-asphalt-100 hover:bg-asphalt-800">
            Refuser
          </button>
          <button type="button" onClick={() => choose(true)} className="rounded-xl border border-asphalt-400 px-4 py-2 text-sm font-semibold text-asphalt-100 hover:bg-asphalt-800">
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}

export function ManageConsentLink() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(EVENT))} className="hover:text-asphalt-100">
      Gérer les cookies
    </button>
  );
}

let analyticsLoaded = false;
function loadAnalytics() {
  const src = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT;
  const domain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;
  if (analyticsLoaded || !src || !domain) return;
  analyticsLoaded = true;
  const s = document.createElement("script");
  s.src = src;
  s.defer = true;
  s.dataset.domain = domain;
  document.head.appendChild(s);
}
