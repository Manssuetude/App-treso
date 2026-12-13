# API <Domaine> : guide

> Une phrase sur ce que couvre ce domaine. Copier ce gabarit en `<DOMAINE>_API.md` au moment d'écrire les routes.

Base : `/api/v1/<ressource>`

Toutes les routes exigent `Authorization: Bearer <jeton de session Supabase>`, sauf mention contraire.

---

## Droits

| Action          | Module     | Niveau requis  |
| --------------- | ---------- | -------------- |
| Lire            | `<module>` | `lecture`      |
| Créer, modifier | `<module>` | `modification` |

## Règles appliquées

- RG-xx : rappel en une ligne.

---

## Sommaire

1. [Lister](#1-get-apiv1ressource)
2. [Créer](#2-post-apiv1ressource)

---

## 1. `GET /api/v1/<ressource>`

Description courte.

**Paramètres de requête**

| Nom    | Type | Obligatoire | Description |
| ------ | ---- | ----------- | ----------- |
| `mois` | date | non         | 1er du mois |

**Réponse 200**

```json
{
  "items": [],
  "total": 0
}
```

---

## 2. `POST /api/v1/<ressource>`

**Corps**

```json
{
  "montant": "10.00",
  "motif": "Texte obligatoire pour une modification"
}
```

Les montants circulent en texte décimal (`"10.00"`), jamais en nombre à virgule.

**Réponse 201** : l'objet créé.

---

## Erreurs

| Statut | `code`              | Quand                              |
| ------ | ------------------- | ---------------------------------- |
| 401    | `non_connecte`      | Jeton absent ou expiré             |
| 403    | `droit_insuffisant` | Pas le niveau requis sur le module |
| 409    | `exercice_cloture`  | Écriture sur un exercice clôturé   |
| 422    | `donnees_invalides` | Corps refusé par la validation     |

Format : `{ "code": "...", "message": "Texte lisible en français" }`.
