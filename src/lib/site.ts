/**
 * Identité du site et mode de lancement.
 *
 * Lu directement depuis process.env (pas via getConfig) : en mode « bientôt disponible »,
 * le site tourne sans base de données ni secrets, Vercel seul suffit.
 *
 * SITE_MODE
 *   - "prelaunch" (défaut) : vitrine « comparateur bientôt disponible » : accueil, guides,
 *     méthode, page marchands, contact, pages légales. Catalogue, /go et crons désactivés.
 *   - "live" : comparateur complet (base de données + worker nécessaires).
 * Changer de mode = modifier la variable sur Vercel puis redéployer.
 */
export type SiteMode = "prelaunch" | "live";

export function siteMode(): SiteMode {
  return process.env.SITE_MODE === "live" ? "live" : "prelaunch";
}

export function isPrelaunch() {
  return siteMode() === "prelaunch";
}

const env = (k: string) => {
  const v = process.env[k]?.trim();
  return v ? v : null;
};

/**
 * Informations légales (mentions légales, confidentialité, contact).
 * À renseigner dans les variables d'environnement Vercel. Une valeur manquante s'affiche
 * en jaune « [À COMPLÉTER] » : à ne jamais laisser sur le site en ligne.
 */
export function legalInfo() {
  return {
    publisher: env("LEGAL_PUBLISHER_NAME"),
    siret: env("LEGAL_SIRET"),
    address: env("LEGAL_ADDRESS"),
    /** Exigé par la LCEN (art. 6-III) pour un éditeur professionnel personne physique. */
    phone: env("LEGAL_PHONE"),
    contactEmail: env("CONTACT_EMAIL"),
    /** Ex. « TVA non applicable, art. 293 B du CGI » (franchise en base des micro-entrepreneurs). */
    vatNote: env("LEGAL_VAT_NOTE") ?? "TVA non applicable, art. 293 B du CGI",
    dbRegion: env("LEGAL_DB_REGION"),
    workerHost: env("LEGAL_WORKER_HOST"),
  };
}

export const SITE = {
  name: "Ridopti",
  tagline: "L'équipement moto au vrai meilleur prix",
  description:
    "Ridopti compare les prix des casques, blousons, gants et bottes moto chez les marchands spécialisés, frais de port compris, taille par taille.",
  countries: ["France", "Espagne", "Allemagne"],
} as const;
