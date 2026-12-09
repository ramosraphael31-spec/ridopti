/**
 * Génère les flux fictifs de /fixtures/feeds (déterministe : même sortie à chaque exécution).
 *
 *   npm run fixtures
 *
 * 3 marchands fictifs :
 *  - motopiste-fr (Kwanko, CSV ;)  : catalogue large, EAN + MPN + ID parent, titres FR avec taille
 *  - rutamoto-es  (Awin, CSV ,)    : titres ES, une partie SANS EAN (match par MPN), frais de port parfois dans le flux
 *  - kurvenwerk-de (Awin, CSV ,)   : titres DE, quelques lignes sans EAN ni MPN (→ file de validation manuelle)
 * + variantes ".update.csv" qui simulent un second import (baisses, hausses aberrantes, ruptures).
 *
 * Les EAN commencent par 200–299 (plage GS1 "circulation restreinte") : ils sont valides
 * syntaxiquement mais ne désignent aucun produit réel.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

// --- PRNG déterministe -------------------------------------------------------
let seed = 42;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
const chance = (p: number) => rand() < p;
const between = (a: number, b: number) => a + rand() * (b - a);

// --- Catalogue de référence ---------------------------------------------------
type Cat = "casque" | "blouson" | "gants" | "bottes" | "pantalon" | "dorsale" | "intercom";
interface Ref {
  brand: string;
  model: string;
  cat: Cat;
  type?: string;
  price: number;
  colors: string[];
  homologation?: string;
}

const HELMET_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"];
const BOOT_SIZES = ["40", "41", "42", "43", "44", "45"];
const PROTECTOR_SIZES = ["S", "M", "L"];

const CATALOG: Ref[] = [
  { brand: "Shark", model: "Spartan GT Pro Carbon", cat: "casque", type: "integral", price: 549.99, colors: ["Carbon Glossy", "Carbon Mat"], homologation: "ECE 22.06" },
  { brand: "Shark", model: "Skwal i3", cat: "casque", type: "integral", price: 299.99, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "Shark", model: "Evo-ES", cat: "casque", type: "modulable", price: 349.99, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Shark", model: "Ridill 2", cat: "casque", type: "integral", price: 149.99, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "Shark", model: "Street Drak", cat: "casque", type: "jet", price: 219.99, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Shoei", model: "NXR2", cat: "casque", type: "integral", price: 589, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "Shoei", model: "Neotec 3", cat: "casque", type: "modulable", price: 799, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Shoei", model: "GT-Air 3", cat: "casque", type: "integral", price: 649, colors: ["Gris Mat"], homologation: "ECE 22.06" },
  { brand: "Arai", model: "Quantic", cat: "casque", type: "integral", price: 649, colors: ["Noir"], homologation: "ECE 22.06" },
  { brand: "Arai", model: "RX-7V Evo", cat: "casque", type: "integral", price: 899, colors: ["Blanc"], homologation: "ECE 22.06" },
  { brand: "HJC", model: "RPHA 71", cat: "casque", type: "integral", price: 449.9, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "HJC", model: "i71", cat: "casque", type: "integral", price: 249.9, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "HJC", model: "i100", cat: "casque", type: "modulable", price: 299.9, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Scorpion", model: "EXO-R1 Evo Air", cat: "casque", type: "integral", price: 449, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Scorpion", model: "EXO-Tech Evo", cat: "casque", type: "modulable", price: 299, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "LS2", model: "FF811 Vector II", cat: "casque", type: "integral", price: 179.9, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "LS2", model: "OF600 Copter", cat: "casque", type: "jet", price: 129.9, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Bell", model: "Qualifier DLX MIPS", cat: "casque", type: "integral", price: 299, colors: ["Noir Mat"], homologation: "ECE 22.05" },
  { brand: "AGV", model: "K6 S", cat: "casque", type: "integral", price: 449.95, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "AGV", model: "K1 S", cat: "casque", type: "integral", price: 199.95, colors: ["Noir Mat", "Blanc"], homologation: "ECE 22.06" },
  { brand: "Nolan", model: "N80-8", cat: "casque", type: "integral", price: 279.99, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Airoh", model: "Twist 3", cat: "casque", type: "cross", price: 199, colors: ["Noir Mat"], homologation: "ECE 22.06" },
  { brand: "Dainese", model: "Super Speed 4 Tex", cat: "blouson", type: "ete", price: 279.95, colors: ["Noir"] },
  { brand: "Alpinestars", model: "T-GP Plus R v4 Air", cat: "blouson", type: "ete", price: 249.95, colors: ["Noir", "Noir Rouge"] },
  { brand: "Ixon", model: "Fresh", cat: "blouson", type: "ete", price: 149.99, colors: ["Noir"] },
  { brand: "Rev'it", model: "Eclipse 2", cat: "blouson", type: "ete", price: 199.99, colors: ["Noir", "Gris"] },
  { brand: "Furygan", model: "Raven 3en1", cat: "blouson", type: "hiver", price: 299.99, colors: ["Noir"] },
  { brand: "Alpinestars", model: "Andes v3 Drystar", cat: "blouson", type: "hiver", price: 299.95, colors: ["Noir"] },
  { brand: "Dainese", model: "Racing 4 Leather", cat: "blouson", type: "cuir", price: 599.95, colors: ["Noir"] },
  { brand: "Segura", model: "Stripe", cat: "blouson", type: "cuir", price: 349, colors: ["Marron"] },
  { brand: "Alpinestars", model: "SP-8 v3", cat: "gants", type: "ete", price: 129.95, colors: ["Noir"] },
  { brand: "Dainese", model: "Carbon 4 Short", cat: "gants", type: "ete", price: 149.95, colors: ["Noir"] },
  { brand: "Ixon", model: "Pro Russel 2", cat: "gants", type: "hiver", price: 99.99, colors: ["Noir"] },
  { brand: "Furygan", model: "Jet All Season D3O", cat: "gants", type: "hiver", price: 89.99, colors: ["Noir"] },
  { brand: "Five", model: "RFX3 Evo", cat: "gants", price: 109, colors: ["Noir"] },
  { brand: "Rev'it", model: "Sand 4 H2O", cat: "gants", price: 119.99, colors: ["Noir"] },
  { brand: "TCX", model: "Street 3 WP", cat: "bottes", price: 159.99, colors: ["Noir"] },
  { brand: "Alpinestars", model: "SMX-6 v3", cat: "bottes", price: 299.95, colors: ["Noir"] },
  { brand: "Forma", model: "Ice Pro", cat: "bottes", price: 239, colors: ["Noir"] },
  { brand: "Dainese", model: "Torque 3 Out", cat: "bottes", price: 399.95, colors: ["Noir"] },
  { brand: "Furygan", model: "Hero D3O WP", cat: "bottes", price: 159.99, colors: ["Noir"] },
  { brand: "Dainese", model: "Drake 2 Air Tex", cat: "pantalon", price: 229.95, colors: ["Noir"] },
  { brand: "Alpinestars", model: "AST-1 v2 Drystar", cat: "pantalon", price: 219.95, colors: ["Noir"] },
  { brand: "Ixon", model: "Fresh Pant", cat: "pantalon", price: 129.99, colors: ["Noir"] },
  { brand: "Rev'it", model: "Tornado 4 H2O", cat: "pantalon", price: 279.99, colors: ["Noir"] },
  { brand: "Alpinestars", model: "Nucleon KR-2", cat: "dorsale", price: 109.95, colors: ["Noir"] },
  { brand: "Dainese", model: "Pro-Speed G2", cat: "dorsale", price: 129.95, colors: ["Noir"] },
  { brand: "Forcefield", model: "Pro L2K Evo", cat: "dorsale", price: 149, colors: ["Noir"] },
  { brand: "Sena", model: "50S", cat: "intercom", price: 349, colors: ["Solo", "Duo"] },
  { brand: "Cardo", model: "Packtalk Edge", cat: "intercom", price: 389.95, colors: ["Solo", "Duo"] },
  { brand: "Sena", model: "10S", cat: "intercom", price: 179, colors: ["Solo"] },
];

const LABELS: Record<Cat, { fr: string; es: string; de: string; frCat: (t?: string) => string; esCat: string; deCat: string }> = {
  casque: { fr: "Casque", es: "Casco", de: "Helm", frCat: (t) => `Casques > ${t === "modulable" ? "Casques modulables" : t === "jet" ? "Casques jet" : t === "cross" ? "Casques cross" : "Casques intégraux"}`, esCat: "Cascos", deCat: "Helme" },
  blouson: { fr: "Blouson", es: "Chaqueta", de: "Jacke", frCat: (t) => `Blousons > ${t === "ete" ? "Blousons été" : t === "hiver" ? "Blousons hiver" : "Blousons cuir"}`, esCat: "Chaquetas", deCat: "Jacken" },
  gants: { fr: "Gants", es: "Guantes", de: "Handschuhe", frCat: (t) => `Gants > ${t === "ete" ? "Gants été" : t === "hiver" ? "Gants hiver" : "Gants mi-saison"}`, esCat: "Guantes", deCat: "Handschuhe" },
  bottes: { fr: "Bottes", es: "Botas", de: "Stiefel", frCat: () => "Bottes et baskets", esCat: "Botas", deCat: "Stiefel" },
  pantalon: { fr: "Pantalon", es: "Pantalón", de: "Hose", frCat: () => "Pantalons", esCat: "Pantalones", deCat: "Hosen" },
  dorsale: { fr: "Dorsale", es: "Protector espalda", de: "Rückenprotektor", frCat: () => "Protections > Dorsales", esCat: "Protecciones", deCat: "Protektoren" },
  intercom: { fr: "Intercom", es: "Intercomunicador", de: "Kommunikationssystem", frCat: () => "Intercoms", esCat: "Intercomunicadores", deCat: "Kommunikation" },
};

const DE_COLORS: Record<string, string> = { "Noir Mat": "Schwarz Matt", Noir: "Schwarz", Blanc: "Weiß", "Gris Mat": "Grau Matt", Gris: "Grau", Marron: "Braun", "Noir Rouge": "Schwarz Rot" };
const ES_COLORS: Record<string, string> = { "Noir Mat": "Negro Mate", Noir: "Negro", Blanc: "Blanco", "Gris Mat": "Gris Mate", Gris: "Gris", Marron: "Marrón", "Noir Rouge": "Negro Rojo" };
const translate = (c: string, map: Record<string, string>) => map[c] ?? c;

function sizesFor(cat: Cat) {
  if (cat === "casque") return HELMET_SIZES;
  if (cat === "bottes") return BOOT_SIZES;
  if (cat === "dorsale") return PROTECTOR_SIZES;
  if (cat === "intercom") return [""];
  return APPAREL_SIZES;
}

function ean13(productIdx: number, variantIdx: number) {
  const body = `2${String(10 + (productIdx % 90)).padStart(2, "0")}${String(productIdx).padStart(4, "0")}${String(variantIdx).padStart(5, "0")}`.slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(body[i]) * (i % 2 === 0 ? 1 : 3);
  return body + ((10 - (sum % 10)) % 10);
}

function mpnFor(ref: Ref, idx: number) {
  const code = ref.brand.replace(/[^A-Z]/gi, "").slice(0, 2).toUpperCase();
  return `${code}${1000 + idx * 7}-${ref.model.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase()}`;
}

interface Variant {
  productIdx: number;
  ref: Ref;
  size: string;
  color: string;
  ean: string;
  mpn: string;
  variantIdx: number;
}

const variantsByProduct: Variant[][] = CATALOG.map((ref, productIdx) => {
  const list: Variant[] = [];
  let variantIdx = 0;
  for (const color of ref.colors) {
    for (const size of sizesFor(ref.cat)) {
      list.push({ productIdx, ref, size, color, ean: ean13(productIdx + 1, ++variantIdx), mpn: mpnFor(ref, productIdx), variantIdx });
    }
  }
  return list;
});

const price2 = (n: number) => n.toFixed(2);

// --- Choix des produits par marchand --------------------------------------
// FR : quasi tout le catalogue, sauf 3 produits exclusifs DE.
const DE_EXCLUSIVE = new Set([9, 29]); // Arai RX-7V Evo, Segura Stripe
const ES_NO_EAN = new Set([1, 6, 11, 14, 22, 23, 31, 37, 41, 48]); // ES sans EAN → match MPN
const DE_TITLE_ONLY = new Set([5, 10, 17, 30]); // DE sans EAN ni MPN → file manuelle

function sells(merchant: "fr" | "es" | "de", idx: number) {
  if (merchant === "fr") return !DE_EXCLUSIVE.has(idx);
  if (merchant === "es") return idx % 3 !== 2 && !DE_EXCLUSIVE.has(idx); // ~2/3 du catalogue
  return idx % 2 === 0 || DE_EXCLUSIVE.has(idx) || DE_TITLE_ONLY.has(idx); // ~1/2
}

// Facteur de prix par marchand / produit / taille : chacun est moins cher sur certaines tailles.
const factor = new Map<string, number>();
function priceFor(m: string, v: Variant, merchantBias: number) {
  const pk = `${m}|${v.productIdx}`;
  if (!factor.has(pk)) factor.set(pk, merchantBias * between(0.9, 1.04));
  const sizeNoise = chance(0.25) ? between(-0.08, -0.02) : between(-0.01, 0.02);
  return Math.round(v.ref.price * factor.get(pk)! * (1 + sizeNoise) * 100) / 100;
}

function csv(rows: (string | number)[][], delimiter: string) {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell);
          return s.includes(delimiter) || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(delimiter),
    )
    .join("\n") + "\n";
}

// --- MotoPiste FR (Kwanko) ----------------------------------------------------
type Row = Record<string, string | number>;

function buildFr(): Row[] {
  const rows: Row[] = [];
  CATALOG.forEach((ref, idx) => {
    if (!sells("fr", idx)) return;
    for (const v of variantsByProduct[idx]) {
      const sku = `MP-${String(idx + 1).padStart(3, "0")}-${v.variantIdx}`;
      const title = `${LABELS[ref.cat].fr} ${ref.brand} ${ref.model} - ${v.color}${v.size ? ` - Taille ${v.size}` : ""}`;
      rows.push({
        id_produit: sku,
        id_parent: `MP-${String(idx + 1).padStart(3, "0")}`,
        nom: title,
        marque: ref.brand,
        ean: v.ean,
        reference_fabricant: v.mpn,
        prix: price2(priceFor("fr", v, 1)).replace(".", ","),
        frais_de_port: "",
        devise: "EUR",
        disponibilite: chance(0.12) ? "rupture" : "en stock",
        url: `https://tracking.kwanko.example/click?mp=motopiste-fr&url=${encodeURIComponent(`https://www.motopiste.example/p/${sku}`)}`,
        url_image: "",
        categorie: LABELS[ref.cat].frCat(ref.type),
        taille: v.size,
        couleur: v.color,
        homologation: ref.homologation ?? "",
      });
    }
  });
  // Anomalies à rejeter
  rows.push({ ...rows[3], id_produit: "MP-ERR-1", prix: "0,00" });
  rows.push({ ...rows[4], id_produit: "MP-ERR-2", prix: "" });
  rows.push({ ...rows[5], id_produit: "MP-ERR-3", devise: "USD" });
  // Orpheline : ni EAN ni MPN ni marque connue
  rows.push({ ...rows[6], id_produit: "MP-ORPH-1", id_parent: "", nom: "Lot de 2 cagoules moto coton", marque: "", ean: "", reference_fabricant: "", categorie: "Accessoires", taille: "", couleur: "" });
  return rows;
}

const FR_COLUMNS = ["id_produit", "id_parent", "nom", "marque", "ean", "reference_fabricant", "prix", "frais_de_port", "devise", "disponibilite", "url", "url_image", "categorie", "taille", "couleur", "homologation"];

// --- RutaMoto ES / Kurvenwerk DE (Awin) ----------------------------------------
const AWIN_COLUMNS = ["aw_deep_link", "product_name", "aw_product_id", "merchant_product_id", "parent_product_id", "merchant_image_url", "merchant_category", "search_price", "currency", "delivery_cost", "brand_name", "colour", "ean", "mpn", "in_stock", "stock_quantity", "Fashion:size", "custom_1"];

function awinRow(merchantSlug: string, awMerchantId: string, sku: string, parent: string, title: string, category: string, price: number, delivery: string, brand: string, color: string, ean: string, mpn: string, inStock: boolean, size: string, homologation: string): Row {
  return {
    aw_deep_link: `https://www.awin1.example/pclick.php?p=${sku}&a=000000&m=${awMerchantId}`,
    product_name: title,
    aw_product_id: `${awMerchantId}${sku.replace(/\D/g, "")}`,
    merchant_product_id: sku,
    parent_product_id: parent,
    merchant_image_url: "",
    merchant_category: category,
    search_price: price2(price),
    currency: "EUR",
    delivery_cost: delivery,
    brand_name: brand,
    colour: color,
    ean,
    mpn,
    in_stock: inStock ? "1" : "0",
    stock_quantity: inStock ? String(1 + Math.floor(rand() * 20)) : "0",
    "Fashion:size": size,
    custom_1: homologation,
    _merchant: merchantSlug,
  };
}

function buildEs(): Row[] {
  const rows: Row[] = [];
  CATALOG.forEach((ref, idx) => {
    if (!sells("es", idx)) return;
    for (const v of variantsByProduct[idx]) {
      const sku = `RM${idx + 1}${v.variantIdx.toString().padStart(2, "0")}`;
      const color = translate(v.color, ES_COLORS);
      const title = `${LABELS[ref.cat].es} ${ref.brand.toUpperCase()} ${ref.model} ${color}${v.size ? ` talla ${v.size}` : ""}`;
      const price = priceFor("es", v, 0.97);
      // Frais de port fournis pour une partie du catalogue seulement.
      const delivery = idx % 4 === 0 ? (price >= 150 ? "0.00" : "7.95") : "";
      rows.push(
        awinRow("rutamoto-es", "90001", sku, `RM${idx + 1}`, title, LABELS[ref.cat].esCat, price, delivery, ref.brand.toUpperCase(), color, ES_NO_EAN.has(idx) ? "" : v.ean, v.mpn.replace("-", " "), !chance(0.15), v.size, ref.homologation ?? ""),
      );
    }
  });
  rows.push({ ...rows[2], merchant_product_id: "RM-ERR-1", aw_deep_link: "" });
  rows.push({ ...rows[3], merchant_product_id: "RM-ERR-2", search_price: "45999.00" });
  return rows;
}

function buildDe(): Row[] {
  const rows: Row[] = [];
  CATALOG.forEach((ref, idx) => {
    if (!sells("de", idx)) return;
    for (const v of variantsByProduct[idx]) {
      const sku = `KW-${(idx + 1) * 100 + v.variantIdx}`;
      const color = translate(v.color, DE_COLORS);
      const titleOnly = DE_TITLE_ONLY.has(idx);
      // Les titres "sans identifiant" utilisent une graphie un peu différente (espaces dans la référence).
      const model = titleOnly ? ref.model.replace(/([A-Za-z])(\d)/, "$1 $2") : ref.model;
      const title = `${ref.brand} ${model} ${LABELS[ref.cat].de} ${color}${v.size ? ` Gr. ${v.size}` : ""}`;
      rows.push(
        awinRow("kurvenwerk-de", "90002", sku, `KW-${idx + 1}`, title, LABELS[ref.cat].deCat, priceFor("de", v, 1.01), "", ref.brand === "Rev'it" ? "REV'IT!" : ref.brand, color, titleOnly ? "" : v.ean, titleOnly ? "" : v.mpn, !chance(0.1), v.size, ref.homologation ?? ""),
      );
    }
  });
  rows.push({ ...rows[1], merchant_product_id: "KW-ERR-1", search_price: "0,00" });
  return rows;
}

// --- Seconds imports simulés ---------------------------------------------------
function updateFr(base: Row[]): Row[] {
  return base.map((r) => {
    const id = String(r.id_produit);
    const prix = Number(String(r.prix).replace(",", "."));
    if (!prix) return r;
    const set = (p: number) => ({ ...r, prix: price2(p).replace(".", ",") });
    if (id.startsWith("MP-001-")) return set(prix * 0.38); // -62 % : quarantaine
    if (id === "MP-006-3") return set(prix * 2.6); // +160 % : quarantaine
    if (id.startsWith("MP-012-") || id.startsWith("MP-016-") || id.startsWith("MP-031-")) return set(prix * 0.82); // vraies promos
    if (id.startsWith("MP-024-")) return set(prix * 0.9);
    if (id.startsWith("MP-004-")) return { ...r, disponibilite: "rupture" };
    return r;
  });
}

function updateDe(base: Row[]): Row[] {
  return base.map((r) => {
    const p = Number(r.search_price);
    const n = Number(String(r.merchant_product_id).replace("KW-", ""));
    if (!p || !n) return r;
    const productIdx = Math.floor(n / 100) - 1;
    if (productIdx >= 10 && productIdx <= 19) return { ...r, search_price: price2(p * 0.85) }; // promo -15 %
    if (productIdx === 2 || productIdx === 4) return { ...r, search_price: price2(p * 0.93) };
    return r;
  });
}

// --- Écriture --------------------------------------------------------------------
const root = path.join(process.cwd(), "fixtures", "feeds");
mkdirSync(path.join(root, "kwanko"), { recursive: true });
mkdirSync(path.join(root, "awin"), { recursive: true });

function write(file: string, columns: string[], rows: Row[], delimiter: string) {
  const data = [columns, ...rows.map((r) => columns.map((c) => r[c] ?? ""))];
  writeFileSync(path.join(root, file), csv(data, delimiter));
  console.log(`${file}: ${rows.length} lignes`);
}

const fr = buildFr();
const es = buildEs();
const de = buildDe();
write("kwanko/motopiste-fr.csv", FR_COLUMNS, fr, ";");
write("kwanko/motopiste-fr.update.csv", FR_COLUMNS, updateFr(fr), ";");
write("awin/rutamoto-es.csv", AWIN_COLUMNS, es, ",");
write("awin/kurvenwerk-de.csv", AWIN_COLUMNS, de, ",");
write("awin/kurvenwerk-de.update.csv", AWIN_COLUMNS, updateDe(de), ",");

// Transactions fictives pour la réconciliation des commissions (sub-IDs remplis après les clics de démo).
mkdirSync(path.join(process.cwd(), "fixtures", "transactions"), { recursive: true });
console.log(`${CATALOG.length} produits de référence.`);
