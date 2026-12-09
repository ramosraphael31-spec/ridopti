"use client";

import { useEffect } from "react";

/**
 * Compte une vue de fiche produit (agrégat journalier, aucune donnée personnelle, pas de cookie).
 * Sert à choisir les produits "chauds" rafraîchis toutes les heures.
 */
// Dédoublonnage en mémoire seulement : aucun stockage sur le terminal (pas de consentement requis).
const sent = new Set<string>();

export function ViewBeacon({ productId }: { productId: string }) {
  useEffect(() => {
    if (sent.has(productId)) return;
    sent.add(productId);
    navigator.sendBeacon?.("/api/view", JSON.stringify({ productId }));
  }, [productId]);
  return null;
}
