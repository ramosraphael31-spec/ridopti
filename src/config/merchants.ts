import type { MerchantConfig } from "@/lib/feeds/types";

/**
 * Registre des marchands (MerchantConfig).
 *
 * - `npm run db:seed` insère ces lignes en base si elles n'existent pas.
 * - Ensuite, la base fait foi : l'admin modifie activation, fréquence et frais de port
 *   sans redéploiement. Le seed ne réécrase jamais un marchand existant.
 * - Tout marchand réel est DÉSACTIVÉ par défaut. Avant activation : vérifier dans le programme
 *   que les « sites comparateurs de prix » sont autorisés (voir docs/connecteurs.md).
 */

/** Marchands fictifs branchés sur les fixtures (démo / dev / tests). */
export const DEMO_MERCHANTS: MerchantConfig[] = [
  {
    id: "motopiste-fr",
    name: "MotoPiste (démo FR)",
    country: "FR",
    network: "kwanko",
    networkMerchantId: "K-5501",
    fixturePath: "fixtures/feeds/kwanko/motopiste-fr.csv",
    enabled: true,
    fullRefreshHours: 6,
    hotRefreshMinutes: 60,
    currency: "EUR",
    shippingFlatCents: 690,
    freeShippingThresholdCents: 9900,
    commissionRate: 0.08,
    clickRefParam: "subid",
    comparatorAllowed: true,
    notes: "Marchand fictif — fixture Kwanko (séparateur ;).",
  },
  {
    id: "rutamoto-es",
    name: "RutaMoto (démo ES)",
    country: "ES",
    network: "awin",
    networkMerchantId: "90001",
    fixturePath: "fixtures/feeds/awin/rutamoto-es.csv",
    enabled: true,
    fullRefreshHours: 6,
    hotRefreshMinutes: 60,
    currency: "EUR",
    shippingFlatCents: 995,
    freeShippingThresholdCents: 15000,
    commissionRate: 0.07,
    clickRefParam: "clickref",
    comparatorAllowed: true,
    notes: "Marchand fictif — fixture Awin, pas d'EAN sur une partie du catalogue.",
  },
  {
    id: "kurvenwerk-de",
    name: "Kurvenwerk (démo DE)",
    country: "DE",
    network: "awin",
    networkMerchantId: "90002",
    fixturePath: "fixtures/feeds/awin/kurvenwerk-de.csv",
    enabled: true,
    fullRefreshHours: 6,
    hotRefreshMinutes: 60,
    currency: "EUR",
    shippingFlatCents: 1290,
    freeShippingThresholdCents: 20000,
    commissionRate: 0.06,
    clickRefParam: "clickref",
    comparatorAllowed: true,
    notes: "Marchand fictif — fixture Awin, titres en allemand, anomalies de prix.",
  },
];

const base = {
  enabled: false,
  fullRefreshHours: 6,
  hotRefreshMinutes: 60,
  currency: "EUR",
  shippingFlatCents: null,
  freeShippingThresholdCents: null,
  commissionRate: null,
  comparatorAllowed: null,
} satisfies Partial<MerchantConfig>;

/** Marchands réels à démarcher. Désactivés tant que le programme n'est pas validé. */
export const REAL_MERCHANTS: MerchantConfig[] = [
  { ...base, id: "motoblouz", name: "Motoblouz", country: "FR", network: "kwanko", clickRefParam: "subid", notes: "Kwanko, jusqu'à 11 % annoncés. À confirmer." },
  { ...base, id: "le-motard-bleu", name: "Le Motard Bleu", country: "FR", network: "awin", clickRefParam: "clickref", notes: "Awin." },
  { ...base, id: "motobuykers", name: "Motobuykers", country: "ES", network: "awin", clickRefParam: "clickref", notes: "Plateforme à confirmer (7 % annoncés)." },
  { ...base, id: "dafy-moto", name: "Dafy Moto", country: "FR", network: "awin", clickRefParam: "clickref", notes: "Plateforme à confirmer." },
  { ...base, id: "motardinn", name: "Motardinn", country: "ES", network: "awin", clickRefParam: "clickref", notes: "Plateforme à confirmer (groupe Tradeinn)." },
  { ...base, id: "fc-moto", name: "FC-Moto", country: "DE", network: "awin", clickRefParam: "clickref", notes: "Plateforme à confirmer." },
  { ...base, id: "louis", name: "Louis", country: "DE", network: "awin", clickRefParam: "clickref", notes: "Plateforme à confirmer." },
  { ...base, id: "icasque", name: "iCasque", country: "FR", network: "direct", notes: "Spécialiste casques — plateforme à confirmer." },
];

export const ALL_MERCHANTS = [...DEMO_MERCHANTS, ...REAL_MERCHANTS];
