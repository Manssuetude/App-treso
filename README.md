# Trésorerie Manssuétude

> Application de gestion de la trésorerie de l'association Manssuétude : cotisations, paiements Stripe, caisse, relances, rapports. Mono-repo web + API.

---

## Vision

L'application remplace le Google Sheet PCS-Manssuétude, abandonné à sa mise en service. Elle sert la commission Trésorerie (quelques personnes) et donne à chaque membre, dans l'Espace Membre, sa situation et l'historique de ses cotisations.

Elle doit être exacte au centime, traçable (aucune donnée financière n'est effacée) et simple à reprendre par un nouveau développeur.

Le besoin complet est dans le [cahier des charges v3](https://docs.google.com/document/d/1zIneXYS2B27z74M37FyX6xQMrfWEI1Tp2PsoaMRP1ys/edit). Le travail est découpé dans le [backlog](https://docs.google.com/spreadsheets/d/17Mr1DpyethdSbmlubAPeMg8JUNzRJGg83x4wc6iRNFs/edit).

---

## Structure du dépôt

```
app-tresorerie/
├── web/                  Écrans : Next.js, TypeScript strict, Recharts
├── api/                  API Python : FastAPI (Stripe, règles métier, relances, PDF, sauvegardes)
├── supabase/migrations/  Migrations SQL du schéma « tresorerie »
├── docs/                 Documentation transverse
└── .github/              CI, modèles de PR et de tickets
```

Le web **lit** la base directement (sous RLS) ; toute **écriture** passe par l'API. Les deux apps sont déployées séparément sur Vercel, en région Dublin.

```mermaid
flowchart LR
  U[Trésorerie] --> W[web<br/>Next.js]
  W -- lectures sous RLS --> DB[(Supabase<br/>schéma tresorerie)]
  W -- écritures --> A[api<br/>FastAPI]
  A --> DB
  S[Stripe] -- webhooks --> A
  EM[Espace Membre] -- lit la situation des membres --> DB
  A -- mails, rapports --> M[Google Workspace]
```

---

## Stack technique

| Couche          | Technologie                                                              |
| --------------- | ------------------------------------------------------------------------ |
| Écrans          | Next.js 15, React 19, TypeScript strict, Recharts, Zod                   |
| API             | FastAPI, Pydantic v2, SQLAlchemy 2, Python 3.12                          |
| Base de données | PostgreSQL Supabase (projet `espace-membre`), schéma `tresorerie`, RLS   |
| Connexion       | Google, comptes `@manssuetude.com` uniquement, validation en deux étapes |
| Paiements       | Stripe (lien commun, abonnements, webhooks)                              |
| Hébergement     | Vercel, région `dub1`, deux projets (web, api)                           |
| Qualité         | ESLint, Prettier, ruff, `node --test`, pytest, Husky, GitHub Actions     |

---

## Installation rapide

Prérequis : Node 22, Python 3.12, accès à la base **de test** (jamais la production en local).

```bash
npm install                      # hooks Git (Husky) à la racine

cd web
npm install
cp .env.example .env.local       # renseigner les variables de test
npm run dev                      # http://localhost:3000

cd ../api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload    # http://localhost:8000/docs
```

Pas à pas complet : [`docs/ONBOARDING.md`](docs/ONBOARDING.md).

---

## Commandes utiles

| Où     | Commande                        | Rôle                                   |
| ------ | ------------------------------- | -------------------------------------- |
| `web`  | `npm run dev`                   | Serveur de développement               |
| `web`  | `npm run typecheck`             | TypeScript strict                      |
| `web`  | `npm run lint`                  | ESLint, zéro avertissement             |
| `web`  | `npm run format:check`          | Prettier                               |
| `web`  | `npm test`                      | Tests unitaires et test d'architecture |
| `web`  | `npm run build`                 | Build de production                    |
| `api`  | `uvicorn app.main:app --reload` | API en local                           |
| `api`  | `ruff check .`                  | Lint Python                            |
| `api`  | `ruff format .`                 | Formatage Python                       |
| `api`  | `pytest`                        | Tests                                  |
| racine | `npm run docs:check`            | Formatage de la documentation          |

---

## Git, CI et déploiement

- Branches : `main` (protégée, production), `web` et `api` (travail par app), branches courtes `t-xxx-...` pour une tâche isolée.
- Chaque push lance la CI : jobs `web`, `api` et `docs`. Les trois doivent être verts pour fusionner dans `main`.
- Une fusion dans `main` déploie les deux projets Vercel.

Détails : [`docs/WORKFLOWS.md`](docs/WORKFLOWS.md).

---

## Documentation

| Document                                         | Contenu                                                 |
| ------------------------------------------------ | ------------------------------------------------------- |
| [CLAUDE.md](CLAUDE.md)                           | Consignes pour Claude Code                              |
| [docs/CHARTE_CODAGE.md](docs/CHARTE_CODAGE.md)   | Règles de code, à lire avant d'écrire une ligne         |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)     | Composants, flux de données, Stripe, tâches planifiées  |
| [docs/MODELE_DONNEES.md](docs/MODELE_DONNEES.md) | Tables par module, vues, évolutions prévues             |
| [docs/REGLES_METIER.md](docs/REGLES_METIER.md)   | Règles de gestion RG-01 à RG-17, avec exemples chiffrés |
| [docs/SECURITE_RGPD.md](docs/SECURITE_RGPD.md)   | Accès, droits, RLS, secrets, données personnelles       |
| [docs/WORKFLOWS.md](docs/WORKFLOWS.md)           | Branches, commits, PR, CI, hooks                        |
| [docs/QUALITY_GATES.md](docs/QUALITY_GATES.md)   | Définition de « terminé » et commandes obligatoires     |
| [docs/ONBOARDING.md](docs/ONBOARDING.md)         | Installation pas à pas                                  |
| [docs/GLOSSAIRE.md](docs/GLOSSAIRE.md)           | Vocabulaire métier                                      |
| [docs/adr/](docs/adr/)                           | Décisions structurantes et leurs raisons                |
| [api/docs/](api/docs/)                           | Guides de l'API par domaine                             |

### Ordre de lecture recommandé

1. Ce README
2. [GLOSSAIRE](docs/GLOSSAIRE.md) et [REGLES_METIER](docs/REGLES_METIER.md)
3. [ARCHITECTURE](docs/ARCHITECTURE.md) et [MODELE_DONNEES](docs/MODELE_DONNEES.md)
4. [CHARTE_CODAGE](docs/CHARTE_CODAGE.md)
5. [WORKFLOWS](docs/WORKFLOWS.md) et [QUALITY_GATES](docs/QUALITY_GATES.md)

---

## Équipe

| Rôle                      | Personne                            |
| ------------------------- | ----------------------------------- |
| Chef de projet, base, API | Wilfried                            |
| Développement             | Yann                                |
| Environnement de test     | Bertha                              |
| Validation métier         | Commission Trésorerie (Ken, Lilian) |
