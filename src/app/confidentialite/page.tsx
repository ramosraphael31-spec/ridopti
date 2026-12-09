import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal-page";

export const metadata: Metadata = { title: "Politique de confidentialité et cookies" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Confidentialité & cookies" updated="9 décembre 2026">
      <p>
        Responsable de traitement : <Todo>prénom et nom</Todo>, éditeur de Ridopti — contact : <Todo>email</Todo>.
      </p>
      <h2>Ce que Ridopti collecte</h2>
      <ul>
        <li>
          <strong>Clics vers les marchands</strong> : offre cliquée, page d&apos;origine, paramètres de campagne (utm), type
          d&apos;appareil (mobile/tablette/ordinateur), domaine du site référent, date. <strong>Pas d&apos;adresse IP, pas de cookie,
          pas d&apos;identifiant personnel.</strong> Un identifiant aléatoire est transmis au marchand pour rattacher une éventuelle
          commission au clic. Base légale : intérêt légitime (fonctionnement et facturation du service). Conservation : 25 mois.
        </li>
        <li>
          <strong>Compteur de vues des fiches produit</strong> : agrégé par produit et par jour, sans aucune donnée te concernant.
        </li>
        <li>
          <strong>Mesure d&apos;audience</strong> (optionnelle) : uniquement si tu l&apos;acceptes dans le bandeau. Outil :{" "}
          <Todo>outil d&apos;analytics choisi</Todo>.
        </li>
      </ul>
      <h2>Cookies</h2>
      <p>
        Sans ton accord, Ridopti ne dépose aucun traceur, à l&apos;exception de l&apos;enregistrement de ton choix (stockage local,
        6 mois). Tu peux changer d&apos;avis à tout moment via le lien « Gérer les cookies » en bas de page.
      </p>
      <p>
        Quand tu cliques sur une offre, tu es redirigé vers le marchand via sa plateforme d&apos;affiliation (Awin, Kwanko…). Ces
        sites déposent leurs propres cookies, sous leur responsabilité et selon leur propre politique.
      </p>
      <h2>Sous-traitants</h2>
      <p>Vercel (hébergement), Supabase (base de données, UE), <Todo>hébergeur du worker</Todo>.</p>
      <h2>Tes droits</h2>
      <p>
        Accès, rectification, effacement, opposition : écris à <Todo>email</Todo>. Tu peux aussi saisir la CNIL (cnil.fr).
      </p>
    </LegalPage>
  );
}
