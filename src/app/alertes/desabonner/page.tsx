import type { Metadata } from "next";
import { Suspense } from "react";
import { LinkConfirm } from "@/components/link-confirm";

export const metadata: Metadata = { title: "Se désinscrire", robots: { index: false, follow: false } };

export default function Page(props: PageProps<"/alertes/desabonner">) {
  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 pb-16 pt-32">
      <h1 className="font-display text-4xl font-extrabold uppercase">Se désinscrire</h1>
      <p className="text-asphalt-300">Vous ne recevrez plus d&apos;email pour cette alerte ou cette inscription.</p>
      <Suspense fallback={null}>
        <Form {...props} />
      </Suspense>
    </div>
  );
}

async function Form({ searchParams }: PageProps<"/alertes/desabonner">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  return <LinkConfirm op="unsubscribe" id={one(sp.id)} t={one(sp.t)} />;
}
