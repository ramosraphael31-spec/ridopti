import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getConfig } from "../config";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __ridoptiDb?: { db: DB; client: postgres.Sql } };

function create() {
  const { DATABASE_URL } = getConfig();
  const client = postgres(DATABASE_URL, {
    // Le pooler Supabase en mode "transaction" ne supporte pas les prepared statements.
    prepare: false,
    max: process.env.RIDOPTI_WORKER ? 5 : 3,
    idle_timeout: 20,
  });
  return { db: drizzle(client, { schema }), client };
}

/** Client unique par process (réutilisé entre invocations serverless et en dev HMR). */
export function getDb(): DB {
  if (!globalForDb.__ridoptiDb) globalForDb.__ridoptiDb = create();
  return globalForDb.__ridoptiDb.db;
}

export async function closeDb() {
  if (globalForDb.__ridoptiDb) {
    await globalForDb.__ridoptiDb.client.end({ timeout: 5 });
    globalForDb.__ridoptiDb = undefined;
  }
}

export { schema };
