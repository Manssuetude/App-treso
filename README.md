# Trésorerie Manssuétude

Application de gestion de la trésorerie de l'association Manssuétude : cotisations, paiements
Stripe, caisse, relances et rapports. Elle remplace le Google Sheet PCS-Manssuétude, abandonné à sa
mise en service. Lot 1 (cotisations et paiements) visé pour janvier 2027.

Besoin complet : [cahier des charges v3](https://docs.google.com/document/d/1zIneXYS2B27z74M37FyX6xQMrfWEI1Tp2PsoaMRP1ys/edit).
Découpage du travail : [backlog](https://docs.google.com/spreadsheets/d/17Mr1DpyethdSbmlubAPeMg8JUNzRJGg83x4wc6iRNFs/edit).

## Démarrer

Prérequis : Node 22, Python 3.12, accès à la **base de test** (jamais la production en local).

```bash
npm install                                   # hooks Git (Husky)

cd web && npm install && cp .env.example .env.local
npm run dev                                   # http://localhost:3000

cd ../api && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt && cp .env.example .env
uvicorn app.main:app --reload                 # http://localhost:8000/docs
```

Pas à pas complet : [`docs/prise-en-main.md`](docs/prise-en-main.md).

## Organisation du dépôt

| Dossier                | Contenu                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `web/`                 | Écrans : Next.js, TypeScript strict, Recharts. Lit la base, n'écrit jamais                |
| `api/`                 | API Python : FastAPI. Écritures à règle métier, Stripe, relances, PDF, sauvegardes        |
| `supabase/migrations/` | Migrations SQL du schéma `tresorerie`                                                     |
| `docs/`                | Architecture, règles métier, charte de codage, récapitulatifs par lot, journal, décisions |
| `.github/`             | CI, modèles de PR et de tickets                                                           |

## Documentation

| Document                                                                         | À lire quand                                                       |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [`docs/architecture.md`](docs/architecture.md)                                   | Pour comprendre comment tout s'enchaîne (schémas)                  |
| [`docs/regles-metier.md`](docs/regles-metier.md)                                 | Avant de toucher à un calcul d'argent                              |
| [`docs/modele-donnees.md`](docs/modele-donnees.md)                               | Avant d'écrire une migration ou une requête                        |
| [`docs/charte-codage.md`](docs/charte-codage.md)                                 | Avant d'écrire la première ligne                                   |
| [`docs/securite-donnees.md`](docs/securite-donnees.md)                           | Pour tout ce qui touche aux droits, secrets et données des membres |
| [`docs/workflows.md`](docs/workflows.md) et [`docs/qualite.md`](docs/qualite.md) | Avant d'ouvrir une Pull Request                                              |
| [`docs/glossaire.md`](docs/glossaire.md)                                         | Quand un mot métier n'est pas clair                                |
| [`docs/recapitulatifs/`](docs/recapitulatifs/)                                   | Ce qui a été fait et appris, lot par lot                           |
| [`docs/journal.md`](docs/journal.md)                                             | Retours de la Trésorerie lors des essais                           |
| [`docs/decisions/`](docs/decisions/)                                             | Pourquoi un choix structurant a été fait                           |
| [`api/docs/`](api/docs/)                                                         | Guides de l'API par domaine                                        |

## Branches

- `main` : version stable, protégée, déployée en production ;
- `web` et `api` : travail par app ;
- `t-xxx-nom-court` : une branche par tâche du backlog quand elle doit être isolée, fusionnée par PR.

## Équipe

Wilfried (chef de projet, base, API) · Yann (développement) · Bertha (environnement de test) ·
commission Trésorerie, Ken et Lilian (validation métier).
