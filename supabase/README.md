# Migrations du schéma « tresorerie »

> Toute évolution de la base de la trésorerie passe par un fichier de ce dossier. Le schéma `public` (Espace Membre, Alembic) n'est jamais modifié ici.

## Règles

- Un fichier par évolution : `migrations/AAAAMMJJHHMM_description.sql` (exemple : `202612150900_socle.sql`).
- Un fichier fusionné n'est **jamais modifié** : une correction est une nouvelle migration.
- Chaque nouvelle table : RLS activé, une règle par action qui vérifie `droit_module`, trigger d'audit, `created_at`, `updated_at`.
- Montants en `numeric(12,2)` avec contrainte `>= 0`. Mois avec contrainte « 1er du mois ».
- Aucun `DELETE` autorisé par les règles RLS sur les tables financières.
- Toujours appliquer d'abord sur la base de test, jamais directement sur la production.
- Mettre à jour dans la même PR [`docs/dictionnaire-donnees.md`](../docs/dictionnaire-donnees.md), [`docs/modele-donnees.md`](../docs/modele-donnees.md) et le Google Sheet du dictionnaire.

## Appliquer

```bash
supabase link --project-ref <projet de test>
supabase db push
```

En production : uniquement après fusion dans `main`, par Wilfried.
