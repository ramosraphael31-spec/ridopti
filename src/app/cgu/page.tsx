import Link from "next/link";
import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal-page";

export const metadata: Metadata = { title: "Conditions générales d'utilisation" };

export default function CguPage() {
  return (
    <LegalPage title="Conditions générales d'utilisation" updated="9 décembre 2026">
      <h2>1. Objet</h2>
      <p>
        Les présentes CGU encadrent l&apos;utilisation du site Ridopti, service gratuit de comparaison de prix d&apos;équipements
        moto. Utiliser le site vaut acceptation des CGU.
      </p>
      <h2>2. Le service</h2>
      <p>
        Ridopti affiche des offres de marchands tiers à partir de leurs flux officiels, classées selon le critère décrit sur la page{" "}
        <Link href="/comment-on-classe-les-offres">Comment on classe les offres</Link>. Ridopti ne vend aucun produit : la commande, le
        paiement, la livraison, les retours et la garantie relèvent exclusivement du marchand choisi et de ses conditions de vente.
      </p>
      <h2>3. Exactitude des informations</h2>
      <p>
        Les prix, disponibilités et frais de port sont fournis par les marchands et vérifiés à intervalles réguliers (l&apos;heure
        de vérification est affichée). Ils peuvent évoluer entre deux vérifications : le prix qui fait foi est celui affiché par le
        marchand au moment de la commande. Ridopti met en œuvre des contrôles (détection des prix aberrants, exclusion des prix non
        vérifiés) mais ne peut garantir l&apos;absence d&apos;erreur.
      </p>
      <h2>4. Liens sortants</h2>
      <p>
        Les boutons « Voir l&apos;offre » renvoient vers les sites marchands via des liens d&apos;affiliation. Ridopti n&apos;est pas
        responsable du contenu de ces sites.
      </p>
      <h2>5. Responsabilité</h2>
      <p>
        Ridopti est une obligation de moyens. Sa responsabilité ne saurait être engagée pour un litige entre l&apos;utilisateur et un
        marchand.
      </p>
      <h2>6. Droit applicable</h2>
      <p>
        Droit français. En cas de litige, l&apos;utilisateur consommateur peut recourir gratuitement à un médiateur de la
        consommation : <Todo>médiateur choisi</Todo>.
      </p>
    </LegalPage>
  );
}
