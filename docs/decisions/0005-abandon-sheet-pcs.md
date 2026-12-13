# 0005 · Abandon complet du Google Sheet PCS

- **Statut :** acceptée
- **Date :** 2026-12-13

## Contexte

Le Sheet PCS-Manssuétude et son script Stripe sont l'outil actuel. Une maquette de la Trésorerie prévoyait d'y écrire chaque paiement.

## Décision

Le Sheet est abandonné à la mise en service de l'app : aucune synchronisation, aucun export à son format. Il sert uniquement de source pour la reprise des données (soldes, dettes, historique).

## Conséquences

- Pas de code à maintenir pour garder deux outils alignés.
- La reprise (T-034, T-051) doit être validée nom par nom par la Trésorière.
- Les exports Excel de l'app suivent leur propre format.
