# Connecteurs — plateformes et marchands

Règle absolue : **uniquement les flux produits et API officiels des plateformes d'affiliation**.
Pas de scraping des sites marchands.

Statuts : `à faire` → `candidature envoyée` → `validé` → `flux branché` → `actif`.
Mettre ce fichier à jour à chaque étape.

## Plateformes

| Plateforme | Adaptateur | Flux produits | API transactions (commissions) | Sub-ID | Statut |
|---|---|---|---|---|---|
| Awin | `awin` (`src/lib/feeds/adapters/index.ts`) | Create-a-Feed, CSV gzip, URL contenant `AWIN_FEED_API_KEY` | `GET /publishers/{id}/transactions` (token `AWIN_API_TOKEN`), mocké | `clickref` | **validé** (éditeur 3183134, 09/12/2026) |
| Kwanko / NetAffiliation | `kwanko` | CSV `;` (en-têtes à confirmer) | API stats éditeur, mockée | `subid` (à confirmer) | candidature envoyée (09/12/2026) |
| Effinity (ex-Effiliation) | `effinity` (préréglage) | CSV `\|` (à confirmer), clé `EFFINITY_API_KEY` | API éditeur, mockée | `effi_id` (à confirmer) | candidature envoyée (09/12/2026) |
| Webgains | `webgains` (préréglage) | CSV `,`, lien affilié `deeplink`, clé `WEBGAINS_API_KEY` | à faire | `clickref` | candidature envoyée (09/12/2026) |
| Belboon | `belboon` (préréglage) | CSV `;`, lien affilié `DeepLink_URL`, clé `BELBOON_API_KEY` | à faire | à confirmer | à faire |
| Tradedoubler | `tradedoubler` (préréglage) | Products API / flux CSV | Reports API, mockée | `epi` (à confirmer) | à faire |
| Rakuten Advertising | `rakuten` (préréglage) | Flux FTP/HTTP (CSV/XML) | Events API, mockée | `u1` (à confirmer) | à faire |
| Direct (programme propre au marchand) | `direct` (préréglage) | CSV fourni par le marchand | Relevé manuel | selon marchand | à faire |

## Marchands

Tous **désactivés par défaut** dans `src/config/merchants.ts` (`enabled: false`). Le détail (conditions lues,
commission annoncée) est dans le champ `notes` de chaque marchand.

| Marchand | Pays | Plateforme | Comparateurs autorisés ? | Statut |
|---|---|---|---|---|
| Polo Motorrad | DE | Awin | oui (CG lues) | candidature envoyée |
| Polo Motorrad | CH | Awin | à vérifier | candidature envoyée — prix en CHF |
| TTW Offroad | DE | Awin | à vérifier | candidature envoyée |
| g-lab | DE | Awin | à vérifier | candidature envoyée |
| moto24 | DE | Awin | à vérifier | candidature envoyée |
| Motoblouz | FR | Kwanko / NetAffiliation | à vérifier | à demander après validation du compte |
| Maxxess | FR | Effinity | à vérifier | à demander après validation du compte |
| Speedway | FR | Effinity | à vérifier | à demander après validation du compte |
| FC-Moto | DE (+ FR, ES, IT) | Webgains | à vérifier | à demander après validation du compte |
| Motoin | DE | Webgains (à confirmer) | à vérifier | à faire |
| Alpinestars | ES | Webgains (à confirmer) | à vérifier | à faire |
| Louis | DE | Belboon | à vérifier | à faire |
| Motardinn | ES | Belboon (à confirmer) | à vérifier | à faire |
| Dafy Moto | FR | Effinity (programme fermé) | — | à démarcher en direct |
| Moto-Axxe | FR | Takeads (pas d'adaptateur) | — | en attente |
| Le Motard Bleu, iCasque | FR | aucun programme trouvé | — | à démarcher en direct |
| Motobuykers | ES | inconnue | — | à confirmer |

Introuvables sur Awin malgré les annuaires (09/12/2026) : Motoport, MotoAbbigliamento.

## Pays de livraison

Une offre n'est montrée dans le pays du visiteur (sélecteur « Livraison » sur la fiche produit) que si :
- c'est le pays du marchand (port lu dans le flux) ;
- ou le pays figure dans les zones de livraison du marchand (admin → Marchands, une ligne
  « BE 9,90 100 » par pays : port, offert dès). Sans tarif connu, l'offre est masquée : le port
  d'un flux vaut pour le pays du marchand, le réutiliser ailleurs fausserait le prix total.
- Suisse depuis l'UE : n'ajouter « CH » que si le marchand livre droits et TVA suisse inclus.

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
