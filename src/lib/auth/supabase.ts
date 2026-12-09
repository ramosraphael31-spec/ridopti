import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getConfig } from "../config";

export function supabaseConfigured() {
  const cfg = getConfig();
  return !!(cfg.NEXT_PUBLIC_SUPABASE_URL && cfg.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/** Client Supabase côté serveur (Server Components / Server Actions), session dans les cookies. */
export async function supabaseServer() {
  const cfg = getConfig();
  const store = await cookies();
  return createServerClient(cfg.NEXT_PUBLIC_SUPABASE_URL!, cfg.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Appel depuis un Server Component : le proxy rafraîchit la session, on peut ignorer.
        }
      },
    },
  });
}
