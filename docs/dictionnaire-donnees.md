# Dictionnaire de données

Copie dans le dépôt du [dictionnaire de données](https://docs.google.com/spreadsheets/d/1YnmUODBs94OPPJMBIdjaejYnPjN5_oM7EXnJ-PG3Epg/edit), au **13/12/2026**, pour qu'une personne ou une IA qui lit le dépôt ait toutes les colonnes sans accès au Drive. Les ajouts décidés dans le CDC v3 ne sont pas encore dedans : ils sont listés dans [`modele-donnees.md`](modele-donnees.md#9-écarts-entre-le-dictionnaire-et-le-cdc-v3) et s'appliquent **en plus** de ce fichier.

**Règle :** toute migration qui change une table met à jour, dans la même PR, ce fichier et le Google Sheet. En cas d'écart, ce fichier et les migrations du dépôt font foi.

Tables marquées **idée** : hors périmètre, à ne pas créer (voir [`decisions/0006-perimetre-reduit.md`](decisions/0006-perimetre-reduit.md)).

## Sommaire

| Table                                           | Module                     | Lot  | Colonnes |
| ----------------------------------------------- | -------------------------- | ---- | -------- |
| [`exercice`](#exercice)                         | Socle                      | 0    | 8        |
| [`habilitation`](#habilitation)                 | Socle                      | 0    | 10       |
| [`droit_module`](#droit_module)                 | Socle                      | 0    | 7        |
| [`parametre`](#parametre)                       | Socle                      | 0    | 5        |
| [`notification`](#notification)                 | Socle                      | 0    | 12       |
| [`journal_audit`](#journal_audit)               | Socle                      | 0    | 10       |
| [`grille_tarifaire`](#grille_tarifaire)         | Cotisations                | 1    | 9        |
| [`statut_cotisant`](#statut_cotisant)           | Cotisations                | 1    | 10       |
| [`echeance`](#echeance)                         | Cotisations                | 1    | 12       |
| [`paiement`](#paiement)                         | Cotisations                | 1    | 25       |
| [`compte_tresorerie`](#compte_tresorerie)       | Caisse                     | 1    | 8        |
| [`mouvement`](#mouvement)                       | Caisse                     | 2    | 27       |
| [`nature`](#nature)                             | Caisse                     | 2    | 9        |
| [`avance_membre`](#avance_membre)               | Caisse                     | 2    | 10       |
| [`depense_recurrente`](#depense_recurrente)     | Caisse                     | 3    | 15       |
| [`dossier_recouvrement`](#dossier_recouvrement) | Recouvrement               | 4    | 10       |
| [`action_recouvrement`](#action_recouvrement)   | Recouvrement               | 4    | 8        |
| [`relance`](#relance)                           | Recouvrement               | 4    | 12       |
| [`rapport_mensuel`](#rapport_mensuel)           | Recouvrement               | 4    | 11       |
| [`evenement`](#evenement)                       | Événements et financements | 5    | 13       |
| [`tiers`](#tiers)                               | Événements et financements | 5    | 12       |
| [`financement`](#financement)                   | Événements et financements | 5    | 15       |
| [`budget_ligne`](#budget_ligne)                 | Budget                     | 5    | 13       |
| [`demande_budget`](#demande_budget)             | Budget                     | 5    | 16       |
| [`simulation`](#simulation)                     | Budget                     | idée | 13       |
| [`simulation_ligne`](#simulation_ligne)         | Budget                     | idée | 15       |
| [`prediction`](#prediction)                     | Analyses                   | idée | 10       |

## exercice

_Module Socle · lot 0_

| Colonne           | Type          | Obligatoire | Défaut | Contraintes                            | Référence       | Description                                                     | Perso |
| ----------------- | ------------- | ----------- | ------ | -------------------------------------- | --------------- | --------------------------------------------------------------- | ----- |
| `annee`           | integer       | Oui         |        | PK ; CHECK annee BETWEEN 2026 AND 2100 |                 | Année civile de l'exercice                                      | Non   |
| `solde_ouverture` | numeric(12,2) | Oui         | 0      |                                        |                 | Solde de caisse au 1er janvier, repris de la clôture précédente | Non   |
| `est_cloture`     | boolean       | Oui         | false  |                                        |                 | Exercice verrouillé : plus aucune écriture possible             | Non   |
| `cloture_le`      | timestamptz   | Non         |        |                                        |                 | Date de clôture                                                 | Non   |
| `cloture_par`     | uuid          | Non         |        | FK, ON DELETE RESTRICT                 | public.users.id | Personne qui a clôturé                                          | Non   |
| `commentaire`     | text          | Non         |        |                                        |                 | Remarques sur l'exercice                                        | Non   |
| `created_at`      | timestamptz   | Oui         | now()  |                                        |                 | Date de création de la ligne                                    | Non   |
| `updated_at`      | timestamptz   | Oui         | now()  | Mis à jour par trigger                 |                 | Date de dernière modification                                   | Non   |

## habilitation

_Module Socle · lot 0_

| Colonne              | Type        | Obligatoire | Défaut            | Contraintes                                    | Référence       | Description                                                              | Perso |
| -------------------- | ----------- | ----------- | ----------------- | ---------------------------------------------- | --------------- | ------------------------------------------------------------------------ | ----- |
| `id`                 | uuid        | Oui         | gen_random_uuid() | PK                                             |                 | Identifiant                                                              | Non   |
| `user_id`            | uuid        | Oui         |                   | FK, ON DELETE RESTRICT ; UNIQUE                | public.users.id | Fiche membre de la personne                                              | Non   |
| `email_workspace`    | text        | Oui         |                   | UNIQUE ; CHECK se termine par @manssuetude.com |                 | Compte Google utilisé pour se connecter                                  | Oui   |
| `est_admin`          | boolean     | Oui         | false             |                                                |                 | Administrateur : gère les droits, Stripe et les paramètres sensibles     | Non   |
| `est_active`         | boolean     | Oui         | true              |                                                |                 | Accès ouvert                                                             | Non   |
| `accorde_par`        | uuid        | Non         |                   | FK                                             | public.users.id | Personne qui a ouvert l'accès ; vide si synchronisé depuis la commission | Non   |
| `revoque_le`         | timestamptz | Non         |                   |                                                |                 | Date de fermeture de l'accès                                             | Non   |
| `derniere_connexion` | timestamptz | Non         |                   |                                                |                 | Dernière connexion à l'app                                               | Non   |
| `created_at`         | timestamptz | Oui         | now()             |                                                |                 | Date de création de la ligne                                             | Non   |
| `updated_at`         | timestamptz | Oui         | now()             | Mis à jour par trigger                         |                 | Date de dernière modification                                            | Non   |

## droit_module

_Module Socle · lot 0_

| Colonne      | Type           | Obligatoire | Défaut            | Contraintes                   | Référence       | Description                                                 | Perso |
| ------------ | -------------- | ----------- | ----------------- | ----------------------------- | --------------- | ----------------------------------------------------------- | ----- |
| `id`         | uuid           | Oui         | gen_random_uuid() | PK                            |                 | Identifiant                                                 | Non   |
| `user_id`    | uuid           | Oui         |                   | FK ; UNIQUE (user_id, module) | public.users.id | Personne                                                    | Non   |
| `module`     | module_t       | Oui         |                   |                               |                 | Module de l'app                                             | Non   |
| `niveau`     | niveau_droit_t | Oui         | 'aucun'           |                               |                 | Niveau d'accès                                              | Non   |
| `created_at` | timestamptz    | Oui         | now()             |                               |                 | Date de création de la ligne                                | Non   |
| `updated_at` | timestamptz    | Oui         | now()             | Mis à jour par trigger        |                 | Date de dernière modification                               | Non   |
| `created_by` | uuid           | Non         |                   | FK, ON DELETE RESTRICT        | public.users.id | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## parametre

_Module Socle · lot 0_

| Colonne       | Type        | Obligatoire | Défaut | Contraintes | Référence       | Description                          | Perso |
| ------------- | ----------- | ----------- | ------ | ----------- | --------------- | ------------------------------------ | ----- |
| `cle`         | text        | Oui         |        | PK          |                 | Nom du réglage                       | Non   |
| `valeur`      | jsonb       | Oui         |        |             |                 | Valeur                               | Non   |
| `description` | text        | Non         |        |             |                 | Explication affichée dans Paramètres | Non   |
| `modifie_par` | uuid        | Non         |        | FK          | public.users.id | Dernière personne à l'avoir changé   | Non   |
| `modifie_le`  | timestamptz | Oui         | now()  |             |                 | Date du dernier changement           | Non   |

## notification

_Module Socle · lot 0_

| Colonne           | Type                | Obligatoire | Défaut            | Contraintes           | Référence       | Description                                      | Perso |
| ----------------- | ------------------- | ----------- | ----------------- | --------------------- | --------------- | ------------------------------------------------ | ----- |
| `id`              | uuid                | Oui         | gen_random_uuid() | PK                    |                 | Identifiant                                      | Non   |
| `destinataire_id` | uuid                | Oui         |                   | FK, ON DELETE CASCADE | public.users.id | Personne qui reçoit l'alerte                     | Non   |
| `type`            | type_notification_t | Oui         |                   |                       |                 | Type d'alerte                                    | Non   |
| `titre`           | text                | Oui         |                   |                       |                 | Titre affiché sous la cloche                     | Non   |
| `message`         | text                | Non         |                   |                       |                 | Détail                                           | Non   |
| `lien`            | text                | Non         |                   |                       |                 | Écran de l'app à ouvrir                          | Non   |
| `objet_id`        | uuid                | Non         |                   |                       |                 | Ligne concernée (paiement, membre…)              | Non   |
| `mode_mail`       | mode_mail_t         | Oui         |                   |                       |                 | Mail immédiat ou dans le récapitulatif quotidien | Non   |
| `est_lue`         | boolean             | Oui         | false             |                       |                 | Lue dans l'app                                   | Non   |
| `lue_le`          | timestamptz         | Non         |                   |                       |                 | Date de lecture                                  | Non   |
| `mail_envoye_le`  | timestamptz         | Non         |                   |                       |                 | Date d'envoi du mail ; vide si pas encore envoyé | Non   |
| `created_at`      | timestamptz         | Oui         | now()             |                       |                 | Date de création de la ligne                     | Non   |

## journal_audit

_Module Socle · lot 0_

| Colonne       | Type           | Obligatoire | Défaut   | Contraintes | Référence       | Description                          | Perso |
| ------------- | -------------- | ----------- | -------- | ----------- | --------------- | ------------------------------------ | ----- |
| `id`          | bigint         | Oui         | identity | PK          |                 | Numéro d'ordre                       | Non   |
| `horodatage`  | timestamptz    | Oui         | now()    |             |                 | Moment de l'action                   | Non   |
| `acteur_type` | acteur_t       | Oui         |          |             |                 | Qui a agi                            | Non   |
| `user_id`     | uuid           | Non         |          | FK          | public.users.id | Personne ; vide si action du système | Non   |
| `action`      | action_audit_t | Oui         |          |             |                 | Type d'action                        | Non   |
| `table_cible` | text           | Non         |          |             |                 | Table modifiée                       | Non   |
| `ligne_id`    | text           | Non         |          |             |                 | Identifiant de la ligne modifiée     | Non   |
| `avant`       | jsonb          | Non         |          |             |                 | Valeurs avant modification           | Oui   |
| `apres`       | jsonb          | Non         |          |             |                 | Valeurs après modification           | Oui   |
| `contexte`    | text           | Non         |          |             |                 | Précision (écran, motif)             | Non   |

## grille_tarifaire

_Module Cotisations · lot 1_

| Colonne           | Type              | Obligatoire | Défaut            | Contraintes                                                    | Référence       | Description                                                 | Perso |
| ----------------- | ----------------- | ----------- | ----------------- | -------------------------------------------------------------- | --------------- | ----------------------------------------------------------- | ----- |
| `id`              | uuid              | Oui         | gen_random_uuid() | PK                                                             |                 | Identifiant                                                 | Non   |
| `statut_cotisant` | statut_cotisant_t | Oui         |                   | EXCLUDE : pas de chevauchement de périodes pour un même statut |                 | Statut auquel s'applique le prix                            | Non   |
| `montant_brut`    | numeric(12,2)     | Oui         |                   | CHECK > 0                                                      |                 | Prix mensuel payé par le membre, frais Stripe compris       | Non   |
| `valable_du`      | date              | Oui         |                   | CHECK 1er du mois                                              |                 | Premier mois d'application                                  | Non   |
| `valable_au`      | date              | Non         |                   | CHECK >= valable_du                                            |                 | Dernier jour d'application ; vide = tarif en vigueur        | Non   |
| `libelle`         | text              | Non         |                   |                                                                |                 | Nom affiché                                                 | Non   |
| `created_at`      | timestamptz       | Oui         | now()             |                                                                |                 | Date de création de la ligne                                | Non   |
| `updated_at`      | timestamptz       | Oui         | now()             | Mis à jour par trigger                                         |                 | Date de dernière modification                               | Non   |
| `created_by`      | uuid              | Non         |                   | FK, ON DELETE RESTRICT                                         | public.users.id | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## statut_cotisant

_Module Cotisations · lot 1_

| Colonne        | Type               | Obligatoire | Défaut            | Contraintes                                                                             | Référence       | Description                                                                                 | Perso |
| -------------- | ------------------ | ----------- | ----------------- | --------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------- | ----- |
| `id`           | uuid               | Oui         | gen_random_uuid() | PK                                                                                      |                 | Identifiant                                                                                 | Non   |
| `user_id`      | uuid               | Oui         |                   | FK, ON DELETE RESTRICT ; EXCLUDE : pas de chevauchement de périodes pour un même membre | public.users.id | Membre concerné                                                                             | Non   |
| `statut`       | statut_cotisant_t  | Oui         |                   |                                                                                         |                 | Statut cotisant sur la période                                                              | Non   |
| `du`           | date               | Oui         |                   | CHECK 1er du mois                                                                       |                 | Premier mois de la période                                                                  | Non   |
| `au`           | date               | Non         |                   | CHECK >= du                                                                             |                 | Dernier jour de la période ; vide = en cours                                                | Non   |
| `motif_fin`    | motif_fin_statut_t | Non         |                   | Obligatoire si au est rempli                                                            |                 | Raison de la fin de période                                                                 | Non   |
| `cloture_auto` | boolean            | Oui         | false             |                                                                                         |                 | Vrai si la période a été fermée automatiquement suite à une suspension dans l'Espace Membre | Non   |
| `created_at`   | timestamptz        | Oui         | now()             |                                                                                         |                 | Date de création de la ligne                                                                | Non   |
| `updated_at`   | timestamptz        | Oui         | now()             | Mis à jour par trigger                                                                  |                 | Date de dernière modification                                                               | Non   |
| `created_by`   | uuid               | Non         |                   | FK, ON DELETE RESTRICT                                                                  | public.users.id | Personne qui a créé la ligne (vide si créée par le système)                                 | Non   |

## echeance

_Module Cotisations · lot 1_

| Colonne            | Type              | Obligatoire | Défaut            | Contraintes                 | Référence           | Description                                                       | Perso |
| ------------------ | ----------------- | ----------- | ----------------- | --------------------------- | ------------------- | ----------------------------------------------------------------- | ----- |
| `id`               | uuid              | Oui         | gen_random_uuid() | PK ; UNIQUE (user_id, mois) |                     | Identifiant                                                       | Non   |
| `user_id`          | uuid              | Oui         |                   | FK, ON DELETE RESTRICT      | public.users.id     | Membre qui doit la somme                                          | Non   |
| `exercice`         | integer           | Oui         |                   | FK                          | exercice.annee      | Exercice du mois                                                  | Non   |
| `mois`             | date              | Oui         |                   | CHECK 1er du mois           |                     | Mois dû                                                           | Non   |
| `statut_cotisant`  | statut_cotisant_t | Oui         |                   |                             |                     | Statut du membre ce mois-là, figé à la création                   | Non   |
| `tarif_id`         | uuid              | Oui         |                   | FK                          | grille_tarifaire.id | Tarif appliqué                                                    | Non   |
| `montant_du`       | numeric(12,2)     | Oui         |                   | CHECK >= 0                  |                     | Montant dû, figé à la création (ne change pas si le tarif change) | Non   |
| `est_annulee`      | boolean           | Oui         | false             |                             |                     | Échéance annulée (exonération, erreur)                            | Non   |
| `motif_annulation` | text              | Non         |                   | Obligatoire si est_annulee  |                     | Raison de l'annulation                                            | Non   |
| `created_at`       | timestamptz       | Oui         | now()             |                             |                     | Date de création de la ligne                                      | Non   |
| `updated_at`       | timestamptz       | Oui         | now()             | Mis à jour par trigger      |                     | Date de dernière modification                                     | Non   |
| `created_by`       | uuid              | Non         |                   | FK, ON DELETE RESTRICT      | public.users.id     | Personne qui a créé la ligne (vide si créée par le système)       | Non   |

## paiement

_Module Cotisations · lot 1_

| Colonne                | Type                   | Obligatoire | Défaut            | Contraintes                                                                        | Référence            | Description                                                                                   | Perso |
| ---------------------- | ---------------------- | ----------- | ----------------- | ---------------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------- | ----- |
| `id`                   | uuid                   | Oui         | gen_random_uuid() | PK                                                                                 |                      | Identifiant                                                                                   | Non   |
| `type_recette`         | type_recette_t         | Oui         |                   |                                                                                    |                      | Nature de la recette, lue dans l'étiquette du lien Stripe                                     | Non   |
| `source`               | source_paiement_t      | Oui         |                   |                                                                                    |                      | Moyen de paiement                                                                             | Non   |
| `statut`               | statut_paiement_t      | Oui         | 'en_attente'      | CHECK : si statut = 'rattache' et type_recette = 'cotisation', user_id obligatoire |                      | État du rattachement                                                                          | Non   |
| `methode_rattachement` | methode_rattachement_t | Non         |                   |                                                                                    |                      | Comment le payeur a été reconnu (RG-07)                                                       | Non   |
| `compte_id`            | uuid                   | Oui         |                   | FK                                                                                 | compte_tresorerie.id | Porte-monnaie où l'argent arrive (Stripe pour un paiement en ligne)                           | Non   |
| `user_id`              | uuid                   | Non         |                   | FK, ON DELETE RESTRICT                                                             | public.users.id      | Membre payeur (cotisation, billet acheté par un membre)                                       | Non   |
| `tiers_id`             | uuid                   | Non         |                   | FK                                                                                 | tiers.id             | Payeur extérieur (donateur, participant non membre, financeur)                                | Non   |
| `evenement_id`         | uuid                   | Non         |                   | FK                                                                                 | evenement.id         | Événement concerné, si ce suivi est retenu (question 4 du CDC v2)                             | Non   |
| `financement_id`       | uuid                   | Non         |                   | FK                                                                                 | financement.id       | Subvention ou partenariat dont ce paiement est un versement                                   | Non   |
| `ref_externe`          | text                   | Non         |                   | UNIQUE                                                                             |                      | Identifiant Stripe de la transaction ; garantit qu'un paiement n'est jamais importé deux fois | Non   |
| `stripe_payment_link`  | text                   | Non         |                   |                                                                                    |                      | Identifiant du lien de paiement Stripe utilisé                                                | Non   |
| `date_paiement`        | timestamptz            | Oui         |                   |                                                                                    |                      | Date réelle d'encaissement ; c'est cette date qui compte en caisse                            | Non   |
| `montant_brut`         | numeric(12,2)          | Oui         |                   | CHECK > 0                                                                          |                      | Montant payé par la personne                                                                  | Non   |
| `frais`                | numeric(12,2)          | Oui         | 0                 | CHECK >= 0                                                                         |                      | Frais réels prélevés par Stripe, lus dans la transaction                                      | Non   |
| `montant_net`          | numeric(12,2)          | Oui         |                   | GENERATED ALWAYS AS (montant_brut - frais) STORED                                  |                      | Montant réellement versé sur le compte                                                        | Non   |
| `payeur_nom_saisi`     | text                   | Non         |                   |                                                                                    |                      | Nom saisi sur Stripe, conservé pour aider au rattachement manuel                              | Oui   |
| `payeur_email_saisi`   | text                   | Non         |                   |                                                                                    |                      | E-mail saisi sur Stripe                                                                       | Oui   |
| `metadata`             | jsonb                  | Non         |                   |                                                                                    |                      | Paramètres reçus du lien Stripe commun (client_reference_id, mail prérempli)                  | Non   |
| `rattache_par`         | uuid                   | Non         |                   | FK                                                                                 | public.users.id      | Personne qui a rattaché à la main un paiement en attente                                      | Non   |
| `rattache_le`          | timestamptz            | Non         |                   |                                                                                    |                      | Date du rattachement manuel                                                                   | Non   |
| `commentaire`          | text                   | Non         |                   |                                                                                    |                      | Remarque libre                                                                                | Non   |
| `created_at`           | timestamptz            | Oui         | now()             |                                                                                    |                      | Date de création de la ligne                                                                  | Non   |
| `updated_at`           | timestamptz            | Oui         | now()             | Mis à jour par trigger                                                             |                      | Date de dernière modification                                                                 | Non   |
| `created_by`           | uuid                   | Non         |                   | FK, ON DELETE RESTRICT                                                             | public.users.id      | Personne qui a créé la ligne (vide si créée par le système)                                   | Non   |

## compte_tresorerie

_Module Caisse · lot 1_

| Colonne           | Type          | Obligatoire | Défaut            | Contraintes            | Référence       | Description                                                                    | Perso |
| ----------------- | ------------- | ----------- | ----------------- | ---------------------- | --------------- | ------------------------------------------------------------------------------ | ----- |
| `id`              | uuid          | Oui         | gen_random_uuid() | PK                     |                 | Identifiant                                                                    | Non   |
| `type`            | type_compte_t | Oui         |                   |                        |                 | Nature du porte-monnaie                                                        | Non   |
| `libelle`         | text          | Oui         |                   | UNIQUE                 |                 | Nom affiché                                                                    | Non   |
| `detenteur_id`    | uuid          | Non         |                   | FK                     | public.users.id | Personne qui détient les fonds (compte personnel)                              | Non   |
| `solde_ouverture` | numeric(12,2) | Oui         | 0                 |                        |                 | Solde au début du premier exercice suivi                                       | Non   |
| `est_actif`       | boolean       | Oui         | true              |                        |                 | Porte-monnaie utilisé ; le compte bancaire reste inactif jusqu'à son ouverture | Non   |
| `created_at`      | timestamptz   | Oui         | now()             |                        |                 | Date de création de la ligne                                                   | Non   |
| `updated_at`      | timestamptz   | Oui         | now()             | Mis à jour par trigger |                 | Date de dernière modification                                                  | Non   |

## mouvement

_Module Caisse · lot 2_

| Colonne                 | Type                | Obligatoire | Défaut            | Contraintes                                | Référence             | Description                                                                 | Perso |
| ----------------------- | ------------------- | ----------- | ----------------- | ------------------------------------------ | --------------------- | --------------------------------------------------------------------------- | ----- |
| `id`                    | uuid                | Oui         | gen_random_uuid() | PK                                         |                       | Identifiant                                                                 | Non   |
| `exercice`              | integer             | Oui         |                   | FK ; refus si l'exercice est clôturé       | exercice.annee        | Exercice de rattachement                                                    | Non   |
| `origine`               | origine_mouvement_t | Oui         | 'saisie'          |                                            |                       | Comment la ligne a été créée                                                | Non   |
| `type`                  | type_mouvement_t    | Oui         |                   |                                            |                       | Recette, dépense ou transfert entre porte-monnaie                           | Non   |
| `statut`                | statut_mouvement_t  | Oui         | 'payee'           |                                            |                       | Prévue (dépense annoncée) ou payée                                          | Non   |
| `compte_id`             | uuid                | Non         |                   | FK ; obligatoire si statut = payee         | compte_tresorerie.id  | Porte-monnaie touché                                                        | Non   |
| `transfert_id`          | uuid                | Non         |                   | Commun aux deux lignes d'un même transfert |                       | Relie la sortie d'un porte-monnaie à l'entrée dans l'autre                  | Non   |
| `date_operation`        | date                | Oui         |                   |                                            |                       | Date à laquelle l'argent est entré ou sorti                                 | Non   |
| `mois_rattachement`     | date                | Oui         |                   | CHECK 1er du mois                          |                       | Mois auquel la dépense se rapporte (ex. loyer de septembre payé en octobre) | Non   |
| `sens`                  | sens_t              | Oui         |                   |                                            |                       | Entrée ou sortie                                                            | Non   |
| `montant`               | numeric(12,2)       | Oui         |                   | CHECK > 0                                  |                       | Montant toujours positif ; le sens dit s'il entre ou sort                   | Non   |
| `libelle`               | text                | Oui         |                   |                                            |                       | Description courte                                                          | Non   |
| `nature_id`             | uuid                | Non         |                   | FK ; obligatoire sauf pour un transfert    | nature.id             | Catégorie (nature)                                                          | Non   |
| `commission_id`         | uuid                | Non         |                   | FK, ON DELETE SET NULL                     | public.commissions.id | Commission concernée, lue dans l'Espace Membre ; vide = « Général »         | Non   |
| `paiement_id`           | uuid                | Non         |                   | FK                                         | paiement.id           | Paiement d'origine (entrée du brut ou sortie des frais Stripe)              | Non   |
| `evenement_id`          | uuid                | Non         |                   | FK                                         | evenement.id          | Événement concerné                                                          | Non   |
| `tiers_id`              | uuid                | Non         |                   | FK                                         | tiers.id              | Fournisseur, donateur ou financeur concerné                                 | Non   |
| `depense_recurrente_id` | uuid                | Non         |                   | FK                                         | depense_recurrente.id | Engagement récurrent dont la ligne est issue                                | Non   |
| `paye_par_user_id`      | uuid                | Non         |                   | FK                                         | public.users.id       | Membre qui a avancé la dépense ; crée une avance à rembourser (RG-10)       | Non   |
| `stripe_payout_id`      | text                | Non         |                   | UNIQUE                                     |                       | Versement Stripe à l'origine d'un transfert (RG-09)                         | Non   |
| `justificatif_path`     | text                | Non         |                   |                                            |                       | Chemin du justificatif dans le stockage privé Supabase                      | Non   |
| `commentaire`           | text                | Non         |                   |                                            |                       | Remarque libre                                                              | Non   |
| `saisi_par`             | uuid                | Non         |                   | FK                                         | public.users.id       | Personne qui a saisi la ligne ; vide si créée automatiquement               | Non   |
| `est_annule`            | boolean             | Oui         | false             |                                            |                       | Ligne annulée ; on n'efface jamais un mouvement                             | Non   |
| `motif_annulation`      | text                | Non         |                   | Obligatoire si est_annule                  |                       | Raison de l'annulation                                                      | Non   |
| `created_at`            | timestamptz         | Oui         | now()             |                                            |                       | Date de création de la ligne                                                | Non   |
| `updated_at`            | timestamptz         | Oui         | now()             | Mis à jour par trigger                     |                       | Date de dernière modification                                               | Non   |

## nature

_Module Caisse · lot 2_

| Colonne      | Type        | Obligatoire | Défaut            | Contraintes            | Référence | Description                                            | Perso |
| ------------ | ----------- | ----------- | ----------------- | ---------------------- | --------- | ------------------------------------------------------ | ----- |
| `id`         | uuid        | Oui         | gen_random_uuid() | PK                     |           | Identifiant                                            | Non   |
| `parent_id`  | uuid        | Non         |                   | FK                     | nature.id | Catégorie parente ; vide pour une catégorie principale | Non   |
| `code`       | text        | Oui         |                   | UNIQUE                 |           | Code court stable, utilisé par le code                 | Non   |
| `libelle`    | text        | Oui         |                   |                        |           | Nom affiché                                            | Non   |
| `sens`       | sens_t      | Non         |                   |                        |           | Sens attendu ; vide si les deux sont possibles         | Non   |
| `est_active` | boolean     | Oui         | true              |                        |           | Masquée des listes si fausse, l'historique reste       | Non   |
| `ordre`      | integer     | Oui         | 0                 |                        |           | Ordre d'affichage                                      | Non   |
| `created_at` | timestamptz | Oui         | now()             |                        |           | Date de création de la ligne                           | Non   |
| `updated_at` | timestamptz | Oui         | now()             | Mis à jour par trigger |           | Date de dernière modification                          | Non   |

## avance_membre

_Module Caisse · lot 2_

| Colonne                      | Type            | Obligatoire | Défaut            | Contraintes            | Référence       | Description                                                 | Perso |
| ---------------------------- | --------------- | ----------- | ----------------- | ---------------------- | --------------- | ----------------------------------------------------------- | ----- |
| `id`                         | uuid            | Oui         | gen_random_uuid() | PK                     |                 | Identifiant                                                 | Non   |
| `user_id`                    | uuid            | Oui         |                   | FK, ON DELETE RESTRICT | public.users.id | Membre qui a avancé l'argent                                | Non   |
| `mouvement_id`               | uuid            | Oui         |                   | FK ; UNIQUE            | mouvement.id    | Dépense avancée                                             | Non   |
| `montant`                    | numeric(12,2)   | Oui         |                   | CHECK > 0              |                 | Montant dû au membre                                        | Non   |
| `statut`                     | statut_avance_t | Oui         | 'a_rembourser'    |                        |                 | État                                                        | Non   |
| `rembourse_le`               | date            | Non         |                   |                        |                 | Date du remboursement                                       | Non   |
| `remboursement_mouvement_id` | uuid            | Non         |                   | FK                     | mouvement.id    | Sortie d'argent correspondant au remboursement              | Non   |
| `created_at`                 | timestamptz     | Oui         | now()             |                        |                 | Date de création de la ligne                                | Non   |
| `updated_at`                 | timestamptz     | Oui         | now()             | Mis à jour par trigger |                 | Date de dernière modification                               | Non   |
| `created_by`                 | uuid            | Non         |                   | FK, ON DELETE RESTRICT | public.users.id | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## depense_recurrente

_Module Caisse · lot 3_

| Colonne         | Type          | Obligatoire | Défaut            | Contraintes            | Référence             | Description                                                 | Perso |
| --------------- | ------------- | ----------- | ----------------- | ---------------------- | --------------------- | ----------------------------------------------------------- | ----- |
| `id`            | uuid          | Oui         | gen_random_uuid() | PK                     |                       | Identifiant                                                 | Non   |
| `libelle`       | text          | Oui         |                   |                        |                       | Engagement                                                  | Non   |
| `nature_id`     | uuid          | Oui         |                   | FK                     | nature.id             | Catégorie                                                   | Non   |
| `commission_id` | uuid          | Non         |                   | FK, ON DELETE SET NULL | public.commissions.id | Commission concernée                                        | Non   |
| `tiers_id`      | uuid          | Non         |                   | FK                     | tiers.id              | Fournisseur                                                 | Non   |
| `montant`       | numeric(12,2) | Oui         |                   | CHECK > 0              |                       | Montant à chaque échéance                                   | Non   |
| `frequence`     | frequence_t   | Oui         | 'mensuelle'       |                        |                       | Fréquence                                                   | Non   |
| `jour_echeance` | integer       | Non         |                   | CHECK 1 à 31           |                       | Jour habituel de prélèvement                                | Non   |
| `compte_id`     | uuid          | Non         |                   | FK                     | compte_tresorerie.id  | Porte-monnaie habituel                                      | Non   |
| `date_debut`    | date          | Oui         |                   |                        |                       | Début de l'engagement                                       | Non   |
| `date_fin`      | date          | Non         |                   |                        |                       | Fin ou date de renouvellement ; déclenche une alerte        | Non   |
| `est_actif`     | boolean       | Oui         | true              |                        |                       | Génère encore des lignes prévues                            | Non   |
| `created_at`    | timestamptz   | Oui         | now()             |                        |                       | Date de création de la ligne                                | Non   |
| `updated_at`    | timestamptz   | Oui         | now()             | Mis à jour par trigger |                       | Date de dernière modification                               | Non   |
| `created_by`    | uuid          | Non         |                   | FK, ON DELETE RESTRICT | public.users.id       | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## dossier_recouvrement

_Module Recouvrement · lot 4_

| Colonne             | Type               | Obligatoire | Défaut            | Contraintes            | Référence       | Description                               | Perso |
| ------------------- | ------------------ | ----------- | ----------------- | ---------------------- | --------------- | ----------------------------------------- | ----- |
| `id`                | uuid               | Oui         | gen_random_uuid() | PK                     |                 | Identifiant                               | Non   |
| `user_id`           | uuid               | Oui         |                   | FK, ON DELETE RESTRICT | public.users.id | Membre en retard                          | Non   |
| `responsable_id`    | uuid               | Non         |                   | FK                     | public.users.id | Membre de la Trésorerie chargé du dossier | Non   |
| `ouvert_le`         | date               | Oui         |                   |                        |                 | Date d'ouverture (le 29 par défaut)       | Non   |
| `montant_ouverture` | numeric(12,2)      | Oui         |                   | CHECK > 0              |                 | Solde dû à l'ouverture                    | Non   |
| `statut`            | statut_dossier_t   | Oui         | 'ouvert'          |                        |                 | État du dossier                           | Non   |
| `ferme_le`          | date               | Non         |                   |                        |                 | Date de fermeture                         | Non   |
| `mode_attribution`  | mode_attribution_t | Oui         |                   |                        |                 | Comment le responsable a été choisi       | Non   |
| `created_at`        | timestamptz        | Oui         | now()             |                        |                 | Date de création de la ligne              | Non   |
| `updated_at`        | timestamptz        | Oui         | now()             | Mis à jour par trigger |                 | Date de dernière modification             | Non   |

## action_recouvrement

_Module Recouvrement · lot 4_

| Colonne         | Type          | Obligatoire | Défaut            | Contraintes           | Référence               | Description                  | Perso |
| --------------- | ------------- | ----------- | ----------------- | --------------------- | ----------------------- | ---------------------------- | ----- |
| `id`            | uuid          | Oui         | gen_random_uuid() | PK                    |                         | Identifiant                  | Non   |
| `dossier_id`    | uuid          | Oui         |                   | FK, ON DELETE CASCADE | dossier_recouvrement.id | Dossier                      | Non   |
| `type`          | type_action_t | Oui         |                   |                       |                         | Type d'action                | Non   |
| `date_action`   | timestamptz   | Oui         | now()             |                       |                         | Moment de l'action           | Non   |
| `auteur_id`     | uuid          | Oui         |                   | FK                    | public.users.id         | Personne qui a agi           | Non   |
| `note`          | text          | Non         |                   |                       |                         | Compte rendu court           | Oui   |
| `date_promesse` | date          | Non         |                   |                       |                         | Date de paiement promise     | Non   |
| `created_at`    | timestamptz   | Oui         | now()             |                       |                         | Date de création de la ligne | Non   |

## relance

_Module Recouvrement · lot 4_

| Colonne              | Type           | Obligatoire | Défaut            | Contraintes            | Référence               | Description                                         | Perso |
| -------------------- | -------------- | ----------- | ----------------- | ---------------------- | ----------------------- | --------------------------------------------------- | ----- |
| `id`                 | uuid           | Oui         | gen_random_uuid() | PK                     |                         | Identifiant                                         | Non   |
| `user_id`            | uuid           | Oui         |                   | FK, ON DELETE RESTRICT | public.users.id         | Membre relancé                                      | Non   |
| `dossier_id`         | uuid           | Non         |                   | FK                     | dossier_recouvrement.id | Dossier de recouvrement lié                         | Non   |
| `type`               | type_relance_t | Oui         |                   |                        |                         | Automatique ou manuelle                             | Non   |
| `date_envoi`         | timestamptz    | Oui         | now()             |                        |                         | Date d'envoi                                        | Non   |
| `montant_reclame`    | numeric(12,2)  | Oui         |                   | CHECK > 0              |                         | Solde dû au moment de la relance                    | Non   |
| `mois_de_retard`     | integer        | Oui         |                   | CHECK >= 1             |                         | Ancienneté de la dette en mois                      | Non   |
| `envoye_par`         | uuid           | Non         |                   | FK                     | public.users.id         | Auteur d'une relance manuelle ; vide si automatique | Non   |
| `email_destinataire` | text           | Oui         |                   |                        |                         | Adresse utilisée pour l'envoi                       | Oui   |
| `statut_envoi`       | statut_envoi_t | Oui         | 'envoye'          |                        |                         | Résultat de l'envoi                                 | Non   |
| `message_id`         | text           | Non         |                   |                        |                         | Identifiant du mail chez Google, pour le suivi      | Non   |
| `created_at`         | timestamptz    | Oui         | now()             |                        |                         | Date de création de la ligne                        | Non   |

## rapport_mensuel

_Module Recouvrement · lot 4_

| Colonne         | Type           | Obligatoire | Défaut            | Contraintes                | Référence      | Description                                                                           | Perso |
| --------------- | -------------- | ----------- | ----------------- | -------------------------- | -------------- | ------------------------------------------------------------------------------------- | ----- |
| `id`            | uuid           | Oui         | gen_random_uuid() | PK                         |                | Identifiant                                                                           | Non   |
| `mois`          | date           | Oui         |                   | UNIQUE ; CHECK 1er du mois |                | Mois couvert par le rapport                                                           | Non   |
| `exercice`      | integer        | Oui         |                   | FK                         | exercice.annee | Exercice                                                                              | Non   |
| `genere_le`     | timestamptz    | Oui         | now()             |                            |                | Date de génération                                                                    | Non   |
| `envoye_le`     | timestamptz    | Non         |                   |                            |                | Date d'envoi du mail                                                                  | Non   |
| `destinataires` | text[]         | Non         |                   |                            |                | Adresses de la commission Trésorerie au moment de l'envoi                             | Oui   |
| `pdf_path`      | text           | Oui         |                   |                            |                | PDF archivé dans le stockage privé                                                    | Non   |
| `export_path`   | text           | Non         |                   |                            |                | Export complet de sauvegarde (classeur, PDF, justificatifs) dans le dossier restreint | Non   |
| `sauvegarde_ok` | boolean        | Oui         | false             |                            |                | Export de sauvegarde réussi                                                           | Non   |
| `chiffres_cles` | jsonb          | Oui         |                   |                            |                | Chiffres figés au moment de l'envoi (solde, entrées, sorties, recouvrement)           | Non   |
| `statut_envoi`  | statut_envoi_t | Oui         | 'envoye'          |                            |                | Résultat de l'envoi                                                                   | Non   |

## evenement

_Module Événements et financements · lot 5_

| Colonne           | Type               | Obligatoire | Défaut            | Contraintes            | Référence             | Description                                                 | Perso |
| ----------------- | ------------------ | ----------- | ----------------- | ---------------------- | --------------------- | ----------------------------------------------------------- | ----- |
| `id`              | uuid               | Oui         | gen_random_uuid() | PK                     |                       | Identifiant                                                 | Non   |
| `nom`             | text               | Oui         |                   |                        |                       | Nom de l'événement                                          | Non   |
| `description`     | text               | Non         |                   |                        |                       | Description                                                 | Non   |
| `date_debut`      | date               | Oui         |                   |                        |                       | Date de début                                               | Non   |
| `date_fin`        | date               | Non         |                   | CHECK >= date_debut    |                       | Date de fin ; vide si sur une journée                       | Non   |
| `lieu`            | text               | Non         |                   |                        |                       | Lieu                                                        | Non   |
| `commission_id`   | uuid               | Non         |                   | FK, ON DELETE SET NULL | public.commissions.id | Commission organisatrice                                    | Non   |
| `statut`          | statut_evenement_t | Oui         | 'brouillon'       |                        |                       | Avancement                                                  | Non   |
| `budget_depenses` | numeric(12,2)      | Non         |                   | CHECK >= 0             |                       | Dépenses prévues                                            | Non   |
| `budget_recettes` | numeric(12,2)      | Non         |                   | CHECK >= 0             |                       | Recettes prévues                                            | Non   |
| `created_at`      | timestamptz        | Oui         | now()             |                        |                       | Date de création de la ligne                                | Non   |
| `updated_at`      | timestamptz        | Oui         | now()             | Mis à jour par trigger |                       | Date de dernière modification                               | Non   |
| `created_by`      | uuid               | Non         |                   | FK, ON DELETE RESTRICT | public.users.id       | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## tiers

_Module Événements et financements · lot 5_

| Colonne              | Type         | Obligatoire | Défaut            | Contraintes            | Référence       | Description                                                   | Perso |
| -------------------- | ------------ | ----------- | ----------------- | ---------------------- | --------------- | ------------------------------------------------------------- | ----- |
| `id`                 | uuid         | Oui         | gen_random_uuid() | PK                     |                 | Identifiant                                                   | Non   |
| `type`               | type_tiers_t | Oui         |                   |                        |                 | Catégorie de tiers                                            | Non   |
| `nom`                | text         | Oui         |                   |                        |                 | Nom de la personne ou de l'organisme                          | Oui   |
| `email`              | text         | Non         |                   |                        |                 | E-mail de contact                                             | Oui   |
| `telephone`          | text         | Non         |                   |                        |                 | Téléphone de contact                                          | Oui   |
| `siret`              | text         | Non         |                   | CHECK 14 chiffres      |                 | SIRET pour un organisme ou fournisseur                        | Non   |
| `stripe_customer_id` | text         | Non         |                   | UNIQUE                 |                 | Client Stripe associé, pour reconnaître un payeur qui revient | Non   |
| `notes`              | text         | Non         |                   |                        |                 | Remarques                                                     | Non   |
| `est_actif`          | boolean      | Oui         | true              |                        |                 | Masqué des listes si faux                                     | Non   |
| `created_at`         | timestamptz  | Oui         | now()             |                        |                 | Date de création de la ligne                                  | Non   |
| `updated_at`         | timestamptz  | Oui         | now()             | Mis à jour par trigger |                 | Date de dernière modification                                 | Non   |
| `created_by`         | uuid         | Non         |                   | FK, ON DELETE RESTRICT | public.users.id | Personne qui a créé la ligne (vide si créée par le système)   | Non   |

## financement

_Module Événements et financements · lot 5_

| Colonne                     | Type                 | Obligatoire | Défaut            | Contraintes            | Référence             | Description                                                                | Perso |
| --------------------------- | -------------------- | ----------- | ----------------- | ---------------------- | --------------------- | -------------------------------------------------------------------------- | ----- |
| `id`                        | uuid                 | Oui         | gen_random_uuid() | PK                     |                       | Identifiant                                                                | Non   |
| `tiers_id`                  | uuid                 | Oui         |                   | FK                     | tiers.id              | Financeur ou partenaire                                                    | Non   |
| `type`                      | type_financement_t   | Oui         |                   |                        |                       | Type de financement                                                        | Non   |
| `objet`                     | text                 | Oui         |                   |                        |                       | Ce que le financement doit payer                                           | Non   |
| `evenement_id`              | uuid                 | Non         |                   | FK                     | evenement.id          | Événement financé                                                          | Non   |
| `commission_id`             | uuid                 | Non         |                   | FK, ON DELETE SET NULL | public.commissions.id | Commission bénéficiaire                                                    | Non   |
| `montant_demande`           | numeric(12,2)        | Non         |                   | CHECK >= 0             |                       | Montant demandé                                                            | Non   |
| `montant_accorde`           | numeric(12,2)        | Non         |                   | CHECK >= 0             |                       | Montant accordé ; le versé se calcule à partir des paiements liés          | Non   |
| `statut`                    | statut_financement_t | Oui         | 'demande'         |                        |                       | Avancement                                                                 | Non   |
| `date_decision`             | date                 | Non         |                   |                        |                       | Date de la décision du financeur                                           | Non   |
| `date_limite_justification` | date                 | Non         |                   |                        |                       | Date avant laquelle il faut justifier l'utilisation ; déclenche une alerte | Non   |
| `document_path`             | text                 | Non         |                   |                        |                       | Convention ou notification dans le stockage privé                          | Non   |
| `created_at`                | timestamptz          | Oui         | now()             |                        |                       | Date de création de la ligne                                               | Non   |
| `updated_at`                | timestamptz          | Oui         | now()             | Mis à jour par trigger |                       | Date de dernière modification                                              | Non   |
| `created_by`                | uuid                 | Non         |                   | FK, ON DELETE RESTRICT | public.users.id       | Personne qui a créé la ligne (vide si créée par le système)                | Non   |

## budget_ligne

_Module Budget · lot 5_

| Colonne                | Type          | Obligatoire | Défaut            | Contraintes            | Référence             | Description                                                 | Perso |
| ---------------------- | ------------- | ----------- | ----------------- | ---------------------- | --------------------- | ----------------------------------------------------------- | ----- |
| `id`                   | uuid          | Oui         | gen_random_uuid() | PK                     |                       | Identifiant                                                 | Non   |
| `exercice`             | integer       | Oui         |                   | FK                     | exercice.annee        | Exercice budgété                                            | Non   |
| `nature_id`            | uuid          | Oui         |                   | FK                     | nature.id             | Nature budgétée                                             | Non   |
| `commission_id`        | uuid          | Non         |                   | FK, ON DELETE SET NULL | public.commissions.id | Commission budgétée ; vide = « Général »                    | Non   |
| `evenement_id`         | uuid          | Non         |                   | FK                     | evenement.id          | Événement budgété                                           | Non   |
| `type`                 | type_budget_t | Oui         |                   |                        |                       | Récurrent ou ponctuel                                       | Non   |
| `libelle`              | text          | Oui         |                   |                        |                       | Description                                                 | Non   |
| `mois`                 | date          | Non         |                   | CHECK 1er du mois      |                       | Mois concerné ; vide = montant annuel                       | Non   |
| `montant`              | numeric(12,2) | Oui         |                   | CHECK >= 0             |                       | Montant prévu                                               | Non   |
| `simulation_source_id` | uuid          | Non         |                   | FK                     | simulation.id         | Simulation validée dont la ligne est issue                  | Non   |
| `created_at`           | timestamptz   | Oui         | now()             |                        |                       | Date de création de la ligne                                | Non   |
| `updated_at`           | timestamptz   | Oui         | now()             | Mis à jour par trigger |                       | Date de dernière modification                               | Non   |
| `created_by`           | uuid          | Non         |                   | FK, ON DELETE RESTRICT | public.users.id       | Personne qui a créé la ligne (vide si créée par le système) | Non   |

## demande_budget

_Module Budget · lot 5_

| Colonne                | Type             | Obligatoire | Défaut            | Contraintes                                              | Référence             | Description                             | Perso |
| ---------------------- | ---------------- | ----------- | ----------------- | -------------------------------------------------------- | --------------------- | --------------------------------------- | ----- |
| `id`                   | uuid             | Oui         | gen_random_uuid() | PK                                                       |                       | Identifiant                             | Non   |
| `exercice`             | integer          | Oui         |                   | FK                                                       | exercice.annee        | Exercice concerné                       | Non   |
| `demandeur_id`         | uuid             | Oui         |                   | FK                                                       | public.users.id       | Membre qui fait la demande              | Non   |
| `commission_id`        | uuid             | Oui         |                   | FK                                                       | public.commissions.id | Commission demandeuse                   | Non   |
| `evenement_id`         | uuid             | Non         |                   | FK                                                       | evenement.id          | Événement concerné                      | Non   |
| `description`          | text             | Oui         |                   |                                                          |                       | Objet de la demande                     | Non   |
| `quantite`             | integer          | Oui         | 1                 | CHECK > 0                                                |                       | Quantité                                | Non   |
| `montant_unitaire`     | numeric(12,2)    | Oui         |                   | CHECK >= 0                                               |                       | Prix unitaire estimé                    | Non   |
| `montant_total`        | numeric(12,2)    | Oui         |                   | GENERATED ALWAYS AS (quantite * montant_unitaire) STORED |                       | Total demandé                           | Non   |
| `statut`               | statut_demande_t | Oui         | 'soumise'         |                                                          |                       | Décision                                | Non   |
| `montant_accorde`      | numeric(12,2)    | Non         |                   | CHECK >= 0                                               |                       | Montant accordé si différent du demandé | Non   |
| `decide_par`           | uuid             | Non         |                   | FK                                                       | public.users.id       | Personne qui a décidé                   | Non   |
| `decide_le`            | timestamptz      | Non         |                   |                                                          |                       | Date de décision                        | Non   |
| `commentaire_decision` | text             | Non         |                   |                                                          |                       | Justification de la décision            | Non   |
| `created_at`           | timestamptz      | Oui         | now()             |                                                          |                       | Date de création de la ligne            | Non   |
| `updated_at`           | timestamptz      | Oui         | now()             | Mis à jour par trigger                                   |                       | Date de dernière modification           | Non   |

## simulation

_Module Budget · lot idée_

| Colonne                | Type              | Obligatoire | Défaut            | Contraintes            | Référence       | Description                                                       | Perso |
| ---------------------- | ----------------- | ----------- | ----------------- | ---------------------- | --------------- | ----------------------------------------------------------------- | ----- |
| `id`                   | uuid              | Oui         | gen_random_uuid() | PK                     |                 | Identifiant                                                       | Non   |
| `auteur_id`            | uuid              | Oui         |                   | FK                     | public.users.id | Auteur de la simulation                                           | Non   |
| `exercice`             | integer           | Oui         |                   | FK                     | exercice.annee  | Exercice simulé                                                   | Non   |
| `nom`                  | text              | Oui         |                   |                        |                 | Nom du scénario                                                   | Non   |
| `description`          | text              | Non         |                   |                        |                 | Hypothèse testée                                                  | Non   |
| `base`                 | base_simulation_t | Oui         | 'vide'            |                        |                 | Point de départ                                                   | Non   |
| `simulation_source_id` | uuid              | Non         |                   | FK                     | simulation.id   | Simulation copiée, si base = simulation                           | Non   |
| `visibilite`           | visibilite_t      | Oui         | 'privee'          |                        |                 | Privée ou partagée avec la commission Trésorerie et le Bureau     | Non   |
| `est_validee`          | boolean           | Oui         | false             |                        |                 | Transformée en budget officiel (commission Trésorerie uniquement) | Non   |
| `validee_par`          | uuid              | Non         |                   | FK                     | public.users.id | Personne qui a validé                                             | Non   |
| `validee_le`           | timestamptz       | Non         |                   |                        |                 | Date de validation                                                | Non   |
| `created_at`           | timestamptz       | Oui         | now()             |                        |                 | Date de création de la ligne                                      | Non   |
| `updated_at`           | timestamptz       | Oui         | now()             | Mis à jour par trigger |                 | Date de dernière modification                                     | Non   |

## simulation_ligne

_Module Budget · lot idée_

| Colonne           | Type                  | Obligatoire | Défaut            | Contraintes                                  | Référence             | Description                        | Perso |
| ----------------- | --------------------- | ----------- | ----------------- | -------------------------------------------- | --------------------- | ---------------------------------- | ----- |
| `id`              | uuid                  | Oui         | gen_random_uuid() | PK                                           |                       | Identifiant                        | Non   |
| `simulation_id`   | uuid                  | Oui         |                   | FK, ON DELETE CASCADE                        | simulation.id         | Simulation                         | Non   |
| `categorie`       | categorie_hypothese_t | Oui         |                   |                                              |                       | Type d'hypothèse                   | Non   |
| `statut_cotisant` | statut_cotisant_t     | Non         |                   | Obligatoire si categorie = tarif ou effectif |                       | Statut visé                        | Non   |
| `nature_id`       | uuid                  | Non         |                   | FK                                           | nature.id             | Nature visée (dépense ou recette)  | Non   |
| `commission_id`   | uuid                  | Non         |                   | FK, ON DELETE SET NULL                       | public.commissions.id | Commission visée                   | Non   |
| `libelle`         | text                  | Oui         |                   |                                              |                       | Description de l'hypothèse         | Non   |
| `frequence`       | frequence_t           | Non         |                   |                                              |                       | Fréquence d'une dépense ou recette | Non   |
| `mois_debut`      | date                  | Non         |                   | CHECK 1er du mois                            |                       | Premier mois concerné              | Non   |
| `mois_fin`        | date                  | Non         |                   | CHECK >= mois_debut                          |                       | Dernier mois concerné              | Non   |
| `montant`         | numeric(12,2)         | Non         |                   |                                              |                       | Prix, tarif ou coût unitaire       | Non   |
| `quantite`        | numeric(10,2)         | Non         |                   |                                              |                       | Effectif ou nombre d'occurrences   | Non   |
| `commentaire`     | text                  | Non         |                   |                                              |                       | Explication du calcul              | Non   |
| `created_at`      | timestamptz           | Oui         | now()             |                                              |                       | Date de création de la ligne       | Non   |
| `updated_at`      | timestamptz           | Oui         | now()             | Mis à jour par trigger                       |                       | Date de dernière modification      | Non   |

## prediction

_Module Analyses · lot idée_

| Colonne       | Type              | Obligatoire | Défaut            | Contraintes | Référence       | Description                                   | Perso |
| ------------- | ----------------- | ----------- | ----------------- | ----------- | --------------- | --------------------------------------------- | ----- |
| `id`          | uuid              | Oui         | gen_random_uuid() | PK          |                 | Identifiant                                   | Non   |
| `type`        | type_prediction_t | Oui         |                   |             |                 | Ce qui est prédit                             | Non   |
| `calcule_le`  | timestamptz       | Oui         | now()             |             |                 | Date du calcul                                | Non   |
| `periode`     | date              | Oui         |                   |             |                 | Mois visé par la prévision                    | Non   |
| `user_id`     | uuid              | Non         |                   | FK          | public.users.id | Membre concerné (risque de retard uniquement) | Non   |
| `valeur`      | numeric(12,4)     | Oui         |                   |             |                 | Valeur prévue (montant, taux ou probabilité)  | Non   |
| `borne_basse` | numeric(12,4)     | Non         |                   |             |                 | Bas de la fourchette                          | Non   |
| `borne_haute` | numeric(12,4)     | Non         |                   |             |                 | Haut de la fourchette                         | Non   |
| `explication` | text              | Non         |                   |             |                 | Raisons lisibles du score                     | Non   |
| `modele`      | text              | Oui         |                   |             |                 | Méthode et version                            | Non   |

## Valeurs possibles (types énumérés)

### `statut_cotisant_t`

| Valeur    | Signification              |
| --------- | -------------------------- |
| `membre`  | Membre (10 € brut en 2026) |
| `bureau`  | Membre du Bureau (15 €)    |
| `cd`      | CD (30 €)                  |
| `cd_plus` | CD+ (50 €)                 |

### `motif_fin_statut_t`

| Valeur              | Signification                        |
| ------------------- | ------------------------------------ |
| `changement_statut` | Passage à un autre statut            |
| `suspension`        | Membre suspendu dans l'Espace Membre |
| `depart`            | Départ volontaire                    |

### `type_recette_t`

| Valeur        | Signification                    |
| ------------- | -------------------------------- |
| `cotisation`  | Cotisation mensuelle d'un membre |
| `don`         | Don                              |
| `subvention`  | Versement d'une subvention       |
| `partenariat` | Partenariat ou mécénat           |
| `autre`       | Autre recette                    |

### `source_paiement_t`

| Valeur     | Signification            |
| ---------- | ------------------------ |
| `stripe`   | Paiement en ligne Stripe |
| `virement` | Virement bancaire        |
| `autre`    | Autre moyen              |

### `statut_paiement_t`

| Valeur       | Signification                                  |
| ------------ | ---------------------------------------------- |
| `en_attente` | Non rattaché : à classer à la main             |
| `rattache`   | Rattaché à un membre, un tiers ou un événement |
| `rembourse`  | Remboursé au payeur                            |
| `annule`     | Annulé (erreur, doublon)                       |

### `sens_t`

| Valeur   | Signification    |
| -------- | ---------------- |
| `entree` | Argent qui entre |
| `sortie` | Argent qui sort  |

### `statut_evenement_t`

| Valeur      | Signification  |
| ----------- | -------------- |
| `brouillon` | En préparation |
| `planifie`  | Date fixée     |
| `termine`   | Passé          |
| `annule`    | Annulé         |

### `type_tiers_t`

| Valeur        | Signification                         |
| ------------- | ------------------------------------- |
| `donateur`    | Personne ou organisme qui fait un don |
| `financeur`   | Organisme qui verse une subvention    |
| `partenaire`  | Partenaire ou mécène                  |
| `fournisseur` | Fournisseur (loyer, abonnement)       |
| `autre`       | Autre                                 |

### `type_financement_t`

| Valeur        | Signification                 |
| ------------- | ----------------------------- |
| `subvention`  | Subvention publique           |
| `partenariat` | Partenariat avec contrepartie |
| `mecenat`     | Mécénat                       |

### `statut_financement_t`

| Valeur     | Signification                             |
| ---------- | ----------------------------------------- |
| `demande`  | Dossier envoyé                            |
| `accorde`  | Accordé, pas encore entièrement versé     |
| `verse`    | Entièrement versé                         |
| `justifie` | Utilisation justifiée auprès du financeur |
| `refuse`   | Refusé                                    |

### `type_budget_t`

| Valeur      | Signification                         |
| ----------- | ------------------------------------- |
| `recurrent` | Revient chaque mois ou périodiquement |
| `ponctuel`  | Dépense ou recette unique             |

### `statut_demande_t`

| Valeur      | Signification                   |
| ----------- | ------------------------------- |
| `soumise`   | En attente de décision          |
| `acceptee`  | Acceptée                        |
| `partielle` | Acceptée pour un montant réduit |
| `refusee`   | Refusée                         |

### `base_simulation_t`

| Valeur            | Signification                |
| ----------------- | ---------------------------- |
| `vide`            | Partir de zéro               |
| `budget_officiel` | Copie du budget officiel     |
| `simulation`      | Copie d'une autre simulation |

### `visibilite_t`

| Valeur     | Signification                                     |
| ---------- | ------------------------------------------------- |
| `privee`   | Visible par l'auteur seulement                    |
| `partagee` | Visible par la commission Trésorerie et le Bureau |

### `categorie_hypothese_t`

| Valeur               | Signification                     |
| -------------------- | --------------------------------- |
| `tarif`              | Prix d'un statut                  |
| `effectif`           | Nombre de membres d'un statut     |
| `depense_recurrente` | Dépense qui revient               |
| `depense_ponctuelle` | Dépense unique                    |
| `recette`            | Recette autre que les cotisations |

### `frequence_t`

| Valeur          | Signification   |
| --------------- | --------------- |
| `mensuelle`     | Chaque mois     |
| `bimestrielle`  | Tous les 2 mois |
| `trimestrielle` | Tous les 3 mois |
| `annuelle`      | Une fois par an |
| `unique`        | Une seule fois  |

### `type_relance_t`

| Valeur        | Signification                   |
| ------------- | ------------------------------- |
| `automatique` | Envoyée par la tâche planifiée  |
| `manuelle`    | Envoyée depuis l'écran Relances |

### `statut_envoi_t`

| Valeur   | Signification |
| -------- | ------------- |
| `envoye` | Mail parti    |
| `echec`  | Échec d'envoi |

### `mode_mail_t`

| Valeur            | Signification                 |
| ----------------- | ----------------------------- |
| `immediat`        | Mail envoyé tout de suite     |
| `recap_quotidien` | Regroupé dans le mail du jour |

### `acteur_t`

| Valeur            | Signification                                  |
| ----------------- | ---------------------------------------------- |
| `utilisateur`     | Personne connectée                             |
| `webhook`         | Webhook Stripe                                 |
| `tache_planifiee` | Tâche planifiée (échéances, relances, rapport) |
| `systeme`         | Autre traitement automatique                   |

### `action_audit_t`

| Valeur   | Signification |
| -------- | ------------- |
| `insert` | Création      |
| `update` | Modification  |
| `delete` | Suppression   |
| `login`  | Connexion     |

### `origine_mouvement_t`

| Valeur               | Signification                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `saisie`             | Saisi à la main                                                                          |
| `paiement`           | Créé à partir d'un paiement (brut)                                                       |
| `frais_stripe`       | Frais Stripe d'un paiement, seulement si Ken retient cette option (question 3 du CDC v3) |
| `versement_stripe`   | Versement Stripe vers un autre porte-monnaie                                             |
| `depense_recurrente` | Ligne prévue générée par un engagement récurrent                                         |
| `reprise`            | Repris du Google Sheet                                                                   |

### `type_mouvement_t`

| Valeur      | Signification                                              |
| ----------- | ---------------------------------------------------------- |
| `recette`   | Argent qui entre dans l'asso                               |
| `depense`   | Argent qui sort de l'asso                                  |
| `transfert` | Argent qui change de porte-monnaie (ni recette ni dépense) |

### `statut_mouvement_t`

| Valeur   | Signification                 |
| -------- | ----------------------------- |
| `prevue` | Annoncée, pas encore payée    |
| `payee`  | Réellement payée ou encaissée |

### `type_compte_t`

| Valeur             | Signification                                                    |
| ------------------ | ---------------------------------------------------------------- |
| `stripe`           | Solde Stripe                                                     |
| `fonds_tresoriere` | Fonds de l'asso détenus sur le compte personnel de la Trésorière |
| `banque`           | Compte bancaire de l'asso (à ouvrir)                             |

### `methode_rattachement_t`

| Valeur           | Signification                                           |
| ---------------- | ------------------------------------------------------- |
| `lien_personnel` | Identifiant du membre ajouté au lien de paiement commun |
| `email`          | Adresse mail du payeur reconnue                         |
| `manuel`         | Rattaché à la main par la Trésorerie                    |

### `statut_avance_t`

| Valeur         | Signification                     |
| -------------- | --------------------------------- |
| `a_rembourser` | L'asso doit cette somme au membre |
| `rembourse`    | Remboursé                         |

### `statut_dossier_t`

| Valeur   | Signification                                                    |
| -------- | ---------------------------------------------------------------- |
| `ouvert` | En cours de recouvrement                                         |
| `regle`  | Fermé automatiquement : le membre est à jour                     |
| `perte`  | Dette passée en perte (proposition à valider avec la Trésorerie) |

### `mode_attribution_t`

| Valeur             | Signification                           |
| ------------------ | --------------------------------------- |
| `meme_responsable` | Responsable précédent du membre         |
| `repartition`      | Membre de la Trésorerie le moins chargé |
| `manuel`           | Choisi à la main                        |

### `type_action_t`

| Valeur     | Signification            |
| ---------- | ------------------------ |
| `appel`    | Appel téléphonique       |
| `message`  | Message (mail, WhatsApp) |
| `promesse` | Promesse de paiement     |
| `remarque` | Remarque libre           |

### `module_t`

| Valeur                 | Signification              |
| ---------------------- | -------------------------- |
| `tableau_de_bord`      | Tableau de bord            |
| `contributions`        | Contributions              |
| `paiements`            | Paiements                  |
| `caisse`               | Caisse et porte-monnaie    |
| `depenses_recurrentes` | Dépenses récurrentes       |
| `avances`              | Avances des membres        |
| `recouvrement`         | Recouvrement et relances   |
| `evenements`           | Événements et financements |
| `budget`               | Budget et simulations      |
| `analyses`             | Analyses et prévisions     |
| `rapports`             | Rapports et exports        |
| `parametres`           | Paramètres                 |

### `niveau_droit_t`

| Valeur         | Signification                |
| -------------- | ---------------------------- |
| `aucun`        | Module invisible             |
| `lecture`      | Consultation seule           |
| `modification` | Consultation et modification |

### `type_prediction_t`

| Valeur               | Signification                     |
| -------------------- | --------------------------------- |
| `solde_fin_exercice` | Solde prévu en fin d'exercice     |
| `depenses`           | Dépenses prévues par mois         |
| `taux_recouvrement`  | Taux de recouvrement du mois      |
| `risque_retard`      | Probabilité de retard d'un membre |

### `type_notification_t`

| Valeur                       | Signification                                             |
| ---------------------------- | --------------------------------------------------------- |
| `membre_suspendu`            | Membre suspendu, cotisation clôturée automatiquement      |
| `paiement_non_reconnu`       | Paiement Stripe à rattacher                               |
| `webhook_en_panne`           | Aucun événement Stripe reçu depuis X jours                |
| `ecart_solde`                | Écart entre le solde Stripe ou les fonds détenus et l'app |
| `versement_echoue`           | Versement Stripe en échec                                 |
| `sauvegarde_echouee`         | Sauvegarde mensuelle ou hebdomadaire en échec             |
| `budget_depasse`             | Budget consommé au-delà du seuil (80 % par défaut)        |
| `depense_recurrente_impayee` | Dépense récurrente prévue non payée en fin de mois        |
| `abonnement_echeance`        | Abonnement arrivant à échéance                            |
| `justificatif_manquant`      | Dépense sans justificatif après X jours                   |
| `avance_non_remboursee`      | Avance d'un membre non remboursée après X jours           |
| `dossier_attribue`           | Nouveaux dossiers de recouvrement attribués               |
| `liste_retards`              | Liste des membres en retard (le 29)                       |
| `justification_subvention`   | Échéance de justification d'une subvention proche         |
| `rapport_pret`               | Rapport mensuel généré                                    |
| `modif_exercice_clos`        | Tentative de modification d'un exercice clôturé           |

À ajouter (CDC v3) : `billetterie` dans `type_recette_t`. Les types `base_simulation_t`, `visibilite_t`, `categorie_hypothese_t`, `type_prediction_t` concernent des tables **idée**.

## Vues

| Vue                           | Utilisée par                             | Colonnes                                                                                                             | Calcul                                                                                                                                                                                                                        |
| ----------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v_situation_membre`          | Espace Membre (lecture), app trésorerie  | user_id, prenom, nom, statut_cotisant_actuel, total_du, total_paye, solde, etat, mois_de_retard, dernier_paiement_le | Somme des échéances non annulées moins somme des paiements de cotisation rattachés. etat : a_jour (solde = 0), en_retard (solde > 0), en_avance (solde < 0), non_renseigne (aucun statut cotisant), inactif (statut clôturé). |
| `v_solde_compte`              | Caisse, tableau de bord, rapport mensuel | compte_id, date, entrees, sorties, solde                                                                             | Pour chaque porte-monnaie : solde d'ouverture plus cumul des mouvements payés non annulés (transferts compris). Le solde total est la somme des porte-monnaie actifs.                                                         |
| `v_depenses_mensuelles`       | Analyses, rapport mensuel                | exercice, mois_rattachement, nature, centre, montant                                                                 | Sorties regroupées par mois de rattachement, nature et commission. Remplace l'onglet Dépenses 2026.                                                                                                                           |
| `v_resultat_evenement`        | Fiche événement                          | evenement_id, recettes, depenses, frais_stripe, resultat, billets_vendus, seuil_rentabilite                          | Recettes et dépenses liées à l'événement ; seuil = budget_depenses / prix_billet arrondi au supérieur.                                                                                                                        |
| `v_best_estimate`             | Prévision, budget                        | exercice, mois, nature, centre, realise, prevu, estimation                                                           | Réalisé pour les mois passés, budget (ou moyenne des mois passés à défaut) pour les mois à venir. Remplace Best Estimate LV1 et LV2.                                                                                          |
| `v_suivi_financement`         | Fiche financement, alertes               | financement_id, montant_accorde, montant_verse, reste_a_verser, jours_avant_justification                            | montant_verse = somme des paiements liés au financement.                                                                                                                                                                      |
| `v_avances_en_cours`          | Avances, alertes                         | user_id, total_du, plus_ancienne_avance                                                                              | Avances au statut a_rembourser, groupées par membre. Le total est déduit de l'argent disponible.                                                                                                                              |
| `v_tresorerie_previsionnelle` | Budget, analyses                         | mois, solde_debut, cotisations_attendues, depenses_prevues, solde_fin_estime                                         | Solde actuel plus cotisations attendues, moins dépenses récurrentes prévues, budgets des événements à venir et avances à rembourser, mois par mois sur la fenêtre choisie.                                                    |
| `v_dossiers_recouvrement`     | Recouvrement                             | dossier_id, user_id, responsable_id, montant_du_actuel, jours_ouverts, derniere_action                               | Dossiers ouverts avec le solde dû recalculé et la dernière action notée.                                                                                                                                                      |

À ajouter (CDC v3) : `v_mois_dus`, `v_historique_cotisations`, `v_blocage_seances`, `v_solde_apres_reglements`. `v_resultat_evenement` et `v_best_estimate` dépendent des questions ouvertes et du périmètre réduit.
