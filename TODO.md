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
- [x] **11 guides** : pantalon, intercom, tailles, pluie et passager ajoutés le 15/12/2026. À relire par toi (notamment la loi intercom en France et le passager enfant, R431-11).

## Alertes prix et liste d'attente (code prêt, à activer)

- [ ] **Supabase** : créer le projet (région UE) et appliquer les migrations (`npm run db:migrate`). Le formulaire de liste d'attente n'apparaît sur la vitrine que si `DATABASE_URL` est défini sur Vercel.
- [ ] **Resend** (envoi des emails) : créer un compte, ajouter le domaine `ridopti.fr`, puis copier dans la zone DNS OVH les enregistrements SPF / DKIM qu'il donne. Vérifier le domaine avant tout envoi.
- [ ] **Variables Vercel + worker** (à saisir toi-même, jamais dans le chat) : `RESEND_API_KEY`, `EMAIL_LINK_SECRET` (`openssl rand -hex 32`, le même partout ; s'il change, les anciens liens de désinscription ne marchent plus), optionnel `EMAIL_FROM` / `EMAIL_REPLY_TO`.
- [ ] Tant que `RESEND_API_KEY` est absent, les emails sont seulement écrits dans les logs (adresse masquée) : rien n'est envoyé.
- [ ] **Annonce du lancement** : prévoir l'email aux inscrits de la liste d'attente (à écrire au moment du passage en `live`).

## Plateformes d'affiliation (clés API)

- [x] Awin : compte éditeur actif (3183134). Candidatures envoyées : Polo Motorrad DE et CH, TTW Offroad, g-lab, moto24.
- [x] Kwanko : compte éditeur validé le 11/12/2026. À faire : postuler à Motoblouz.
- [x] Effinity : compte éditeur validé le 11/12/2026 (finaliser l'inscription). À faire : postuler à Maxxess, Speedway, Dafy Moto.
- [ ] Webgains : inscription envoyée le 09/12/2026, en attente. Belboon : à faire.
- [ ] Clés des flux à mettre dans Vercel / worker dès qu'un marchand accepte (`AWIN_FEED_API_KEY`, `EFFINITY_API_KEY`, `WEBGAINS_API_KEY`, `BELBOON_API_KEY`, `KWANKO_API_TOKEN`).
- [ ] **Formats de flux non confirmés** pour Kwanko, Effinity, Webgains, Belboon, Tradedoubler et Rakuten : les mappings sont des préréglages (en-têtes lus sans tenir compte de la casse) à corriger sur le premier vrai flux (voir `docs/ajouter-un-marchand.md` § 4).
- [ ] **Nom du paramètre sub-ID** par plateforme : `clickref` (Awin) est sûr ; les autres sont à confirmer.
- [ ] **API transactions réelles** : `src/lib/commissions/adapters.ts` lit des fixtures. Brancher l'API Awin (`/publishers/{id}/transactions`) en premier, puis les autres.
- [ ] **Flux partiels** : aucune plateforme connue ne permet de télécharger une liste de SKUs. Le palier horaire refiltre donc le flux complet. Si une plateforme propose une API produit unitaire, passer son `supportsPartial` à `true`.

## Marchands

- [ ] Pour chaque marchand de `docs/connecteurs.md` : comparateurs autorisés ? visuels autorisés ? frais de port ? Rien n'est activé tant que ce n'est pas vérifié.
- [ ] **Pays livrés** : pour chaque marchand accepté, relever sur sa page livraison les pays livrés et le port, et les saisir dans l'admin (zones de livraison). Sans ça, il n'apparaît que dans son pays. Premier cas : Polo Motorrad DE vers la France.
- [ ] **Polo Motorrad CH (prix en CHF)** : afficher les prix en francs suisses pour les visiteurs suisses avant de l'activer. Aujourd'hui une offre CHF serait rejetée si le marchand est configuré en EUR, et mal comparée sinon.
- [ ] **Droits d'usage des images** : n'afficher que les visuels fournis dans les flux des programmes qui l'autorisent. Pas de hotlink vers d'autres sources.

## Produit / technique

- [ ] **Outil d'analytics** : Plausible ou Umami (sans cookie) recommandés. Aujourd'hui le script n'est chargé qu'après « Accepter ». L'exemption de consentement n'est pas automatique pour un outil sans cookie : elle dépend des critères CNIL (finalité strictement limitée à la mesure d'audience, données anonymes, pas de recoupement ni de transfert). Si l'outil choisi les remplit, on pourra le charger sans attendre le consentement.
- [ ] **Vérification au clic** (`CLICK_REFRESH_ENABLED`) : désactivée par défaut. Elle ne sert que si une plateforme offre une API produit unitaire. Sinon elle remet le marchand en file prioritaire.
- [x] **Filtrage des offres par pays de livraison** sur la fiche produit (sélecteur « Livraison », port recalculé pour le pays, choix mémorisé dans le navigateur).
- [ ] Les **listes de produits et prix « à partir de »** comptent encore toutes les offres, quel que soit le pays : à aligner sur le pays choisi.
- [ ] **Espagne / Allemagne / Italie** : les pages sont en français. Il faudra des routes localisées (`/es`, `/de`, `/it`) et des catégories traduites.
- [ ] **Taux de change** : seules les offres en EUR sont acceptées. Les autres devises sont rejetées.
- [ ] Recherche : `ILIKE` suffit pour quelques milliers de produits. Au-delà, passer à `pg_trgm` ou à la recherche plein texte Postgres.
