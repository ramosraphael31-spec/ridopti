import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getConfig } from "../config";
import type { Network } from "../feeds/types";
import { parsePriceToCents } from "../money";
import type { CommissionAdapter, CommissionStatus, NormalizedTransaction } from "./types";

/**
 * Statuts plateforme → statut Ridopti.
 * Retours fréquents en équipement moto (tailles) : beaucoup de "declined" attendus.
 */
export function mapStatus(network: Network, status: string): CommissionStatus {
  const s = status.toLowerCase();
  if (["approved", "validated", "valide", "validée", "accepted", "confirmed", "paid"].includes(s)) return "approved";
  if (["declined", "rejected", "refused", "cancelled", "canceled", "annulee", "annulée", "deleted"].includes(s)) return "declined";
  return "pending";
}

interface FixtureTx {
  id: string;
  advertiserId: string;
  clickRef?: string;
  saleAmount: string | number;
  commission: string | number;
  currency?: string;
  status: string;
  /** Date ISO, ou `daysAgo` (relatif à aujourd'hui) pour que la démo reste dans la fenêtre. */
  date?: string;
  daysAgo?: number;
}

/**
 * Adaptateur mock : lit fixtures/transactions/<network>.json.
 * À remplacer par l'appel API réel (voir commentaires) une fois les accès obtenus.
 */
function fixtureAdapter(network: Network, advertiserToMerchant: Record<string, string>): CommissionAdapter {
  return {
    network,
    async *fetchTransactions(since: Date) {
      const file = path.join(process.cwd(), "fixtures", "transactions", `${network}.json`);
      if (!existsSync(file)) return;
      const list = JSON.parse(readFileSync(file, "utf8")) as FixtureTx[];
      for (const t of list) {
        const at = t.date ? new Date(t.date) : new Date(Date.now() - (t.daysAgo ?? 0) * 86_400_000);
        if (at < since) continue;
        const tx: NormalizedTransaction = {
          network,
          transactionId: t.id,
          merchantId: advertiserToMerchant[t.advertiserId] ?? null,
          subId: t.clickRef ?? null,
          saleAmountCents: parsePriceToCents(t.saleAmount) ?? 0,
          commissionCents: parsePriceToCents(t.commission) ?? 0,
          currency: t.currency ?? "EUR",
          status: mapStatus(network, t.status),
          transactionAt: at,
          raw: t,
        };
        yield tx;
      }
    },
  };
}

/**
 * Awin — API réelle (à brancher) :
 *   GET https://api.awin.com/publishers/{AWIN_PUBLISHER_ID}/transactions/?startDate=...&endDate=...&timezone=Europe/Paris
 *   Authorization: Bearer {AWIN_API_TOKEN}
 *   Champs : id, advertiserId, clickRefs.clickRef, saleAmount.amount, commissionAmount.amount, commissionStatus, transactionDate
 *   Fenêtre max 31 jours par appel.
 * Kwanko — API stats/conversions (format à confirmer à l'ouverture du compte), sub-ID = paramètre "subid".
 */
export function getCommissionAdapters(advertiserToMerchant: Record<string, string>): CommissionAdapter[] {
  const cfg = getConfig();
  const adapters: CommissionAdapter[] = [];
  // Tant que les accès réels ne sont pas branchés, les mocks lisent les fixtures.
  if (!cfg.AWIN_API_TOKEN || cfg.FEEDS_USE_FIXTURES) adapters.push(fixtureAdapter("awin", advertiserToMerchant));
  if (!cfg.KWANKO_API_TOKEN || cfg.FEEDS_USE_FIXTURES) adapters.push(fixtureAdapter("kwanko", advertiserToMerchant));
  return adapters;
}
