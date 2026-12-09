import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { isPrelaunch } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales d'utilisation", alternates: { canonical: "/cgu" } };

export default function CguPage() {
  const prelaunch = isPrelaunch();
  let n = 0;
  const h = (t: string) => <h2>{`${++n}. ${t}`}</h2>;
  return (
    <LegalPage title="Conditions générales d'utilisation" updated="9 décembre 2026">
      {h("Objet")}
      <p>
        Les présentes conditions générales d&apos;utilisation (CGU) encadrent l&apos;accès et l&apos;utilisation du site Ridopti, édité
        par la personne désignée dans les <Link href="/mentions-legales">mentions légales</Link>. Naviguer sur le site vaut
        acceptation des CGU.
      </p>
      {h("Le service")}
      {prelaunch ? (
        <p>
          Ridopti est un comparateur de prix d&apos;équipement moto en préparation. Le site propose actuellement des contenus
          éditoriaux (guides d&apos;achat, présentation de la méthode) en accès libre et gratuit, sans création de compte.
        </p>
      ) : (
        <p>
          Ridopti est un service gratuit de comparaison de prix d&apos;équipement moto. Il affiche des offres de marchands tiers à
          partir de leurs flux officiels, classées selon le critère décrit sur la page{" "}
          <Link href="/comment-on-classe-les-offres">Comment on classe les offres</Link>. Ridopti ne vend aucun produit : la commande,
          le paiement, la livraison, les retours et la garantie relèvent exclusivement du marchand et de ses conditions de vente.
        </p>
      )}
      {!prelaunch && (
        <>
          {h("Exactitude des prix")}
          <p>
            Les prix, disponibilités et frais de port sont fournis par les marchands et vérifiés à intervalles réguliers ; l&apos;heure
            de vérification est affichée. Ils peuvent évoluer entre deux vérifications : seul fait foi le prix affiché par le marchand
            au moment de la commande. Ridopti met en œuvre des contrôles (détection des prix aberrants, exclusion des prix non
            vérifiés) sans pouvoir garantir l&apos;absence d&apos;erreur.
          </p>
          {h("Liens vers les marchands")}
          <p>
            Les boutons « Voir l&apos;offre » renvoient vers les sites marchands par des liens d&apos;affiliation. Ridopti peut percevoir
            une commission sur les achats réalisés, sans incidence sur le prix payé. Ridopti n&apos;est pas responsable du contenu
            des sites marchands.
          </p>
        </>
      )}
      {h("Contenus éditoriaux")}
      <p>
        Les guides d&apos;achat sont fournis à titre informatif. Ils ne remplacent ni les notices des fabricants, ni les textes
        réglementaires, ni les conseils d&apos;un professionnel lors de l&apos;essayage.
      </p>
      {h("Propriété intellectuelle")}
      <p>
        Les contenus du site (textes, guides, logo, charte graphique) sont la propriété de l&apos;éditeur. Toute reproduction ou
        réutilisation sans autorisation écrite est interdite. Les marques citées appartiennent à leurs titulaires.
      </p>
      {h("Responsabilité")}
      <p>
        L&apos;éditeur s&apos;efforce d&apos;assurer l&apos;exactitude des informations et la disponibilité du site, dans le cadre
        d&apos;une obligation de moyens. Le site peut être interrompu pour maintenance. L&apos;éditeur ne peut être tenu responsable
        d&apos;un litige entre un utilisateur et un marchand.
      </p>
      {h("Données personnelles")}
      <p>
        Le traitement des données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>
      {h("Modification des CGU")}
      <p>Les CGU peuvent évoluer, notamment à l&apos;ouverture du comparateur. La version applicable est celle en ligne lors de ta visite.</p>
      {h("Droit applicable")}
      <p>
        Les CGU sont régies par le droit français. Ridopti ne conclut aucun contrat de vente avec les utilisateurs : tout litige
        relatif à une commande relève du marchand concerné et, le cas échéant, de son médiateur de la consommation.
      </p>
    </LegalPage>
  );
}
