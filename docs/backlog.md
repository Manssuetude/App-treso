# Backlog

Copie dans le dépôt du [backlog](https://docs.google.com/spreadsheets/d/17Mr1DpyethdSbmlubAPeMg8JUNzRJGg83x4wc6iRNFs/edit) au **13/12/2026** : la liste des tâches, leur ordre et leurs dépendances. Le **statut** de chaque tâche se suit dans GitHub Projects (un ticket `T-xxx` par tâche), pas ici. Les estimations et la synthèse par personne restent dans le Google Sheet.

Une tâche ne commence que quand ses dépendances sont terminées. Les références « CDC x.y » et « RG-xx » renvoient à [`besoin.md`](besoin.md) et [`regles-metier.md`](regles-metier.md).

```mermaid
flowchart LR
    L0["Lot 0 · socle"] --> L1["Lot 1 · cotisations et paiements<br/>visé janvier 2027"]
    L1 --> L2["Lot 2 · caisse, dépenses à régler, avances"]
    L2 --> L3["Lot 3 · séances et loyers, dépenses récurrentes"]
    L3 --> L4["Lot 4 · recouvrement, relances, rapports"]
    L4 --> L5["Lot 5 · événements, budget, analyses, clôture"]
```

## Lot 0 · Socle

| ID    | Tâche                                                                                                                     | Réf.         | Dépend de    | Qui      |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------ | -------- |
| T-001 | Environnement de test (base séparée de la prod) et Supabase local                                                         | CDC 8        |              | Bertha   |
| T-002 | Dépôt privé, lint, CI, déploiement Vercel en région Dublin (**fait le 13/12**)                                            | CDC 4        |              | Wilfried |
| T-105 | Documentation avant le code (**faite le 13/12**)                                                                          | CDC 4, 5     | T-002        | Wilfried |
| T-114 | Maquette cliquable des écrans du lot 1, validée par la Trésorière avant le code                                           | CDC 6.2, 6.3 |              | Yann     |
| T-113 | Corriger les failles majeures de l'audit RGPD de l'Espace Membre                                                          | CDC 9        |              | Wilfried |
| T-003 | Schéma `tresorerie`, migrations, rôle de lecture sur `public.users`, `public.commissions`, séances                        | CDC 4        | T-001, T-105 | Wilfried |
| T-004 | Tables socle : `exercice`, `habilitation`, `droit_module`, `parametre`, `notification`, `journal_audit` + trigger d'audit | RG-13        | T-003        | Wilfried |
| T-005 | Fonction de contrôle des droits par module et règles RLS                                                                  | CDC 3        | T-004        | Wilfried |
| T-006 | Connexion Google limitée à @manssuetude.com, habilitation, durée de session                                               | CDC 3        | T-004, T-101 | Wilfried |
| T-103 | API FastAPI : connexion Supabase, contrôle du jeton, déploiement                                                          | CDC 4        | T-003        | Wilfried |
| T-104 | Tick quotidien (cron Vercel) ; GitHub Actions pour les sauvegardes                                                        | CDC 4        | T-103        | Yann     |
| T-077 | Sauvegarde technique hebdomadaire de la base hors Supabase                                                                | CDC 6.13     | T-001        | Wilfried |
| T-007 | Structure de l'app : navigation selon les droits, cloche, thème clair et sombre, mobile                                   | CDC 8        | T-002, T-114 | Yann     |
| T-008 | Écran Accès : grille personnes × modules                                                                                  | CDC 3        | T-005, T-007 | Yann     |
| T-009 | Écran Paramètres (jour limite, dates 5, 25 et 29, modèles mail et WhatsApp, seuils)                                       | CDC 6.15     | T-004, T-007 | Yann     |
| T-010 | Envoi de mails via Google Workspace, modèles HTML                                                                         | CDC 6.14     | T-003        | Wilfried |
| T-011 | Notifications : cloche, lu / non lu, mail immédiat ou récapitulatif                                                       | CDC 6.14     | T-010        | Yann     |

## Lot 1 · Contributions et paiements

| ID    | Tâche                                                                                     | Réf.         | Dépend de                  | Qui        |
| ----- | ----------------------------------------------------------------------------------------- | ------------ | -------------------------- | ---------- |
| T-020 | Tables `grille_tarifaire`, `statut_cotisant`, `echeance`, `paiement`, `compte_tresorerie` | RG-02, RG-04 | T-005, T-077, T-113        | Wilfried   |
| T-021 | Vue `v_situation_membre` et lecture par l'Espace Membre                                   | RG-04        | T-020                      | Wilfried   |
| T-116 | Vues `v_mois_dus` (retard dès le 5) et `v_historique_cotisations`                         | RG-04, RG-14 | T-021                      | Wilfried   |
| T-022 | Échéances créées le 1er de chaque mois                                                    | RG-05        | T-020                      | Wilfried   |
| T-023 | Ouverture du statut cotisant à la validation d'une intégration                            | RG-05        | T-020, T-100               | Wilfried   |
| T-024 | Clôture du statut cotisant à la suspension, avec alerte                                   | RG-06        | T-020, T-011               | Wilfried   |
| T-025 | Webhook Stripe des paiements : brut, frais réels, net, anti-doublon                       | RG-03        | T-020                      | Wilfried   |
| T-026 | Rattachement : identifiant, puis mail, puis attente avec suggestion                       | RG-07        | T-025                      | Wilfried   |
| T-027 | Lien Stripe commun complété (identifiant, mail, montant des mois choisis)                 | RG-07        | T-020                      | Wilfried   |
| T-115 | Abonnements Stripe : liens par statut, webhooks, arrêt à la suspension                    | RG-06, RG-07 | T-025                      | Wilfried   |
| T-028 | Liste des contributions : attendu, payé, reste dû, filtres, états                         | CDC 6.2      | T-021, T-007, T-114        | Yann       |
| T-029 | Grille membres × mois en couleurs                                                         | CDC 6.2      | T-021, T-114               | Yann       |
| T-030 | Fiche membre : historique complet, statuts, échéances, relances, abonnement               | CDC 6.2      | T-021, T-114               | Yann       |
| T-031 | Écran Paiements : liste, paiements en attente, rattachement en un clic                    | CDC 6.3      | T-026, T-114               | Yann       |
| T-032 | Grille tarifaire dans Paramètres                                                          | RG-02        | T-009, T-020               | Yann       |
| T-033 | Export Excel des contributions et des paiements                                           | CDC 6.2      | T-028                      | Yann       |
| T-034 | Reprise : noms Sheet / Espace Membre, statuts, dettes au 31/12, historique                | CDC 10       | T-020                      | Wilfried   |
| T-035 | Recette du lot 1 avec la Trésorerie et contrôle de la reprise                             | CDC 10       | T-028, T-031, T-034, T-116 | Trésorerie |

## Lot 2 · Caisse, dépenses à régler, avances

| ID    | Tâche                                                                                       | Réf.         | Dépend de                  | Qui        |
| ----- | ------------------------------------------------------------------------------------------- | ------------ | -------------------------- | ---------- |
| T-040 | Tables `mouvement`, `nature`, `avance_membre` ; vues `v_solde_compte`, `v_avances_en_cours` | RG-08, RG-10 | T-020                      | Wilfried   |
| T-041 | Paiements branchés sur la caisse, frais Stripe affichés à côté                              | RG-03        | T-025, T-040               | Wilfried   |
| T-042 | Versements Stripe : transfert vers les fonds détenus, alerte si échec                       | RG-09        | T-040                      | Wilfried   |
| T-043 | Vérification nocturne du solde Stripe                                                       | CDC 6.4      | T-042                      | Wilfried   |
| T-044 | Stockage privé des justificatifs (liens signés)                                             | RG-11        | T-040                      | Yann       |
| T-045 | Saisie mobile d'une dépense ou d'une recette (billetterie comprise)                         | CDC 6.4      | T-044                      | Yann       |
| T-046 | Journal de caisse, soldes par porte-monnaie, transferts                                     | CDC 6.4      | T-040                      | Yann       |
| T-047 | Avances : « payée par », remboursements en attente                                          | RG-10        | T-045                      | Yann       |
| T-117 | Dépenses à régler : date limite, règlement avec preuve, solde après règlements              | RG-11, RG-15 | T-045                      | Yann       |
| T-118 | Modification d'une opération avec motif obligatoire                                         | RG-13        | T-040                      | Wilfried   |
| T-048 | Contrôle mensuel des fonds détenus, aide au transfert                                       | CDC 6.4      | T-042                      | Wilfried   |
| T-049 | Alertes justificatif manquant et avance non remboursée                                      | RG-11        | T-011, T-045               | Yann       |
| T-050 | Catégories et sous-catégories dans Paramètres                                               | CDC 6.15     | T-040                      | Yann       |
| T-051 | Reprise : soldes d'ouverture et historique du flux de trésorerie 2026                       | CDC 10       | T-040                      | Wilfried   |
| T-052 | Recette du lot 2                                                                            |              | T-045, T-046, T-047, T-117 | Trésorerie |

## Lot 3 · Séances et loyers, dépenses récurrentes

| ID    | Tâche                                                           | Réf.    | Dépend de           | Qui        |
| ----- | --------------------------------------------------------------- | ------- | ------------------- | ---------- |
| T-060 | Table `depense_recurrente`                                      | CDC 6.6 | T-040               | Wilfried   |
| T-061 | Lignes à régler le 1er, alertes impayé et abonnement à échéance | CDC 6.6 | T-060, T-011        | Yann       |
| T-062 | Onglet Dépenses récurrentes                                     | CDC 6.6 | T-060               | Yann       |
| T-063 | Dépenses par commission                                         | RG-12   | T-046               | Yann       |
| T-119 | Loyers des séances (API) et vue `v_blocage_seances`             | RG-16   | T-117               | Wilfried   |
| T-120 | Écran Séances et loyers, bouton « Régler le loyer »             | CDC 6.5 | T-119               | Yann       |
| T-064 | Recette du lot 3                                                |         | T-062, T-063, T-120 | Trésorerie |

## Lot 4 · Recouvrement, relances, rapports

| ID    | Tâche                                                                              | Réf.     | Dépend de           | Qui        |
| ----- | ---------------------------------------------------------------------------------- | -------- | ------------------- | ---------- |
| T-070 | Tables `dossier_recouvrement`, `action_recouvrement`, `relance`, `rapport_mensuel` | CDC 6.8  | T-021               | Wilfried   |
| T-071 | Relance mail automatique le 5                                                      | CDC 6.8  | T-070, T-010, T-027 | Yann       |
| T-121 | Relance WhatsApp à partir du 25 (bouton, message prérempli)                        | CDC 6.8  | T-070, T-116        | Yann       |
| T-072 | Le 29 : mail à la Trésorière, ouverture et attribution des dossiers                | CDC 6.8  | T-070               | Wilfried   |
| T-073 | Fermeture automatique des dossiers                                                 | CDC 6.8  | T-072               | Wilfried   |
| T-074 | Écran Recouvrement                                                                 | CDC 6.8  | T-072               | Yann       |
| T-075 | Rapport mensuel : mail HTML, PDF, page en ligne                                    | CDC 6.12 | T-046, T-010        | Yann       |
| T-076 | Export de sauvegarde mensuel vers le dossier restreint                             | CDC 6.13 | T-075               | Wilfried   |
| T-078 | Recette du lot 4                                                                   |          | T-074, T-075        | Trésorerie |

## Lot 5 · Événements, budget, analyses, clôture

| ID    | Tâche                                                                        | Réf.     | Dépend de    | Qui        |
| ----- | ---------------------------------------------------------------------------- | -------- | ------------ | ---------- |
| T-080 | Tables `evenement`, `tiers`, `financement`, `budget_ligne`, `demande_budget` | CDC 6.9  | T-040        | Wilfried   |
| T-081 | Lien Stripe étiqueté pour les dons, création des tiers                       | CDC 6.9  | T-080, T-025 | Wilfried   |
| T-082 | Suivi des événements selon la réponse de Ken (question 4)                    | CDC 6.9  | T-081        | Yann       |
| T-083 | Tiers et financements, rappel de justification                               | CDC 6.9  | T-080        | Yann       |
| T-084 | Budget annuel : prévu, dépensé, reste, alerte à 80 %                         | CDC 6.10 | T-080        | Yann       |
| T-085 | Demandes de budget des commissions                                           | CDC 6.10 | T-080        | Yann       |
| T-086 | Trésorerie prévisionnelle sur une fenêtre choisie                            | CDC 6.10 | T-062, T-084 | Wilfried   |
| T-087 | Tableau de bord : chiffres clés, dépenses à régler, bandeaux d'alerte        | CDC 6.1  | T-046        | Yann       |
| T-088 | Onglet Analyses                                                              | CDC 6.11 | T-084        | Yann       |
| T-097 | Clôture d'exercice et report du solde (avant le 31/12/2027)                  | RG-01    | T-046        | Wilfried   |
| T-089 | Recette du lot 5                                                             |          | T-082, T-088 | Trésorerie |

## Hors de l'app

| ID    | Tâche                                                                                                                                           | Qui                  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| T-100 | Espace Membre : page « Ma cotisation », historique, avertissement de retard, blocage des séances et envoi du loyer, validation des intégrations | Équipe Espace Membre |
| T-101 | Validation en deux étapes obligatoire dans la console Google Workspace                                                                          | Admin Workspace      |
| T-102 | Commissions Bureau et Trésorerie (fermées)                                                                                                      | Équipe Espace Membre |

## Idées (hors périmètre, ne pas développer)

T-090 et T-091 simulateur budgétaire · T-092 à T-094 prévisions statistiques et ML · T-095 assistant en langage naturel · T-096 rapport d'AG en un clic. À rediscuter après le lot 5.
