import { createHmac, timingSafeEqual } from "node:crypto";
import { getConfig } from "../config";

/**
 * Liens des emails (confirmer, se désinscrire) : `?id=<a|l>_<uuid>&t=<signature>`.
 * La signature HMAC-SHA256 prouve que le lien vient de nous ; rien n'est stocké en base, et le
 * même lien reste valable dans tous les emails d'une alerte.
 */
export type LinkKind = "a" | "l"; // a = alerte prix, l = liste d'attente du lancement

const DEV_SECRET = "dev-email-link-secret-change-me-0000000000";

function secret(): string {
  const cfg = getConfig();
  if (cfg.EMAIL_LINK_SECRET) return cfg.EMAIL_LINK_SECRET;
  if (cfg.RESEND_API_KEY) throw new Error("EMAIL_LINK_SECRET manquant : obligatoire pour envoyer de vrais emails.");
  return DEV_SECRET;
}

function sign(ref: string): string {
  return createHmac("sha256", secret()).update(`ridopti-email-link:${ref}`).digest("base64url").slice(0, 32);
}

export function linkRef(kind: LinkKind, id: string) {
  return `${kind}_${id}`;
}

export function signLink(kind: LinkKind, id: string): { ref: string; t: string } {
  const ref = linkRef(kind, id);
  return { ref, t: sign(ref) };
}

/** Renvoie le type et l'id si la signature est bonne, sinon null. */
export function verifyLink(ref: unknown, t: unknown): { kind: LinkKind; id: string } | null {
  if (typeof ref !== "string" || typeof t !== "string") return null;
  const m = /^([al])_([0-9a-f-]{36})$/i.exec(ref);
  if (!m || !/^[A-Za-z0-9_-]{32}$/.test(t)) return null;
  const expected = Buffer.from(sign(ref));
  const given = Buffer.from(t);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { kind: m[1] as LinkKind, id: m[2].toLowerCase() };
}
