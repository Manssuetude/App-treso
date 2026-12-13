# AGENTS.md

Consignes pour **toute IA de code** qui lit ou modifie ce dépôt (Claude Code, Copilot, Cursor, Codex,
Gemini, etc.) et pour tout nouveau développeur. C'est le point d'entrée unique : `CLAUDE.md`,
`.github/copilot-instructions.md`, `.cursor/rules/` et `GEMINI.md` y renvoient.

**Tout ce qu'il faut pour comprendre le projet est dans le dépôt.** Les liens Google (CDC, backlog,
dictionnaire) sont des copies de référence privées : leur contenu est repris dans `docs/`.

---

## 1. Le but du projet

Application de **trésorerie** de l'association Manssuétude. Elle remplace le Google Sheet
PCS-Manssuétude (abandonné) pour la commission Trésorerie : cotisations mensuelles des membres,
paiements Stripe, caisse, dépenses, relances des retards, rapports et sauvegardes. Chaque membre
voit sa situation dans l'Espace Membre, une autre application qui partage la même base.

Ce qui compte le plus, dans l'ordre :

1. **Exactitude au centime** : c'est l'argent de l'asso et des membres.
2. **Traçabilité** : rien ne s'efface, chaque modification a un auteur et un motif.
3. **Sécurité des données** des membres.
4. **Simplicité** : deux développeurs bénévoles, une mise en service visée en janvier 2027.

## 2. Lire avant de coder

| Pour                                  | Lire                                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Comprendre ce que l'app doit faire    | [`docs/besoin.md`](docs/besoin.md)                                                                                   |
| Connaître les règles de calcul        | [`docs/regles-metier.md`](docs/regles-metier.md) (RG-01 à RG-17)                                                     |
| Voir comment tout s'enchaîne          | [`docs/architecture.md`](docs/architecture.md)                                                                       |
| Écrire une migration ou une requête   | [`docs/modele-donnees.md`](docs/modele-donnees.md) et [`docs/dictionnaire-donnees.md`](docs/dictionnaire-donnees.md) |
| Savoir comment coder                  | [`docs/charte-codage.md`](docs/charte-codage.md)                                                                     |
| Savoir quoi faire et dans quel ordre  | [`docs/backlog.md`](docs/backlog.md)                                                                                 |
| Comprendre un mot métier              | [`docs/glossaire.md`](docs/glossaire.md)                                                                             |
| Droits, secrets, données personnelles | [`docs/securite-donnees.md`](docs/securite-donnees.md)                                                               |
| Ouvrir une PR                         | [`docs/workflows.md`](docs/workflows.md) et [`docs/qualite.md`](docs/qualite.md)                                     |
| Savoir pourquoi un choix a été fait   | [`docs/decisions/`](docs/decisions/)                                                                                 |

## 3. Le dépôt

- **`web/`** : Next.js 15, React 19, TypeScript strict. Écrans et graphiques. **Lit** la base sous
  RLS, **n'écrit jamais** de donnée métier.
- **`api/`** : FastAPI, Python 3.12. Toutes les écritures à règle métier, webhooks Stripe,
  relances, rapports PDF et Excel, sauvegardes.
- **`supabase/migrations/`** : migrations SQL du schéma `tresorerie`.
- **`docs/`** : la documentation ci-dessus.

Base : projet Supabase `espace-membre`. Le schéma `public` appartient à l'Espace Membre (Alembic) :
**ne jamais le modifier**. La trésorerie lit seulement `public.users` (nom, mail, téléphone,
statut), `public.commissions` et les séances.

```
web : Page → Repository (lecture, RLS) → client Supabase
      Formulaire → Zod → Service → apiClient → API
      Composant : props ou hooks, jamais Supabase

api : Route → Dépendances (droits) → Schéma Pydantic → Service → Repository → Base
```

## 4. Commandes

