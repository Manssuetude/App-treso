# Le besoin : ce que l'application doit faire

Copie de travail du [cahier des charges v3](https://docs.google.com/document/d/1zIneXYS2B27z74M37FyX6xQMrfWEI1Tp2PsoaMRP1ys/edit) (13/12/2026), pour qu'on comprenne le but du projet sans accès au Drive. Les numéros « CDC x.y » du backlog renvoient aux sections de ce fichier. Les règles de gestion détaillées sont dans [`regles-metier.md`](regles-metier.md).

---

## 1. Contexte et objectif

La trésorerie de Manssuétude tient aujourd'hui dans le Google Sheet **PCS-Manssuétude** et un Apps
Script qui rattache les paiements Stripe en comparant le nom du payeur. C'est fragile : rattachement
par le nom, formules recopiées chaque année et parfois cassées, sous-catégories cachées dans des
commentaires, aucune vue d'ensemble.

L'application doit :

- **remplacer complètement le Sheet** et automatiser ce qui peut l'être (paiements, échéances,
  relances, rapports, sauvegardes) ;
- donner une **lecture claire** de la situation financière, avec des graphiques ;
- garder une **trace de chaque euro et de chaque modification** ;
- éviter toute **double saisie** avec l'Espace Membre.

**Utilisateurs :** la commission Trésorerie (quelques personnes, dont la Trésorière). Les membres de
l'asso n'utilisent pas l'app : ils voient leur situation dans l'Espace Membre.

---

## 2. Périmètre

| Dans le périmètre                                                                                                                                                                                                                                                                                                                                             | Hors périmètre                                                                                                                                                                                                                    | Idées pour plus tard                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Cotisations (paiement par mois, abonnement), paiements Stripe, caisse et porte-monnaie, dépenses à régler, séances et loyers de salle, dépenses récurrentes, avances des membres, recouvrement et relances (mail, WhatsApp), événements et financements, budget et trésorerie prévisionnelle, analyses, rapports et exports, sauvegardes, paramètres et accès | Espèces et tout moyen de paiement autre que Stripe, lien avec le Sheet PCS, synchronisation bancaire, statistiques de parité, valorisation du bénévolat, reçus fiscaux, validation à deux des dépenses, accès des membres à l'app | Simulateur budgétaire, prévisions statistiques et ML, assistant en langage naturel, rapport d'AG en un clic |

---

## 3. Utilisateurs et accès

- Connexion avec un compte Google **@manssuetude.com** uniquement, validation en deux étapes
  imposée par Google Workspace.
- **Administrateur :** Wilfried. Il gère les utilisateurs, les droits, Stripe et les paramètres.
- **Droits par module** (aucun, lecture, modification), sans profil figé. Modules : Tableau de
  bord, Contributions, Paiements, Caisse, Séances et loyers, Dépenses récurrentes, Avances,
  Recouvrement, Événements, Budget, Analyses, Rapports, Paramètres.
- **Bureau :** aucun accès par défaut.
- **Une seule personne** saisit les dépenses et les avances.
- Chaque connexion, modification (avec motif) et changement de droit est journalisé.

---

## 4. Architecture et liens avec l'Espace Membre

Voir [`architecture.md`](architecture.md). En bref : base commune avec l'Espace Membre (schéma
`tresorerie` séparé), Next.js pour les écrans, FastAPI pour les écritures et Stripe, Vercel en
région Dublin.

## 5. Règles de gestion

RG-01 à RG-17 : voir [`regles-metier.md`](regles-metier.md).

---

## 6. Fonctionnalités

### 6.1 Tableau de bord

Quatre ou cinq chiffres clés, **à valider par Ken** (question 2). Proposition : solde disponible,
solde après règlement de ce qui reste dû, cotisations encaissées du mois, cotisations en retard,
dépenses à régler. Liste des dépenses à régler triées par date limite (en rouge si dépassée),
bandeaux d'alerte (séances bloquées, membres en retard).

### 6.2 Contributions

- Liste des membres : statut, attendu, payé, reste dû, état (à jour, en retard, en avance,
  inactif), filtres, recherche.
- Grille membres × mois en couleurs (payé, partiel, dû, inactif).
- Fiche membre : historique complet des cotisations (date, mois couverts, montant, reçu Stripe,
  reprise comprise), statuts, échéances, relances, dossier de recouvrement, abonnement.
- Changement de statut à partir d'un mois ; échéances créées le 1er de chaque mois.
- Export Excel.

### 6.3 Paiements

- Paiements Stripe avec brut, frais et net, type (ponctuel ou abonnement), méthode de rattachement.
- Boîte des paiements en attente, rattachement en un clic avec suggestion.
- Liens de paiement par statut (abonnement ou paiement unique), configurés par l'administrateur.

### 6.4 Caisse et porte-monnaie

- Saisie rapide sur téléphone : date, mois de rattachement, montant, nature, commission, séance
  ou événement, porte-monnaie, facture.
