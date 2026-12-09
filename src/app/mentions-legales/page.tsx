import Link from "next/link";
import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal-page";

export const metadata: Metadata = { title: "Mentions légales", robots: { index: true, follow: true } };

export default function MentionsPage() {
  return (
    <LegalPage title="Mentions légales" updated="9 décembre 2026">
      <h2>Éditeur</h2>
      <p>
        Ridopti est édité par <Todo>prénom et nom</Todo>, entrepreneur individuel (micro-entreprise).
        <br />
        SIRET : <Todo>numéro SIRET</Todo>
        <br />
        Adresse : <Todo>adresse de domiciliation</Todo>
        <br />
        Contact : <Todo>adresse email de contact</Todo>
        <br />
        TVA : TVA non applicable, art. 293 B du CGI <Todo>à confirmer selon ton régime</Todo>
        <br />
        Directeur de la publication : <Todo>prénom et nom</Todo>
      </p>
      <h2>Hébergement</h2>
      <p>
        Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.
        <br />
        Base de données : Supabase Inc. (région UE <Todo>région choisie, ex. Francfort</Todo>) — supabase.com.
        <br />
        Worker d&apos;import : <Todo>Railway ou Fly.io, avec adresse</Todo>.
      </p>
      <h2>Activité</h2>
      <p>
        Ridopti est un comparateur de prix rémunéré par affiliation. Voir{" "}
        <Link href="/comment-on-classe-les-offres">Comment on classe les offres</Link>.
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les marques, noms de produits et visuels cités appartiennent à leurs titulaires respectifs et sont utilisés à des fins
        d&apos;identification des produits comparés, dans le cadre des programmes d&apos;affiliation des marchands.
      </p>
    </LegalPage>
  );
}
