/** Vrai si une base est configurée (Supabase). En vitrine sans base, les formulaires sont masqués. */
export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
