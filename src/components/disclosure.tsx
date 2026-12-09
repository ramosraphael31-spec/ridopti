import Link from "next/link";

/** Information obligatoire des comparateurs (Code de la consommation, art. L111-7 et D111-7). */
export function RankingDisclosure() {
  return (
    <p className="rounded-xl border border-asphalt-800 bg-asphalt-900 px-3 py-2 text-xs text-asphalt-400">
      Classé par <strong className="text-asphalt-300">prix total livré</strong> (produit + port). Offres en rupture et prix
      non vérifiés depuis 24 h exclus du classement. Ridopti touche une commission sur les ventes, sans effet sur l&apos;ordre.{" "}
      <Link href="/comment-on-classe-les-offres" className="underline hover:text-asphalt-100">
        En savoir plus
      </Link>
    </p>
  );
}
