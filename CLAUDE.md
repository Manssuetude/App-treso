# CLAUDE.md

Les consignes communes à toutes les IA et à l'équipe sont dans [`AGENTS.md`](AGENTS.md) : les lire
en premier.

@AGENTS.md

## Propre à Claude Code

- **Journal des actions** : après une action importante (fonctionnalité, décision d'architecture,
  refactor, migration, configuration), ajouter une entrée dans `HISTORY.md` à la racine (non
  versionné) : date `AAAA-MM-JJ`, résumé et raison, fichiers créés, modifiés ou supprimés.
  Ignorer les retouches mineures.
- **Commits** : ne jamais ajouter `Co-Authored-By` ni aucune signature de Claude.
- **Plan avant le code** : pour une tâche du backlog, présenter le plan (fichiers, migration,
  tests) et le faire valider avant d'écrire le code.
