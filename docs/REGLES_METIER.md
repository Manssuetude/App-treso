# Règles métier

> Les 17 règles de gestion du [CDC v3](https://docs.google.com/document/d/1zIneXYS2B27z74M37FyX6xQMrfWEI1Tp2PsoaMRP1ys/edit), avec un exemple chiffré et l'endroit où elles sont appliquées. Chaque règle a au moins un test qui porte son numéro.

Les règles marquées **à confirmer** dépendent d'une question ouverte (section 11 du CDC v3).

---

## Vue d'ensemble

| N°    | Règle                                    | Appliquée dans                                      |
| ----- | ---------------------------------------- | --------------------------------------------------- |
| RG-01 | Exercice                                 | `exercice`, service de clôture                      |
| RG-02 | Tarifs                                   | `grille_tarifaire`, création des échéances          |
| RG-03 | Frais Stripe (**à confirmer**)           | webhook paiements                                   |
| RG-04 | Solde et mois dus                        | `v_situation_membre`, `v_mois_dus`                  |
| RG-05 | Début de cotisation                      | service statuts                                     |
| RG-06 | Suspension                               | service statuts, abonnements                        |
| RG-07 | Rattachement des paiements               | service rattachement                                |
| RG-08 | Moyens de paiement et porte-monnaie      | `compte_tresorerie`, `mouvement`                    |
| RG-09 | Versements Stripe                        | webhook `payout.paid`                               |
| RG-10 | Avances des membres                      | `avance_membre`                                     |
| RG-11 | Justificatifs                            | saisie et règlement des dépenses                    |
| RG-12 | Commissions                              | `mouvement.commission_id`                           |
| RG-13 | Aucune suppression, modification motivée | RLS, trigger d'audit, service mouvements            |
| RG-14 | Retard                                   | `v_situation_membre`, tick du 5                     |
| RG-15 | Dépenses à régler                        | `mouvement.date_limite`, `v_solde_apres_reglements` |
| RG-16 | Séances et loyers                        | `v_blocage_seances`, API séances                    |
| RG-17 | Billetterie                              | saisie de caisse                                    |

---

## RG-01 · Exercice

Année civile. La clôture verrouille l'année (plus aucune écriture datée de cette année) et reporte le solde en ouverture de l'année suivante.

> Exemple : au 31/12/2027, solde total 1 240,00 €. Après clôture, `exercice 2028.solde_ouverture = 1240.00` et toute saisie datée de 2027 est refusée avec le code `exercice_cloture`.

## RG-02 · Tarifs

Prix mensuels bruts par statut, avec une date d'effet : Membre 10 €, Bureau 15 €, CD 30 €, CD+ 50 €. L'échéance **fige** son montant à sa création : changer un prix ne modifie pas les mois passés.

> Exemple : le tarif Membre passe à 12 € au 01/09. L'échéance d'août reste à 10 €, celle de septembre est créée à 12 €.

## RG-03 · Frais Stripe (à confirmer)

Chaque paiement porte ses frais réels lus dans Stripe : brut, frais, net, affichés côte à côte. Question 3 du CDC : seulement affichés (option A) ou aussi enregistrés en dépense « Frais bancaires » (option B, choisie par la maquette de la Trésorerie).

> Exemple : cotisation de 10,00 €, frais 0,40 €. Paiement : brut 10,00, frais 0,40, net 9,60. Le solde du membre baisse de 10,00 € dans tous les cas.

## RG-04 · Solde et mois dus

Solde = total des échéances dues moins total payé. Le membre choisit les mois qu'il règle, **du plus ancien au plus récent**. La répartition par mois est **calculée** pour l'affichage ; le paiement garde sa date d'encaissement. Solde négatif = membre en avance.

> Exemple : Membre à 10 €, dû janvier, février, mars (30 €). Il paie 15 € le 03/03.
> Répartition calculée : janvier payé (10 €), février partiel (5 € payés, 5 € dus), mars dû (10 €). Solde : 15 €.
> Comptablement, la recette de 15 € est datée du 03/03.

## RG-05 · Début de cotisation

Une intégration validée dans l'Espace Membre ouvre le statut cotisant. Entrée du 1er au 15 : le mois est dû. À partir du 16 : la cotisation démarre le mois suivant. Le jour limite (15) est un paramètre.

> Exemple : intégration validée le 12 mars → première échéance mars. Le 20 mars → première échéance avril.

## RG-06 · Suspension

Un membre suspendu voit son statut cotisant clôturé le mois de la suspension, avec une alerte à la Trésorerie, qui peut corriger le mois. Sa dette reste due. Un abonnement Stripe en cours est arrêté.

> Exemple : suspendu le 10 mai, dû mars et avril. Plus d'échéance à partir de juin ; mai reste dû (modifiable par la Trésorerie) ; la dette de mars et avril reste.

## RG-07 · Rattachement des paiements

Ordre de reconnaissance du membre :

1. identifiant du membre porté par le lien commun complété (`client_reference_id`) ou par l'abonnement ;
2. adresse mail du payeur ;
3. sinon paiement « en attente », rattaché à la main avec suggestion du membre probable.

```mermaid
stateDiagram-v2
  [*] --> en_attente : webhook, membre non reconnu
  [*] --> rattache : webhook, membre reconnu
  en_attente --> rattache : la Trésorerie rattache
  rattache --> rembourse : remboursé au payeur
  rattache --> annule : erreur, doublon (avec motif)
  en_attente --> annule : erreur, doublon (avec motif)
```

## RG-08 · Moyens de paiement et porte-monnaie

Tout paiement passe par Stripe ; pas d'espèces. L'argent est suivi dans des porte-monnaie : solde Stripe, fonds détenus par la Trésorière, futur compte bancaire. Un transfert entre porte-monnaie n'est ni une recette ni une dépense.

> Exemple : versement Stripe de 200 € vers les fonds détenus. Deux lignes `transfert` (sortie Stripe 200, entrée fonds 200), solde total inchangé.

## RG-09 · Versements Stripe

Déclenchés à la main par la Trésorière dans Stripe. L'API les détecte par webhook (`payout.paid`) et crée le transfert de RG-08. Un échec (`payout.failed`) déclenche une alerte.

## RG-10 · Avances des membres

Une dépense payée par un membre est saisie par la Trésorière avec « payée par ». L'app crée une dette envers ce membre, soldée au remboursement.

```mermaid
stateDiagram-v2
  [*] --> a_rembourser : dépense « payée par » un membre
  a_rembourser --> rembourse : remboursement enregistré
  a_rembourser --> a_rembourser : alerte après X jours
```

> Exemple : Lilian paie 45 € de boissons. Dépense de 45 €, dette envers Lilian 45 €. L'argent disponible affiché tient compte des 45 € à rembourser.

## RG-11 · Justificatifs

Deux pièces possibles : la **facture** à la saisie, la **preuve de paiement** au règlement. Une dépense réglée en a au moins une, sauf les abonnements récurrents. Alerte si rien n'est joint après un délai paramétré.

## RG-12 · Commissions

Les commissions viennent de l'Espace Membre. Une dépense sans commission est classée « Général ».

## RG-13 · Aucune suppression, modification motivée

Aucune donnée financière n'est effacée : une erreur s'annule avec un motif et reste visible. Toute modification d'une opération exige un motif, écrit au journal avec l'avant et l'après. Un membre avec un historique financier est anonymisé, jamais supprimé.

```mermaid
stateDiagram-v2
  [*] --> prevue : dépense à régler
  [*] --> payee : saisie déjà réglée
  prevue --> payee : règlement (date, preuve)
  prevue --> prevue : modification (motif obligatoire)
  payee --> payee : modification (motif obligatoire)
  prevue --> annulee : annulation (motif)
  payee --> annulee : annulation (motif)
```

## RG-14 · Retard

Un mois non réglé au 5 du mois est en retard. La relance mail part ce jour-là.

> Exemple : le 05/03, un membre qui n'a pas payé mars passe « en retard » pour mars. Le 04/03, il ne l'était pas encore pour mars (mais il l'est pour février s'il le doit encore).

## RG-15 · Dépenses à régler

Une dépense peut être saisie « à régler » avec une date limite. Elle ne baisse pas le solde disponible tant qu'elle n'est pas réglée, mais elle compte dans le « solde après règlements ». Une date limite dépassée s'affiche en rouge.

> Exemple : solde disponible 500 €, loyer de 120 € à régler avant le 30. Solde disponible : 500 €. Solde après règlements : 380 €.

## RG-16 · Séances et loyers

Chaque séance génère le loyer de sa salle en dépense à régler. Tant qu'un loyer de salle **d'un mois précédent** reste impayé, aucune nouvelle séance ne peut être créée. Les autres dettes et le solde ne bloquent pas.

> Exemple : le loyer de février (120 €) n'est pas réglé. Le 2 mars, la création d'une séance en mars est refusée. Une fois le loyer de février réglé, la création est débloquée. Un loyer de mars impayé ne bloque pas les séances de mars.

## RG-17 · Billetterie

La billetterie ne passe pas par Stripe : la Trésorerie saisit la recette à la main (`type_recette = billetterie`). Le détail à saisir (événement, places, porte-monnaie) dépend de la question 6 du CDC v3.

---

## Cycle d'une échéance

```mermaid
stateDiagram-v2
  [*] --> due : créée le 1er du mois (RG-02, RG-05)
  due --> partielle : paiement couvrant une partie (RG-04)
  due --> payee : paiement couvrant tout
  partielle --> payee : paiement du reste
  due --> en_retard : le 5 du mois (RG-14)
  partielle --> en_retard : le 5 du mois
  en_retard --> payee : paiement
  due --> annulee : correction (motif)
```

L'état d'une échéance n'est pas stocké : il est **calculé** par `v_mois_dus` à partir des paiements et de la date du jour.

## Cycle d'un dossier de recouvrement

```mermaid
stateDiagram-v2
  [*] --> ouvert : le 29, membre toujours en retard
  ouvert --> ouvert : action notée (appel, message, promesse)
  ouvert --> regle : le membre est à jour (fermeture automatique)
  ouvert --> perte : décision de la Trésorerie (proposition à valider)
```
