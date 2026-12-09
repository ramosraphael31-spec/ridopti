# Connecteurs — plateformes et marchands

Règle absolue : **uniquement les flux produits et API officiels des plateformes d'affiliation**.
Pas de scraping des sites marchands.

Statuts : `à faire` → `candidature envoyée` → `validé` → `flux branché` → `actif`.
Mettre ce fichier à jour à chaque étape.

## Plateformes

| Plateforme | Adaptateur | Flux produits | API transactions (commissions) | Sub-ID | Statut |
|---|---|---|---|---|---|
| Awin | `awin` (`src/lib/feeds/adapters/index.ts`) | Create-a-Feed, CSV gzip, URL contenant `AWIN_FEED_API_KEY` | `GET /publishers/{id}/transactions` (token `AWIN_API_TOKEN`), mocké | `clickref` | à faire |
| Kwanko | `kwanko` | CSV `;` (en-têtes à confirmer) | API stats éditeur, mockée | `subid` (à confirmer) | à faire |
| Effiliation | `effiliation` (préréglage) | CSV `\|` (à confirmer) | API éditeur, mockée | à confirmer | à faire |
| Tradedoubler | `tradedoubler` (préréglage) | Products API / flux CSV | Reports API, mockée | `epi` (à confirmer) | à faire |
| Rakuten Advertising | `rakuten` (préréglage) | Flux FTP/HTTP (CSV/XML) | Events API, mockée | `u1` (à confirmer) | à faire |
| Direct (programme propre au marchand) | `direct` (préréglage) | CSV fourni par le marchand | Relevé manuel | selon marchand | à faire |

## Marchands

Tous **désactivés par défaut** dans `src/config/merchants.ts` (`enabled: false`).

| Marchand | Pays | Plateforme supposée | Commission annoncée | Comparateurs autorisés ? | Visuels autorisés ? | Statut |
|---|---|---|---|---|---|---|
| Motoblouz | FR | Kwanko | jusqu'à 11 % | à vérifier | à vérifier | à faire |
| Le Motard Bleu | FR | Awin | à vérifier | à vérifier | à vérifier | à faire |
| Dafy Moto | FR | à confirmer | à vérifier | à vérifier | à vérifier | à faire |
| iCasque | FR | à confirmer | à vérifier | à vérifier | à vérifier | à faire |
| Motobuykers | ES | à confirmer | 7 % | à vérifier | à vérifier | à faire |
| Motardinn (Tradeinn) | ES | à confirmer | à vérifier | à vérifier | à vérifier | à faire |
| FC-Moto | DE | à confirmer | à vérifier | à vérifier | à vérifier | à faire |
| Louis | DE | à confirmer | à vérifier | à vérifier | à vérifier | à faire |

Marchands de démo (fictifs, fixtures) : `motopiste-fr` (Kwanko), `rutamoto-es` (Awin), `kurvenwerk-de` (Awin).
À désactiver en production.

## Contrôles avant d'activer un marchand

1. Programme accepté sur la plateforme.
2. Les conditions du programme autorisent les **sites comparateurs de prix** (souvent une case « type de site » ; certains programmes l'interdisent ou exigent un accord écrit).
3. Les **visuels produits** peuvent être affichés. Sinon, l'image reste vide (le placeholder est prévu).
4. Les **frais de port** sont connus : dans le flux, ou dans la table du marchand (`shippingFlatCents`, `freeShippingThresholdCents`) renseignée dans `/admin/marchands`.
5. Le **sub-ID** remonte bien dans les transactions : faire un clic test → achat test ou attendre une vente → `npm run commissions:sync` → la commission est rattachée au clic.
6. Premier import manuel propre (`npm run import -- --merchant <id>`) : peu de rejets, peu d'orphelines, quarantaine vide ou justifiée.

Procédure détaillée : [`ajouter-un-marchand.md`](ajouter-un-marchand.md).
