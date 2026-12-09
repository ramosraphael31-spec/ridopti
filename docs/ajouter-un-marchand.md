# Ajouter un marchand réel

Durée typique : 30 min une fois le programme validé.

## 1. Rejoindre le programme

- Postuler au programme du marchand sur la plateforme (Awin, Kwanko…).
- Description du site : comparateur de prix d'équipement moto, classement par prix total livré, liens affiliés identifiés.
- **Lire les conditions** : comparateurs autorisés ? Visuels autorisés ? Mots-clés de marque interdits en SEA ? Noter les réponses dans `docs/connecteurs.md`.

## 2. Récupérer le flux

- **Awin** : Toolbox → Create-a-Feed → choisir le marchand, format CSV, séparateur virgule, compression gzip, colonnes listées en tête de `awinAdapter` (`src/lib/feeds/adapters/index.ts`). Copier l'URL générée.
- **Kwanko / autres** : récupérer l'URL du flux dans l'espace éditeur, ou demander le flux au chargé de compte.
- Dans l'URL, **remplacer la clé par un jeton** : `…/apikey/{AWIN_FEED_API_KEY}/…`. La vraie clé va dans `.env` / Vercel / worker, jamais dans le code ni en base.

## 3. Déclarer le marchand

Dans `src/config/merchants.ts` (ou directement en base via `/admin/marchands` pour les champs éditables) :

```ts
{
  id: "le-motard-bleu",
  name: "Le Motard Bleu",
  country: "FR",
  network: "awin",
  networkMerchantId: "12345",                       // ID annonceur sur la plateforme
  feedUrl: "https://productdata.awin.com/datafeed/download/apikey/{AWIN_FEED_API_KEY}/…",
  enabled: false,                                   // on active après vérification
  fullRefreshHours: 6,
  hotRefreshMinutes: 60,
  currency: "EUR",
  shippingFlatCents: 590,                           // si le flux ne donne pas le port
  freeShippingThresholdCents: 10000,
  commissionRate: 0.07,
  clickRefParam: "clickref",                        // nom du paramètre sub-ID
  comparatorAllowed: true,
}
```

Puis `npm run db:seed` (n'écrase pas un marchand existant).

## 4. Vérifier le mapping des colonnes

1. Télécharger un extrait du flux et regarder les en-têtes : `curl -s "<url>" | gunzip | head -3`.
2. Comparer avec le `mapping` de l'adaptateur. Chaque champ accepte une liste d'en-têtes candidats : ajouter les noms manquants plutôt que d'en créer un nouveau.
3. Champs indispensables : `sku`, `title`, `price`, `affiliateUrl`. Fortement conseillés : `ean`, `brand`, `mpn`, `size`, `inStock`, `groupId` (ID parent, pour regrouper les tailles).
4. Si le format diffère trop (XML, JSON), écrire un adaptateur dédié qui implémente `FeedAdapter` (`src/lib/feeds/types.ts`) et l'enregistrer dans `getAdapter()`.
5. Ajouter un extrait anonymisé dans `fixtures/feeds/<réseau>/` et un test dans `tests/feeds.test.ts`.

## 5. Premier import

```bash
FEEDS_USE_FIXTURES=false npm run import -- --merchant le-motard-bleu
```

Lire le résumé : lignes lues, rejets (motifs), rattachées par EAN / MPN, nouvelles fiches, candidates, orphelines, quarantaine.
Signaux d'alerte : plus de 5 % de rejets, beaucoup d'orphelines (EAN absents ?), une quarantaine massive (prix en centimes ? devise ?).

## 6. Contrôle dans l'admin

- `/admin` : statut du flux, durée, compteurs.
- `/admin/matching` : valider ou refuser les rapprochements par titre (jamais automatiques).
- `/admin/quarantaine` : approuver ou rejeter les écarts de prix.
- Ouvrir 2 ou 3 fiches produit : prix total, port, lien. Cliquer sur l'offre et vérifier que l'URL finale contient le sub-ID.

## 7. Activer

`/admin/marchands` → cocher « actif ». Le cron planifie ensuite les imports tous les `fullRefreshHours`, et toutes les heures pour les produits chauds.
Mettre le statut à `actif` dans `docs/connecteurs.md`.
