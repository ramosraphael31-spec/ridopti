import { z } from "zod";

/**
 * Configuration serveur, validée par Zod.
 *
 * Règle : toute variable nécessaire au démarrage est obligatoire en production,
 * les accès plateformes (Awin, Kwanko…) sont optionnels : tant qu'ils sont absents,
 * les adaptateurs lisent les fixtures de /fixtures/feeds.
 */
const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

const bool = (def: boolean) =>
  z
    .enum(["true", "false", "1", "0", ""])
    .optional()
    .transform((v) => (v === undefined || v === "" ? def : v === "true" || v === "1"));

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Site
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),

  // Base de données (Supabase Postgres — utiliser l'URL du pooler en "transaction mode" côté Vercel)
  DATABASE_URL: z.string().min(1).default("postgres://ridopti:ridopti@localhost:5432/ridopti"),

  // Supabase Auth (admin)
  NEXT_PUBLIC_SUPABASE_URL: optionalString,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalString,
  ADMIN_EMAIL: optionalString,
  /** Autorise l'admin sans Supabase en local uniquement (jamais en production). */
  ADMIN_DEV_BYPASS: bool(false),

  // Secrets internes
  CRON_SECRET: z.string().min(16).default("dev-cron-secret-change-me"),
  REVALIDATE_SECRET: z.string().min(16).default("dev-revalidate-secret-change-me"),
  /** Signe les liens des emails (confirmer, se désinscrire). Obligatoire dès que RESEND_API_KEY est défini. */
  EMAIL_LINK_SECRET: z.string().min(32).optional(),

  // Fraîcheur & anomalies
  OFFER_STALE_HOURS: z.coerce.number().positive().default(24),
  ANOMALY_MAX_DROP: z.coerce.number().min(0).max(1).default(0.5),
  ANOMALY_MAX_RISE: z.coerce.number().min(0).default(1),
  HOT_PRODUCTS_LIMIT: z.coerce.number().int().positive().default(500),

  // Vérification au clic (flag)
  CLICK_REFRESH_ENABLED: bool(false),
  CLICK_REFRESH_AFTER_HOURS: z.coerce.number().positive().default(6),

  // Worker
  WORKER_POLL_SECONDS: z.coerce.number().int().positive().default(30),
  WORKER_SELF_SCHEDULE: bool(true),
  /** Lire les fixtures même si les accès réseau sont configurés (dev / démo). */
  FEEDS_USE_FIXTURES: bool(true),

  // Plateformes d'affiliation (vides tant que les inscriptions ne sont pas validées)
  AWIN_PUBLISHER_ID: optionalString,
  AWIN_API_TOKEN: optionalString,
  AWIN_FEED_API_KEY: optionalString,
  KWANKO_LOGIN: optionalString,
  KWANKO_API_TOKEN: optionalString,
  EFFINITY_API_KEY: optionalString,
  WEBGAINS_API_KEY: optionalString,
  BELBOON_API_KEY: optionalString,
  TRADEDOUBLER_API_TOKEN: optionalString,
  TRADEDOUBLER_ORGANIZATION_ID: optionalString,
  RAKUTEN_API_TOKEN: optionalString,
  RAKUTEN_SID: optionalString,

  // Emails (alertes prix, liste d'attente). Sans clé : les emails sont écrits dans les logs (mock).
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: z.string().default("Ridopti <alertes@ridopti.fr>"),
  EMAIL_REPLY_TO: z.string().default("contact@ridopti.fr"),

  // Analytics (chargé uniquement après consentement)
  NEXT_PUBLIC_ANALYTICS_DOMAIN: optionalString,
  NEXT_PUBLIC_ANALYTICS_SCRIPT: optionalString,
});

export type AppConfig = z.infer<typeof schema>;

let cached: AppConfig | undefined;

export function getConfig(): AppConfig {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuration invalide (.env) :\n${issues}`);
  }
  const cfg = parsed.data;
  if (cfg.NODE_ENV === "production") {
    if (cfg.CRON_SECRET.startsWith("dev-") || cfg.REVALIDATE_SECRET.startsWith("dev-")) {
      throw new Error("CRON_SECRET et REVALIDATE_SECRET doivent être définis en production.");
    }
    if (cfg.ADMIN_DEV_BYPASS) {
      throw new Error("ADMIN_DEV_BYPASS est interdit en production.");
    }
  }
  cached = cfg;
  return cfg;
}

/** Pour les tests. */
export function resetConfigCache() {
  cached = undefined;
}
