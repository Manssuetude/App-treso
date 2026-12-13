# CLAUDE.md

Ce fichier guide Claude Code (claude.ai/code) dans ce dépôt. Il résume les règles ; la référence complète est [`docs/charte-codage.md`](docs/charte-codage.md).

## Projet

Application de trésorerie de l'association Manssuétude. Mono-repo :

- **`web/`** : Next.js 15, React 19, TypeScript strict. Écrans et graphiques. **Lit** la base sous RLS, **n'écrit jamais** de donnée métier.
- **`api/`** : FastAPI, Python 3.12. Toutes les écritures à règle métier, webhooks Stripe, relances, rapports PDF et Excel, sauvegardes.
- **`supabase/migrations/`** : migrations SQL du schéma `tresorerie`.

Base : projet Supabase `espace-membre`. Le schéma `public` appartient à l'Espace Membre (Alembic) : **ne jamais le modifier**. La trésorerie lit seulement `public.users` (nom, mail, téléphone, statut), `public.commissions` et les séances.

Besoin métier : [cahier des charges v3](https://docs.google.com/document/d/1zIneXYS2B27z74M37FyX6xQMrfWEI1Tp2PsoaMRP1ys/edit). Règles de gestion : [`docs/regles-metier.md`](docs/regles-metier.md).

## Commandes

```bash
# web/
npm run dev | typecheck | lint | format:check | test | build

# api/  (venv activé)
uvicorn app.main:app --reload
ruff check . && ruff format --check .
pytest
```

CI : `web` (install, typecheck, lint, format, tests, build), `api` (ruff check, ruff format, pytest), `docs` (Prettier sur le Markdown).

## Architecture

```
web : Page → Repository (lecture, RLS) → client Supabase
      Formulaire → Zod → Service → apiClient → API
      Composant : props ou hooks, jamais Supabase

api : Route → Dépendances (droits) → Schéma Pydantic → Service → Repository → Base
```

## Règles à ne jamais casser

1. **Argent** : centimes entiers côté web (`utils/money.ts`), `Decimal` côté API (`app/utils/money.py`). Jamais de `float`. `numeric(12,2)` en base, montant positif, sens dans une colonne.
2. **Aucune suppression** de donnée financière : annulation avec motif. Toute modification d'opération exige un motif, écrit au journal.
3. **Webhooks Stripe** : signature vérifiée, traitement idempotent (un même événement deux fois ne crée rien de plus).
4. **Dates** : calcul « du jour » en `Europe/Paris`. Un mois = date du 1er.
5. **Droits** : RLS sur chaque table ; l'API revérifie `droit_module`. Clé `service_role` et clés Stripe uniquement dans l'API.
6. **Pas de `any`** en TypeScript, annotations obligatoires en Python.
7. **Couleurs** : uniquement les variables de `web/src/styles/tokens.css`, clair et sombre.
8. **Termes métier** : noms du dictionnaire de données (`echeance`, `mouvement`, `paiement`), sans accent, jamais traduits.
9. **Données réelles** : jamais dans les tests, maquettes ou exemples. En local, base et clés Stripe de test uniquement.

## Base de données

Une évolution = une nouvelle migration `supabase/migrations/AAAAMMJJHHMM_description.sql`, jamais modifiée après fusion. Chaque table : RLS, règles par action via `droit_module`, trigger d'audit, `created_at`, `updated_at`. Mettre à jour dans la même PR le dictionnaire de données et [`docs/modele-donnees.md`](docs/modele-donnees.md).

## Documentation

Une tâche n'est terminée que si sa doc l'est : règle dans `docs/regles-metier.md`, guide d'API dans `api/docs/` (gabarit `_GABARIT_GUIDE_API.md`), table dans `docs/modele-donnees.md`, décision dans `docs/decisions/`. À la fin de chaque lot, un récapitulatif dans `docs/recapitulatifs/` (modèle : `lot-00-mise-en-place.md`). Schémas Mermaid suivis d'un paragraphe « À retenir », comme dans `docs/architecture.md`. Pas de tiret cadratin dans les textes.

## Journal des actions

Après une action importante (fonctionnalité, décision d'architecture, refactor, migration, configuration), ajouter une entrée dans `HISTORY.md` à la racine (non versionné) : date `AAAA-MM-JJ`, résumé et raison, fichiers créés, modifiés ou supprimés. Ignorer les retouches mineures.

## Commits

Préfixes `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, suivis de l'identifiant de tâche quand il existe (`feat: T-025 webhook des paiements`). Ne jamais ajouter `Co-Authored-By` ni aucune signature de Claude : seul l'auteur humain apparaît.
