import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Pour les migrations, utiliser la connexion directe Supabase (port 5432), pas le pooler.
    url: process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL ?? "postgres://ridopti:ridopti@localhost:5432/ridopti",
  },
});
