# Architecture de l'application de trésorerie (état au 13/12/2026)

> Les schémas sont écrits en **Mermaid** : GitHub et VS Code (extension _Markdown Preview Mermaid
> Support_) les affichent comme des diagrammes. Les nœuds renvoient aux dossiers du dépôt. Ce qui
> est en pointillés n'existe pas encore.

L'application a **trois points d'entrée** : les écrans de la Trésorerie (`web/`), les webhooks
Stripe et la tâche planifiée quotidienne. Les trois finissent au même endroit : un **service de
l'API** qui applique les règles métier et écrit dans le schéma `tresorerie`. L'Espace Membre, lui,
ne fait que **lire** des vues et envoyer les loyers de séance.

---

## 1. Vue en couches

```mermaid
flowchart TB
    subgraph Entrees["Points d'entrée"]
        UI["Écrans de la Trésorerie<br/>web/ · Next.js"]
        WH["Webhooks Stripe<br/>paiements, abonnements, versements"]
        TICK["Tick quotidien<br/>cron Vercel 6 h UTC"]
        GHA["GitHub Actions<br/>sauvegarde hebdomadaire"]
        EMI["Espace Membre<br/>loyer d'une séance créée"]
    end

    subgraph API["API · api/ · FastAPI"]
        RT["api/v1/<domaine>.py<br/>routes minces"]
        DEP["dependencies.py<br/>jeton, habilitation, droit_module"]
        SCH["schemas/<br/>validation Pydantic"]
        SVC["services/<br/>règles métier RG-01 à RG-17"]
        REP["repositories/<br/>accès aux données"]
        EXT["services/stripe_service.py<br/>services/mail_service.py"]:::futur
    end

    subgraph Web["Lecture · web/"]
        WREP["src/repositories/<br/>lecture des vues sous RLS"]
    end

    subgraph Stockage["Stockage · Supabase espace-membre"]
        TRESO[("schéma tresorerie<br/>tables, vues, RLS, audit")]
        PUB[("schéma public<br/>Espace Membre, lu seulement")]
        FILES[("Storage privé<br/>justificatifs, rapports")]
    end

    subgraph Externes["Services externes"]
        STR["Stripe"]
        GWS["Google Workspace<br/>connexion, mails"]
        WA["WhatsApp<br/>lien prérempli"]
    end

    UI -- écritures --> RT
    UI -- lectures --> WREP --> TRESO
    WH --> RT
    TICK --> RT
    EMI --> RT
    GHA -. copie .-> TRESO
    RT --> DEP --> SCH --> SVC --> REP --> TRESO
    REP --> PUB
    SVC --> EXT
    EXT --> STR & GWS
    UI -.-> WA
    SVC --> FILES

    classDef futur stroke-dasharray: 5 5
```

**Ce qu'il faut retenir :**

- **Le web lit, l'API écrit.** Les écrans lisent les vues directement (rapide, filtré par la RLS) ;
  toute écriture passe par l'API, qui revérifie les droits. Une règle métier n'existe qu'à un
  endroit : le service.
- **La base calcule.** Soldes, mois dus, retards, blocage des séances : ce sont des **vues SQL**.
  Le code ne recalcule jamais un solde de son côté.
- **Les routes sont minces.** Une route vérifie les droits, valide, appelle un service, répond.
  Les webhooks, le tick et les écrans réutilisent exactement les mêmes services.
- **Rien ne se supprime.** Les repositories n'ont pas de méthode de suppression sur les tables
  financières ; la RLS l'interdit de toute façon.

---

## 2. Un paiement Stripe, de bout en bout

