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

/**
 * Marchands réels. Désactivés tant que le programme n'est pas accepté ET le flux branché.
 * `shipsTo` / `shippingRates` : à remplir depuis la page livraison du marchand avant de l'afficher
 * hors de son pays (sinon il n'apparaît que dans son pays, avec le port de son flux).
 * Statut des candidatures : docs/connecteurs.md.
 */
export const REAL_MERCHANTS: MerchantConfig[] = [
  // --- Kwanko / NetAffiliation ---
  { ...base, id: "motoblouz", name: "Motoblouz", country: "FR", network: "kwanko", clickRefParam: "subid", notes: "Kwanko / NetAffiliation. Compte éditeur Kwanko créé le 09/12/2026, candidature au programme à envoyer après validation." },

  // --- Effinity (ex-Effiliation) ---
  { ...base, id: "maxxess", name: "Maxxess", country: "FR", network: "effinity", clickRefParam: "effi_id", notes: "Effinity, ~6 % annoncés (annuaire, non vérifié). Inscription Effinity envoyée le 09/12/2026." },
  { ...base, id: "speedway", name: "Speedway", country: "FR", network: "effinity", clickRefParam: "effi_id", notes: "Effinity. Inscription Effinity envoyée le 09/12/2026." },
  { ...base, id: "dafy-moto", name: "Dafy Moto", country: "FR", network: "effinity", clickRefParam: "effi_id", notes: "Programme Effinity indiqué fermé : à démarcher en direct." },

  // --- Awin (éditeur 3183134, compte actif le 09/12/2026) ---
  { ...base, id: "polo-motorrad-de", name: "Polo Motorrad", country: "DE", network: "awin", clickRefParam: "clickref", comparatorAllowed: true, notes: "Awin DE, candidature envoyée le 09/12/2026. CG lues : comparateur autorisé ; commission hors TVA et hors port ; marque interdite en SEA (y compris fautes et variantes) ; codes promo Awin uniquement ; pas de co-branding. Livraison vers la France à vérifier (page « Versand ») avant de remplir shipsTo." },
  { ...base, id: "polo-motorrad-ch", name: "Polo Motorrad", country: "CH", network: "awin", currency: "CHF", clickRefParam: "clickref", notes: "Awin CH, candidature envoyée le 09/12/2026. Prix en CHF : l'affichage des francs suisses est à faire avant activation (le site compare en euros)." },
  { ...base, id: "ttw-offroad", name: "TTW Offroad", country: "DE", network: "awin", clickRefParam: "clickref", notes: "Awin DE, tout-terrain (motocross / enduro). Candidature envoyée le 09/12/2026." },
  { ...base, id: "g-lab", name: "g-lab", country: "DE", network: "awin", clickRefParam: "clickref", notes: "Awin DE. Candidature envoyée le 09/12/2026." },
  { ...base, id: "moto24", name: "moto24", country: "DE", network: "awin", clickRefParam: "clickref", notes: "Awin DE (ID annonceur 16934) : vêtements, casques, bagagerie (Held, Hepco & Becker, GIVI…). Candidature envoyée le 09/12/2026." },

  // --- Webgains (inscription envoyée le 09/12/2026) ---
  { ...base, id: "fc-moto", name: "FC-Moto", country: "DE", network: "webgains", clickRefParam: "clickref", notes: "Webgains, 3 à 8 % annoncés, programmes FR / ES / DE / IT. À demander après validation du compte." },
  { ...base, id: "motoin", name: "Motoin", country: "DE", network: "webgains", clickRefParam: "clickref", notes: "Webgains (ou CJ), 4 à 6 % annoncés. À confirmer." },
  { ...base, id: "alpinestars", name: "Alpinestars", country: "ES", network: "webgains", clickRefParam: "clickref", notes: "Webgains ES 8 % annoncés (boutique de marque). À confirmer." },

  // --- Belboon (inscription à faire) ---
  { ...base, id: "louis", name: "Louis", country: "DE", network: "belboon", clickRefParam: null, notes: "Belboon, 3 à 5 % annoncés. Paramètre sub-ID Belboon à confirmer." },
  { ...base, id: "motardinn", name: "Motardinn", country: "ES", network: "belboon", clickRefParam: null, notes: "Groupe Tradeinn, 5 à 10 % annoncés. Plateforme à confirmer (Belboon d'après un annuaire)." },

  // --- Sans programme trouvé : à démarcher en direct ---
  { ...base, id: "moto-axxe", name: "Moto-Axxe", country: "FR", network: "direct", notes: "Annoncé sur Takeads (pas d'adaptateur). À démarcher en direct si besoin." },
  { ...base, id: "le-motard-bleu", name: "Le Motard Bleu", country: "FR", network: "direct", notes: "Aucun programme trouvé. À démarcher en direct." },
  { ...base, id: "icasque", name: "iCasque", country: "FR", network: "direct", notes: "Spécialiste casques, aucun programme trouvé. À démarcher en direct." },
  { ...base, id: "motobuykers", name: "Motobuykers", country: "ES", network: "direct", notes: "7 % annoncés, plateforme inconnue. À confirmer." },
];

export const ALL_MERCHANTS = [...DEMO_MERCHANTS, ...REAL_MERCHANTS];
