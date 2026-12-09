import Link from "next/link";
import { ManageConsentLink } from "./consent";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-asphalt-800 bg-asphalt-900 text-sm text-asphalt-400">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
        <p className="max-w-2xl">
          Ridopti compare les prix publiés par les marchands via leurs flux officiels. Les offres sont classées par{" "}
          <strong className="text-asphalt-300">prix total livré</strong>. Ridopti est rémunéré par une commission quand tu
          achètes via ses liens : ça ne change ni le prix ni le classement.{" "}
          <Link href="/comment-on-classe-les-offres" className="underline hover:text-asphalt-100">
            Comment on classe les offres
          </Link>
        </p>
        <nav aria-label="Informations légales" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/comment-on-classe-les-offres" className="hover:text-asphalt-100">Classement des offres</Link>
          <Link href="/mentions-legales" className="hover:text-asphalt-100">Mentions légales</Link>
          <Link href="/cgu" className="hover:text-asphalt-100">CGU</Link>
          <Link href="/confidentialite" className="hover:text-asphalt-100">Confidentialité & cookies</Link>
          <ManageConsentLink />
        </nav>
        <p className="text-xs text-asphalt-600">© Ridopti — prix indicatifs, vérifie toujours le prix final chez le marchand.</p>
      </div>
    </footer>
  );
}
