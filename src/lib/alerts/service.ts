import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { getConfig } from "../config";
import type { DB } from "../db";
import { launchSubscribers, priceAlerts, products } from "../db/schema";
import { button, escapeHtml, layout, sendEmail } from "../email";
import { MARKET_LABELS } from "../market";
import { formatPrice } from "../money";
import { offersForMarket, rankOffers } from "../pricing/engine";
import { productPath, siteUrl } from "../urls";
import { MAX_ALERTS_PER_EMAIL, shouldNotify, type AlertInput } from "./rules";
import { signLink, type LinkKind } from "./tokens";

function links(kind: LinkKind, id: string) {
  const { ref, t } = signLink(kind, id);
  const q = `id=${ref}&t=${t}`;
  return {
    confirm: siteUrl(`/alertes/confirmer?${q}`),
    unsubscribe: siteUrl(`/alertes/desabonner?${q}`),
    /** En-tête List-Unsubscribe : désinscription en un clic depuis la messagerie (POST). */
    oneClick: siteUrl(`/api/alertes/desabonner?${q}`),
  };
}

const FOOTER = (unsub: string) =>
  `Vous recevez cet email parce que vous l'avez demandé sur ridopti.fr. <a href="${escapeHtml(unsub)}" style="color:#6b6f76">Se désinscrire</a> en un clic.`;

// ---------------------------------------------------------------------------
// Alertes prix
// ---------------------------------------------------------------------------

/**
 * Crée une alerte en attente et envoie l'email de confirmation.
 * Réponse identique que l'adresse soit nouvelle ou non : on ne révèle pas qui est inscrit.
 */
export async function createAlert(db: DB, input: AlertInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const [product] = await db
    .select({ id: products.id, brand: products.brand, model: products.model, category: products.category, slug: products.slug })
    .from(products)
    .where(eq(products.id, input.productId));
  if (!product) return { ok: false, error: "Produit inconnu." };

  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(priceAlerts)
    .where(and(eq(priceAlerts.email, input.email), inArray(priceAlerts.status, ["pending", "active"])));
  if (n >= MAX_ALERTS_PER_EMAIL) return { ok: false, error: `${MAX_ALERTS_PER_EMAIL} alertes maximum par adresse. Supprimez-en une depuis un email d'alerte.` };

  const [created] = await db.insert(priceAlerts).values(input).returning({ id: priceAlerts.id });
  const url = links("a", created.id);

  const name = `${product.brand} ${product.model}`;
  const what = `${name}${input.size ? `, taille ${input.size}` : ""}, sous ${formatPrice(input.targetCents)} livré ${MARKET_LABELS[input.market as keyof typeof MARKET_LABELS].in}`;
  await sendEmail({
    to: input.email,
    subject: `Confirmez votre alerte prix : ${name}`,
    text: `Bonjour,\n\nConfirmez votre alerte : ${what}.\n${url.confirm}\n\nSans confirmation, aucune alerte ne sera envoyée.\n\nSe désinscrire : ${url.unsubscribe}`,
    html: layout(
      "Confirmez votre alerte prix",
      `<p>Nous vous préviendrons quand ce prix sera atteint :</p><p><strong>${escapeHtml(what)}</strong></p>${button(url.confirm, "Confirmer l'alerte")}<p style="color:#6b6f76;font-size:13px">Sans confirmation, aucune alerte ne sera envoyée et votre adresse sera supprimée sous 30 jours.</p>`,
      FOOTER(url.unsubscribe),
    ),
    unsubscribeUrl: url.oneClick,
  });
  return { ok: true };
}

export type LinkResult = "done" | "already" | "unknown";

/** Confirme une alerte ou une inscription à partir d'un lien signé déjà vérifié. */
export async function confirmLink(db: DB, kind: LinkKind, id: string): Promise<LinkResult> {
  const table = kind === "a" ? priceAlerts : launchSubscribers;
  const done = await db.update(table).set({ status: "active", confirmedAt: new Date() }).where(and(eq(table.id, id), eq(table.status, "pending"))).returning({ id: table.id });
  if (done.length) return "done";
  const [row] = await db.select({ status: table.status }).from(table).where(eq(table.id, id));
  return row ? "already" : "unknown";
}

