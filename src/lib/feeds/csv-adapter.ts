import { getConfig } from "../config";
import { parsePriceToCents } from "../money";
import { filterSkus, fixturePath, readCsvFile, readCsvUrl } from "./source";
import type { FeedAdapter, FetchOptions, MerchantConfig, Network, NormalizedOffer, RawOffer } from "./types";

/** Pour chaque champ interne, les noms de colonnes possibles dans le flux (premier non vide gagnant). */
export interface ColumnMapping {
  sku: string[];
  groupId?: string[];
  ean: string[];
  mpn: string[];
  brand: string[];
  title: string[];
  size: string[];
  color: string[];
  price: string[];
  shipping: string[];
  currency: string[];
  inStock: string[];
  stockQuantity?: string[];
  affiliateUrl: string[];
  imageUrl: string[];
  category: string[];
  homologation?: string[];
}

export interface CsvAdapterOptions {
  network: Network;
  delimiter: string;
  mapping: ColumnMapping;
  supportsPartial: boolean;
  /** Placeholders remplacés dans feedUrl (ex. {AWIN_FEED_API_KEY}). Valeurs lues dans la config. */
  secrets?: string[];
}

/**
 * Premier champ non vide parmi `keys`. Les en-têtes sont comparés sans tenir compte de la casse :
 * selon le programme, une même plateforme écrit `Product_Title`, `product_title` ou `PRODUCT_TITLE`.
 */
export function pick(raw: RawOffer, keys: string[] | undefined): string | null {
  if (!keys) return null;
  let lower: Map<string, string | undefined> | null = null;
  for (const k of keys) {
    let v = raw[k];
    if (v === undefined) {
      lower ??= new Map(Object.entries(raw).map(([key, val]) => [key.toLowerCase(), val]));
      v = lower.get(k.toLowerCase());
    }
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  return null;
}

const IN_STOCK = new Set(["1", "true", "yes", "y", "oui", "in stock", "instock", "en stock", "disponible", "available", "auf lager", "en stock.", "si", "sí"]);
const OUT_OF_STOCK = new Set(["0", "false", "no", "n", "non", "out of stock", "outofstock", "rupture", "indisponible", "épuisé", "epuise", "nicht verfügbar", "agotado"]);

export function parseStock(value: string | null, quantity: string | null): boolean {
  if (quantity !== null && /^\d+$/.test(quantity)) return Number(quantity) > 0;
  if (value === null) return true; // absence d'info : on suppose dispo, le flux sera revérifié
  const v = value.trim().toLowerCase();
  if (IN_STOCK.has(v)) return true;
  if (OUT_OF_STOCK.has(v)) return false;
  if (/^\d+$/.test(v)) return Number(v) > 0;
  return !/(rupture|out of stock|épuisé|agotado)/i.test(v);
}

export function createCsvAdapter(opts: CsvAdapterOptions): FeedAdapter {
  const m = opts.mapping;
  return {
    network: opts.network,
    supportsPartial: opts.supportsPartial,

    async *fetch(merchant: MerchantConfig, fetchOpts: FetchOptions = {}): AsyncIterable<RawOffer> {
      const cfg = getConfig();
      let source: AsyncIterable<RawOffer>;
      if (!cfg.FEEDS_USE_FIXTURES && merchant.feedUrl) {
        source = readCsvUrl(fillSecrets(merchant.feedUrl, opts.secrets ?? []), { delimiter: opts.delimiter });
      } else {
        const file = merchant.fixturePath
          ? fixtureVariantPath(merchant.fixturePath, fetchOpts.fixtureVariant)
          : fixturePath(opts.network, merchant.id, fetchOpts.fixtureVariant);
        source = readCsvFile(file, { delimiter: opts.delimiter });
      }
      // Les plateformes ne filtrant pas côté serveur, le filtrage par SKU se fait au fil du stream.
      yield* filterSkus(source, (row) => pick(row, m.sku), fetchOpts.skus);
    },

    normalize(raw: RawOffer, merchant: MerchantConfig, fetchedAt: Date): NormalizedOffer {
      const priceRaw = pick(raw, m.price);
      const shippingRaw = pick(raw, m.shipping);
      return {
        merchantId: merchant.id,
        merchantSku: pick(raw, m.sku) ?? "",
        groupId: pick(raw, m.groupId),
        ean: pick(raw, m.ean),
        mpn: pick(raw, m.mpn),
        brand: pick(raw, m.brand),
        title: pick(raw, m.title) ?? "",
        size: pick(raw, m.size),
        color: pick(raw, m.color),
        priceCents: parsePriceToCents(priceRaw),
        shippingCents: shippingRaw === null ? null : parsePriceToCents(shippingRaw),
        currency: pick(raw, m.currency)?.toUpperCase() ?? null,
        inStock: parseStock(pick(raw, m.inStock), pick(raw, m.stockQuantity)),
        affiliateUrl: pick(raw, m.affiliateUrl),
        imageUrl: pick(raw, m.imageUrl),
        merchantCategory: pick(raw, m.category),
        homologation: pick(raw, m.homologation),
        fetchedAt,
      };
    },
  };
}

function fixtureVariantPath(p: string, variant?: string | null) {
  if (!variant) return absolute(p);
  return absolute(p.replace(/\.csv$/, `.${variant}.csv`));
}

function absolute(p: string) {
  return p.startsWith("/") ? p : `${process.cwd()}/${p}`;
}

function fillSecrets(url: string, names: string[]): string {
  const cfg = getConfig() as unknown as Record<string, string | undefined>;
  let out = url;
  for (const name of names) {
    const value = cfg[name];
    if (out.includes(`{${name}}`)) {
      if (!value) throw new Error(`Variable ${name} manquante pour télécharger le flux.`);
      out = out.replaceAll(`{${name}}`, encodeURIComponent(value));
    }
  }
  return out;
}
