import type { Network } from "../feeds/types";

export type CommissionStatus = "pending" | "approved" | "declined";

export interface NormalizedTransaction {
  network: Network;
  transactionId: string;
  /** ID marchand Ridopti (résolu depuis l'ID annonceur de la plateforme). */
  merchantId: string | null;
  /** Sub-ID / clickref renvoyé par la plateforme : relie la vente au clic Ridopti. */
  subId: string | null;
  saleAmountCents: number;
  commissionCents: number;
  currency: string;
  status: CommissionStatus;
  transactionAt: Date;
  raw: unknown;
}

export interface CommissionAdapter {
  network: Network;
  /** Transactions modifiées depuis `since` (les statuts évoluent : en attente → validée / annulée). */
  fetchTransactions(since: Date): AsyncIterable<NormalizedTransaction>;
}
