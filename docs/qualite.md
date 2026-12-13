# Quality gates

> Ce qu'il faut vérifier avant d'ouvrir une PR, et quand une tâche est vraiment terminée.

---

## 1. Commandes obligatoires avant une PR

**web**

```bash
cd web
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

**api**

```bash
cd api
ruff check .
ruff format --check .
pytest
```

**docs** (à la racine)

```bash
npm run docs:check
```

La CI relance tout. Le hook `pre-push` en lance une partie pour éviter les allers-retours.

---

## 2. Définition de « terminé »

Une tâche est terminée quand **tout** est vrai :

- [ ] Le comportement correspond au CDC v3 et à la règle RG-xx concernée.
- [ ] Les montants sont exacts au centime, sans `float`.
- [ ] Les droits sont vérifiés dans l'API, et la RLS couvre toute nouvelle table.
- [ ] Aucune suppression de donnée financière ; toute modification a un motif.
- [ ] Les tests couvrent la règle métier, avec son numéro dans le nom du test.
- [ ] La CI est verte (`web`, `api`, `docs`).
- [ ] La documentation est à jour : règle, guide d'API, modèle de données, décision si structurante.
- [ ] Pour un écran : conforme à la maquette validée, utilisable sur téléphone, clair et sombre.
- [ ] Pour une migration : testée sur la base de test, dictionnaire de données mis à jour.
- [ ] La PR est relue et approuvée.

---

## 3. Outils et réglages

| Outil      | Où        | Réglage clé                                                         |
| ---------- | --------- | ------------------------------------------------------------------- |
| TypeScript | web       | `strict`, `allowJs: false`, alias `@/`                              |
| ESLint     | web       | flat config, `no-explicit-any` en erreur, `--max-warnings=0`        |
| Prettier   | web, docs | largeur 120, guillemets doubles, virgules finales                   |
| Tests web  | web       | `node --test` + `tsx`, fichiers `tests/**/*.test.ts` et `.test.mjs` |
| ruff       | api       | largeur 120, règles `E F I N UP B ANN S DTZ`                        |
| pytest     | api       | `tests/`                                                            |

---

## 4. Tests garde-fous

`web/tests/architecture.test.mjs` échoue si :

- un fichier de `src/` contient un `any` explicite ;
- un composant importe Supabase ;
- la clé `service_role` apparaît côté web ;
- une couleur est écrite en dur hors de `tokens.css`.

`api/app/utils/money.py` refuse tout `float` comme montant.

On ajoute un garde-fou dès qu'une erreur de relecture revient deux fois.

---

## 5. Couverture attendue

| Partie               | Attendu                                                           |
| -------------------- | ----------------------------------------------------------------- |
| Calculs d'argent     | 100 % des fonctions, cas limites compris (centime, arrondi, zéro) |
| Règles RG-01 à RG-17 | Au moins un test par règle                                        |
| Webhooks Stripe      | Événement rejoué deux fois, signature invalide, membre inconnu    |
| Écrans               | Fonctions d'affichage pures ; pas de test de rendu au départ      |

---

← [workflows.md](workflows.md) · Suite → [prise-en-main.md](prise-en-main.md)
