/**
 * Équipement obligatoire à moto, pays par pays.
 *
 * Sources : textes et sites officiels quand c'était possible (Code de la route français, StVO allemande,
 * OCR suisse, Codice della Strada italien, DGT espagnole, Police fédérale belge), sinon presse spécialisée.
 * À revérifier à chaque mise à jour : la réglementation bouge (Espagne 2026, réforme italienne en cours).
 */
export const LAW_CHECKED_ON = "9 décembre 2026";

export type CountryCode = "FR" | "BE" | "CH" | "ES" | "DE" | "IT";
export type GearItem = "casque" | "gants" | "veste" | "pantalon" | "bottes" | "dorsale";

export const COUNTRIES: { code: CountryCode; name: string; flag: string }[] = [
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "BE", name: "Belgique", flag: "🇧🇪" },
  { code: "CH", name: "Suisse", flag: "🇨🇭" },
  { code: "ES", name: "Espagne", flag: "🇪🇸" },
  { code: "DE", name: "Allemagne", flag: "🇩🇪" },
  { code: "IT", name: "Italie", flag: "🇮🇹" },
];

type Rule = { status: "oui" | "non" | "partiel" | "projet"; text: string };

export const LAW: Record<GearItem, Record<CountryCode, Rule>> = {
  casque: {
    FR: { status: "oui", text: "Homologué ECE 22.05 ou 22.06, avec 4 autocollants rétroréfléchissants. Sinon : 135 € et 3 points." },
    BE: { status: "oui", text: "Homologué, conducteur et passager. Les autocollants réfléchissants ne sont pas exigés." },
    CH: { status: "oui", text: "Homologué ECE 22.05 ou 22.06, conducteur et passager." },
    ES: { status: "oui", text: "Homologué, conducteur et passager, en ville comme sur route." },
    DE: { status: "oui", text: "Un casque « adapté », conducteur et passager. En pratique : homologué ECE." },
    IT: { status: "oui", text: "Homologué, conducteur et passager." },
  },
  gants: {
    FR: { status: "oui", text: "Gants certifiés CE depuis le 20 novembre 2016, conducteur et passager. Sinon : 68 € et 1 point pour le conducteur." },
    BE: { status: "oui", text: "Obligatoires, conducteur et passager. Aucune norme n'est imposée, mais des gants moto sont fortement conseillés." },
    CH: { status: "non", text: "Pas obligatoires. L'assurance-accidents peut toutefois réduire ses prestations." },
    ES: { status: "partiel", text: "Obligatoires hors agglomération depuis le 1er octobre 2026, conducteur et passager. Sinon : 200 €." },
    DE: { status: "non", text: "Pas obligatoires. Un tribunal peut retenir une part de responsabilité après un accident." },
    IT: { status: "projet", text: "Pas encore obligatoires. Une réforme en cours les imposerait sur autoroutes et voies rapides." },
  },
  veste: {
    FR: { status: "non", text: "Pas obligatoire." },
    BE: { status: "oui", text: "Veste à manches longues (ou combinaison) obligatoire. Aucune norme imposée." },
    CH: { status: "non", text: "Pas obligatoire." },
    ES: { status: "non", text: "Pas obligatoire." },
    DE: { status: "non", text: "Pas obligatoire." },
    IT: { status: "non", text: "Pas obligatoire." },
  },
  pantalon: {
    FR: { status: "non", text: "Pas obligatoire." },
    BE: { status: "oui", text: "Pantalon long (ou combinaison) obligatoire. Aucune norme imposée." },
    CH: { status: "non", text: "Pas obligatoire." },
    ES: { status: "non", text: "Pas obligatoire." },
    DE: { status: "non", text: "Pas obligatoire." },
    IT: { status: "non", text: "Pas obligatoire." },
  },
  bottes: {
    FR: { status: "non", text: "Pas obligatoires." },
    BE: { status: "oui", text: "Bottes ou bottines qui protègent les chevilles obligatoires." },
    CH: { status: "non", text: "Pas obligatoires." },
    ES: { status: "oui", text: "Chaussures fermées obligatoires partout. Tongs et sandales interdites." },
    DE: { status: "non", text: "Pas obligatoires." },
    IT: { status: "non", text: "Pas obligatoires." },
  },
  dorsale: {
    FR: { status: "non", text: "Pas obligatoire." },
    BE: { status: "non", text: "Pas obligatoire." },
    CH: { status: "non", text: "Pas obligatoire." },
    ES: { status: "non", text: "Pas obligatoire." },
    DE: { status: "non", text: "Pas obligatoire." },
    IT: { status: "projet", text: "Pas encore obligatoire. Une réforme en cours l'imposerait sur autoroutes et voies rapides." },
  },
};

