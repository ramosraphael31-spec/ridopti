import Link from "next/link";
import { btn, btnPrimary, Card, Table } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth/admin";
import { CATEGORIES } from "@/lib/categories";
import { formatPrice } from "@/lib/money";
import { getOrphans, getPendingCandidates } from "@/lib/queries/admin";
import { acceptCandidate, createProductFromOffer, rejectCandidate } from "../../actions";

export default async function AdminMatching() {
  await requireAdmin();
  const [candidates, orphans] = await Promise.all([getPendingCandidates(), getOrphans()]);
  return (
    <div className="space-y-5">
      <Card title={`File de validation (${candidates.length} modèles)`}>
        <p className="text-sm text-asphalt-400">
          Titres proches sans EAN ni MPN communs : jamais rattachés automatiquement. « Valider le groupe » rattache toutes les tailles du modèle chez ce marchand.
        </p>
        <Table head={["Offre marchand", "Fiche proposée", "Score", ""]}>
          {candidates.map((c) => (
            <tr key={c.id}>
              <td className="px-2 py-2">
                <p className="font-medium">{c.offer_title}</p>
                <p className="text-xs text-asphalt-400">
                  {c.merchant_id} · {formatPrice(c.price_cents)} · EAN {c.ean ?? "—"} · MPN {c.mpn ?? "—"}
                  {c.group_count > 1 && ` · ${c.group_count} tailles`}
                </p>
              </td>
              <td className="px-2 py-2">
                <Link href={`/${c.category}/${c.product_slug}`} className="underline" target="_blank">{c.product_name}</Link>
              </td>
              <td className="px-2 py-2 tabular">{Math.round(c.score * 100)} %</td>
              <td className="px-2 py-2">
                <div className="flex flex-wrap gap-1">
                  <form action={acceptCandidate}>
                    <input type="hidden" name="candidateId" value={c.id} />
                    <input type="hidden" name="scope" value="group" />
                    <button className={btnPrimary}>Valider le groupe</button>
                  </form>
                  <form action={acceptCandidate}>
                    <input type="hidden" name="candidateId" value={c.id} />
                    <button className={btn}>Cette taille</button>
                  </form>
                  <form action={rejectCandidate}>
                    <input type="hidden" name="candidateId" value={c.id} />
                    <button className={btn}>Rejeter</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title={`Orphelines (${orphans.length})`}>
        <p className="text-sm text-asphalt-400">Offres sans EAN/MPN exploitables ni titre proche. Invisibles sur le site.</p>
        <Table head={["Offre", "Identifiants", "Prix", "Créer une fiche"]}>
          {orphans.map((o) => (
            <tr key={o.id}>
              <td className="px-2 py-2">
                <p>{o.title}</p>
                <p className="text-xs text-asphalt-400">{o.merchant_id} · marque {o.brand ?? "—"}</p>
              </td>
              <td className="px-2 py-2 text-xs">EAN {o.ean ?? "—"}<br />MPN {o.mpn ?? "—"}</td>
              <td className="px-2 py-2 tabular">{formatPrice(o.price_cents)}</td>
              <td className="px-2 py-2">
                {o.brand ? (
                  <form action={createProductFromOffer} className="flex gap-1">
                    <input type="hidden" name="offerId" value={o.id} />
                    <select name="category" className="rounded-lg border border-asphalt-700 bg-asphalt-850 px-2 py-1 text-xs">
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                    <button className={btn}>Créer</button>
                  </form>
                ) : (
                  <span className="text-xs text-asphalt-400">marque manquante</span>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}

// Admin : toujours rendu à la requête, navigation bloquante assumée.
export const instant = false;
