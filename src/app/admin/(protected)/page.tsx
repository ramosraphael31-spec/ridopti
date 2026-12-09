import { Badge, btn, btnPrimary, Card, fmtDate, Table } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth/admin";
import { getFeedStatus, getRecentRuns } from "@/lib/queries/admin";
import { queueImport, runImportNow } from "../actions";

export default async function AdminFeeds() {
  await requireAdmin();
  const [feeds, runs] = await Promise.all([getFeedStatus(), getRecentRuns()]);
  return (
    <div className="space-y-5">
      <Card title="État des flux">
        <Table head={["Marchand", "Réseau", "Dernier import", "Offres actives", "Quarantaine", ">24 h", "Dernier run", ""]}>
          {feeds.map((f) => (
            <tr key={f.id} className={f.enabled ? "" : "opacity-50"}>
              <td className="px-2 py-2">
                <p className="font-medium">{f.name}</p>
                <p className="text-xs text-asphalt-400">{f.id} · {f.country}</p>
              </td>
              <td className="px-2 py-2">{f.network}</td>
              <td className="px-2 py-2 tabular">{fmtDate(f.last_full_import_at)}</td>
              <td className="px-2 py-2 tabular">{f.active}</td>
              <td className="px-2 py-2 tabular">{f.quarantined ? <Badge tone="warn">{f.quarantined}</Badge> : 0}</td>
              <td className="px-2 py-2 tabular">{f.stale ? <Badge tone="warn">{f.stale}</Badge> : 0}</td>
              <td className="px-2 py-2">
                {!f.enabled ? <Badge tone="muted">désactivé</Badge> : f.last_status === "success" ? <Badge tone="ok">ok · {f.last_rows} lignes · {f.last_rejected} rejets</Badge> : f.last_status === "failed" ? <Badge tone="bad" >échec</Badge> : <Badge tone="muted">jamais</Badge>}
                {f.last_error && <p className="mt-1 max-w-xs truncate text-xs text-red-400" title={f.last_error}>{f.last_error}</p>}
              </td>
              <td className="px-2 py-2">
                {f.enabled && (
                  <div className="flex gap-1">
                    <form action={queueImport}>
                      <input type="hidden" name="merchantId" value={f.id} />
                      <button className={btn} title="Ajoute un import complet dans la file du worker">File</button>
                    </form>
                    <form action={runImportNow}>
                      <input type="hidden" name="merchantId" value={f.id} />
                      <button className={btnPrimary} title="Importe maintenant dans la requête (petits flux / dev)">Importer</button>
                    </form>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Derniers runs">
        <Table head={["#", "Marchand", "Palier", "Statut", "Début", "Lignes", "Offres", "Δ prix", "Rejets", "Quarant.", "EAN/MPN/créés", "Candidats", "Disparues"]}>
          {runs.map((r) => (
            <tr key={r.id}>
              <td className="px-2 py-1.5 tabular">{r.id}</td>
              <td className="px-2 py-1.5">{r.merchantId}</td>
              <td className="px-2 py-1.5">{r.tier}{r.fixtureVariant ? ` (${r.fixtureVariant})` : ""}</td>
              <td className="px-2 py-1.5">
                <Badge tone={r.status === "success" ? "ok" : r.status === "failed" ? "bad" : "muted"}>{r.status}</Badge>
              </td>
              <td className="px-2 py-1.5 tabular">{fmtDate(r.startedAt ?? r.queuedAt)}</td>
              <td className="px-2 py-1.5 tabular">{r.rowsRead}</td>
              <td className="px-2 py-1.5 tabular">{r.offersUpserted}</td>
              <td className="px-2 py-1.5 tabular">{r.priceChanges}</td>
              <td className="px-2 py-1.5 tabular">
                {r.rejected ? (
                  <details>
                    <summary className="cursor-pointer">{r.rejected}</summary>
                    <ul className="text-xs text-asphalt-400">
                      {(r.errors ?? []).slice(0, 10).map((e, i) => (
                        <li key={i}>{e.sku ?? "?"} : {e.reason}</li>
                      ))}
                    </ul>
                  </details>
                ) : 0}
              </td>
              <td className="px-2 py-1.5 tabular">{r.quarantined}</td>
              <td className="px-2 py-1.5 tabular">{r.matchedEan}/{r.matchedMpn}/{r.seeded}</td>
              <td className="px-2 py-1.5 tabular">{r.candidates}</td>
              <td className="px-2 py-1.5 tabular">{r.gone}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}

// Admin : toujours rendu à la requête, navigation bloquante assumée.
export const instant = false;
