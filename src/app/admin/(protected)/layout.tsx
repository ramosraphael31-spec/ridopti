import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/admin";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// Admin : données toujours fraîches, navigation bloquante assumée (pas de prérendu).
export const instant = false;

const NAV = [
  ["/admin", "Flux"],
  ["/admin/matching", "Matching"],
  ["/admin/quarantaine", "Quarantaine"],
  ["/admin/stats", "Clics & commissions"],
  ["/admin/marchands", "Marchands"],
] as const;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <nav className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto border-b border-asphalt-800 pb-3 text-sm">
        <span className="mr-2 font-display font-bold uppercase text-best-text">Admin</span>
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-full bg-asphalt-850 px-3 py-1 hover:bg-asphalt-800">
            {label}
          </Link>
        ))}
        <Suspense>
          <Who />
        </Suspense>
      </nav>
      <Suspense fallback={<p className="text-asphalt-400">Chargement…</p>}>{children}</Suspense>
    </div>
  );
}

async function Who() {
  const { email } = await requireAdmin();
  return (
    <form action={signOut} className="ml-auto flex shrink-0 items-center gap-2 text-xs text-asphalt-400">
      {email}
      <button className="underline hover:text-asphalt-100">Déconnexion</button>
    </form>
  );
}
