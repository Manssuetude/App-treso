# 0002 · Schéma « tresorerie » dans la base de l'Espace Membre

- **Statut :** acceptée
- **Date :** 2026-12-04

## Contexte

Les membres existent déjà dans l'Espace Membre (projet Supabase `espace-membre`). Recopier la liste des membres créerait des écarts. Le plan gratuit de Supabase limite à deux projets.

## Décision

Toutes les tables de la trésorerie vivent dans un schéma `tresorerie` de la même base, gérées par des migrations Supabase. Le schéma `public` reste géré par Alembic (Espace Membre) et n'est jamais modifié par la trésorerie, qui lit seulement `users`, `commissions` et les séances.

## Conséquences

- Aucune copie de membre : chaque table pointe vers `public.users.id`.
- Une faille de l'Espace Membre touche aussi la trésorerie : ses failles majeures sont corrigées avant le lot 1 (T-113).
- Alembic doit ignorer le schéma `tresorerie` (à vérifier dans T-003).
- Pas de sauvegarde automatique sur le plan gratuit : sauvegarde hebdomadaire maison (T-077).
