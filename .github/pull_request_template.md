## Objectif

<!-- En une ou deux phrases : à quoi sert cette PR ? Quelle tâche du backlog (T-xxx) couvre-t-elle ? -->

Ticket : T-xxx

## Ce qui change

<!-- Liste courte des changements, du plus important au moins important. Préciser web, api, supabase ou docs. -->

-

## Comment tester

<!-- Commandes exactes et résultat attendu. Pour un écran : le chemin à suivre et des captures (clair et sombre, ordinateur et téléphone), sans données réelles. -->

```bash
cd web && npm run typecheck && npm run lint && npm test
cd api && ruff check . && pytest
```

## Notes de migration

<!-- Nouvelle migration, nouvelle variable d'environnement, nouveau paramètre. Sinon : « Aucune ». -->

## Vérifications avant fusion

- [ ] La CI est **verte** (jamais de fusion avec une CI rouge)
- [ ] Aucun secret, aucune clé, aucune donnée réelle de membre dans le diff
- [ ] Aucun montant en nombre à virgule (centimes côté web, `Decimal` côté API)
- [ ] Aucune suppression de donnée financière ; toute modification a un motif
- [ ] Droits vérifiés dans l'API ; RLS sur toute nouvelle table
- [ ] Tests ajoutés ou mis à jour, avec le numéro RG-xx de la règle concernée
- [ ] Documentation à jour (règle, guide d'API, modèle de données, schéma)
