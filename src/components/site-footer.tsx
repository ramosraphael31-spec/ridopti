import Link from "next/link";
import { isPrelaunch, SITE } from "@/lib/site";
import { ManageConsentLink } from "./consent";
import { LogoMark, Wordmark } from "./logo";

const linkCls = "transition-colors hover:text-asphalt-100";

export function SiteFooter() {
  const prelaunch = isPrelaunch();
  const analytics = !!process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT;
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-asphalt-800 bg-white text-sm text-asphalt-400">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2" aria-label="Ridopti, accueil">
            <LogoMark className="h-7 w-7" />
            <Wordmark className="text-xl" />
          </Link>
          <p className="max-w-sm leading-relaxed">
            {prelaunch
              ? "Comparateur de prix d'équipement moto, en préparation. Classement par prix total livré, sources officielles des marchands uniquement."
              : "Ridopti compare les prix publiés par les marchands via leurs flux officiels, classés par prix total livré."}
          </p>
          <p className="text-xs text-asphalt-400">{SITE.countries.join(" · ")}</p>
        </div>
        <FooterCol title="Ridopti">
          <Link href="/guides" className={linkCls}>Guides d&apos;achat</Link>
          <Link href="/comment-on-classe-les-offres" className={linkCls}>Notre méthode</Link>
          <Link href="/a-propos" className={linkCls}>À propos</Link>
        </FooterCol>
        <FooterCol title="Partenaires">
          <Link href="/marchands" className={linkCls}>Espace marchands</Link>
          <Link href="/contact" className={linkCls}>Contact</Link>
        </FooterCol>
        <FooterCol title="Informations">
          <Link href="/mentions-legales" className={linkCls}>Mentions légales</Link>
          <Link href="/cgu" className={linkCls}>CGU</Link>
          <Link href="/confidentialite" className={linkCls}>Confidentialité & cookies</Link>
          {analytics && <ManageConsentLink />}
        </FooterCol>
      </div>
      <p aria-hidden className="pointer-events-none select-none px-4 text-center font-display text-[22vw] font-extrabold uppercase italic leading-[0.75] tracking-tight text-asphalt-950 lg:text-[19rem]">
        Rid<span className="text-best/15">opti</span>
      </p>
      <div className="border-t border-asphalt-800">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-asphalt-400">
          {prelaunch
            ? `© Ridopti. Ridopti sera rémunéré par commission d'affiliation lorsque tu achètes via ses liens : cela ne change ni ton prix ni le classement des offres.`
            : `© Ridopti. Ridopti est rémunéré par une commission quand tu achètes via ses liens : ça ne change ni le prix ni le classement. Prix indicatifs, vérifie toujours le prix final chez le marchand.`}
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="font-display text-base font-bold uppercase tracking-wide text-asphalt-100">{title}</p>
      <nav className="flex flex-col items-start gap-2">{children}</nav>
    </div>
  );
}
