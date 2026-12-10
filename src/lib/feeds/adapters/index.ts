import { createCsvAdapter } from "../csv-adapter";
import type { FeedAdapter, Network } from "../types";

/**
 * Awin — flux "Create-a-Feed" (CSV, séparateur virgule, souvent gzip).
 * URL type (à mettre dans MerchantConfig.feedUrl, la clé reste dans .env) :
 * https://productdata.awin.com/datafeed/download/apikey/{AWIN_FEED_API_KEY}/language/fr/fid/<FEED_ID>/columns/aw_deep_link,product_name,aw_product_id,merchant_product_id,merchant_image_url,merchant_category,search_price,currency,delivery_cost,brand_name,colour,ean,mpn,model_number,in_stock,stock_quantity,Fashion:size,product_GTIN,parent_product_id/format/csv/delimiter/%2C/compression/gzip/
 * Remplacer `language/fr` par la langue du marchand (`de` pour Polo DE, TTW, g-lab, moto24).
 * `delivery_cost` est le port vers le pays du marchand : pour un autre pays, voir `shippingRates`.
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
 * Kwanko (et NetAffiliation, même groupe) — flux produits CSV (séparateur point-virgule). Les en-têtes exacts dépendent du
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
 * le mapping se corrige ici sans toucher au reste de la chaîne. Les en-têtes sont comparés sans
 * tenir compte de la casse (voir `pick`), et chaque champ accepte plusieurs noms possibles.
 */

/**
 * Effinity (ex-Effiliation) — flux produits CSV. Séparateur choisi à la génération du flux dans
 * l'espace éditeur : on part sur « | » (valeur par défaut historique d'Effiliation).
 * Noms de colonnes : variantes anglaises et françaises connues, à confirmer sur le premier flux.
 */
export const effinityAdapter = createCsvAdapter({
  network: "effinity",
  delimiter: "|",
  supportsPartial: false,
  secrets: ["EFFINITY_API_KEY"],
  mapping: {
    sku: ["sku", "id_produit", "product_id", "id"],
    groupId: ["parent_sku", "id_parent", "item_group_id"],
    ean: ["ean", "ean13", "gtin"],
    mpn: ["mpn", "manufacturer_ref", "reference_fabricant"],
    brand: ["brand", "marque"],
    title: ["name", "nom", "title", "titre"],
    size: ["size", "taille"],
    color: ["color", "couleur"],
    price: ["price", "prix", "prix_ttc"],
    shipping: ["shipping_cost", "frais_de_port", "frais_port", "fdp"],
    currency: ["currency", "devise"],
    inStock: ["availability", "disponibilite", "stock"],
    stockQuantity: ["quantity", "quantite"],
    affiliateUrl: ["url", "tracking_url", "url_produit"],
    imageUrl: ["image", "image_url", "url_image"],
    category: ["category", "categorie"],
    homologation: ["homologation"],
  },
});

/**
 * Webgains — flux produits CSV (« Product feeds » de l'espace éditeur). Séparateur choisi à la
 * génération : virgule. Le lien affilié est la colonne `deeplink`, déjà tracée avec l'ID éditeur.
 * URL type (feedUrl) : copiée depuis l'outil « Product feeds », avec la clé remplacée par
 * {WEBGAINS_API_KEY}. Champs « extended » à cocher : ean, brand, delivery_cost, in_stock, size, colour.
 */
export const webgainsAdapter = createCsvAdapter({
  network: "webgains",
  delimiter: ",",
  supportsPartial: false,
  secrets: ["WEBGAINS_API_KEY"],
  mapping: {
    sku: ["product_id", "merchant_product_id", "sku"],
    groupId: ["parent_product_id", "item_group_id"],
    ean: ["ean", "gtin", "barcode"],
    mpn: ["mpn", "manufacturers_product_number", "model_number"],
    brand: ["brand", "brand_name", "manufacturer"],
    title: ["product_name", "name"],
    size: ["size", "sizes"],
    color: ["colour", "color"],
    price: ["price", "search_price", "sale_price"],
    shipping: ["delivery_cost", "shipping_cost"],
    currency: ["currency"],
    inStock: ["in_stock", "stock_status", "availability"],
    stockQuantity: ["stock_level", "stock_quantity"],
    affiliateUrl: ["deeplink", "deep_link", "tracking_url"],
    imageUrl: ["image_url", "image_large_url", "image"],
    category: ["merchant_category", "category_name", "category_path"],
    homologation: ["custom_1"],
  },
});

/**
 * Belboon — flux produits (« Product data / Smartfeeds »), CSV séparé par « ; ».
 * Le lien affilié est `DeepLink_URL`. Les colonnes peuvent être en casse mixte : la lecture est
 * insensible à la casse. URL type (feedUrl) : copiée depuis l'espace éditeur, clé → {BELBOON_API_KEY}.
 */
export const belboonAdapter = createCsvAdapter({
  network: "belboon",
  delimiter: ";",
  supportsPartial: false,
  secrets: ["BELBOON_API_KEY"],
  mapping: {
    sku: ["Merchant_ProductNumber", "merchant_product_number", "ProductNumber", "product_id"],
    groupId: ["Parent_ProductNumber", "parent_product_id"],
    ean: ["EAN_Code", "ean", "gtin"],
    mpn: ["Manufacturer_ProductNumber", "mpn"],
    brand: ["Brand", "BrandName", "Manufacturer"],
    title: ["Product_Title", "ProductName", "product_name"],
    size: ["Size", "Groesse"],
    color: ["Colour", "Color", "Farbe"],
    price: ["Price", "CurrentPrice"],
    shipping: ["Shipping", "ShippingCost", "Versandkosten"],
    currency: ["Currency"],
    inStock: ["Availability", "Stock", "Lieferbarkeit"],
    stockQuantity: ["StockQuantity"],
    affiliateUrl: ["DeepLink_URL", "Deeplink", "ProductURL"],
    imageUrl: ["Image_Large_URL", "Image_Small_URL", "ImageURL"],
    category: ["Merchant_Product_Category_Path", "Category", "CategoryPath"],
    homologation: ["Homologation"],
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
  effinity: effinityAdapter,
  webgains: webgainsAdapter,
  belboon: belboonAdapter,
  tradedoubler: tradedoublerAdapter,
  rakuten: rakutenAdapter,
  direct: directAdapter,
};

/** Anciens noms encore possibles en base (Effiliation est devenu Effinity). */
const ALIASES: Record<string, Network> = { effiliation: "effinity", netaffiliation: "kwanko" };

export function getAdapter(network: string): FeedAdapter {
  const a = ADAPTERS[(ALIASES[network] ?? network) as Network];
  if (!a) throw new Error(`Aucun adaptateur pour la plateforme "${network}"`);
  return a;
}
