# Charte de codage : application de trésorerie

> Règles de code communes à `web/` (Next.js) et `api/` (FastAPI). Elles reprennent l'organisation du dépôt de l'Espace Membre et les règles de code du site (CMS2), adaptées à une application qui manipule de l'argent.

Toute règle de ce document est vérifiée en relecture. Celles marquées **(auto)** sont aussi vérifiées par un outil (lint, test d'architecture, CI) : une PR qui ne les respecte pas ne peut pas être fusionnée.

---

## 1. Principes

- **L'argent d'abord.** Un montant faux est le pire bug possible de cette application. En cas de doute entre rapidité et exactitude, on choisit l'exactitude.
- **Clarté plutôt qu'abstraction.** Un fichier a une seule responsabilité, un nom lisible et une place évidente.
- **Explicite plutôt que magique.** Pas de comportement caché dans un hook, un trigger ou une valeur par défaut que personne ne voit.
- **Une seule source de vérité.** Une donnée existe à un seul endroit. Les calculs (soldes, mois dus, retards) vivent dans des vues SQL, pas recopiés dans le code.
- **Rien ne se supprime.** Une donnée financière s'annule avec un motif, elle ne s'efface pas.
- **On documente les exceptions** au lieu de les laisser devenir des habitudes.

---

## 2. Règles propres à l'argent (non négociables)

| Règle                   | Détail                                                                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pas de nombre à virgule | Côté web, les montants se manipulent en **centimes entiers** (`toCents`, `formatCents`). Côté API, en **`Decimal`** (`to_amount`). Jamais de `float`. **(auto en Python : `to_amount` refuse les float)** |
| Stockage                | `numeric(12,2)` en base, toujours positif. Le sens (entrée, sortie) est porté par une colonne dédiée.                                                                                                     |
| Stripe                  | Stripe parle en centimes entiers : conversion par `from_stripe_cents`, nulle part ailleurs.                                                                                                               |
| Aucune suppression      | Pas de `DELETE` sur une table financière. On annule (`est_annule`, motif) et la ligne reste visible.                                                                                                      |
| Modification motivée    | Toute modification d'une opération exige un motif, écrit dans `journal_audit`.                                                                                                                            |
| Idempotence             | Un webhook Stripe peut arriver deux fois : chaque traitement vérifie l'identifiant Stripe avant d'écrire.                                                                                                 |
| Mois                    | Un mois est stocké comme la date du 1er (`2027-03-01` = mars 2027).                                                                                                                                       |
| Fuseau                  | Toute date « du jour » se calcule en `Europe/Paris`. En Python, jamais de `datetime.now()` sans fuseau. **(auto : règle ruff `DTZ`)**                                                                     |
| Arrondi                 | Au centime, arrondi commercial (`ROUND_HALF_UP`), une seule fois, au dernier moment.                                                                                                                      |

---

## 3. Architecture et sens des dépendances

Les dépendances vont toujours vers le bas. Une couche n'appelle jamais une couche au-dessus d'elle.

### web (Next.js)

```
Page / Server Component (src/app/)
  → Repository (src/repositories/)        lecture seule, client Supabase de l'utilisateur, filtré par RLS
      → client Supabase (src/lib/supabase/)

Formulaire / action
  → Validation Zod (src/lib/validation.ts)
  → Service (src/services/)                appelle l'API Python, jamais la base en écriture
      → apiClient (src/lib/apiClient.ts)

Composant (src/components/)
  → reçoit ses données par props ou par un hook (src/hooks/), aucun accès direct à Supabase
```

- Le web **lit** directement la base (vues du schéma `tresorerie`, sous RLS) et **n'écrit jamais** de donnée métier : toute écriture passe par l'API.
- Les composants n'importent que depuis `types/`, `constants/`, `utils/`, `hooks/` et d'autres composants. **(auto : `tests/architecture.test.mjs`)**

### api (FastAPI)

```
Route (app/api/v1/<domaine>.py)
  → Dépendances (app/dependencies.py)     utilisateur connecté, droit sur le module
  → Schéma (app/schemas/<domaine>.py)     validation et sérialisation Pydantic
  → Service (app/services/<domaine>_service.py)     règles métier, seule couche qui orchestre
      → Repository (app/repositories/<entite>_repository.py)     accès aux données uniquement
          → Base (app/core/database.py)
```

- Une route reste fine : droits, validation, appel d'un service, réponse.
- Un repository ne prend aucune décision métier. Un service peut appeler plusieurs repositories ; un repository n'appelle jamais un service.
- Les appels sortants (Stripe, mail, Drive) passent par un module dédié dans `app/services/` (`stripe_service.py`, `mail_service.py`).

---

## 4. Nommage

### Termes métier

Un terme métier garde **le nom du dictionnaire de données**, sans accent : `echeance`, `mouvement`, `paiement`, `dossier_recouvrement`. On ne traduit pas (`echeance`, pas `dueDate`), on n'invente pas de synonyme. Le reste du code (verbes, technique) est en anglais.

### web (TypeScript)

| Élément         | Convention                                                                | Exemple                               |
| --------------- | ------------------------------------------------------------------------- | ------------------------------------- |
| Composant React | `PascalCase.tsx`, un composant principal                                  | `ContributionsTable.tsx`              |
| Hook            | `useXxx.ts`                                                               | `useMonthSelection.ts`                |
| Repository      | entité au singulier + `Repository.ts`                                     | `echeanceRepository.ts`               |
| Service         | `camelCaseService.ts`, objet `xxxService`                                 | `paiementService.ts`                  |
| Fonction        | verbe explicite                                                           | `listEcheances`, `getSituationMembre` |
| Type            | `PascalCase`, dans `src/types/`                                           | `SituationMembre`                     |
| Constante       | `UPPER_SNAKE_CASE` dans `src/constants/`                                  | `RELANCE_JOUR_MAIL`                   |
| Default export  | réservé aux fichiers Next.js (`page.tsx`, `layout.tsx`, `next.config.ts`) |                                       |

### api (Python)

| Élément         | Convention                                         | Exemple                   |
| --------------- | -------------------------------------------------- | ------------------------- |
| Module          | `snake_case.py`                                    | `paiement_service.py`     |
| Route           | `app/api/v1/<domaine>.py`                          | `app/api/v1/paiements.py` |
| Classe          | `PascalCase`                                       | `PaiementCreate`          |
| Fonction        | `snake_case`, verbe explicite                      | `rattacher_paiement`      |
| Constante       | `UPPER_SNAKE_CASE`                                 | `JOUR_RETARD`             |
| Schéma Pydantic | suffixe selon l'usage : `Create`, `Update`, `Read` | `EcheanceRead`            |

**(auto : règle ruff `N`)**

### Base de données

`snake_case`, au singulier, en français, comme dans le dictionnaire. Une colonne de date d'instant finit par `_le` ou `_at`, une référence par `_id`.

---

## 5. Imports

- web : alias `@/` vers `src/`. Pas de chemin du type `../../../`.
- Les imports qui ne servent qu'au typage utilisent `import type`.
- Python : imports absolus depuis `app.` ; ordre trié automatiquement. **(auto : ruff `I`)**
- Aucune dépendance circulaire.

---

## 6. TypeScript

- Mode strict, `allowJs: false`. **(auto)**
- Pas de `any`. Une donnée venue de l'extérieur est typée `unknown` puis validée avec Zod. **(auto : ESLint en erreur + test d'architecture)**
- Types explicites aux frontières : retour des repositories, entrée des services, props des composants publics.
- Les casts `as` restent localisés et ne remplacent pas une validation.
- Pas de `console.log` dans `src/` (`info`, `warn`, `error` autorisés). **(auto)**

