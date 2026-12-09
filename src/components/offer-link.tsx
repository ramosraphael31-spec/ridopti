"use client";

/**
 * Lien sortant vers le marchand, via /go/[offerId] (tracking + redirection 302).
 * rel="sponsored nofollow" : lien rémunéré (consignes Google + transparence).
 * Les paramètres UTM de la page d'arrivée (TikTok, Insta…) sont transmis au clic, sans stockage.
 */
export function OfferLink({
  offerId,
  source,
  className,
  children,
  label,
}: {
  offerId: string;
  source: string;
  className?: string;
  children: React.ReactNode;
  label?: string;
}) {
  const href = `/go/${offerId}?src=${encodeURIComponent(source)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener"
      aria-label={label}
      className={className}
      onClick={(e) => {
        const here = new URLSearchParams(window.location.search);
        const url = new URL(e.currentTarget.href);
        for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
          const v = here.get(k);
          if (v) url.searchParams.set(k, v.slice(0, 80));
        }
        e.currentTarget.href = url.toString();
      }}
    >
      {children}
    </a>
  );
}
