import { createCsvAdapter } from "../csv-adapter";
import type { FeedAdapter, Network } from "../types";

/**
 * Awin — flux "Create-a-Feed" (CSV, séparateur virgule, souvent gzip).
 * URL type (à mettre dans MerchantConfig.feedUrl, la clé reste dans .env) :
 * https://productdata.awin.com/datafeed/download/apikey/{AWIN_FEED_API_KEY}/language/fr/fid/<FEED_ID>/columns/aw_deep_link,product_name,aw_product_id,merchant_product_id,merchant_image_url,merchant_category,search_price,currency,delivery_cost,brand_name,colour,ean,mpn,model_number,in_stock,stock_quantity,Fashion:size,product_GTIN,parent_product_id/format/csv/delimiter/%2C/compression/gzip/
 * Awin ne permet pas de télécharger une liste de SKUs : le palier horaire refiltre le flux complet.
 */
export const awinAdapter = createCsvAdapter({
  network: "awin",
  delimiter: ",",
  supportsPartial: false,
  secrets: ["AWIN_FEED_API_KEY"],
  mapping: {
    sku: ["merchant_product_id", "aw_product_id"],
    groupId: ["parent_product_id", "item_group_id"],
    ean: ["ean", "product_GTIN", "upc"],
    mpn: ["mpn", "model_number"],
    brand: ["brand_name"],
    title: ["product_name"],
    size: ["Fashion:size", "size"],
    color: ["colour", "color"],
    price: ["search_price", "store_price", "display_price"],
    shipping: ["delivery_cost"],
    currency: ["currency"],
    inStock: ["in_stock"],
    stockQuantity: ["stock_quantity"],
    affiliateUrl: ["aw_deep_link"],
    imageUrl: ["merchant_image_url", "aw_image_url"],
    category: ["merchant_category", "category_name"],
    homologation: ["custom_1"],
  },
});

/**
 * Kwanko — flux produits CSV (séparateur point-virgule). Les en-têtes exacts dépendent du
 * programme : à vérifier sur le premier vrai flux (voir docs/ajouter-un-marchand.md).
 * Palier horaire : pas d'API produit unitaire connue → refiltrage du flux.
 */
export const kwankoAdapter = createCsvAdapter({
  network: "kwanko",
  delimiter: ";",
  supportsPartial: false,
  secrets: ["KWANKO_API_TOKEN"],
  mapping: {
    sku: ["id_produit", "product_id", "sku"],
    groupId: ["id_parent", "parent_id"],
    ean: ["ean", "gtin", "ean13"],
    mpn: ["reference_fabricant", "mpn", "ref_fabricant"],
    brand: ["marque", "brand"],
    title: ["nom", "name", "titre"],
    size: ["taille", "size"],
    color: ["couleur", "color"],
    price: ["prix", "price", "prix_ttc"],
    shipping: ["frais_de_port", "shipping", "frais_livraison"],
    currency: ["devise", "currency"],
    inStock: ["disponibilite", "stock", "availability"],
    stockQuantity: ["quantite", "quantity"],
    affiliateUrl: ["url", "url_tracking", "lien"],
    imageUrl: ["url_image", "image", "image_url"],
    category: ["categorie", "category"],
    homologation: ["homologation"],
  },
});

/**
 * Préréglages pour les autres plateformes. Formats à confirmer à l'ouverture des comptes :
 * le mapping se corrige ici sans toucher au reste de la chaîne.
 */
export const effiliationAdapter = createCsvAdapter({
  network: "effiliation",
  delimiter: "|",
  supportsPartial: false,
  secrets: ["EFFILIATION_API_KEY"],
  mapping: {
    sku: ["sku", "id"],
    groupId: ["parent_sku"],
    ean: ["ean"],
    mpn: ["mpn", "manufacturer_ref"],
    brand: ["brand", "marque"],
    title: ["name", "title"],
    size: ["size", "taille"],
    color: ["color", "couleur"],
    price: ["price", "prix"],
    shipping: ["shipping_cost", "fdp"],
    currency: ["currency"],
    inStock: ["availability", "stock"],
    affiliateUrl: ["url", "tracking_url"],
    imageUrl: ["image", "image_url"],
    category: ["category"],
  },
});

export const tradedoublerAdapter = createCsvAdapter({
  network: "tradedoubler",
  delimiter: ",",
  supportsPartial: true, // l'API Products de Tradedoubler accepte des filtres (à valider)
  secrets: ["TRADEDOUBLER_API_TOKEN"],
  mapping: {
    sku: ["sourceProductId", "TDProductId"],
    groupId: ["groupingId"],
    ean: ["ean"],
    mpn: ["mpn", "manufacturerArticleNumber"],
    brand: ["brand"],
    title: ["name"],
    size: ["size"],
    color: ["color"],
    price: ["price"],
    shipping: ["shippingCost"],
    currency: ["currency"],
    inStock: ["availability", "inStock"],
    affiliateUrl: ["productUrl"],
    imageUrl: ["imageUrl"],
    category: ["merchantCategoryName", "categories"],
  },
});

export const rakutenAdapter = createCsvAdapter({
  network: "rakuten",
  delimiter: "|",
  supportsPartial: false,
  secrets: ["RAKUTEN_API_TOKEN", "RAKUTEN_SID"],
  mapping: {
    sku: ["sku_number", "product_id"],
    ean: ["upc", "ean"],
    mpn: ["manufacturer_part_number"],
    brand: ["brand", "manufacturer_name"],
    title: ["product_name"],
    size: ["size"],
    color: ["color"],
    price: ["sale_price", "retail_price"],
    shipping: ["shipping"],
    currency: ["currency"],
    inStock: ["availability"],
    affiliateUrl: ["product_url"],
    imageUrl: ["image_url"],
    category: ["primary_category", "secondary_category"],
  },
});

/** Flux fourni directement par un marchand (sans plateforme) : format interne Ridopti. */
export const directAdapter = createCsvAdapter({
  network: "direct",
  delimiter: ",",
  supportsPartial: false,
  mapping: {
    sku: ["sku"],
    groupId: ["group_id"],
    ean: ["ean"],
    mpn: ["mpn"],
    brand: ["brand"],
    title: ["title"],
    size: ["size"],
    color: ["color"],
    price: ["price"],
    shipping: ["shipping"],
    currency: ["currency"],
    inStock: ["in_stock"],
    affiliateUrl: ["url"],
    imageUrl: ["image_url"],
    category: ["category"],
    homologation: ["homologation"],
  },
});

const ADAPTERS: Record<Network, FeedAdapter> = {
  awin: awinAdapter,
  kwanko: kwankoAdapter,
  effiliation: effiliationAdapter,
  tradedoubler: tradedoublerAdapter,
  rakuten: rakutenAdapter,
  direct: directAdapter,
};

export function getAdapter(network: string): FeedAdapter {
  const a = ADAPTERS[network as Network];
  if (!a) throw new Error(`Aucun adaptateur pour la plateforme "${network}"`);
  return a;
}