---

## 7. Python

- Python 3.12, annotations de type obligatoires sur toute fonction. **(auto : ruff `ANN`)**
- Validation des entrées et des sorties par Pydantic, jamais de `dict` libre en entrée de route.
- Erreurs métier : exceptions dédiées (`app/core/exceptions.py`) traduites en réponse `{ "code", "message" }` par un gestionnaire unique.
- Pas de requête SQL construite par concaténation de texte. **(auto : ruff `S`)**
- Une tâche longue (export, rapport, sauvegarde) ne bloque pas la requête : elle est lancée en arrière-plan et signale sa fin par une notification.

---

## 8. Écrans, composants et styles

- **Tokens uniquement.** Aucune couleur en dur hors de `src/styles/tokens.css` ; chaque variable a une valeur claire et une valeur sombre. **(auto : `tests/architecture.test.mjs`)**
- Couleurs de l'asso : orange `#D66B1E`, gris `#5A5A5A`, blanc dominant.
- Pas de style inline sauf valeur dynamique simple (largeur d'une barre de graphique).
- Mobile d'abord : chaque écran doit être utilisable sur téléphone (saisie d'une dépense en premier).
- Accessibilité de base : libellé sur chaque champ, contraste AA, navigation clavier, `aria` sur les onglets et fenêtres.
- Graphiques interactifs avec Recharts ; les graphiques des PDF sont générés côté API (images fixes).
- Montants alignés à droite, toujours affichés par `formatCents`.
- Un écran ne se code qu'après validation de sa maquette par la Trésorière (T-114).

