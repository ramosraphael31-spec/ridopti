import Link from "next/link";
import { Card, Table } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth/admin";
import { formatPrice } from "@/lib/money";
import { getClickStats } from "@/lib/queries/admin";

export default async function AdminStats() {
  await requireAdmin();
  const s = await getClickStats(30);
  const totals = s.byMerchant.reduce(
    (a, m) => ({ clicks: a.clicks + m.clicks, sales: a.sales + m.sales, pending: a.pending + m.pending_cents, approved: a.approved + m.approved_cents }),
    { clicks: 0, sales: 0, pending: 0, approved: 0 },
  );
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Clics (30 j)", String(totals.clicks)],
          ["Ventes", String(totals.sales)],
          ["Commissions en attente", formatPrice(totals.pending)],
          ["Commissions validées", formatPrice(totals.approved)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-asphalt-800 bg-asphalt-900 p-4">
            <p className="text-xs text-asphalt-400">{label}</p>
            <p className="font-display text-3xl font-bold tabular">{value}</p>
          </div>
        ))}
      </div>
      <Card title="Par marchand">
        <Table head={["Marchand", "Clics", "dont mobile", "Ventes", "Conv.", "En attente", "Validées", "Annulées"]}>
          {s.byMerchant.map((m) => (
            <tr key={m.merchant_id ?? "?"}>
              <td className="px-2 py-1.5">{m.merchant_id ?? "non attribué"}</td>
              <td className="px-2 py-1.5 tabular">{m.clicks}</td>
              <td className="px-2 py-1.5 tabular">{m.clicks ? Math.round((m.mobile / m.clicks) * 100) : 0} %</td>
              <td className="px-2 py-1.5 tabular">{m.sales}</td>
              <td className="px-2 py-1.5 tabular">{m.clicks ? ((m.sales / m.clicks) * 100).toFixed(1) : "—"} %</td>
              <td className="px-2 py-1.5 tabular">{formatPrice(m.pending_cents)}</td>
              <td className="px-2 py-1.5 tabular">{formatPrice(m.approved_cents)}</td>
              <td className="px-2 py-1.5 tabular text-asphalt-400">{formatPrice(m.declined_cents)}</td>
            </tr>
          ))}
        </Table>
        {s.unlinked > 0 && <p className="text-xs text-warn">{s.unlinked} transaction(s) sans clic rattaché (sub-ID absent ou inconnu).</p>}
      </Card>
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <Card title="Top produits">
          <Table head={["Produit", "Clics", "Ventes", "Commission"]}>
            {s.byProduct.map((p) => (
              <tr key={p.product_id}>
                <td className="px-2 py-1.5"><Link className="underline" href={`/${p.category}/${p.slug}`} target="_blank">{p.name}</Link></td>
                <td className="px-2 py-1.5 tabular">{p.clicks}</td>
                <td className="px-2 py-1.5 tabular">{p.sales}</td>
                <td className="px-2 py-1.5 tabular">{formatPrice(p.commission_cents)}</td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Sources">
          <ul className="space-y-1 text-sm">
            {s.bySource.map((x) => (
              <li key={x.source} className="flex justify-between"><span>{x.source}</span><span className="tabular">{x.clicks}</span></li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

// Admin : toujours rendu à la requête, navigation bloquante assumée.
export const instant = false;
