import { btnPrimary, Card } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth/admin";
import { formatShippingZones } from "@/lib/market";
import { getMerchants } from "@/lib/queries/admin";
import { updateMerchant } from "../../actions";

const input = "w-full rounded-lg border border-asphalt-700 bg-asphalt-850 px-2 py-1.5 text-sm";

export default async function AdminMerchants() {
  await requireAdmin();
  const list = await getMerchants();
  const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2));
  return (
    <div className="space-y-4">
      <p className="text-sm text-asphalt-400">
        Avant d&apos;activer un marchand réel : vérifier dans son programme que les comparateurs de prix sont autorisés, et l&apos;usage des visuels (voir docs/connecteurs.md).
      </p>
      {list.map((m) => (
        <Card key={m.id} title={`${m.name} (${m.network} · ${m.country})`}>
          <form action={updateMerchant} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <input type="hidden" name="id" value={m.id} />
            <label className="col-span-2 flex items-center gap-2 text-sm sm:col-span-4">
              <input type="checkbox" name="enabled" defaultChecked={m.enabled} className="size-4 accent-[var(--color-best)]" /> Activé
            </label>
            <Field label="Import complet (h)"><input name="fullRefreshHours" type="number" min={1} defaultValue={m.fullRefreshHours} className={input} /></Field>
            <Field label="Palier chaud (min)"><input name="hotRefreshMinutes" type="number" min={15} defaultValue={m.hotRefreshMinutes} className={input} /></Field>
            <Field label="Port forfaitaire (€)"><input name="shippingFlat" inputMode="decimal" defaultValue={euros(m.shippingFlatCents)} className={input} /></Field>
            <Field label="Port offert dès (€)"><input name="freeShippingThreshold" inputMode="decimal" defaultValue={euros(m.freeShippingThresholdCents)} className={input} /></Field>
            <Field label="Commission (%)"><input name="commissionRate" inputMode="decimal" defaultValue={m.commissionRate == null ? "" : (m.commissionRate * 100).toFixed(1)} className={input} /></Field>
            <Field label="Paramètre sub-ID"><input name="clickRefParam" defaultValue={m.clickRefParam ?? ""} placeholder="clickref" className={input} /></Field>
            <Field label="ID annonceur réseau"><input name="networkMerchantId" defaultValue={m.networkMerchantId ?? ""} className={input} /></Field>
            <Field label="Comparateurs autorisés">
              <select name="comparatorAllowed" defaultValue={m.comparatorAllowed == null ? "" : m.comparatorAllowed ? "yes" : "no"} className={input}>
                <option value="">À vérifier</option>
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </Field>
            <div className="col-span-2 sm:col-span-4">
              <Field label={`Livraison vers d'autres pays que ${m.country} : une ligne par pays « BE 9,90 100 » (port, offert dès). Vide = ${m.country} seulement.`}>
                <textarea name="shippingZones" defaultValue={formatShippingZones(m.shippingRates)} rows={2} placeholder={"BE 9,90 100\nES 12,90"} className={input} />
              </Field>
            </div>
            <div className="col-span-2 sm:col-span-4">
              <Field label="URL du flux (clés en {PLACEHOLDER}, jamais en clair)"><input name="feedUrl" defaultValue={m.feedUrl ?? ""} className={input} /></Field>
            </div>
            <div className="col-span-2 sm:col-span-4">
              <Field label="Notes"><textarea name="notes" defaultValue={m.notes ?? ""} rows={2} className={input} /></Field>
            </div>
            <div className="col-span-2 sm:col-span-4"><button className={btnPrimary}>Enregistrer</button></div>
          </form>
        </Card>
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1 text-xs text-asphalt-400">
      <span>{label}</span>
      {children}
    </label>
  );
}

// Admin : toujours rendu à la requête, navigation bloquante assumée.
export const instant = false;