---

## 9. Base de données et migrations

- Tout vit dans le schéma `tresorerie`. Le schéma `public` appartient à l'Espace Membre (Alembic) : **on ne le modifie jamais**, on le lit.
- Une évolution = un fichier dans `supabase/migrations/`, nommé `AAAAMMJJHHMM_description.sql`, jamais modifié une fois fusionné.
- Chaque nouvelle table a : RLS activé, une règle par action qui vérifie `droit_module`, le trigger d'audit, `created_at` et `updated_at`.
- Les calculs partagés sont des vues (`v_situation_membre`, `v_mois_dus`, `v_solde_compte`) ; les plus lourdes sont matérialisées et rafraîchies la nuit.
- Toute migration met à jour, dans la même PR, le [dictionnaire de données](https://docs.google.com/spreadsheets/d/1YnmUODBs94OPPJMBIdjaejYnPjN5_oM7EXnJ-PG3Epg/edit) et [`docs/modele-donnees.md`](modele-donnees.md).

---

## 10. Routes de l'API

```
route → droits (dependencies) → validation (schemas) → service → réponse standard
```

- Préfixe `/api/v1`. Noms de ressources au pluriel : `/paiements`, `/echeances`.
- Réponse d'erreur unique : `{ "code": "paiement_deja_rattache", "message": "Texte lisible en français" }`.
- Les détails internes (SQL, Stripe) ne sortent jamais dans une réponse.
- Les routes appelées par les tâches planifiées (`/api/v1/cron/...`) exigent l'en-tête `Authorization: Bearer <CRON_SECRET>`.
- Chaque domaine a son guide dans `api/docs/`, écrit en même temps que la route (gabarit : [`api/docs/_GABARIT_GUIDE_API.md`](../api/docs/_GABARIT_GUIDE_API.md)).

---

## 11. Sécurité

- Aucun secret dans le dépôt. Les `.env` réels sont ignorés ; les modèles `.env.example` ne contiennent aucune valeur.
- La clé `service_role` de Supabase et les clés Stripe n'existent **que dans l'API**. **(auto : test d'architecture côté web)**
- Chaque webhook Stripe est vérifié par sa signature avant toute lecture.
- L'API revérifie toujours les droits, même si l'écran a déjà masqué le bouton.
- En local et en test : base de test et clés Stripe de test, jamais la production.
- Les données réelles des membres ne servent ni aux maquettes ni aux tests.

Détails : [`securite-donnees.md`](securite-donnees.md).

---

## 12. Tests

| Côté | Outil                 | Ce qu'on teste en priorité                                                       |
| ---- | --------------------- | -------------------------------------------------------------------------------- |
| web  | `node --test` + `tsx` | Fonctions pures (`utils/`), schémas Zod, règles d'affichage, test d'architecture |
| api  | `pytest`              | Règles métier des services (RG-xx), calculs d'argent, webhooks rejoués deux fois |

- Chaque règle de gestion RG-xx a au moins un test qui porte son numéro dans le nom (`test_rg04_paiement_couvre_mois_le_plus_ancien`).
- Un test d'argent compare des valeurs exactes, jamais « à peu près ».
- Pas de test qui appelle la vraie base ou le vrai Stripe ; on isole par repository.

---

## 13. Git, commits et revue

Branches, préfixes de commit (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`), contenu des PR et protection de `main` : [`workflows.md`](workflows.md). Définition de « terminé » : [`qualite.md`](qualite.md).

En revue, on regarde d'abord :

1. Exactitude des montants et absence de `float`
2. Droits vérifiés côté API et RLS sur les nouvelles tables
3. Séparation des couches (aucun accès base dans un composant, aucune décision dans un repository)
4. Absence de suppression de données financières
5. Validation des entrées
6. Documentation à jour

---

## 14. Documentation

Une tâche n'est terminée que si sa documentation l'est : règle métier dans [`regles-metier.md`](regles-metier.md), guide d'API dans `api/docs/`, table dans [`modele-donnees.md`](modele-donnees.md), choix structurant dans [`decisions/`](decisions/).

La documentation suit la forme de celle du dépôt Preceptor :

- **Schémas Mermaid** dans le Markdown, avec les décisions en losanges (`{"Signature valide ?"}`) et les nœuds qui citent les fichiers du dépôt. Ce qui n'existe pas encore est en pointillés.
- **Un paragraphe « À retenir »** après chaque schéma : ce qu'un nouveau développeur doit en garder.
- **Des tableaux** plutôt que de longues listes : « Choix / Pourquoi / Écarté », « Erreur / Cause / Correction », « Notion / En une phrase ».
- **Un récapitulatif par lot** dans `docs/recapitulatifs/` : ce qui existe, choix techniques, notions vues, erreurs rencontrées, reste à faire, commandes utiles.
- **Le journal** (`docs/journal.md`) note chaque essai avec la Trésorerie et les décisions qui en découlent.
- Pas de tiret cadratin dans les textes.

---

## 15. Travail avec Claude Code

- Claude Code suit cette charte comme un développeur de l'équipe ; [`CLAUDE.md`](../CLAUDE.md) en résume l'essentiel.
- Après une action importante, il ajoute une entrée dans `HISTORY.md` (non versionné) : date, résumé, fichiers touchés.
- Les messages de commit ne contiennent aucune mention `Co-Authored-By` ni signature de Claude : seul l'auteur humain apparaît.

---

## 16. D'où viennent ces règles

| Sujet                                                           | Repris de              |
| --------------------------------------------------------------- | ---------------------- |
| Mono-repo à deux apps, branches par app, CI à un job par app    | Espace Membre          |
| Couches de l'API (route, dépendances, schéma, service)          | Espace Membre          |
| Guides d'API par domaine                                        | Espace Membre          |
| Couches du web, repositories, alias `@/`, nommage TypeScript    | Site (CMS2)            |
| ESLint, Prettier 120, `--max-warnings=0`, pas de `any`          | Site (CMS2)            |
| Tests en `node --test`, test d'architecture                     | Site (CMS2)            |
| Tokens de couleur clair et sombre, aucune couleur en dur        | Site (CMS2)            |
| Husky, `HISTORY.md`, commits sans signature de Claude           | Site (CMS2)            |
| Règles d'argent, ruff, aucune suppression, webhooks idempotents | Propre à la trésorerie |
