import type { Metadata } from "next";
import { ContactEmail } from "@/components/editorial";
import { Field, LegalPage } from "@/components/legal-page";
import { databaseConfigured } from "@/lib/db/available";
import { isPrelaunch, legalInfo } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité et cookies", alternates: { canonical: "/confidentialite" } };

export default function PrivacyPage() {
  const l = legalInfo();
  const prelaunch = isPrelaunch();
  const analytics = !!process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT;
  const emails = databaseConfigured();
  return (
    <LegalPage title="Confidentialité & cookies" updated="11 décembre 2026">
      <p>
        Cette politique explique quelles données Ridopti traite, pourquoi, combien de temps, et comment exercer tes droits,
        conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.
      </p>
      <h2>Responsable du traitement</h2>
      <p>
        <Field value={l.publisher} todo="prénom et nom (LEGAL_PUBLISHER_NAME)" />, éditeur de Ridopti,{" "}
        <Field value={l.address} todo="adresse (LEGAL_ADDRESS)" />. Contact : <ContactEmail subject="Données personnelles" />.
      </p>

      <h2>Les données traitées</h2>
      <ul>
        <li>
          <strong>Messages que tu nous envoies</strong> (email, contenu du message) : pour te répondre. Base légale : intérêt
          légitime. Conservation : 3 ans après le dernier échange.
        </li>
        <li>
          <strong>Journaux techniques de l&apos;hébergeur</strong> (adresse IP, navigateur, page demandée) : pour assurer la sécurité
          et le bon fonctionnement du site. Base légale : intérêt légitime. Conservation : durée limitée fixée par l&apos;hébergeur.
        </li>
        {!prelaunch && (
          <>
            <li>
              <strong>Clics vers les marchands</strong> : offre cliquée, page d&apos;origine, paramètres de campagne (utm), type
              d&apos;appareil, domaine du site référent, date. <strong>Ni adresse IP, ni cookie, ni identifiant personnel.</strong>{" "}
              Un identifiant aléatoire est transmis au marchand pour rattacher une éventuelle commission au clic. Base légale :
              intérêt légitime (fonctionnement et rémunération du service). Conservation : 25 mois.
            </li>
            <li>
              <strong>Consultations des fiches produits</strong> : compteur agrégé par produit et par jour, sans donnée te
              concernant.
            </li>
          </>
        )}
        {emails && (
          <li>
            <strong>Alertes prix et liste d&apos;attente du lancement</strong> (adresse email ; pour une alerte : produit, taille, pays
            de livraison et prix cible) : pour t&apos;envoyer les emails demandés. Rien n&apos;est envoyé avant que tu confirmes ton
            adresse par le lien reçu. Base légale : consentement, retirable à tout moment par le lien de désinscription présent dans
            chaque email. Conservation : jusqu&apos;à ta désinscription ; une demande jamais confirmée est supprimée au bout de 30 jours.
          </li>
        )}
        {analytics && (
          <li>
            <strong>Mesure d&apos;audience</strong> : statistiques de fréquentation, uniquement si tu l&apos;acceptes dans le bandeau
            cookies. Base légale : consentement.
          </li>
        )}
      </ul>
      <p>Ridopti ne vend ni ne loue aucune donnée, et ne fait aucune publicité ciblée.</p>

      <h2>Cookies et traceurs</h2>
      {analytics ? (
        <p>
          Sans ton accord, Ridopti ne dépose aucun traceur, à l&apos;exception de l&apos;enregistrement de ton choix (stockage local,
          6 mois). Tu peux changer d&apos;avis à tout moment via « Gérer les cookies » en bas de page.
        </p>
      ) : (
        <p>
          Ridopti <strong>ne dépose aucun cookie</strong> et ne charge aucun traceur ni script publicitaire. Les polices de caractères
          sont hébergées sur nos serveurs : ta visite ne déclenche aucun appel vers un service tiers.
        </p>
      )}
      {!prelaunch && (
        <p>
          Quand tu cliques sur une offre, tu es redirigé vers le marchand via sa plateforme d&apos;affiliation. Ces sites déposent
          leurs propres cookies, sous leur responsabilité et selon leur propre politique de confidentialité.
        </p>
      )}

      <h2>Destinataires et sous-traitants</h2>
      <p>
        Les données ne sont accessibles qu&apos;à l&apos;éditeur et à ses sous-traitants techniques : Vercel (hébergement)
        {(!prelaunch || emails) && <>, Supabase (base de données, hébergée dans l&apos;UE)</>}
        {emails && <>, Resend (envoi des emails d&apos;alerte et de confirmation)</>}, et le fournisseur de messagerie utilisé pour
        répondre à tes emails.
      </p>
      <h2>Transferts hors de l&apos;Union européenne</h2>
      <p>
        Vercel{emails && <> et Resend</>} {emails ? "sont des sociétés américaines" : "est une société américaine"}. Les transferts éventuels de données vers les États-Unis sont encadrés par les garanties
        prévues par le RGPD (Data Privacy Framework ou clauses contractuelles types de la Commission européenne).
      </p>

      <h2>Tes droits</h2>
      <p>
        Tu disposes d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de
        portabilité. Écris à <ContactEmail subject="Données personnelles" /> : nous répondons dans un délai d&apos;un mois. Si tu
        estimes que tes droits ne sont pas respectés, tu peux adresser une réclamation à la CNIL (cnil.fr).
      </p>
    </LegalPage>
  );
}
