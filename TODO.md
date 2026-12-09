# TODO — questions ouvertes et infos manquantes

Tout ce qui bloquait a été **mocké** pour que le MVP tourne de bout en bout. Voici ce qu'il te reste à fournir ou à décider.

## Bloquant avant mise en ligne

- [ ] **Mentions légales** : nom, statut auto-entrepreneur, SIRET, adresse, email de contact, directeur de publication. Remplacer les `[À COMPLÉTER]` dans `src/app/mentions-legales`, `cgu`, `confidentialite`.
- [ ] **Médiateur de la consommation** : utile seulement si tu vends des services aux consommateurs. Pour un comparateur gratuit, a priori non requis. À confirmer, puis retirer ou compléter la mention.
- [ ] **Hébergeurs** à citer : Vercel (OK), Supabase (région à préciser), hôte du worker (Railway ou Fly.io : à choisir).
- [ ] **Compte admin Supabase** : créer l'utilisateur et définir `ADMIN_EMAIL`.
- [ ] **Plan Vercel** : en Hobby, un seul cron par jour. Le worker planifie lui-même (`WORKER_SELF_SCHEDULE=true`), donc ça marche quand même. Le plan Pro rend la planification `*/15` de `vercel.json` effective.

## Plateformes d'affiliation (clés API)

- [ ] Inscriptions éditeur : Awin, Kwanko, Effiliation, Tradedoubler, Rakuten. Renseigner les clés dans `.env` / Vercel / worker.
- [ ] **Formats de flux non confirmés** pour Kwanko, Effiliation, Tradedoubler et Rakuten : les mappings sont des préréglages à corriger sur le premier vrai flux (voir `docs/ajouter-un-marchand.md` § 4).
- [ ] **Nom du paramètre sub-ID** par plateforme : `clickref` (Awin) est sûr ; les autres sont à confirmer.
- [ ] **API transactions réelles** : `src/lib/commissions/adapters.ts` lit des fixtures. Brancher l'API Awin (`/publishers/{id}/transactions`) en premier, puis les autres.
- [ ] **Flux partiels** : aucune plateforme connue ne permet de télécharger une liste de SKUs. Le palier horaire refiltre donc le flux complet. Si une plateforme propose une API produit unitaire, passer son `supportsPartial` à `true`.

## Marchands

- [ ] Pour chaque marchand de `docs/connecteurs.md` : comparateurs autorisés ? visuels autorisés ? frais de port ? Rien n'est activé tant que ce n'est pas vérifié.
- [ ] **Droits d'usage des images** : n'afficher que les visuels fournis dans les flux des programmes qui l'autorisent. Pas de hotlink vers d'autres sources.

## Produit / technique

- [ ] **Outil d'analytics** : Plausible, Umami ou Matomo ? Le bandeau CNIL charge le script seulement après « Accepter ». Avec un outil exempté de consentement (Matomo configuré selon la CNIL), le bandeau pourrait devenir facultatif.
- [ ] **Soft 404** : une URL produit inconnue renvoie un statut 200 avec `noindex` (comportement de Next avec `notFound()` dans un `<Suspense>` en Cache Components). Google gère ce cas correctement. Un vrai 404 demanderait de sortir la lecture des paramètres du Suspense.
- [ ] **Vérification au clic** (`CLICK_REFRESH_ENABLED`) : désactivée par défaut. Elle ne sert que si une plateforme offre une API produit unitaire. Sinon elle remet le marchand en file prioritaire.
- [ ] **Espagne / Allemagne** : les pages sont en français. Il faudra des routes localisées (`/es`, `/de`), des catégories traduites et un filtrage des offres par pays de livraison.
- [ ] **Taux de change** : seules les offres en EUR sont acceptées. Les autres devises sont rejetées.
- [ ] Recherche : `ILIKE` suffit pour quelques milliers de produits. Au-delà, passer à `pg_trgm` ou à la recherche plein texte Postgres.
