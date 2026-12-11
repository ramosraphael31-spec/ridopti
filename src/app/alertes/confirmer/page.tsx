import type { Metadata } from "next";
import { Suspense } from "react";
import { LinkConfirm } from "@/components/link-confirm";

export const metadata: Metadata = { title: "Confirmer votre email", robots: { index: false, follow: false } };

export default function Page(props: PageProps<"/alertes/confirmer">) {
  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 pb-16 pt-32">
      <h1 className="font-display text-4xl font-extrabold uppercase">Confirmer votre email</h1>
      <p className="text-asphalt-300">Un dernier clic pour activer l&apos;envoi.</p>
      <Suspense fallback={null}>
        <Form {...props} />
      </Suspense>
    </div>
  );
}

async function Form({ searchParams }: PageProps<"/alertes/confirmer">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <LinkConfirm op="confirm" id={one(sp.id)} t={one(sp.t)} />;
}