```mermaid
flowchart TD
    S["Stripe envoie un webhook<br/>POST /api/v1/stripe/webhook"] --> SIG{"Signature valide ?<br/>(STRIPE_WEBHOOK_SECRET)"}
    SIG -- non --> R400["400, rien n'est lu ni écrit"]
    SIG -- oui --> DUP{"Événement déjà traité ?<br/>(identifiant Stripe unique en base)"}
    DUP -- oui --> R200A["200, rien de plus<br/>(Stripe renvoie parfois deux fois)"]
    DUP -- non --> TYPE{"Type d'événement ?"}

    TYPE -- "checkout.session.completed<br/>invoice.paid" --> FEES["Lit les frais réels<br/>de la transaction chez Stripe"]
    FEES --> PAY["paiement : brut, frais, net, date<br/>+ mouvement de recette sur le porte-monnaie Stripe"]
    PAY --> ID{"client_reference_id<br/>ou abonnement connu ?"}
    ID -- oui --> OK["Rattaché au membre<br/>méthode : lien_personnel"]
    ID -- non --> MAIL{"Mail du payeur =<br/>mail d'un membre ?"}
    MAIL -- oui --> OK2["Rattaché au membre<br/>méthode : email"]
    MAIL -- non --> WAIT["Paiement en attente<br/>+ cloche et mail à la Trésorerie"]
    WAIT --> MAN["La Trésorerie rattache en un clic<br/>l'app propose le membre probable<br/>méthode : manuel"]

    TYPE -- "payout.paid" --> TR["Transfert : sortie du solde Stripe,<br/>entrée dans les fonds détenus (RG-09)"]
    TYPE -- "payout.failed" --> ALR["Alerte immédiate"]
    TYPE -- autre --> IGN["200, ignoré"]

    OK & OK2 & MAN --> VUE["Vues recalculées :<br/>solde, mois dus, historique<br/>visibles dans l'Espace Membre"]
```

**À retenir** : on vérifie **la signature avant tout**, puis **l'unicité de l'événement**. Un même
paiement reçu deux fois ne crée jamais deux recettes. Les frais sont **lus chez Stripe**, jamais
calculés par une formule. Leur traitement comptable dépend de la question 3 du CDC (RG-03).

Le même parcours vu dans le temps :

```mermaid
sequenceDiagram
    actor M as Membre
    participant EM as Espace Membre
    participant S as Stripe
    participant A as API trésorerie
    participant DB as Base
    M->>EM: coche les mois à régler
    EM->>DB: lit v_mois_dus
    EM->>S: ouvre le lien commun (client_reference_id, mail, montant)
    M->>S: paie par carte
    S->>A: webhook checkout.session.completed
    A->>A: signature, unicité
    A->>S: lit les frais réels
    A->>DB: paiement + mouvement + rattachement
    DB-->>EM: solde et historique à jour
```

---

## 3. Une écriture depuis un écran, de bout en bout

Exemple : la Trésorière règle le loyer de février avec la preuve de paiement.

```mermaid
sequenceDiagram
    participant N as Navigateur
    participant W as web (action serveur)
    participant A as API (route)
    participant D as dependencies.py
    participant S as services/mouvement_service.py
    participant DB as Base
    N->>W: envoie le formulaire
    W->>W: validation Zod (montant, date, fichier)
    W->>A: PATCH /api/v1/mouvements/{id}/regler + jeton de session
    A->>D: jeton valide ? habilitation active ? droit « modification » sur Caisse ?
    alt droit refusé
        D-->>A: 403 droit_insuffisant
        A-->>W: erreur
        W-->>N: message clair, rien n'est écrit
    else droit accordé
        A->>S: regler_mouvement(...)
        S->>DB: exercice clôturé ? (RG-01)
        S->>DB: statut prevue → payee, regle_le, preuve (une transaction)
        DB->>DB: trigger d'audit : avant, après, auteur
        S-->>A: mouvement réglé
        A-->>W: 200
        W-->>N: page rechargée, séances débloquées si c'était le loyer bloquant (RG-16)
    end
```

Ce schéma « **valider → vérifier les droits → écrire en une transaction → journaliser** » est le
même pour toutes les écritures. Une modification sans règlement suit le même chemin avec un **motif
obligatoire** (RG-13).

---

## 4. Le tick quotidien

```mermaid
flowchart TD
    C["Cron Vercel, chaque jour 6 h UTC<br/>GET /api/v1/cron/tick + CRON_SECRET"] --> AUTH{"Secret valide ?"}
    AUTH -- non --> R401["401"]
    AUTH -- oui --> D["Date du jour en Europe/Paris"]
    D --> NUIT["Chaque jour :<br/>solde Stripe comparé à l'app (alerte si écart),<br/>récapitulatif des alertes, vues lourdes rafraîchies"]
    D --> J{"Quel jour du mois ?"}
    J -- "1er" --> J1["Échéances du mois (RG-02, RG-05)<br/>lignes à régler des dépenses récurrentes<br/>rapport mensuel + export de sauvegarde"]
    J -- "5" --> J5["Mois non réglés → en retard (RG-14)<br/>relance mail automatique"]
    J -- "29" --> J29["Mail à la Trésorière : membres toujours en retard<br/>ouverture et attribution des dossiers"]
    J -- autre --> RIEN["Rien de daté"]
    J1 & J5 & J29 --> LONG["Tâches longues en arrière-plan<br/>fin signalée par la cloche"]
```

