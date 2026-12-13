# 0004 · Le web lit, l'API écrit

- **Statut :** acceptée
- **Date :** 2026-12-04

## Contexte

Les écritures portent des règles métier (droits, motifs, audit, cohérence des montants) et touchent parfois Stripe. Les dupliquer côté web et côté API serait une source d'erreurs.

## Décision

Le web lit directement les vues du schéma `tresorerie`, avec la clé publique et sous RLS. Toute écriture de donnée métier passe par l'API, qui revérifie les droits.

## Conséquences

- Les écrans s'affichent vite, sans passer par l'API pour lire.
- Les règles d'écriture n'existent qu'à un endroit.
- La clé `service_role` et les clés Stripe n'existent que dans l'API ; un test d'architecture le vérifie côté web.
