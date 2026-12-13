# Architecture

> Composants de l'application, circulation des données, lien avec l'Espace Membre, Stripe et tâches planifiées.

---

## 1. Vue d'ensemble

```mermaid
flowchart TB
  subgraph Entrées
    S[Stripe<br/>paiements, abonnements, versements]
    T[Saisie Trésorerie<br/>dépenses, avances, billetterie, justificatifs]
    EM1[Espace Membre<br/>membres, séances, suspensions]
  end

  subgraph App[Application de trésorerie]
    W[web · Next.js<br/>écrans, graphiques]
    A[api · FastAPI<br/>règles métier, Stripe, relances, PDF]
    DB[(Supabase<br/>schéma tresorerie)]
  end

  subgraph Sorties
    EM2[Espace Membre<br/>situation et historique du membre]
    R[Rapport mensuel<br/>mail HTML, PDF, page en ligne]
    N[Alertes et relances<br/>cloche, mails, WhatsApp]
    X[Exports et sauvegardes<br/>Excel, CSV, PDF]
  end

  S --> A
  T --> W --> A --> DB
  W -. lectures sous RLS .-> DB
  EM1 --> DB
  DB --> EM2
  A --> R
  A --> N
  A --> X
```

---

## 2. Responsabilités

| Composant      | Fait                                                                                                                   | Ne fait jamais                                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `web`          | Écrans, graphiques interactifs, lecture des vues sous RLS, formulaires validés par Zod                                 | Écrire en base, détenir une clé secrète                            |
| `api`          | Écritures à règle métier, webhooks Stripe, rattachement, transferts, relances, recouvrement, PDF et Excel, sauvegardes | Afficher des écrans                                                |
| Base           | Tables, contraintes, RLS, vues de calcul (soldes, mois dus, retards), audit                                            | Contenir de la logique cachée hors des vues et triggers documentés |
| Vercel         | Héberge `web` et `api` en région Dublin, lance le tick quotidien                                                       |                                                                    |
| GitHub Actions | CI, sauvegarde hebdomadaire de la base                                                                                 |                                                                    |

---

## 3. Lien avec l'Espace Membre

Une seule base pour les deux applications, deux schémas séparés.

```mermaid
flowchart LR
  subgraph public[Schéma public · Espace Membre · Alembic]
    U[users]
    C[commissions]
    SE[séances]
  end
  subgraph tresorerie[Schéma tresorerie · migrations Supabase]
    E[echeance]
    P[paiement]
    M[mouvement]
    V[vues : v_situation_membre,<br/>v_mois_dus, v_historique_cotisations,<br/>v_blocage_seances]
  end
  U -- user_id --> E
  U -- user_id --> P
  C -- commission_id --> M
  SE -- séance liée --> M
  V -- lecture par l'Espace Membre --> EMR[Page « Ma cotisation »]
```

- **La trésorerie lit** dans `public` : membres (nom, mail, téléphone, statut), commissions, séances. Elle ne lit pas la composition des commissions.
- **L'Espace Membre lit** dans `tresorerie` : la situation du membre, ses mois dus, l'historique de ses cotisations, et le blocage des séances.
- **L'Espace Membre écrit** dans la trésorerie uniquement via l'API : à la création d'une séance, il envoie le loyer de la salle (`POST /api/v1/seances/loyers`).
- Aucune donnée n'est recopiée d'un schéma à l'autre.

---

## 4. Parcours d'un paiement de cotisation

```mermaid
sequenceDiagram
  actor M as Membre
  participant EM as Espace Membre
  participant S as Stripe
  participant A as API trésorerie
  participant DB as Base

  M->>EM: coche les mois à régler
  EM->>S: ouvre le lien commun (client_reference_id, mail, montant)
  M->>S: paie par carte
  S->>A: webhook checkout.session.completed
  A->>A: vérifie la signature, ignore si déjà traité
  A->>S: lit les frais réels de la transaction
  A->>DB: paiement (brut, frais, net) + mouvement de recette
  alt membre reconnu (identifiant ou mail)
    A->>DB: rattachement au membre
    DB-->>EM: solde et historique à jour
  else non reconnu
    A->>DB: paiement « en attente » + notification
    Note over A,DB: la Trésorerie rattache en un clic,<br/>l'app propose le membre probable
  end
```