export async function unsubscribeLink(db: DB, kind: LinkKind, id: string): Promise<LinkResult> {
  const table = kind === "a" ? priceAlerts : launchSubscribers;
  const done = await db
    .update(table)
    .set({ status: "unsubscribed", unsubscribedAt: new Date() })
    .where(and(eq(table.id, id), inArray(table.status, ["pending", "active"])))
    .returning({ id: table.id });
  if (done.length) return "done";
  const [row] = await db.select({ status: table.status }).from(table).where(eq(table.id, id));
  return row ? "already" : "unknown";
}

/**
 * Vérifie les alertes actives après les imports et envoie les emails dus.
 * Même calcul que la fiche produit : offres livrables dans le pays de l'alerte, port vers ce pays,
 * en stock et vérifiées depuis moins de OFFER_STALE_HOURS.
 */
export async function checkAlerts(db: DB, now = new Date()): Promise<{ checked: number; sent: number }> {
  const { OFFER_STALE_HOURS } = getConfig();
  const alerts = await db.select().from(priceAlerts).where(eq(priceAlerts.status, "active"));
  if (!alerts.length) return { checked: 0, sent: 0 };
  const productIds = [...new Set(alerts.map((a) => a.productId))];

  const rows = await db.execute<{
    id: string; product_id: string; merchant_country: string; ships_to: string[] | null; shipping_rates: Record<string, { flatCents: number | null; freeThresholdCents: number | null }> | null;
    size: string | null; price_cents: number; shipping_cents: number; in_stock: boolean; status: string; price_checked_at: string; merchant_name: string;
  }>(sql`
    SELECT o.id, o.product_id, m.country AS merchant_country, m.ships_to, m.shipping_rates, o.size, o.price_cents, o.shipping_cents,
           o.in_stock, o.status, o.price_checked_at, m.name AS merchant_name
    FROM offers o JOIN merchants m ON m.id = o.merchant_id
    WHERE o.status = 'active' AND m.enabled AND o.product_id IN (${sql.join(productIds.map((id) => sql`${id}::uuid`), sql`, `)})`);
  const byProduct = new Map<string, typeof rows extends Iterable<infer R> ? R[] : never>();
  for (const r of rows) byProduct.set(r.product_id, [...(byProduct.get(r.product_id) ?? []), r]);

  const prods = await db.select({ id: products.id, brand: products.brand, model: products.model, category: products.category, slug: products.slug }).from(products).where(inArray(products.id, productIds));
  const productById = new Map(prods.map((p) => [p.id, p]));

  let sent = 0;
  for (const alert of alerts) {
    const offers = (byProduct.get(alert.productId) ?? [])
      .filter((o) => !alert.size || o.size === alert.size)
      .map((o) => ({
        id: o.id, status: o.status, inStock: o.in_stock, priceCheckedAt: o.price_checked_at, priceCents: Number(o.price_cents), shippingCents: Number(o.shipping_cents),
        merchantCountry: o.merchant_country, shipsTo: o.ships_to, shippingRates: o.shipping_rates, merchantName: o.merchant_name,
      }));
    const best = rankOffers(offersForMarket(offers, alert.market), now, OFFER_STALE_HOURS).find((r) => r.bucket === "eligible") ?? null;
    if (!shouldNotify(alert, best?.totalCents ?? null, now) || !best) continue;
    const product = productById.get(alert.productId);
    if (!product) continue;

    const link = links("a", alert.id);
    const name = `${product.brand} ${product.model}`;
    const url = siteUrl(productPath(product));
    const res = await sendEmail({
      to: alert.email,
      subject: `${name} : ${formatPrice(best.totalCents)} livré`,
      text: `Bonne nouvelle : ${name}${alert.size ? ` en taille ${alert.size}` : ""} est à ${formatPrice(best.totalCents)} livré chez ${best.offer.merchantName} (votre seuil : ${formatPrice(alert.targetCents)}).\n${url}\n\nLes prix changent vite : vérifiez le prix sur le site du marchand avant d'acheter.\n\nSe désinscrire de cette alerte : ${link.unsubscribe}`,
      html: layout(
        `${name} : ${formatPrice(best.totalCents)} livré`,
        `<p>${escapeHtml(name)}${alert.size ? ` en taille <strong>${escapeHtml(alert.size)}</strong>` : ""} est passé sous votre seuil de ${formatPrice(alert.targetCents)} :</p><p style="font-size:28px;font-weight:800;margin:8px 0">${formatPrice(best.totalCents)} <span style="font-size:14px;font-weight:400;color:#6b6f76">livré chez ${escapeHtml(best.offer.merchantName)}</span></p>${button(url, "Voir les prix")}<p style="color:#6b6f76;font-size:13px">Les prix changent vite : vérifiez le prix sur le site du marchand avant d'acheter.</p>`,
        FOOTER(link.unsubscribe),
      ),
      unsubscribeUrl: link.oneClick,
    });
    if (!res.ok) continue;
    await db.update(priceAlerts).set({ lastNotifiedAt: now, lastNotifiedTotalCents: best.totalCents }).where(eq(priceAlerts.id, alert.id));
    sent++;
  }
  return { checked: alerts.length, sent };
}

