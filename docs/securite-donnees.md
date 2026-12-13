# Sécurité et données personnelles

> Qui accède à quoi, comment c'est vérifié, où vivent les secrets, comment on protège les données des membres.

---

## 1. Connexion

- Uniquement avec un compte Google `@manssuetude.com` (domaine vérifié côté serveur, pas seulement dans l'écran).
- La validation en deux étapes est imposée dans la console Google Workspace (T-101).
- Il faut en plus une ligne active dans `habilitation`. Un compte Workspace désactivé ou une habilitation révoquée coupe l'accès immédiatement.
- Session limitée dans le temps ; chaque connexion est écrite dans `journal_audit`.

## 2. Droits par module

L'administrateur (Wilfried) donne à chaque personne, module par module, un niveau `aucun`, `lecture` ou `modification`. Il n'y a pas de profil figé. Le Bureau n'a aucun accès par défaut.

```mermaid
flowchart LR
  R[Requête] --> H{habilitation<br/>active ?}
  H -- non --> X[Refus]
  H -- oui --> D{droit_module<br/>sur ce module}
  D -- aucun --> X
  D -- lecture --> L[Lecture seule]
  D -- modification --> M[Lecture et écriture]
```

Modules : Tableau de bord, Contributions, Paiements, Caisse, Séances et loyers, Dépenses récurrentes, Avances, Recouvrement, Événements, Budget, Analyses, Rapports, Paramètres.

Une seule personne a le droit de saisir les dépenses et les avances.

## 3. Trois niveaux de contrôle

| Niveau | Contrôle                                                                                    |
| ------ | ------------------------------------------------------------------------------------------- |
| Écran  | Masque les modules et boutons sans droit. **Confort uniquement**, jamais une sécurité.      |
| API    | Vérifie le jeton, l'habilitation et le droit `modification` du module avant toute écriture. |
| Base   | RLS sur chaque table : une fonction vérifie `droit_module` pour chaque lecture et écriture. |

Une faille dans l'écran ne doit jamais suffire à lire ou modifier une donnée.

## 4. Secrets

| Secret                         | Où il vit                        | Jamais                    |
| ------------------------------ | -------------------------------- | ------------------------- |
| Clé `service_role` Supabase    | Variables Vercel du projet `api` | Dans `web`, dans le dépôt |
| Clés Stripe et secret webhook  | Variables Vercel du projet `api` | Dans `web`, dans le dépôt |
| `CRON_SECRET`                  | Vercel `api`, GitHub Actions     | Dans le dépôt             |
| Clé publique Supabase (`anon`) | `web`, publique par nature       | Utilisée sans RLS         |

- Les `.env` réels sont ignorés par Git. Les `.env.example` n'ont aucune valeur.
- En local et en prévisualisation : base de test et clés Stripe de test.
- Un secret exposé par erreur est **changé immédiatement**, même s'il a été retiré du dépôt.

## 5. Stripe

- Chaque webhook est vérifié par sa signature avant toute lecture.
- Chaque événement est traité une seule fois : l'identifiant Stripe est unique en base.
- L'API ne fait confiance qu'aux montants lus chez Stripe, jamais à un montant envoyé par le navigateur.

## 6. Base partagée avec l'Espace Membre

La trésorerie partage la base de l'Espace Membre. Les failles majeures relevées par l'audit RGPD de l'Espace Membre sont corrigées **avant le lot 1** (T-113) :

- modification d'une ressource sans contrôle du propriétaire ;
- code de connexion sans limite d'essais et stocké en clair ;
- journaux qui enregistrent les jetons et des données personnelles.

Le rôle utilisé par la trésorerie ne lit dans `public` que les colonnes nécessaires : `users` (nom, mail, téléphone, statut), `commissions`, séances.

## 7. Données personnelles

| Donnée                                   | Usage                      | Protection                                  |
| ---------------------------------------- | -------------------------- | ------------------------------------------- |
| Nom, mail, téléphone (lus dans `public`) | Rattachement, relances     | Jamais recopiés dans `tresorerie`           |
| Paiements, dettes, relances              | Suivi des cotisations      | Accès par module, audit                     |
| Mail et nom saisis chez Stripe           | Rattachement d'un paiement | Gardés sur le paiement, anonymisables       |
| Justificatifs                            | Preuve des dépenses        | Stockage privé, liens signés à durée courte |

- **Minimisation** : on ne stocke que ce qui sert la trésorerie.
- **Anonymisation** sur demande : un membre avec un historique financier est anonymisé (nom, mail, téléphone remplacés), jamais supprimé, pour garder des comptes justes.
- **Pas de données réelles** dans les tests, les maquettes et les captures d'écran des PR.
- **Journaux techniques** : jamais de jeton, de mot de passe ni de donnée personnelle complète.

## 8. Sauvegardes

| Fréquence      | Contenu                                                                    | Destination                           |
| -------------- | -------------------------------------------------------------------------- | ------------------------------------- |
| Chaque mois    | Export lisible : Excel de toutes les données, PDF des états, justificatifs | Dossier à accès restreint (à définir) |
| Chaque semaine | Copie technique complète de la base, restaurable                           | Stockage hors Supabase                |

Le plan gratuit de Supabase n'a aucune sauvegarde automatique : la sauvegarde hebdomadaire (T-077) est en place avant le lot 1. Un échec envoie une alerte immédiate.

## 9. En cas d'incident

1. Couper l'accès concerné (habilitation, secret, webhook).
2. Changer les secrets exposés.
3. Noter dans `docs/decisions/` ce qui s'est passé et ce qui change.
4. Prévenir la Trésorerie et le Bureau si des données de membres sont touchées.
