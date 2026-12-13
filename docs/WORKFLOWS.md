# Workflows Git

> Branches, commits, pull requests, CI et hooks. Même modèle que l'Espace Membre, avec les contrôles du site.

---

## Branches

| Branche     | Usage                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------ |
| `main`      | Version stable, **protégée**, déployée en production (web et api)                          |
| `web`       | Branche de travail pour `web/`                                                             |
| `api`       | Branche de travail pour `api/` et `supabase/`                                              |
| `t-xxx-...` | Branche courte pour une tâche isolée (`t-025-webhook-paiements`), partie de `web` ou `api` |

**Flux type :**

1. Prendre une tâche dans GitHub Projects (une tâche = un ticket `T-xxx`).
2. Travailler sur `web` ou `api`, ou sur une branche courte pour un gros chantier.
3. Pousser : la CI se lance.
4. Ouvrir une pull request vers `main` en remplissant le modèle.
5. Relecture par l'autre développeur, CI verte, conversations résolues.
6. Fusion dans `main` : déploiement Vercel des deux projets.

Une migration de base va toujours dans une PR à part, relue avant les écrans qui en dépendent.

---

## Pull requests

**Chaque PR vers `main` contient** (le modèle les demande) :

- l'objectif et le ticket `T-xxx` ;
- la ou les parties touchées : web, api, supabase, docs ;
- les vérifications faites ;
- des captures d'écran pour tout changement d'écran (clair et sombre, ordinateur et téléphone), sans données réelles ;
- les notes de migration : nouvelle migration, nouvelle variable d'environnement, nouveau paramètre.

Une PR reste petite : une tâche du backlog, rarement plus.

---

## Convention de commits

| Préfixe     | Usage                                       |
| ----------- | ------------------------------------------- |
| `feat:`     | Nouvelle fonctionnalité                     |
| `fix:`      | Correction de bug                           |
| `refactor:` | Refactoring sans changement de comportement |
| `docs:`     | Documentation uniquement                    |
| `test:`     | Ajout ou modification de tests              |
| `chore:`    | Maintenance, configuration, dépendances     |

On ajoute l'identifiant de tâche quand il existe : `feat: T-025 webhook des paiements Stripe`.

Aucune mention `Co-Authored-By` ni signature d'outil : seul l'auteur humain apparaît.

---

## CI

Fichier : [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Elle tourne à chaque pull request et à chaque push sur `main`, `web` et `api`.

| Job    | Étapes                                                    |
| ------ | --------------------------------------------------------- |
| `web`  | `npm ci` → typecheck → lint → format → tests → build      |
| `api`  | install → `ruff check` → `ruff format --check` → `pytest` |
| `docs` | Prettier sur tous les fichiers Markdown                   |

Les trois jobs doivent réussir, même si la PR ne touche qu'une partie : le dépôt est petit, et ça évite qu'une régression croisée passe.

---

## Protection de `main`

À régler dans GitHub (Settings → Branches) dès la création du dépôt :

- pull request obligatoire pour fusionner, y compris pour les administrateurs ;
- checks `web`, `api` et `docs` obligatoires et à jour ;
- une relecture approuvée ;
- conversations résolues avant fusion ;
- pas de force-push, pas de suppression de la branche.

---

## Hooks Git (Husky)

Installés à la racine par `npm install`.

| Hook         | Quand        | Action                                                                                                            |
| ------------ | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | `git commit` | Formate les fichiers modifiés : Prettier (web, Markdown), ruff (Python)                                           |
| `pre-push`   | `git push`   | Vérifie la doc, puis typecheck, lint et tests du web, puis ruff et pytest de l'API. Bloque le push en cas d'échec |

Le hook Python utilise `api/.venv` : créer l'environnement virtuel avant le premier commit (voir [ONBOARDING](ONBOARDING.md)).

---

## GitHub Projects

- Un ticket par tâche du backlog, titre `T-xxx · intitulé`, modèle « Tâche du backlog ».
- Étiquettes : lot (`lot-0` à `lot-5`) et couche (`web`, `api`, `base`, `doc`).
- Statut : À faire, En cours, En revue, Terminé, Bloqué.
- Une PR ferme son ticket avec `Closes #numéro` dans sa description.
- Le Google Sheet du backlog reste la référence des estimations et de la synthèse ; le statut se suit uniquement dans GitHub.

---

← [CHARTE_CODAGE.md](CHARTE_CODAGE.md) · Suite → [QUALITY_GATES.md](QUALITY_GATES.md)
