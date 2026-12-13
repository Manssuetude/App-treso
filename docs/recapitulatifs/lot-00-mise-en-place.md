# Récapitulatif · Lot 0, étape 1 : mise en place du dépôt (13/12/2026)

_Branche `main` · dépôt `Manssuetude/App-treso` · CI verte sur `main`, `web` et `api`._

> Les schémas sont écrits en **Mermaid** : GitHub et VS Code (extension _Markdown Preview Mermaid
> Support_) les affichent comme des diagrammes.

---

## 1. Le projet en bref

L'**application de trésorerie** remplace le Google Sheet PCS-Manssuétude. Elle sert la commission
Trésorerie et donne à chaque membre, dans l'Espace Membre, sa situation et l'historique de ses
cotisations.

**Principes qui guident tout le code :**

- **L'argent d'abord.** Exact au centime : centimes entiers côté web, `Decimal` côté API, jamais de
  nombre à virgule.
- **Rien ne se supprime.** Une erreur s'annule avec un motif ; une modification exige un motif.
- **Une seule source de vérité.** Les calculs sont des vues SQL ; les membres ne sont jamais
  recopiés depuis l'Espace Membre.
- **Le web lit, l'API écrit.** Une règle métier n'existe qu'à un endroit.
- **Pas de données réelles** dans les tests, les maquettes ou les captures.

**Où en est-on ?**

```mermaid
flowchart LR
    L0["Lot 0<br/>socle 🟡<br/>dépôt ✅, environnement de test,<br/>maquette, schéma, droits"] --> L1["Lot 1<br/>cotisations et paiements<br/>visé janvier 2027"]
    L1 --> L2["Lot 2<br/>caisse, dépenses à régler,<br/>avances"]
    L2 --> L3["Lot 3<br/>séances et loyers,<br/>dépenses récurrentes"]
    L3 --> L4["Lot 4<br/>recouvrement, relances,<br/>rapports"]
    L4 --> L5["Lot 5<br/>événements, budget,<br/>analyses, clôture"]
```

---

## 2. Ce qui existe à la fin de cette étape

| Élément       | État                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Dépôt         | `Manssuetude/App-treso`, privé, branches `main`, `web`, `api`                                                                                  |
| `web/`        | Next.js 15 qui compile, client Supabase en lecture, client de l'API, `utils/money.ts`, tokens de couleur clair et sombre                       |
| `api/`        | FastAPI avec la route `GET /api/v1/health`, configuration par variables d'environnement, `utils/money.py`                                      |
| Qualité       | ESLint, Prettier, ruff, 7 tests web, 4 tests API, test d'architecture                                                                          |
| CI            | 3 jobs : `web`, `api`, `docs`                                                                                                                  |
| Hooks         | `pre-commit` (formatage), `pre-push` (doc, typecheck, lint, tests)                                                                             |
| Documentation | README, CLAUDE.md, architecture, modèle de données, règles métier, charte, sécurité, workflows, qualité, prise en main, glossaire, 6 décisions |
| GitHub        | Modèles de PR, de tâche et d'anomalie                                                                                                          |

---

## 3. D'où viennent les règles

La charte de codage reprend deux dépôts existants de l'asso, puis ajoute les règles propres à
l'argent.

```mermaid
flowchart LR
    EM["Espace Membre<br/>mono-repo à deux apps,<br/>branches par app,<br/>couches de l'API,<br/>guides d'API"] --> CH["Charte de codage<br/>de la trésorerie"]
    CMS["Site CMS2<br/>couches du web, nommage,<br/>pas de any, Prettier 120,<br/>tokens de couleur, Husky,<br/>test d'architecture"] --> CH
    TR["Propre à la trésorerie<br/>centimes et Decimal,<br/>aucune suppression, motif,<br/>webhooks idempotents"] --> CH
    PR["Preceptor<br/>forme de la documentation,<br/>schémas commentés,<br/>récapitulatifs"] --> DOC["Documentation"]
```

---

## 4. Choix techniques de cette étape

| Sujet        | Choix                         | Pourquoi                                                                                      | Écarté                      |
| ------------ | ----------------------------- | --------------------------------------------------------------------------------------------- | --------------------------- |
| Organisation | **Mono-repo** `web/` + `api/` | Comme l'Espace Membre : une PR peut toucher les deux, une seule CI                            | Deux dépôts                 |
| Lint Python  | **ruff** (lint et formatage)  | Un seul outil, rapide ; règles `ANN` (annotations), `S` (sécurité), `DTZ` (dates avec fuseau) | flake8 + black              |
| Tests web    | **`node --test` + tsx**       | Comme le site : aucun framework en plus                                                       | Jest, Vitest                |
| Hooks        | **Husky** à la racine         | Partagés par tous via `npm install`                                                           | Hooks locaux non versionnés |
| Garde-fous   | **Test d'architecture**       | Une règle vérifiée par la CI ne dépend pas de la relecture                                    | Règles seulement écrites    |
| Schémas      | **Mermaid** dans le Markdown  | Affichés par GitHub, modifiés dans la même PR que le code                                     | Images exportées d'un outil |

---

## 5. Notions vues

| Notion                               | En une phrase                                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Mono-repo**                        | Deux applications dans un dépôt, chacune avec sa CI et son déploiement Vercel.                             |
| **RLS**                              | La base filtre elle-même les lignes selon la personne connectée : une faille d'écran ne suffit pas à lire. |
| **Clé `anon` et clé `service_role`** | La première est publique et soumise à la RLS ; la seconde passe outre et ne doit vivre que dans l'API.     |
| **Idempotence**                      | Rejouer la même opération ne change rien de plus : indispensable pour les webhooks.                        |
| **Centimes entiers**                 | 0,1 + 0,2 ne fait pas 0,3 en nombre à virgule ; 10 + 20 centimes font toujours 30.                         |
| **Test d'architecture**              | Un test qui lit le code source pour vérifier une règle (pas de `any`, pas de Supabase dans un composant).  |
| **Hook `pre-push`**                  | Script lancé par Git avant chaque push : il bloque l'envoi si les vérifications échouent.                  |

---

## 6. Erreurs rencontrées et leur correction

| Erreur                                                    | Cause                                         | Correction                                                |
| --------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| `toSet` implicitement `any` dans `lib/supabase/server.ts` | Le type des cookies n'était pas annoncé       | Typage avec `CookieOptions` de `@supabase/ssr`            |
| Nom du dépôt différent dans la doc                        | Le dépôt a été créé sous le nom `App-treso`   | README et prise en main corrigés                          |
| Commits signés « Claude »                                 | Identité Git de l'espace de travail de Claude | À faire désormais avec l'identité d'un membre de l'équipe |

---

## 7. Reste à faire dans le lot 0

- T-001 : environnement de test (en cours, Bertha).
- T-114 : maquette du lot 1 validée par la Trésorière (Yann).
- T-113 : failles de l'Espace Membre corrigées.
- T-003 à T-006 : schéma `tresorerie`, tables socle, droits et RLS, connexion Google.
- T-077 : sauvegarde hebdomadaire.
- Protection de `main` dans GitHub, tableau GitHub Projects et tickets des lots 0 et 1.

---

## 8. Commandes utiles

```bash
cd web && npm run typecheck && npm run lint && npm test && npm run build   # comme la CI web
cd api && ruff check . && ruff format --check . && pytest                  # comme la CI api
npm run docs:check                                                         # comme la CI docs
```
