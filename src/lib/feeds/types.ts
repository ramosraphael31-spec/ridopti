export type Network = "awin" | "kwanko" | "effinity" | "webgains" | "belboon" | "tradedoubler" | "rakuten" | "direct";

export const NETWORKS: Network[] = ["awin", "kwanko", "effinity", "webgains", "belboon", "tradedoubler", "rakuten", "direct"];

/** Marchés (pays de livraison) couverts par Ridopti. */
export const MARKETS = ["FR", "BE", "CH", "ES", "DE", "IT"] as const;
export type Market = (typeof MARKETS)[number];

/** Frais de port d'un marchand vers un pays donné. */
export interface ShippingRate {
  flatCents: number | null;
  /** Livraison offerte à partir de ce prix produit. */
  freeThresholdCents: number | null;
}

/** Configuration d'un marchand (source : src/config/merchants.ts, surchargée par l'admin en base). */
export interface MerchantConfig {
  id: string;
  name: string;
  country: string;
  network: Network;
  networkMerchantId?: string | null;
  /** URL réelle du flux (une fois l'inscription acceptée). */
  feedUrl?: string | null;
  /** Fixture utilisée tant que les accès réels ne sont pas disponibles. */
  fixturePath?: string | null;
  enabled: boolean;
  fullRefreshHours: number;
  hotRefreshMinutes: number;
  currency: string;
  /** Frais de port par défaut si le flux ne les fournit pas. */
  shippingFlatCents?: number | null;
  /** Livraison offerte à partir de ce montant (prix produit). */
  freeShippingThresholdCents?: number | null;
  /**
   * Pays livrés en plus du pays du marchand. Vide / null = pays du marchand uniquement.
   * Une offre n'est montrée dans un autre pays que si ce pays est listé ET a un tarif dans
   * `shippingRates` : sans tarif connu, le prix total serait faux, donc on ne l'affiche pas.
   */
  shipsTo?: string[] | null;
  /** Tarifs de port par pays de destination (hors pays du marchand, couvert par le flux). */
  shippingRates?: Record<string, ShippingRate> | null;
  commissionRate?: number | null;
  /** Nom du paramètre sub-ID / clickref ajouté au lien affilié. */
  clickRefParam?: string | null;
  comparatorAllowed?: boolean | null;
  notes?: string | null;
}

/** Ligne brute telle que lue dans le flux (CSV → objet clé/valeur). */
export type RawOffer = Record<string, string | undefined>;

export interface NormalizedOffer {
  merchantId: string;
  merchantSku: string;
  /** ID du modèle parent chez le marchand (regroupe les tailles), si le flux le fournit. */
  groupId: string | null;
  ean: string | null;
  mpn: string | null;
  brand: string | null;
  title: string;
  size: string | null;
  color: string | null;
  /** Centimes. null = prix manquant (rejeté plus loin). */
  priceCents: number | null;
  /** Centimes. null = non fourni par le flux → table de frais du marchand. */
  shippingCents: number | null;
  currency: string | null;
  inStock: boolean;
  affiliateUrl: string | null;
  imageUrl: string | null;
  /** Texte de catégorie du marchand, utilisé pour classer le produit. */
  merchantCategory: string | null;
  homologation: string | null;
  fetchedAt: Date;
}

export interface FetchOptions {
  /** Ne retourner que ces SKUs (palier "hot" / vérification au clic). */
  skus?: string[];
  /** Variante de fixture (ex. "update") pour simuler un second import. */
  fixtureVariant?: string | null;
}

export interface FeedAdapter {
  network: Network;
  /** Indique si la plateforme permet un téléchargement partiel (palier horaire). */
  supportsPartial: boolean;
  fetch(merchant: MerchantConfig, options?: FetchOptions): AsyncIterable<RawOffer>;
  normalize(raw: RawOffer, merchant: MerchantConfig, fetchedAt: Date): NormalizedOffer;
}