/** Supprime les inscriptions jamais confirmées après 30 jours (minimisation des données). */
export async function purgeUnconfirmed(db: DB, now = new Date()) {
  const limit = new Date(now.getTime() - 30 * 86_400_000);
  await db.delete(priceAlerts).where(and(eq(priceAlerts.status, "pending"), lt(priceAlerts.createdAt, limit)));
  await db.delete(launchSubscribers).where(and(eq(launchSubscribers.status, "pending"), lt(launchSubscribers.createdAt, limit)));
}

// ---------------------------------------------------------------------------
// Liste d'attente (mode « bientôt disponible »)
// ---------------------------------------------------------------------------

export async function joinWaitlist(db: DB, email: string): Promise<void> {
  const [existing] = await db.select().from(launchSubscribers).where(eq(launchSubscribers.email, email));
  if (existing?.status === "active") return; // déjà inscrit : rien à faire, même réponse
  // Une demande récente en attente : on ne renvoie pas d'email (évite d'inonder une adresse).
  if (existing?.status === "pending" && existing.createdAt > new Date(Date.now() - 3_600_000)) return;
  let id = existing?.id;
  if (id) {
    await db.update(launchSubscribers).set({ status: "pending", createdAt: new Date(), unsubscribedAt: null }).where(eq(launchSubscribers.id, id));
  } else {
    const [row] = await db.insert(launchSubscribers).values({ email }).onConflictDoNothing().returning({ id: launchSubscribers.id });
    if (!row) return; // course entre deux envois du formulaire
    id = row.id;
  }
  const url = links("l", id);
  await sendEmail({
    to: email,
    subject: "Confirmez votre inscription : lancement de Ridopti",
    text: `Bonjour,\n\nConfirmez votre adresse pour être prévenu du lancement du comparateur Ridopti :\n${url.confirm}\n\nUn seul email au lancement, puis rien sans votre accord.\n\nSe désinscrire : ${url.unsubscribe}`,
    html: layout(
      "Confirmez votre inscription",
      `<p>Vous serez prévenu du lancement du comparateur d'équipement moto Ridopti.</p>${button(url.confirm, "Confirmer mon adresse")}<p style="color:#6b6f76;font-size:13px">Un seul email au lancement, puis rien sans votre accord.</p>`,
      FOOTER(url.unsubscribe),
    ),
    unsubscribeUrl: url.oneClick,
  });
}

