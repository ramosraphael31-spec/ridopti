import type { Metadata } from "next";
import { LegalPage, PrelaunchNotice } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Comment on classe les offres",
  description: "Critère de classement des offres sur Ridopti, fraîcheur des prix et rémunération par commission.",
  alternates: { canonical: "/comment-on-classe-les-offres" },
};

export default function RankingPage() {
  return (
    <LegalPage title="Comment on classe les offres" updated="9 décembre 2026">
      <PrelaunchNotice />
      <p>
        Ridopti est un <strong>comparateur de prix</strong> d&apos;équipement moto. Cette page répond aux obligations
        d&apos;information des plateformes en ligne et comparateurs (Code de la consommation, articles L111-7, L111-7-1 et D111-7
        à D111-10).
      </p>

      <h2>Le critère de classement : le prix total livré</h2>
      <p>
        Pour un même produit, les offres sont classées par <strong>prix total le plus bas</strong> : prix du produit + frais de
        livraison en France métropolitaine. Si le marchand ne transmet pas ses frais de port dans son flux, on applique son barème
        public (forfait et seuil de livraison offerte) relevé par nos soins.
      </p>
      <p>Aucun marchand ne peut payer pour être mieux classé. La commission perçue n&apos;a aucune influence sur l&apos;ordre.</p>

      <h2>Ce qui est exclu du classement</h2>
      <ul>
        <li><strong>Les offres en rupture de stock</strong> : affichées après les offres disponibles, jamais en premier.</li>
        <li>
          <strong>Les prix non vérifiés depuis plus de 24 heures</strong> : affichés en grisé avec la mention « prix à vérifier »,
          hors classement.
        </li>
        <li>
          <strong>Les variations de prix anormales</strong> (baisse de plus de 50 % ou hausse de plus de 100 % d&apos;un import à
          l&apos;autre) : l&apos;offre est retirée le temps d&apos;une vérification manuelle.
        </li>
      </ul>

      <h2>D&apos;où viennent les prix</h2>
      <p>
        Uniquement des <strong>flux produits officiels</strong> transmis par les marchands via leurs plateformes d&apos;affiliation
        (Awin, Kwanko…). Ridopti ne collecte pas les prix par « scraping » des sites marchands. Les flux sont relus toutes les 6 heures
        au minimum, toutes les heures pour les produits les plus consultés. Chaque offre affiche l&apos;heure de sa dernière
        vérification. Le prix qui fait foi est celui affiché par le marchand au moment de la commande.
      </p>

      <h2>Exhaustivité</h2>
      <p>
        Ridopti ne compare pas l&apos;ensemble des offres du marché : seuls les marchands partenaires dont nous recevons le flux sont
        présents. La liste évolue au fil des partenariats.
      </p>

      <h2>Comment Ridopti est rémunéré</h2>
      <p>
        Quand tu cliques sur « Voir l&apos;offre » puis achètes chez le marchand, Ridopti peut percevoir une{" "}
        <strong>commission</strong> (en général entre 5 et 11 % du montant) versée par le marchand. Le prix payé est le même que si
        tu allais directement sur son site. Les liens concernés sont marqués comme liens sponsorisés.
      </p>
      <p>Ridopti n&apos;a aucun lien capitalistique avec les marchands référencés.</p>

      <h2>Avis et notes</h2>
      <p>Ridopti n&apos;affiche pas d&apos;avis clients à ce jour.</p>
    </LegalPage>
  );
}
