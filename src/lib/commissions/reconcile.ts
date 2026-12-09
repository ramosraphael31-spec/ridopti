import { inArray, isNotNull, sql } from "drizzle-orm";
import type { DB } from "../db";
import { clicks, commissions, merchants } from "../db/schema";
import { getCommissionAdapters } from "./adapters";

/**
 * Récupère les transactions des plateformes et les rattache aux clics via le sub-ID.
 * Upsert sur (network, transactionId) : les statuts sont mis à jour à chaque passage.
 * Fenêtre glissante de 90 jours (délai de validation des ventes + retours).
 */
export async function reconcileCommissions(db: DB, now = new Date()) {
  const since = new Date(now.getTime() - 90 * 86_400_000);
  const ms = await db.select({ id: merchants.id, networkMerchantId: merchants.networkMerchantId }).from(merchants).where(isNotNull(merchants.networkMerchantId));
  const advertiserToMerchant = Object.fromEntries(ms.map((m) => [m.networkMerchantId!, m.id]));

  let upserted = 0;
  let linked = 0;
  for (const adapter of getCommissionAdapters(advertiserToMerchant)) {
    const batch = [];
    for await (const tx of adapter.fetchTransactions(since)) batch.push(tx);
    if (!batch.length) continue;

    const subIds = batch.map((t) => t.subId).filter((s): s is string => !!s);
    const clickRows = subIds.length
      ? await db.select({ id: clicks.id, subId: clicks.subId, merchantId: clicks.merchantId }).from(clicks).where(inArray(clicks.subId, subIds))
      : [];
    const clickBySub = new Map(clickRows.map((c) => [c.subId, c]));

    const values = batch.map((t) => {
      const click = t.subId ? clickBySub.get(t.subId) : undefined;
      if (click) linked++;
      return {
        network: t.network,
        transactionId: t.transactionId,
        merchantId: t.merchantId ?? click?.merchantId ?? null,
        subId: t.subId,
        clickId: click?.id ?? null,
        saleAmountCents: t.saleAmountCents,
        commissionCents: t.commissionCents,
        currency: t.currency,
        status: t.status,
        transactionAt: t.transactionAt,
        raw: t.raw,
      };
    });
    const res = await db
      .insert(commissions)
      .values(values)
      .onConflictDoUpdate({
        target: [commissions.network, commissions.transactionId],
        set: {
          status: sql`excluded.status`,
          commissionCents: sql`excluded.commission_cents`,
          saleAmountCents: sql`excluded.sale_amount_cents`,
          clickId: sql`COALESCE(excluded.click_id, ${commissions.clickId})`,
          merchantId: sql`COALESCE(excluded.merchant_id, ${commissions.merchantId})`,
          updatedAt: sql`now()`,
        },
      })
      .returning({ id: commissions.id });
    upserted += res.length;
  }
  return { upserted, linked };
}
