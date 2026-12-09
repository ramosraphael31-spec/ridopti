# TODO — questions ouvertes et infos manquantes

Tout ce qui bloquait a été **mocké** pour que le MVP tourne de bout en bout. Voici ce qu'il te reste à fournir ou à décider.

## Bloquant avant mise en ligne

- [ ] **Identité légale** dans les variables Vercel : `LEGAL_PUBLISHER_NAME`, `LEGAL_SIRET`, `LEGAL_ADDRESS`, `LEGAL_PHONE` (exigé par la LCEN pour un professionnel), `CONTACT_EMAIL`. Tant qu'une valeur manque, elle s'affiche en jaune sur le site.
- [ ] **Relecture juridique** des CGU, mentions légales et politique de confidentialité : rédigées avec soin, mais pas par un avocat. Le médiateur de la consommation n'est pas mentionné : Ridopti ne vend rien aux consommateurs.
- [ ] **Relire les guides d'achat** (`src/content/guides.tsx`) : normes et réglementation vérifiées au mieux, à confronter à ton expérience de motard.
- [ ] **Adresse** : en auto-entrepreneur, elle doit apparaître dans les mentions légales. Pour ne pas afficher ton domicile, prends une adresse de domiciliation.
- [ ] **Hébergeurs** à citer : Vercel (OK), Supabase (région à préciser), Railway pour le worker (recommandé, plus simple que Fly.io pour un seul process Node).
- [ ] **Compte admin Supabase** : créer l'utilisateur et définir `ADMIN_EMAIL`.
- [ ] **Plan Vercel Pro** (≈ 20 $/mois) : le plan Hobby est réservé à un usage personnel non commercial, et un site affilié est commercial. Le Pro lève aussi la limite d'un cron par jour.
- [x] **Vitrine « bientôt disponible »** (`SITE_MODE=prelaunch`, par défaut) : 5 guides d'achat, méthode, espace marchands, contact, pages légales. Les marchands de démo ne sont jamais exposés dans ce mode.
- [ ] Après mise en ligne : candidatures Awin et Kwanko, puis Motoblouz et Le Motard Bleu.
- [ ] **Plus de guides** (objectif 10) : pantalons, intercoms, tailles, équipement pluie, passager…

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