- Dépense **à régler** avec date limite, puis réglée avec date et preuve de paiement.
- Modification avec motif obligatoire.
- Solde par porte-monnaie, solde total, solde après règlements, transferts, vérification nocturne
  du solde Stripe, contrôle mensuel des fonds détenus, aide au transfert.
- Journal filtrable.

### 6.5 Séances et loyers de salle

- Loyers par mois, réglés ou à régler.
- À la création d'une séance dans l'Espace Membre, le loyer est créé ici en dépense à régler.
- Création de séances bloquée tant qu'un loyer d'un mois précédent est impayé (RG-16).

### 6.6 Dépenses récurrentes

Engagements (abonnements, loyers fixes), coût fixe mensuel, une ligne à régler chaque mois, alertes
si impayée ou si un abonnement arrive à échéance.

### 6.7 Avances des membres

Remboursements en attente, total dû aux membres, alerte après X jours.

### 6.8 Recouvrement et relances

| Quand          | Quoi                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Le 5           | Mail automatique à chaque membre en retard : mois dus, total, lien de paiement                    |
| À partir du 25 | Relance WhatsApp déclenchée par la Trésorerie : message prérempli, numéro du profil Espace Membre |
| Le 29          | Mail à la Trésorière avec les membres toujours en retard ; ouverture des dossiers de recouvrement |

Dossiers attribués au précédent responsable, sinon au membre de la Trésorerie le moins chargé ;
actions notées ; fermeture automatique quand le membre est à jour. Pas de suspension automatique.

### 6.9 Événements et financements

Niveau de suivi des événements **à confirmer** (question 4). Billetterie hors Stripe, saisie à la
main. Tiers (donateurs, financeurs, partenaires, fournisseurs) ; subventions : accordé, versé, date
limite de justification.

### 6.10 Budget

Budget annuel par nature et par commission (prévu, dépensé, reste, alerte à 80 %), demandes de
budget des commissions, trésorerie prévisionnelle sur 1 à 12 mois.

### 6.11 Analyses

Cotisations, dépenses, trésorerie, avec filtres par période et commission et comparaison avec
l'année précédente.

### 6.12 Rapports et exports

Le 1er de chaque mois : mail HTML à la Trésorerie, état de caisse en PDF, page en ligne
interactive. Exports Excel, CSV, PDF.

### 6.13 Sauvegardes

Export lisible chaque mois (dossier restreint), copie technique de la base chaque semaine, alerte
en cas d'échec.

### 6.14 Alertes

Cloche dans l'app et mail : immédiat pour les urgences, récapitulatif quotidien pour le reste.

### 6.15 Paramètres

Jour limite d'entrée, grille tarifaire, liens Stripe, catégories, dates de relance, modèles des
messages, seuils et délais, destinataires du rapport, utilisateurs et droits.

---

## 7. Calendrier des automatismes

Voir [`architecture.md`](architecture.md#4-le-tick-quotidien).

## 8. Exigences générales

Sécurité par ligne (RLS), clés côté serveur, audit, utilisable sur téléphone, thème clair et
sombre, plans gratuits, aucun développement sur la base de production. Détails :
[`securite-donnees.md`](securite-donnees.md) et [`charte-codage.md`](charte-codage.md).

## 9. Dépendances côté Espace Membre

Page « Ma cotisation » (mois dus à cocher, paiement, abonnement), historique des cotisations,
avertissement de retard sans coupure d'accès, blocage des séances et envoi du loyer, validation des
intégrations qui ouvre le statut cotisant, commissions Bureau et Trésorerie fermées.

## 10. Ordre de livraison et transition

Lots 0 à 5 : voir [`backlog.md`](backlog.md). Reprise des données au 31/12/2026 (soldes, dettes,
historique), validée nom par nom par la Trésorière. Le Sheet PCS est abandonné à la mise en
service.

---

## 11. Questions ouvertes

| N°  | Pour                  | Question                                                                                                | Ce qui en dépend                   |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| 1   | Ken                   | Module Paiements « uniquement Wilfried » : configuration Stripe seule, ou aussi le traitement courant ? | Droits du module Paiements (T-031) |
| 2   | Ken                   | Quels 4 ou 5 chiffres clés au tableau de bord ?                                                         | T-087                              |
| 3   | Ken                   | Frais Stripe : seulement affichés, ou aussi une dépense « Frais bancaires » ?                           | RG-03, T-041                       |
| 4   | Ken                   | Événements : suivi complet, simple étiquette, ou rien ?                                                 | Lot 5, T-082                       |
| 5   | Trésorerie            | Historique des cotisations : 2026 seulement, ou les années précédentes ?                                | Reprise T-034                      |
| 6   | Auteur de la maquette | Billetterie : que saisir, et dans quel porte-monnaie arrive l'argent ?                                  | RG-17                              |

**Tant qu'une question est ouverte, on ne code pas ce qui en dépend.** Une IA qui tombe dessus le
signale au lieu de choisir à la place de l'équipe.
