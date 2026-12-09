import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getConfig } from "../config";
import { supabaseConfigured, supabaseServer } from "./supabase";

/**
 * Garde d'accès admin. À appeler dans CHAQUE page et CHAQUE Server Action admin :
 * le proxy n'est qu'une première barrière.
 * Un seul compte autorisé : ADMIN_EMAIL (compte Supabase Auth).
 */
export async function requireAdmin(): Promise<{ email: string }> {
  await connection(); // toujours rendu à la requête, jamais prérendu
  const cfg = getConfig();
  if (cfg.ADMIN_DEV_BYPASS && cfg.NODE_ENV !== "production") return { email: "dev@localhost" };
  if (!supabaseConfigured() || !cfg.ADMIN_EMAIL) redirect("/admin/login?erreur=config");
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email || email !== cfg.ADMIN_EMAIL.toLowerCase()) redirect("/admin/login");
  return { email };
}