Les abonnements suivent le même chemin avec l'événement `invoice.paid` ; l'identifiant client Stripe porte le membre.

---

## 5. Porte-monnaie

```mermaid
flowchart LR
  P[Paiements Stripe] --> ST[Solde Stripe<br/>vérifié chaque nuit]
  ST -- versement manuel<br/>webhook payout.paid --> FT[Fonds détenus<br/>par la Trésorière]
  FT -- paie --> D[Dépenses<br/>facture, preuve de paiement]
  AV[Membre qui avance] -- paie à la place --> D
  FT -- rembourse --> AV
  B[Compte bancaire<br/>à ouvrir]:::futur
  classDef futur stroke-dasharray: 5 5
```

Un transfert entre porte-monnaie crée deux lignes `mouvement` de type `transfert`, reliées par `transfert_id` : ce n'est ni une recette ni une dépense.

---

## 6. Calendrier des tâches planifiées

Un seul cron Vercel (`/api/v1/cron/tick`, chaque jour à 6 h UTC) décide de ce qui doit tourner selon la date de Paris. Les sauvegardes lourdes tournent dans GitHub Actions.

| Quand          | Ce qui se passe                                                                                    | Où             |
| -------------- | -------------------------------------------------------------------------------------------------- | -------------- |
| En continu     | Paiements, abonnements, versements Stripe, rattachement, alertes urgentes                          | Webhooks → API |
| Chaque nuit    | Vérification du solde Stripe, récapitulatif des alertes, rafraîchissement des vues lourdes         | Tick → API     |
| Chaque semaine | Sauvegarde technique de la base                                                                    | GitHub Actions |
| Le 1er         | Échéances du mois, lignes à régler des dépenses récurrentes, rapport mensuel, export de sauvegarde | Tick → API     |
| Le 5           | Passage en retard, relance mail automatique                                                        | Tick → API     |
| À partir du 25 | Relance WhatsApp, déclenchée à la main par la Trésorerie                                           | Écran → API    |
| Le 29          | Mail à la Trésorière, ouverture et attribution des dossiers de recouvrement                        | Tick → API     |

```mermaid
gantt
  dateFormat  D
  axisFormat  %d
  title Un mois type
  section Automatique
  Échéances, rapport, export      :milestone, 1, 0d
  Retard + relance mail           :milestone, 5, 0d
  Mail Trésorière + dossiers      :milestone, 29, 0d
  section Trésorerie
  Relances WhatsApp               :25, 4d
```

---

## 7. Authentification et droits

```mermaid
sequenceDiagram
  actor T as Membre de la Trésorerie
  participant W as web
  participant G as Google
  participant DB as Supabase
  participant A as API

  T->>W: Se connecter
  W->>G: OAuth, domaine manssuetude.com uniquement
  G-->>W: identité (validation en deux étapes imposée par Workspace)
  W->>DB: session Supabase
  DB->>DB: habilitation active ? droit_module par module
  W->>A: écriture avec le jeton de session
  A->>A: vérifie le jeton et le droit « modification » du module
```

Détails : [`SECURITE_RGPD.md`](SECURITE_RGPD.md).

---

## 8. Déploiement

| Projet Vercel    | Dossier racine | Région | Particularités                                |
| ---------------- | -------------- | ------ | --------------------------------------------- |
| `tresorerie-web` | `web/`         | `dub1` | Variables publiques Supabase, `API_BASE_URL`  |
| `tresorerie-api` | `api/`         | `dub1` | Clés secrètes, cron quotidien, durée max 60 s |

Les deux se déploient à chaque fusion dans `main`. Les branches `web` et `api` ont des déploiements de prévisualisation branchés sur la base de test.

---

## 9. Anti-patterns interdits

- Écrire en base depuis le web, même « juste pour un champ ».
- Recalculer un solde dans le code alors qu'une vue le donne.
- Supprimer une ligne financière, ou la modifier sans motif.
- Lire `public` autrement que par les colonnes autorisées.
- Mettre une clé secrète dans une variable `NEXT_PUBLIC_*`.
- Lancer une tâche longue dans la requête au lieu de l'arrière-plan.
