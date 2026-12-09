import type { Metadata } from "next";
import Link from "next/link";
import { ContactEmail } from "@/components/editorial";
import { Field, LegalPage } from "@/components/legal-page";
import { isPrelaunch, legalInfo } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default function MentionsPage() {
  const l = legalInfo();
  const prelaunch = isPrelaunch();
  return (
    <LegalPage title="Mentions légales" updated="9 décembre 2026">
      <p>Conformément à l&apos;article 6-III de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN).</p>
      <h2>Éditeur du site</h2>
      <p>
        Le site Ridopti est édité par <strong><Field value={l.publisher} todo="prénom et nom (LEGAL_PUBLISHER_NAME)" /></strong>,
        entrepreneur individuel (micro-entreprise).
        <br />
        SIRET : <Field value={l.siret} todo="numéro SIRET (LEGAL_SIRET)" />
        <br />
        Adresse : <Field value={l.address} todo="adresse ou domiciliation (LEGAL_ADDRESS)" />
        <br />
        Téléphone : <Field value={l.phone} todo="numéro de téléphone (LEGAL_PHONE)" />
        <br />
        Email : <ContactEmail />
        <br />
        {l.vatNote}
      </p>
      <p>
        Directeur de la publication : <Field value={l.publisher} todo="prénom et nom (LEGAL_PUBLISHER_NAME)" />.
      </p>
      <h2>Hébergement</h2>
      <p>
        <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Téléphone : +1 559 288 7060. Site :
        vercel.com.
      </p>
      {!prelaunch && (
        <p>
          Base de données : <strong>Supabase Inc.</strong> (supabase.com), données hébergées dans
          l&apos;Union européenne (<Field value={l.dbRegion} todo="région Supabase (LEGAL_DB_REGION)" />). Traitements
          d&apos;import : <Field value={l.workerHost} todo="hébergeur du worker et adresse (LEGAL_WORKER_HOST)" />.
        </p>
      )}
      <h2>Activité</h2>
      <p>
        Ridopti {prelaunch ? "est un comparateur de prix d'équipement moto en préparation, qui sera" : "est un comparateur de prix d'équipement moto"}{" "}
        rémunéré par affiliation. Ridopti ne vend aucun produit. Voir{" "}
        <Link href="/comment-on-classe-les-offres">Comment on classe les offres</Link>.
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les contenus de Ridopti (textes, guides, logo, charte graphique) sont protégés par le droit d&apos;auteur. Toute
        reproduction sans autorisation est interdite. Les marques et noms de produits cités appartiennent à leurs titulaires et
        sont utilisés uniquement pour identifier les produits.
      </p>
      <h2>Contact</h2>
      <p>
        Pour toute question ou réclamation : <ContactEmail />.
      </p>
    </LegalPage>
  );
}
