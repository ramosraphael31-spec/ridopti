# Ridopti

Comparateur de prix d'équipement moto (casques, blousons, gants, bottes, pantalons, dorsales, intercoms).
France d'abord, puis Espagne et Allemagne. Modèle : affiliation. Pour un produit, Ridopti affiche les
offres des marchands **classées par prix total livré** et touche une commission (5 à 11 %) via un lien affilié tracké.

> Les prix viennent **uniquement des flux produits officiels** des plateformes d'affiliation. Pas de scraping.

---

## Sommaire

1. [Stack et choix techniques](#stack-et-choix-techniques)
2. [Architecture](#architecture)
3. [Démarrer en local](#démarrer-en-local)
4. [Commandes](#commandes)
5. [Déploiement](#déploiement)
6. [Checklist de mise en production](#checklist-de-mise-en-production)
7. [Arborescence](#arborescence)

> **Deux modes** (variable `SITE_MODE`) :
> - `prelaunch` (**par défaut**) : vitrine « comparateur bientôt disponible » pour faire valider les programmes d'affiliation : accueil, guides d'achat, méthode, espace marchands, contact, pages légales. **Aucune base de données nécessaire** : Vercel seul suffit. Catalogue, `/go` et crons sont fermés (404).
> - `live` : comparateur complet (Supabase + worker).

Docs associées : [`docs/connecteurs.md`](docs/connecteurs.md) · [`docs/ajouter-un-marchand.md`](docs/ajouter-un-marchand.md) · [`TODO.md`](TODO.md)

---

## Stack et choix techniques

| Brique | Choix | Pourquoi |
|---|---|---|
| Front + API | **Next.js 16 (App Router) + TypeScript**, Vercel | Cache Components : pages servies depuis le cache, revalidées par étiquette après chaque import. |
| BDD | **PostgreSQL Supabase** | Imposé. RLS activé sur toutes les tables (rien n'est lisible via l'API publique Supabase). |
| ORM | **Drizzle** (plutôt que Prisma) | Schéma en TypeScript, SQL lisible et contrôlable (agrégats, `FOR UPDATE SKIP LOCKED`, `ON CONFLICT`). Pas de moteur binaire, donc cold start rapide sur Vercel. Compatible pooler Supabase (`prepare: false`). Migrations en SQL simples, versionnées dans `drizzle/`. |
| Imports lourds | **Worker Node séparé** (Railway ; Fly.io possible) | Un flux Awin/Kwanko peut faire 100k+ lignes et des centaines de Mo. Les fonctions Vercel sont limitées en durée et en mémoire. Les Supabase Edge Functions (Deno) ont un temps CPU très court. Le worker lit en **streaming** (mémoire constante) et écrit par lots de 500. |
| Déclenchement | **Vercel Cron** → `/api/cron/schedule` | Le cron **ajoute des jobs** dans `feed_runs` (une file Postgres), le worker les **consomme**. Le worker sait aussi planifier seul (`WORKER_SELF_SCHEDULE`), en secours. |
| UI | Tailwind v4, mobile-first | Le trafic viendra surtout de TikTok/Instagram, donc sur téléphone. |
| Tests | Vitest | Logique pure (matching, prix, anomalies, adaptateurs) + test d'intégration Postgres optionnel. |

## Architecture

```
              Vercel Cron (quotidien)                        Worker (Railway / Fly)
                    │                                              │
                    ▼                                              ▼
   /api/cron/schedule ── INSERT feed_runs (queued) ──►  claim (SKIP LOCKED) → runImport()
                                                                   │
      Plateformes (Awin, Kwanko…) ── flux CSV/XML ── FeedAdapter.fetch() [streaming]
                                                                   │ normalize()
                                                                   ▼
                                     validation → matching → décision de prix → upsert
                                     (rejets)    (EAN/MPN/   (quarantaine, port,   offers,
                                                  file)       historique)          price_history
                                                                   │
                                                                   ▼
                              POST /api/revalidate ──► revalidateTag("catalog")
                                                                   │
   Visiteur ──► pages en cache ('use cache', tag catalog) ──► /go/[offerId] ──► 302 marchand (+ sub-ID)
                                                                  │ after(): clics (anonymes)
   Réconciliation (cron quotidien + worker) : transactions plateformes ◄─► clicks via sub-ID → commissions
```

### Points clés

- **Adaptateurs** (`src/lib/feeds/adapters`) : une interface commune `FeedAdapter`. Le mapping des colonnes d'une plateforme se règle en un seul endroit. Sans accès réels, chaque adaptateur lit `fixtures/feeds/<réseau>/<marchand>.csv`.
- **Matching** (`src/lib/matching`) : 1. EAN identique, 2. marque + MPN (2 bis : tailles d'un même modèle chez le même marchand, via l'ID parent du flux), 3. titre similaire → **file de validation manuelle, jamais automatique**, 4. sinon nouvelle fiche si l'offre est identifiable, ou orpheline (visible seulement dans l'admin).
- **Modèle** : `Product` (modèle) → `Variant` (taille + coloris, porte l'EAN) → `Offer` (un marchand, un prix).
- **Moteur de prix** (`src/lib/pricing/engine.ts`) :
  - rejets : prix nul ou absent, devise inattendue, lien invalide ;
  - quarantaine : baisse > 50 % ou hausse > 100 % ; le prix affiché ne change pas jusqu'à validation ;
  - prix total = produit + port (pris dans le flux, sinon dans la table du marchand avec seuil de port offert) ;
  - fraîcheur : au-delà de 24 h, l'offre est grisée « prix à vérifier » et sort du classement ;
  - une offre en rupture n'est jamais en tête.
- **Paliers de rafraîchissement** : flux complet toutes les 6 h (configurable par marchand). Palier horaire pour les SKUs des 500 produits les plus vus ou cliqués. Rafraîchissement ciblé au clic derrière le flag `CLICK_REFRESH_ENABLED`, sans jamais bloquer la redirection.
- **Tracking** : `/go/[offerId]` enregistre le clic sans IP, sans User-Agent complet et sans cookie, après la redirection (`after()`). Le sub-ID est ajouté au lien affilié (`clickref` pour Awin, paramètre configurable par marchand).

## Démarrer en local

Prérequis : Node ≥ 20.9, PostgreSQL 15+ (local, Docker, ou `supabase start`).

```bash
npm install
cp .env.example .env
#   DATABASE_URL=postgres://…/ridopti
#   ADMIN_DEV_BYPASS=true   (admin sans Supabase, local uniquement)
#   CRON_SECRET / REVALIDATE_SECRET : n'importe quelle chaîne de 16+ caractères
npm run db:migrate        # crée les tables
npm run db:demo           # marchands + imports des fixtures + historique + clics de démo
npm run dev               # http://localhost:3000  — admin : http://localhost:3000/admin
```

Pages à tester : `/`, `/casques-integraux`, `/casque/shark-spartan-gt-pro-carbon`, `/marque/shark`, `/admin/matching`, `/admin/quarantaine`.

Postgres rapide avec Docker :

```bash
docker run -d --name ridopti-pg -e POSTGRES_USER=ridopti -e POSTGRES_PASSWORD=ridopti -e POSTGRES_DB=ridopti -p 5432:5432 postgres:16
```

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Tests Vitest (le test d'intégration s'active avec `TEST_DATABASE_URL=postgres://…` sur une base **jetable**) |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm run db:generate` | Génère une migration après modification de `src/lib/db/schema.ts` |
| `npm run db:migrate` | Applique les migrations (`DATABASE_URL_DIRECT` si défini) |
| `npm run db:seed` | Insère les marchands du registre (`src/config/merchants.ts`) s'ils n'existent pas |
| `npm run db:demo` | Seed + données de démonstration complètes |
| `npm run import -- --merchant <id> [--variant update]` | Import manuel d'un marchand (`--all` pour tous les marchands actifs) |
| `npm run worker` | Worker d'import (boucle). `-- --once` : vide la file puis s'arrête |
| `npm run commissions:sync` | Réconciliation des commissions |
| `npm run fixtures` | Régénère les flux fictifs |

## Déploiement

### 0. Mise en ligne de la vitrine (mode `prelaunch`, Vercel seul)

1. Vercel → **Add New Project** → importer le dépôt `ridopti` (rien à changer dans Root Directory), plan **Pro**.
2. Variables d'environnement : `SITE_MODE=prelaunch`, `NEXT_PUBLIC_SITE_URL` (ton domaine), `LEGAL_PUBLISHER_NAME`, `LEGAL_SIRET`, `LEGAL_ADDRESS`, `LEGAL_PHONE`, `CONTACT_EMAIL`.
3. Deploy, puis brancher le domaine (Settings → Domains) et vérifier qu'aucun repère jaune « À COMPLÉTER » ne reste sur `/mentions-legales` et `/confidentialite`.
4. Soumettre `/sitemap.xml` dans Google Search Console, puis candidater sur Awin et Kwanko.

Les étapes 1 à 3 ci-dessous servent au passage en `live`.

### 1. Supabase

1. Créer un projet (région UE, ex. Francfort).
2. **Settings → Database** : copier
   - l'URL du **Transaction pooler** (port 6543), pour `DATABASE_URL` (Vercel) ;
   - l'URL **Session pooler / directe** (port 5432), pour `DATABASE_URL_DIRECT` (migrations + worker).
3. `DATABASE_URL_DIRECT=… npm run db:migrate` puis `npm run db:seed` (depuis ton poste).
4. **Authentication → Users** : créer ton compte admin (email + mot de passe) et désactiver les inscriptions publiques (**Authentication → Providers → Email → « Allow new users to sign up » : off**).
5. Copier `Project URL` et la clé `anon` publique.

### 2. Vercel (site)

1. Importer le dépôt `ridopti` (le projet est à la racine).
2. Variables d'environnement : `NEXT_PUBLIC_SITE_URL` (domaine final), `DATABASE_URL` (pooler 6543), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_EMAIL`, `CRON_SECRET`, `REVALIDATE_SECRET`, `OFFER_STALE_HOURS`, `CLICK_REFRESH_ENABLED`, ainsi que les clés des plateformes utilisées par la réconciliation des commissions.
3. **Plan Pro obligatoire.** Le plan Hobby est réservé à un usage personnel non commercial, et un site rémunéré par l'affiliation est commercial. Les crons de `vercel.json` sont quotidiens (compatibles Hobby) ; la planification toutes les 15 min est faite par le worker (`WORKER_SELF_SCHEDULE=true`, à garder activé).
4. La base doit être joignable **au moment du build** : les pages catégorie et marque sont prérendues.

### 3. Worker (Railway recommandé)

- **Railway** : New Service → ce dépôt, Start Command `npm run worker`.
- **Fly.io / Docker** : `docker build -f Dockerfile.worker -t ridopti-worker .` puis déploiement.
- Variables : `DATABASE_URL` (connexion **directe/session**, pas le pooler transaction), `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`, `FEEDS_USE_FIXTURES=false`, et les clés des plateformes.
- Une seule instance suffit. Plusieurs instances sont sans danger grâce à `SKIP LOCKED`.
- Le worker vérifie aussi les alertes prix après chaque import (et toutes les heures), et purge les inscriptions non confirmées au bout de 30 jours.

### 4. Emails (alertes prix + liste d'attente)

1. Compte **Resend**, domaine `ridopti.fr` ajouté, enregistrements SPF/DKIM copiés dans la zone DNS OVH, domaine vérifié.
2. Vercel **et** worker : `RESEND_API_KEY`, `EMAIL_LINK_SECRET` (`openssl rand -hex 32`, identique des deux côtés), optionnel `EMAIL_FROM`, `EMAIL_REPLY_TO`.
3. Double opt-in : rien n'est envoyé avant la confirmation par lien. Chaque email porte un lien de désinscription en un clic (`List-Unsubscribe`).

## Checklist de mise en production

### Vitrine (`prelaunch`)

- [ ] Domaine branché, `NEXT_PUBLIC_SITE_URL` à jour (le plan Hobby suffit tant que le site ne gagne rien)
- [x] Identité légale renseignée (valeurs par défaut dans `src/lib/site.ts`, surchargeables par `LEGAL_*`)
- [ ] Adresse email de contact créée et relevée (les responsables affiliation écrivent là)
- [ ] Guides relus par toi (tu es le motard : corrige ce qui ne colle pas à ta pratique)
- [ ] `/sitemap.xml` soumis dans Google Search Console

### Comparateur (`live`)

- [ ] ⚠️ **Passer le projet Vercel en plan Pro AVANT d'activer `SITE_MODE=live`** (Hobby = usage non commercial interdit dès qu'un lien d'affiliation rapporte)
- [ ] Mentions légales, CGU et confidentialité complétées (champs `[À COMPLÉTER]` en jaune)
- [ ] `CRON_SECRET` et `REVALIDATE_SECRET` générés (`openssl rand -hex 32`), identiques côté Vercel et worker pour le second
- [ ] `ADMIN_DEV_BYPASS` absent ou `false` (l'app refuse de démarrer en production sinon)
- [ ] Inscriptions publiques Supabase désactivées, compte admin créé, `ADMIN_EMAIL` défini
- [ ] Migrations appliquées (RLS activé : vérifier dans Supabase → Table editor que chaque table indique « RLS enabled »)
- [ ] Marchands de démo désactivés dans `/admin/marchands` (ou base de production seedée sans `--demo`)
- [ ] `FEEDS_USE_FIXTURES=false` sur le worker, au moins un vrai marchand activé, premier import vérifié dans `/admin`
- [ ] Pour chaque marchand activé : comparateurs autorisés, usage des visuels autorisé, sub-ID testé (un clic → une transaction rattachée)
- [ ] Domaine branché, `NEXT_PUBLIC_SITE_URL` à jour, `/sitemap.xml` soumis dans Google Search Console
- [ ] Test mobile réel : fiche produit, le meilleur prix est visible sans scroller
- [ ] Bandeau cookies : refuser = aucun script tiers chargé (onglet Réseau)
- [ ] Analytics (optionnel) : `NEXT_PUBLIC_ANALYTICS_*` renseignés, chargés seulement après « Accepter »

## Arborescence

```
ridopti/
├── src/
│   ├── app/                    # pages publiques, /go, /api, /admin, pages légales, sitemap, robots
│   ├── components/             # UI (tableau d'offres, graphique de prix, bandeau cookies…)
│   ├── config/merchants.ts     # registre MerchantConfig (démo + marchands réels désactivés)
│   ├── lib/
│   │   ├── config.ts           # variables d'env validées par Zod
│   │   ├── db/                 # schéma Drizzle + client
│   │   ├── feeds/              # FeedAdapter, lecture CSV streaming, adaptateurs par plateforme
│   │   ├── matching/           # normalisation EAN/MPN/titres, similarité, matcher
│   │   ├── pricing/engine.ts   # rejets, anomalies, port, fraîcheur, classement
│   │   ├── import/             # orchestration d'un import, file feed_runs, revalidation
│   │   ├── commissions/        # adaptateurs transactions (mock) + réconciliation
│   │   ├── tracking/           # sub-ID, appareil, bots
│   │   └── queries/            # lectures publiques (cache) et admin
│   └── proxy.ts                # session Supabase sur /admin
├── worker/index.ts             # worker d'import
├── scripts/                    # migrate, seed, import manuel, fixtures, commissions
├── drizzle/                    # migrations SQL
├── fixtures/                   # flux et transactions fictifs
├── tests/                      # Vitest
└── docs/
```
