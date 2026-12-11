"use client";

import { useActionState } from "react";
import { linkAction } from "@/app/alertes/actions";
import type { LinkResult } from "@/lib/alerts/service";

const TEXT: Record<"confirm" | "unsubscribe", { button: string; done: string; already: string }> = {
  confirm: { button: "Confirmer", done: "C'est confirmé, merci ! Vous serez prévenu par email.", already: "C'était déjà fait : rien à changer." },
  unsubscribe: { button: "Me désinscrire", done: "C'est fait : vous ne recevrez plus cet email.", already: "Vous étiez déjà désinscrit." },
};

/**
 * Bouton de confirmation / désinscription. L'action se fait au clic (POST), pas à l'ouverture
 * du lien : les antivirus des messageries ouvrent les liens tout seuls.
 */
export function LinkConfirm({ op, id, t }: { op: "confirm" | "unsubscribe"; id: string; t: string }) {
  const [result, action, pending] = useActionState<LinkResult | null, FormData>(linkAction, null);
  const txt = TEXT[op];
  if (result === "done" || result === "already") return <p role="status" className="text-lg">{result === "done" ? txt.done : txt.already}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="t" value={t} />
      {result === "unknown" && <p role="alert" className="text-warn">Ce lien n&apos;est pas valable ou a expiré.</p>}
      <button disabled={pending} className="rounded-full bg-asphalt-100 px-6 py-3 font-semibold text-white disabled:opacity-60">
        {pending ? "Un instant…" : txt.button}
      </button>
    </form>
  );
}