**À retenir** : un **seul** cron, qui décide selon la date **de Paris**. Chaque tâche datée vérifie
qu'elle n'a pas déjà tourné ce jour-là : relancer le tick à la main ne crée jamais deux fois les
échéances. La relance WhatsApp du 25 n'est pas automatique : la Trésorerie la déclenche depuis
l'écran Recouvrement.

---

## 5. Le lien avec l'Espace Membre

```mermaid
flowchart LR
    subgraph public["Schéma public · Espace Membre · Alembic"]
        U[users]
        C[commissions]
        SE[séances]
    end
    subgraph tresorerie["Schéma tresorerie · migrations Supabase"]
        E[echeance]
        P[paiement]
        M[mouvement]
        V["vues : v_situation_membre, v_mois_dus,<br/>v_historique_cotisations, v_blocage_seances"]
    end
    U -- user_id --> E & P
    C -- commission_id --> M
    SE -- seance_id --> M
    V -- lues par --> EMR["Espace Membre :<br/>page « Ma cotisation »,<br/>création de séance"]
```

Création d'une séance dans l'Espace Membre :

```mermaid
flowchart TD
    A["Un membre du Bureau crée une séance"] --> B{"v_blocage_seances :<br/>un loyer d'un mois précédent impayé ?"}
    B -- oui --> X["Création refusée<br/>message : loyer de <mois> à régler"]
    B -- non --> C["Séance créée dans l'Espace Membre"]
    C --> D["POST /api/v1/seances/loyers<br/>montant, salle, date limite"]
    D --> E["mouvement : dépense à régler, liée à la séance"]
```

**À retenir** : aucune donnée n'est recopiée d'un schéma à l'autre. La trésorerie lit `users` (nom,
mail, téléphone, statut), `commissions` et les séances ; elle ne voit pas la composition des
commissions. L'Espace Membre lit des vues et n'écrit dans la trésorerie que par l'API.

---

## 6. Les porte-monnaie

```mermaid
flowchart LR
    P["Paiements Stripe"] --> ST["Solde Stripe<br/>vérifié chaque nuit"]
    ST -- "versement manuel<br/>webhook payout.paid" --> FT["Fonds détenus<br/>par la Trésorière"]
    FT -- paie --> D["Dépenses<br/>facture, preuve de paiement"]
    AV["Membre qui avance"] -- paie à la place --> D
    FT -- rembourse --> AV
    B["Compte bancaire<br/>à ouvrir"]:::futur
    classDef futur stroke-dasharray: 5 5
```

Un transfert crée **deux** lignes `mouvement` de type `transfert`, reliées par `transfert_id` : ce
n'est ni une recette ni une dépense, le solde total ne bouge pas.

---

## 7. Connexion et droits

```mermaid
flowchart TD
    L["Se connecter"] --> G["Google OAuth"]
    G --> DOM{"Compte @manssuetude.com ?<br/>(vérifié côté serveur)"}
    DOM -- non --> X1["Refus"]
    DOM -- oui --> H{"habilitation active ?"}
    H -- non --> X2["Refus : demander l'accès à l'administrateur"]
    H -- oui --> MOD["Pour chaque module :<br/>droit_module"]
    MOD --> N{"Niveau ?"}
    N -- aucun --> INV["Module invisible, lectures refusées par la RLS"]
    N -- lecture --> LEC["Écrans en lecture seule"]
    N -- modification --> ECR["Écritures autorisées<br/>(revérifiées par l'API)"]
```

La validation en deux étapes est imposée par la console Google Workspace. Détails :
[`securite-donnees.md`](securite-donnees.md).

---

## 8. Carte des dossiers

