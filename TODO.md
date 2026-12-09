# TODO — questions ouvertes et infos manquantes

Tout ce qui bloquait a été **mocké** pour que le MVP tourne de bout en bout. Voici ce qu'il te reste à fournir ou à décider.

## Bloquant avant mise en ligne

- [x] **Identité légale** : nom, SIRET, adresse, téléphone et email intégrés (`src/lib/site.ts`).
- [ ] **Relecture juridique** des CGU, mentions légales et politique de confidentialité : rédigées avec soin, mais pas par un avocat. Le médiateur de la consommation n'est pas mentionné : Ridopti ne vend rien aux consommateurs.
- [ ] **Réglementation pays par pays** (`src/content/law.tsx`) : établie d'après presse spécialisée et assureurs, à confronter aux textes officiels. Points ouverts : date de l'obligation des bottes en Belgique (2011 ou 2024), réforme italienne (gants + dorsale sur autoroute) à suivre, numéro exact du décret espagnol de 2026. Revoir `LAW_CHECKED_ON` à chaque mise à jour.
- [ ] **Relire les guides d'achat** (`src/content/guides.tsx`) : normes et réglementation vérifiées au mieux, à confronter à ton expérience de motard.
- [ ] **Hébergeurs** à citer : Vercel (OK), Supabase (région à préciser), Railway pour le worker (recommandé, plus simple que Fly.io pour un seul process Node).
- [ ] **Compte admin Supabase** : créer l'utilisateur et définir `ADMIN_EMAIL`.
- [ ] ⚠️ **RAPPEL : passer Vercel en plan Pro (≈ 20 $/mois) AVANT d'activer `SITE_MODE=live`.** Hobby suffit pour la vitrine (aucun revenu), mais il interdit l'usage commercial : dès qu'un lien d'affiliation peut rapporter, il faut le Pro.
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
