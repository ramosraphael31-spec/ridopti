import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function LoginPage(props: PageProps<"/admin/login">) {
  return (
    <div className="mx-auto max-w-sm space-y-4 px-4 py-16">
      <Logo />
      <h1 className="font-display text-2xl font-bold uppercase">Admin</h1>
      <Suspense>
        <ErrorMessage {...props} />
      </Suspense>
      <form action={signIn} className="space-y-3">
        <input name="email" type="email" required autoComplete="email" placeholder="Email" className="w-full rounded-xl border border-asphalt-700 bg-asphalt-850 px-4 py-3" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Mot de passe" className="w-full rounded-xl border border-asphalt-700 bg-asphalt-850 px-4 py-3" />
        <button className="w-full rounded-xl bg-asphalt-100 py-3 font-semibold text-asphalt-950">Connexion</button>
      </form>
    </div>
  );
}

async function ErrorMessage({ searchParams }: PageProps<"/admin/login">) {
  const { erreur } = await searchParams;
  if (!erreur) return null;
  const msg =
    erreur === "config"
      ? "Supabase Auth n'est pas configuré (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, ADMIN_EMAIL)."
      : "Identifiants refusés.";
  return <p className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-warn">{msg}</p>;
}
