# 0003 · Pas de table d'affectation des paiements aux mois

- **Statut :** acceptée
- **Date :** 2026-12-13 (complète la décision du 2026-12-04)

## Contexte

Le membre choisit les mois qu'il règle, du plus ancien au plus récent, et doit voir quels mois sont couverts. Mais comptablement, un paiement de 30 € en décembre pour octobre, novembre et décembre est une recette de décembre qui solde une dette.

## Décision

On ne stocke pas de lien paiement → mois. Le paiement garde sa date d'encaissement. La répartition par mois est **calculée** par les vues `v_mois_dus` et `v_historique_cotisations`, en appliquant les paiements aux mois du plus ancien au plus récent.

## Conséquences

- Une seule source de vérité : impossible d'avoir une affectation qui contredit le solde.
- Si un paiement est annulé, l'affichage par mois se recalcule seul.
- Les vues doivent être testées avec soin (paiements partiels, changement de tarif, membre en avance).