```bash
# web/
npm run dev | typecheck | lint | format:check | test | build

# api/  (environnement virtuel activé)
uvicorn app.main:app --reload
ruff check . && ruff format --check .
pytest

# racine
npm run docs:check
```

La CI (`web`, `api`, `docs`) relance tout. Une PR n'est fusionnée qu'avec une CI verte.

## 5. Règles à ne jamais casser

1. **Argent** : centimes entiers côté web (`web/src/utils/money.ts`), `Decimal` côté API
   (`api/app/utils/money.py`). Jamais de `float`. `numeric(12,2)` en base, montant positif, sens
   dans une colonne.
2. **Aucune suppression** de donnée financière : annulation avec motif. Toute modification d'une
   opération exige un motif, écrit au journal.
3. **Webhooks Stripe** : signature vérifiée d'abord, traitement idempotent (un même événement reçu
   deux fois ne crée rien de plus).
4. **Dates** : calcul « du jour » en `Europe/Paris`. Un mois = la date du 1er.
5. **Droits** : RLS sur chaque table ; l'API revérifie `droit_module`. Clé `service_role` et clés
   Stripe uniquement dans l'API.
6. **Pas de `any`** en TypeScript ; annotations obligatoires en Python.
7. **Couleurs** : uniquement les variables de `web/src/styles/tokens.css`, en clair et en sombre.
8. **Termes métier** : noms du dictionnaire (`echeance`, `mouvement`, `paiement`), sans accent,
   jamais traduits. Le reste du code est en anglais.
9. **Calculs dans la base** : soldes, mois dus, retards, blocage des séances sont des vues SQL ; ne
   pas les recalculer dans le code.
10. **Données réelles** : jamais dans les tests, maquettes ou exemples. En local, base et clés
    Stripe de test uniquement.

## 6. Comment travailler

- **Une tâche = un identifiant `T-xxx`** du [backlog](docs/backlog.md). Vérifier ses dépendances
  avant de commencer.
- **Ne pas coder ce qui dépend d'une question ouverte** (section 11 de [`besoin.md`](docs/besoin.md)) :
  le signaler.
- **Ne rien inventer** : si une règle, une colonne ou un comportement n'est pas documenté, poser
  la question plutôt que choisir.
- **Hors périmètre** : simulateur, ML, assistant, rapport d'AG. Ne pas les développer.
- **Base** : une évolution = une nouvelle migration `supabase/migrations/AAAAMMJJHHMM_description.sql`,
  jamais modifiée après fusion. Chaque table : RLS, règles par action via `droit_module`, trigger
  d'audit, `created_at`, `updated_at`. Mettre à jour dans la même PR
  [`dictionnaire-donnees.md`](docs/dictionnaire-donnees.md), [`modele-donnees.md`](docs/modele-donnees.md)
  et le Google Sheet.
- **Tests** : chaque règle RG-xx a un test qui porte son numéro dans le nom.
- **Documentation** : une tâche n'est terminée que si sa doc l'est (règle, guide d'API dans
  `api/docs/`, table, décision dans `docs/decisions/`). À la fin d'un lot, un récapitulatif dans
  `docs/recapitulatifs/`. Schémas Mermaid suivis d'un paragraphe « À retenir ». Pas de tiret
  cadratin dans les textes.
- **Commits** : préfixes `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:` + identifiant de
  tâche (`feat: T-025 webhook des paiements`). Aucune mention `Co-Authored-By` ni signature d'IA :
  seul l'auteur humain apparaît.
- **Langue** : documentation, messages d'erreur et textes d'écran en français.

## 7. État actuel (13/12/2026)

Lot 0 en cours. En place : dépôt, CI, outils, documentation, `money.ts`, `money.py`, la route
`GET /api/v1/health`. Aucune table, aucun écran métier, aucun webhook. Prochaines tâches :
environnement de test (T-001), maquette du lot 1 (T-114), corrections de sécurité de l'Espace
Membre (T-113), puis schéma `tresorerie` et tables socle (T-003, T-004, T-005).