const BADGE: Record<Rule["status"], { label: string; cls: string }> = {
  oui: { label: "Obligatoire", cls: "bg-best/15 text-best-text ring-best/30" },
  partiel: { label: "Selon la route", cls: "bg-warn/10 text-warn ring-warn/30" },
  projet: { label: "En projet", cls: "bg-asphalt-800 text-asphalt-300 ring-black/10" },
  non: { label: "Non", cls: "bg-asphalt-800 text-asphalt-400 ring-black/5" },
};

/** Tableau « ce que dit la loi » pour un équipement, dans les 6 pays couverts. */
export function CountryLaw({ item }: { item: GearItem }) {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.06]">
      <table className="w-full text-left text-sm">
        <tbody>
          {COUNTRIES.map((c) => {
            const r = LAW[item][c.code];
            const b = BADGE[r.status];
            return (
              <tr key={c.code} className="border-b border-black/[0.05] align-top last:border-0">
                <th scope="row" className="w-32 py-3 pl-4 pr-2 font-medium whitespace-nowrap text-asphalt-100">
                  <span aria-hidden="true">{c.flag}</span> {c.name}
                </th>
                <td className="py-3 pr-4">
                  <span className={`mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${b.cls}`}>{b.label}</span>
                  <p className="leading-snug text-asphalt-300">{r.text}</p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-black/[0.05] bg-asphalt-950 px-4 py-2 text-xs text-asphalt-400">
        Règles vérifiées le {LAW_CHECKED_ON}. La loi évolue : en cas de doute, vérifie auprès des autorités du pays.
      </p>
    </div>
  );
}

const ITEMS: { key: GearItem; label: string }[] = [
  { key: "casque", label: "Casque" },
  { key: "gants", label: "Gants" },
  { key: "veste", label: "Veste" },
  { key: "pantalon", label: "Pantalon" },
  { key: "bottes", label: "Bottes" },
  { key: "dorsale", label: "Dorsale" },
];

const MARK: Record<Rule["status"], string> = { oui: "✔", partiel: "sur route", projet: "en projet", non: "—" };

/** Vue d'ensemble : pays en lignes, équipements en colonnes. */
export function LawOverview() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-black/[0.06]">
      <table className="w-full min-w-[560px] text-center text-sm">
        <thead>
          <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-asphalt-400">
            <th scope="col" className="py-3 pl-4 text-left font-medium">Pays</th>
            {ITEMS.map((i) => (
              <th key={i.key} scope="col" className="px-2 py-3 font-medium">{i.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COUNTRIES.map((c) => (
            <tr key={c.code} className="border-b border-black/[0.05] last:border-0">
              <th scope="row" className="py-3 pl-4 text-left font-medium whitespace-nowrap text-asphalt-100">
                <span aria-hidden="true">{c.flag}</span> {c.name}
              </th>
              {ITEMS.map((i) => {
                const r = LAW[i.key][c.code];
                return (
                  <td key={i.key} className={`px-2 py-3 ${r.status === "oui" ? "font-semibold text-best-text" : r.status === "partiel" ? "text-xs font-semibold text-warn" : r.status === "projet" ? "text-xs text-asphalt-300" : "text-asphalt-400"}`}>
                    <span title={r.text}>{MARK[r.status]}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-black/[0.05] bg-asphalt-950 px-4 py-2 text-xs text-asphalt-400">
        ✔ obligatoire · « sur route » : hors agglomération · « en projet » : réforme pas encore en vigueur · — non obligatoire. Vérifié le {LAW_CHECKED_ON}.
      </p>
    </div>
  );
}
