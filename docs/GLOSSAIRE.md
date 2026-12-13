# Glossaire

> Le vocabulaire de la trésorerie, tel qu'il est utilisé dans le code, la base et les écrans.

| Terme                   | Dans le code               | Définition                                                                                      |
| ----------------------- | -------------------------- | ----------------------------------------------------------------------------------------------- |
| Exercice                | `exercice`                 | Année civile comptable. Clôturée, elle n'accepte plus d'écriture.                               |
| Statut cotisant         | `statut_cotisant`          | Membre, Bureau, CD ou CD+, sur une période. Fixe le tarif mensuel.                              |
| Grille tarifaire        | `grille_tarifaire`         | Prix mensuel brut de chaque statut, avec sa date d'effet.                                       |
| Échéance                | `echeance`                 | Ce qu'un membre doit pour un mois. Créée le 1er, montant figé.                                  |
| Paiement                | `paiement`                 | Argent reçu (Stripe ou saisi à la main pour la billetterie), avec brut, frais et net.           |
| Rattachement            | `methode_rattachement`     | Lien entre un paiement et le membre qui l'a fait.                                               |
| Mois dus                | `v_mois_dus`               | Mois pas encore entièrement payés, du plus ancien au plus récent. Calculés, jamais stockés.     |
| Solde d'un membre       | `v_situation_membre`       | Échéances dues moins total payé. Négatif = en avance.                                           |
| Retard                  | état `en_retard`           | Mois non réglé au 5 du mois.                                                                    |
| Abonnement              | `abonnement`               | Prélèvement mensuel Stripe d'un membre.                                                         |
| Porte-monnaie           | `compte_tresorerie`        | Endroit où se trouve l'argent : solde Stripe, fonds détenus par la Trésorière, compte bancaire. |
| Mouvement               | `mouvement`                | Ligne du journal de caisse : recette, dépense ou transfert.                                     |
| Transfert               | `type = transfert`         | Argent qui change de porte-monnaie. Ni recette ni dépense.                                      |
| Versement Stripe        | `stripe_payout_id`         | Envoi d'argent du solde Stripe vers les fonds détenus, déclenché par la Trésorière.             |
| Dépense à régler        | `statut = prevue`          | Dépense connue, pas encore payée, avec une date limite.                                         |
| Solde après règlements  | `v_solde_apres_reglements` | Solde disponible moins les dépenses à régler.                                                   |
| Nature                  | `nature`                   | Catégorie et sous-catégorie d'une dépense ou d'une recette.                                     |
| Avance                  | `avance_membre`            | Dépense payée par un membre à la place de l'asso, à lui rembourser.                             |
| Dépense récurrente      | `depense_recurrente`       | Engagement qui revient (abonnement, loyer fixe). Génère une dépense à régler chaque mois.       |
| Loyer de salle          | `mouvement.seance_id`      | Dépense liée à une séance. Impayé d'un mois précédent : bloque les nouvelles séances.           |
| Relance                 | `relance`                  | Rappel envoyé à un membre en retard : mail le 5, WhatsApp à partir du 25.                       |
| Dossier de recouvrement | `dossier_recouvrement`     | Suivi d'un membre toujours en retard le 29, confié à un membre de la Trésorerie.                |
| Tiers                   | `tiers`                    | Personne ou organisme extérieur : donateur, financeur, partenaire, fournisseur.                 |
| Financement             | `financement`              | Subvention ou partenariat : accordé, versé, à justifier.                                        |
| Habilitation            | `habilitation`             | Autorisation d'une personne à se connecter à l'app.                                             |
| Droit de module         | `droit_module`             | Niveau d'une personne sur un module : aucun, lecture, modification.                             |
| Journal d'audit         | `journal_audit`            | Trace de chaque création, modification (avec motif) et connexion.                               |
| Tick                    | `/api/v1/cron/tick`        | Tâche planifiée quotidienne qui lance ce qui doit tourner selon la date.                        |
