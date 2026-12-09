import Link from "next/link";
import { btn, btnPrimary, Card, fmtDate, Table } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth/admin";
import { formatPrice } from "@/lib/money";
import { getQuarantined } from "@/lib/queries/admin";
import { approveQuarantine, rejectQuarantine } from "../../actions";

export default async function AdminQuarantine() {
  await requireAdmin();
  const rows = await getQuarantined();
  return (
    <Card title={`Offres en quarantaine (${rows.length})`}>
      <p className="text-sm text-asphalt-400">
        Variation anormale vs dernier prix accepté (baisse &gt; 50 % ou hausse &gt; 100 %). L&apos;offre est masquée du site jusqu&apos;à décision.
        Valider = publier le nouveau prix. Rejeter = garder masquée ; le prochain import la réévalue.
      </p>
      <Table head={["Offre", "Prix affiché", "Nouveau prix", "Motif", "Détecté", ""]}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-2 py-2">
              <p>{r.title}</p>
              <p className="text-xs text-asphalt-400">
                {r.merchant_id}
                {r.product_slug && (
                  <> · <Link className="underline" href={`/${r.category}/${r.product_slug}`} target="_blank">fiche</Link></>
                )}
              </p>
            </td>
            <td className="px-2 py-2 tabular">{formatPrice(r.price_cents)}</td>
            <td className="px-2 py-2 font-semibold tabular text-warn">{formatPrice(r.pending_price_cents)}</td>
            <td className="px-2 py-2 text-xs">{r.quarantine_reason}</td>
            <td className="px-2 py-2 text-xs tabular">{fmtDate(r.updated_at)}</td>
            <td className="px-2 py-2">
              <div className="flex gap-1">
                <form action={approveQuarantine}>
                  <input type="hidden" name="offerId" value={r.id} />
                  <button className={btnPrimary}>Valider</button>
                </form>
                <form action={rejectQuarantine}>
                  <input type="hidden" name="offerId" value={r.id} />
                  <button className={btn}>Rejeter</button>
                </form>
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

// Admin : toujours rendu à la requête, navigation bloquante assumée.
export const instant = false;
