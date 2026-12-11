"use server";

import { confirmLink, createAlert, joinWaitlist, unsubscribeLink, type LinkResult } from "@/lib/alerts/service";
import { normalizeEmail, parseAlertForm } from "@/lib/alerts/rules";
import { verifyLink } from "@/lib/alerts/tokens";
import { getDb } from "@/lib/db";
import { databaseConfigured } from "@/lib/db/available";

export type FormState = { status: "idle" | "ok" | "error"; message?: string };

/** Champ piège invisible : un robot le remplit, un humain non. */
function isBot(form: FormData) {
  return String(form.get("website") ?? "") !== "";
}

const UNAVAILABLE: FormState = { status: "error", message: "Service momentanément indisponible. Réessayez plus tard." };

export async function createAlertAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { status: "ok" };
  if (!databaseConfigured()) return UNAVAILABLE;
  const parsed = parseAlertForm(form);
  if (!parsed.ok) return { status: "error", message: parsed.error };
  try {
    const res = await createAlert(getDb(), parsed.value);
    if (!res.ok) return { status: "error", message: res.error };
  } catch (e) {
    console.error("createAlert", (e as Error).message);
    return UNAVAILABLE;
  }
  return { status: "ok", message: "C'est noté ! Cliquez sur le lien reçu par email pour activer l'alerte." };
}

export async function joinWaitlistAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (isBot(form)) return { status: "ok" };
  if (!databaseConfigured()) return UNAVAILABLE;
  const email = normalizeEmail(form.get("email"));
  if (!email) return { status: "error", message: "Adresse email invalide." };
  if (form.get("consent") !== "on") return { status: "error", message: "Cochez la case pour être prévenu." };
  try {
    await joinWaitlist(getDb(), email);
  } catch (e) {
    console.error("joinWaitlist", (e as Error).message);
    return UNAVAILABLE;
  }
  return { status: "ok", message: "Merci ! Confirmez votre adresse avec le lien reçu par email." };
}

export async function linkAction(_prev: LinkResult | null, form: FormData): Promise<LinkResult> {
  const link = verifyLink(form.get("id"), form.get("t"));
  if (!link || !databaseConfigured()) return "unknown";
  const db = getDb();
  return form.get("op") === "confirm" ? confirmLink(db, link.kind, link.id) : unsubscribeLink(db, link.kind, link.id);
}