```
App-treso/
├── web/                      # écrans (Next.js)
│   ├── src/app/                  pages et layouts (App Router)
│   ├── src/components/           composants, sans accès à la base
│   ├── src/hooks/                état d'écran réutilisable
│   ├── src/repositories/         lectures des vues, client Supabase de l'utilisateur
│   ├── src/services/             écritures : appellent l'API
│   ├── src/lib/                  client Supabase, apiClient, validation Zod
│   ├── src/utils/                fonctions pures (money.ts : centimes, affichage en euros)
│   ├── src/styles/               tokens.css (seules couleurs autorisées), globals.css
│   └── tests/                    node --test : fonctions pures + test d'architecture
├── api/                      # API (FastAPI)
│   ├── app/main.py               application, routeurs
│   ├── app/api/v1/               une route par domaine (health.py en place)
│   ├── app/core/                 config.py (variables d'environnement), exceptions
│   ├── app/schemas/              Pydantic : entrées et sorties
│   ├── app/services/             règles métier, Stripe, mails, PDF
│   ├── app/repositories/         accès aux données
│   ├── app/utils/                money.py : Decimal, jamais de float
│   ├── tests/                    pytest
│   └── docs/                     un guide par domaine
├── supabase/migrations/      # AAAAMMJJHHMM_description.sql, jamais modifiées après fusion
├── docs/                     # cette documentation
└── .github/                  # CI (web, api, docs), modèles de PR et de tickets
```

---

## 9. Choix techniques

| Sujet            | Choix                                                     | Pourquoi                                                                                 | Écarté                                                                                  |
| ---------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Écrans           | **Next.js** + TypeScript strict                           | Lecture côté serveur près de la base, graphiques Recharts                                | React + Vite comme l'Espace Membre : pas de gain visible, une lecture de plus par l'API |
| Règles métier    | **FastAPI** séparé                                        | PDF, Excel et traitements de données plus solides en Python ; une seule porte d'écriture | Tout en Next.js                                                                         |
| Base             | **Schéma `tresorerie`** dans le projet de l'Espace Membre | Les membres ne sont jamais recopiés ; limite de deux projets du plan gratuit             | Projet Supabase séparé et synchronisation                                               |
| Migrations       | **Supabase** (SQL)                                        | Le schéma `public` reste à Alembic, chacun chez soi                                      | Alembic pour les deux schémas                                                           |
| Calculs          | **Vues SQL**                                              | Une seule source de vérité pour l'écran, l'Espace Membre et les rapports                 | Calculs dans le code                                                                    |
| Paiement → mois  | **Calculé**, pas stocké                                   | Impossible d'avoir une affectation qui contredit le solde                                | Table d'affectation                                                                     |
| Montants         | Centimes (web), `Decimal` (API), `numeric(12,2)`          | Aucune erreur d'arrondi                                                                  | Nombres à virgule                                                                       |
| Tâches datées    | **Un seul tick** quotidien                                | Un cron à surveiller, rejouable sans doublon                                             | Un cron par tâche                                                                       |
| Connexion        | **Google @manssuetude.com** + 2 étapes Workspace          | Comptes déjà gérés par l'asso                                                            | Mots de passe propres à l'app                                                           |
| Google Sheet PCS | **Abandonné**                                             | Pas de double outil à garder aligné                                                      | Synchronisation avec le Sheet                                                           |

Le détail de chaque décision est dans [`decisions/`](decisions/).

---

## 10. Où passent les données

| Étape                    | Ce qui sort de la base                                                          |
| ------------------------ | ------------------------------------------------------------------------------- |
| Écrans (`web`)           | Ce que la RLS autorise à la personne connectée, rien d'autre                    |
| Espace Membre            | La situation et l'historique **du membre connecté** uniquement                  |
| Stripe                   | Identifiant du membre et mail, pour rattacher le paiement ; aucune autre donnée |
| Mails (Google Workspace) | Nom, montant dû, mois concernés, au membre concerné                             |
| WhatsApp                 | Rien d'automatique : un lien prérempli ouvert par la Trésorerie                 |
| Rapports et sauvegardes  | Dossier à accès restreint, jamais dans le dépôt                                 |
| Journaux techniques      | Jamais de jeton, de mot de passe ni de donnée personnelle complète              |

---

## 11. Limites connues (à traiter dans les lots suivants)

1. **Seule la route `health` existe** : droits, webhooks, tick et services arrivent avec les lots 0
   et 1.
2. **Le dictionnaire de données n'a pas encore les ajouts du CDC v3** (date limite, preuve de
   paiement, abonnement, séance) : liste dans [`modele-donnees.md`](modele-donnees.md#9-écarts-entre-le-dictionnaire-et-le-cdc-v3).
3. **Démarrage à froid de l'API** : une à deux secondes après une période sans appel. Les tâches
   longues partent en arrière-plan.
4. **Plan gratuit Supabase sans sauvegarde automatique** : la sauvegarde hebdomadaire (T-077) doit
   être en place avant le lot 1.
5. **Questions ouvertes du CDC** : frais Stripe, chiffres du tableau de bord, suivi des événements,
   profondeur de l'historique, détail de la billetterie.
