# Modèle de données

> Tables du schéma `tresorerie`, regroupées par module, avec leurs liens. La référence colonne par colonne reste le [dictionnaire de données](https://docs.google.com/spreadsheets/d/1YnmUODBs94OPPJMBIdjaejYnPjN5_oM7EXnJ-PG3Epg/edit) ; ce document montre la structure d'ensemble.

---

## 1. Conventions

| Sujet         | Règle                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------ |
| Schéma        | Tout dans `tresorerie`. `public` (Espace Membre) est lu, jamais modifié.                   |
| Identifiants  | `uuid` (`gen_random_uuid()`), sauf `exercice` (année) et `journal_audit` (auto-incrément). |
| Montants      | `numeric(12,2)`, toujours positifs ; le sens est dans `sens` ou `type`.                    |
| Mois          | Date du 1er du mois, imposée par une contrainte.                                           |
| Dates         | `timestamptz` pour un instant, `date` pour un jour. Affichage en heure de Paris.           |
| Suppression   | Aucune sur les tables financières : `est_annule` + motif.                                  |
| Sécurité      | RLS sur chaque table, règles par module via `droit_module`, trigger d'audit.               |
| Données perso | Signalées dans le dictionnaire (colonne « Donnée perso »), anonymisées sur demande.        |

Dans les schémas ci-dessous, `users` et `commissions` sont les tables `public` de l'Espace Membre.

---

## 2. Socle (lot 0)

```mermaid
erDiagram
  users ||--o| habilitation : "a accès"
  users ||--o{ droit_module : "a des droits"
  users ||--o{ notification : "reçoit"
  users ||--o{ journal_audit : "agit"
  exercice ||--o{ echeance : "contient"

  habilitation {
    uuid id PK
    uuid user_id FK
    text email_workspace
    boolean est_admin
    boolean est_active
  }
  droit_module {
    uuid id PK
    uuid user_id FK
    module_t module
    niveau_droit_t niveau "aucun, lecture, modification"
  }
  parametre {
    text cle PK
    jsonb valeur
  }
  exercice {
    int annee PK
    numeric solde_ouverture
    boolean est_cloture
  }
  notification {
    uuid id PK
    uuid destinataire_id FK
    type_notification_t type
    boolean est_lue
  }
  journal_audit {
    bigint id PK
    timestamptz horodatage
    text action
    text table_cible
    jsonb avant
    jsonb apres
    text motif "CDC v3"
  }
```

**À retenir** : `habilitation` dit qui peut entrer, `droit_module` ce qu'il peut faire dans chaque module. Le journal d'audit est alimenté par un trigger : aucun code n'a besoin d'y penser, et il garde le motif de chaque modification.

---

## 3. Contributions et paiements (lot 1)

```mermaid
erDiagram
  users ||--o{ statut_cotisant : "a des statuts"
  users ||--o{ echeance : "doit"
  users ||--o{ paiement : "paie"
  users ||--o{ abonnement : "souscrit"
  grille_tarifaire ||--o{ echeance : "fixe le montant"
  compte_tresorerie ||--o{ paiement : "reçoit"
  abonnement ||--o{ paiement : "génère"

  grille_tarifaire {
    uuid id PK
    statut_cotisant_t statut_cotisant
    numeric montant_brut
    date valable_du
    date valable_au
  }
  statut_cotisant {
    uuid id PK
    uuid user_id FK
    statut_cotisant_t statut
    date du
    date au
    motif_fin_statut_t motif_fin
  }
  echeance {
    uuid id PK
    uuid user_id FK
    int exercice FK
    date mois "1er du mois"
    numeric montant_du "figé à la création"
    boolean est_annulee
  }
  paiement {
    uuid id PK
    uuid user_id FK
    uuid compte_id FK
    uuid abonnement_id FK "CDC v3"
    type_recette_t type_recette
    statut_paiement_t statut
    methode_rattachement_t methode_rattachement
    text ref_externe "identifiant Stripe, unique"
    numeric montant_brut
    numeric frais
    numeric montant_net
    date date_paiement
  }
  abonnement {
    uuid id PK "CDC v3"
    uuid user_id FK
    text stripe_subscription_id
    text stripe_customer_id
    text statut
    date debut
    date fin
  }
  compte_tresorerie {
    uuid id PK
    type_compte_t type "stripe, fonds_tresoriere, banque"
    text libelle
    numeric solde_ouverture
  }
```

**À retenir** : une `echeance` fige le montant dû d'un mois à sa création ; un `paiement` garde sa date d'encaissement. Rien ne relie directement l'un à l'autre : la répartition est calculée par les vues.

**Vues du lot 1**

| Vue                                 | Donne                                                                 | Lue par            |
| ----------------------------------- | --------------------------------------------------------------------- | ------------------ |
| `v_situation_membre`                | Dû, payé, solde, état (à jour, en retard, en avance, inactif)         | web, Espace Membre |
| `v_mois_dus` (CDC v3)               | Mois restant dus, du plus ancien au plus récent, avec montant restant | web, Espace Membre |
| `v_historique_cotisations` (CDC v3) | Paiements du membre : date, mois couverts (calculés), montant, reçu   | web, Espace Membre |

La répartition d'un paiement sur des mois est **calculée** dans `v_mois_dus` et `v_historique_cotisations` : il n'existe pas de table d'affectation (voir [décision 0003](decisions/0003-pas-de-table-affectation.md)).

---

## 4. Caisse, porte-monnaie et avances (lot 2)

```mermaid
erDiagram
  compte_tresorerie ||--o{ mouvement : "porte"
  nature ||--o{ mouvement : "classe"
  nature ||--o{ nature : "sous-catégorie"
  commissions ||--o{ mouvement : "concerne"
  paiement ||--o| mouvement : "devient recette"
  mouvement ||--o| avance_membre : "avancée par"
  users ||--o{ avance_membre : "a avancé"

  mouvement {
    uuid id PK
    int exercice FK
    origine_mouvement_t origine
    type_mouvement_t type "recette, depense, transfert"
    statut_mouvement_t statut "prevue, payee"
    uuid compte_id FK
    uuid transfert_id "relie les 2 lignes d'un transfert"
    date date_operation
    date mois_rattachement
    numeric montant
    uuid nature_id FK
    uuid commission_id FK
    uuid seance_id "CDC v3"
    date date_limite "CDC v3"
    date regle_le "CDC v3"
    text justificatif_path "facture"
    text preuve_paiement_path "CDC v3"
    boolean est_annule
    text motif_annulation
  }
  nature {
    uuid id PK
    uuid parent_id FK
    text libelle
    sens_t sens
  }
  avance_membre {
    uuid id PK
    uuid user_id FK
    uuid mouvement_id FK
    numeric montant
    statut_avance_t statut
    uuid remboursement_mouvement_id FK
  }
```

**À retenir** : tout l'argent qui bouge est une ligne de `mouvement`. Une dépense « à régler » a une date limite et passe à « payée » au règlement ; un transfert, ce sont deux lignes reliées par `transfert_id`.

**Vues du lot 2** : `v_solde_compte` (solde par porte-monnaie), `v_solde_apres_reglements` (solde moins les dépenses à régler, CDC v3), `v_avances_en_cours`.

---

## 5. Séances, dépenses récurrentes (lot 3)

```mermaid
erDiagram
  depense_recurrente ||--o{ mouvement : "génère chaque mois"
  nature ||--o{ depense_recurrente : "classe"
  commissions ||--o{ depense_recurrente : "concerne"
  seances ||--o| mouvement : "loyer de salle"

  depense_recurrente {
    uuid id PK
    text libelle
    numeric montant
    frequence_t frequence
    int jour_echeance
    date date_debut
    date date_fin
  }
```

**À retenir** : le loyer d'une séance est un `mouvement` comme les autres, simplement relié à la séance. C'est ce lien qui permet à `v_blocage_seances` de trouver un loyer impayé.

**Vue du lot 3** : `v_blocage_seances` (CDC v3) renvoie le loyer de salle impayé le plus ancien d'un mois précédent, s'il existe. L'Espace Membre la consulte avant de créer une séance (RG-16).

---

## 6. Recouvrement, relances, rapports (lot 4)

```mermaid
erDiagram
  users ||--o{ dossier_recouvrement : "fait l'objet de"
  users ||--o{ dossier_recouvrement : "est responsable de"
  dossier_recouvrement ||--o{ action_recouvrement : "suivi"
  dossier_recouvrement ||--o{ relance : "contient"
  users ||--o{ relance : "reçoit"
  exercice ||--o{ rapport_mensuel : "contient"

  dossier_recouvrement {
    uuid id PK
    uuid user_id FK
    uuid responsable_id FK
    date ouvert_le
    numeric montant_ouverture
    statut_dossier_t statut
    mode_attribution_t mode_attribution
  }
  action_recouvrement {
    uuid id PK
    uuid dossier_id FK
    type_action_t type
    text note
    date date_promesse
  }
  relance {
    uuid id PK
    uuid user_id FK
    uuid dossier_id FK
    type_relance_t type "automatique, manuelle"
    text canal "mail, whatsapp (CDC v3)"
    numeric montant_reclame
    statut_envoi_t statut_envoi
  }
  rapport_mensuel {
    uuid id PK
    date mois
    text pdf_path
    text export_path
    boolean sauvegarde_ok
  }
```

**À retenir** : un dossier s'ouvre le 29 pour un membre toujours en retard et se ferme seul quand il est à jour. Chaque relance, mail ou WhatsApp, est gardée avec son canal.

---

## 7. Événements, financements, budget (lot 5)

```mermaid
erDiagram
  evenement ||--o{ mouvement : "étiquette"
  tiers ||--o{ financement : "accorde"
  tiers ||--o{ paiement : "verse"
  evenement ||--o{ financement : "finance"
  nature ||--o{ budget_ligne : "budgète"
  commissions ||--o{ budget_ligne : "budgète"
  commissions ||--o{ demande_budget : "demande"

  evenement {
    uuid id PK
    text nom
    date date_debut
    statut_evenement_t statut
    numeric budget_depenses
    numeric budget_recettes
  }
  tiers {
    uuid id PK
    type_tiers_t type
    text nom
  }
  financement {
    uuid id PK
    uuid tiers_id FK
    numeric montant_accorde
    statut_financement_t statut
    date date_limite_justification
  }
  budget_ligne {
    uuid id PK
    int exercice FK
    date mois
    numeric montant
  }
  demande_budget {
    uuid id PK
    uuid commission_id FK
    numeric montant_total
    statut_demande_t statut
  }
```

**À retenir** : ces tables ne seront créées qu'au lot 5, et leur forme dépend de la réponse de Ken sur le suivi des événements.

Le niveau de suivi des événements dépend de la question 4 du CDC v3. La billetterie, hors Stripe, est une recette saisie à la main (`type_recette = billetterie`).

---

## 8. Hors périmètre

Les tables `simulation`, `simulation_ligne` et `prediction` du dictionnaire correspondent aux idées sorties du périmètre (simulateur, prévisions). Elles ne sont pas créées.

---

## 9. Écarts entre le dictionnaire et le CDC v3

Le dictionnaire (version 3 du 4 décembre) ne contient pas encore les éléments suivants, décidés le 13 décembre. Ils sont marqués « CDC v3 » dans les schémas ci-dessus et seront ajoutés au dictionnaire avant leur migration.

| Élément                                                                                        | Table                    | Règle               |
| ---------------------------------------------------------------------------------------------- | ------------------------ | ------------------- |
| `date_limite`, `regle_le`                                                                      | `mouvement`              | RG-15               |
| `preuve_paiement_path`                                                                         | `mouvement`              | RG-11               |
| `seance_id`                                                                                    | `mouvement`              | RG-16               |
| `motif`                                                                                        | `journal_audit`          | RG-13               |
| Table `abonnement`, `paiement.abonnement_id`                                                   | `abonnement`, `paiement` | RG-07               |
| `canal` (mail, WhatsApp)                                                                       | `relance`                | CDC 6.8             |
| Vues `v_mois_dus`, `v_historique_cotisations`, `v_blocage_seances`, `v_solde_apres_reglements` | vues                     | RG-04, RG-15, RG-16 |
| Retour de `billetterie` dans `type_recette_t` (retirée le 4 décembre)                          | types énumérés           | RG-17               |
