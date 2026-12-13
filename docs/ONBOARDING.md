# Prise en main

> De zéro à l'application qui tourne en local, en une heure.

---

## 1. Avant de commencer

Il te faut :

- un compte `@manssuetude.com` et l'accès au dépôt GitHub ;
- Node 22 (`node -v`) et Python 3.12 (`python3 --version`) ;
- les identifiants de la **base de test** et les **clés Stripe de test**, demandés à Wilfried. Jamais ceux de la production ;
- l'accès au Drive C-Process (cahier des charges, dictionnaire, backlog).

À lire d'abord : le [README](../README.md), le [glossaire](GLOSSAIRE.md), les [règles métier](REGLES_METIER.md).

---

## 2. Récupérer le dépôt

```bash
git clone https://github.com/Manssuetude/app-tresorerie.git
cd app-tresorerie
npm install          # installe Husky et les hooks Git
```

---

## 3. Lancer l'API

```bash
cd api
python3 -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env               # renseigner les valeurs de TEST
uvicorn app.main:app --reload
```

Vérifier : <http://localhost:8000/api/v1/health> répond `{"status": "ok"}`, la documentation est sur <http://localhost:8000/docs>.

---

## 4. Lancer le web

```bash
cd web
npm install
cp .env.example .env.local         # renseigner les valeurs de TEST
npm run dev
```

Ouvrir <http://localhost:3000>.

---

## 5. Recevoir des webhooks Stripe en local

```bash
stripe login                        # compte Stripe en mode test
stripe listen --forward-to localhost:8000/api/v1/stripe/webhook
```

Copier le secret `whsec_...` affiché dans `api/.env` (`STRIPE_WEBHOOK_SECRET`). Déclencher un paiement de test :

```bash
stripe trigger checkout.session.completed
```

---

## 6. Vérifier que tout est vert

```bash
cd web && npm run typecheck && npm run lint && npm test && cd ..
cd api && ruff check . && pytest && cd ..
npm run docs:check
```

---

## 7. Première contribution

1. Choisir un ticket dans GitHub Projects, se l'attribuer, le passer « En cours ».
2. Lire la section du CDC et la règle RG-xx citées dans le ticket.
3. Coder en suivant la [charte](CHARTE_CODAGE.md), avec les tests.
4. Mettre à jour la documentation concernée.
5. Ouvrir la PR avec le modèle, attendre la relecture et la CI.

---

## 8. Problèmes fréquents

| Symptôme                                    | Cause probable                                       | Solution                                   |
| ------------------------------------------- | ---------------------------------------------------- | ------------------------------------------ |
| Le commit échoue sur `ruff`                 | `api/.venv` absent                                   | Créer l'environnement virtuel (étape 3)    |
| Les pages sont vides                        | Pas de droit dans `droit_module` sur la base de test | Demander à Wilfried de donner les droits   |
| `NEXT_PUBLIC_SUPABASE_URL ... obligatoires` | `.env.local` manquant                                | Étape 4                                    |
| Webhook refusé (400)                        | Secret `whsec_` d'une autre session                  | Recopier celui affiché par `stripe listen` |

---

← [QUALITY_GATES.md](QUALITY_GATES.md) · Retour au [README](../README.md)
