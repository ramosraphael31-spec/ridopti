# TODO — questions ouvertes et infos manquantes

Tout ce qui bloquait a été **mocké** pour que le MVP tourne de bout en bout. Voici ce qu'il te reste à fournir ou à décider.

## Bloquant avant mise en ligne

- [ ] **Mentions légales** : nom, statut auto-entrepreneur, SIRET, adresse, email de contact, directeur de publication. Remplacer les `[À COMPLÉTER]` dans `src/app/mentions-legales`, `cgu`, `confidentialite`.
- [ ] **Médiateur de la consommation** : utile seulement si tu vends des services aux consommateurs. Pour un comparateur gratuit, a priori non requis. À confirmer, puis retirer ou compléter la mention.
- [ ] **Adresse** : en auto-entrepreneur, elle doit apparaître dans les mentions légales. Pour ne pas afficher ton domicile, prends une adresse de domiciliation.
- [ ] **Hébergeurs** à citer : Vercel (OK), Supabase (région à préciser), Railway pour le worker (recommandé, plus simple que Fly.io pour un seul process Node).
- [ ] **Compte admin Supabase** : créer l'utilisateur et définir `ADMIN_EMAIL`.
- [ ] **Plan Vercel Pro** (≈ 20 $/mois) : le plan Hobby est réservé à un usage personnel non commercial, et un site affilié est commercial. Le Pro lève aussi la limite d'un cron par jour.
- [ ] **Pas de mise en ligne publique avec les marchands de démo** : les programmes regardent le site avant de valider, et un site vide ou fictif est refusé. Piste : une version publique avec 5 à 10 guides d'achat et la mention « comparateur bientôt disponible », puis candidatures Awin et Kwanko (Motoblouz, Le Motard Bleu) une fois en ligne.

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

- [ ] **Outil d'analytics** : Plausible ou Umami (sans cookie) recommandés. Aujourd'hui le script n'est chargé qu'après « Accepter ». L'exemption de consentement n'est pas automatique pour un outil sans cookie : elle dépend des critères CNIL (finalité strictement limitée à la mesure d'audience, données anonymes, pas de recoupement ni de transfert). Si l'outil choisi les remplit, on pourra le charger sans attendre le consentement.
- [ ] **Vérification au clic** (`CLICK_REFRESH_ENABLED`) : désactivée par défaut. Elle ne sert que si une plateforme offre une API produit unitaire. Sinon elle remet le marchand en file prioritaire.
- [ ] **Espagne / Allemagne** : les pages sont en français. Il faudra des routes localisées (`/es`, `/de`), des catégories traduites et un filtrage des offres par pays de livraison.
- [ ] **Taux de change** : seules les offres en EUR sont acceptées. Les autres devises sont rejetées.
- [ ] Recherche : `ILIKE` suffit pour quelques milliers de produits. Au-delà, passer à `pg_trgm` ou à la recherche plein texte Postgres.
