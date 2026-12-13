# 0001 · Next.js pour les écrans, FastAPI pour l'API

- **Statut :** acceptée
- **Date :** 2026-12-04
- **Décideurs :** Wilfried, Yann

## Contexte

L'app doit offrir des écrans très interactifs (graphiques, saisie sur téléphone) et des traitements lourds côté serveur : webhooks Stripe, génération de PDF et d'Excel, sauvegardes. Les deux développeurs maîtrisent JavaScript et Python.

## Décision

- `web/` en Next.js (TypeScript strict, Recharts) : écrans, lecture directe de la base sous RLS.
- `api/` en FastAPI (Python) : écritures à règle métier, Stripe, relances, documents, sauvegardes.
- Les deux sur Vercel en région Dublin, près de la base.

## Options écartées

- Tout en Next.js : la génération de PDF et d'Excel et les traitements de données sont plus simples et plus solides en Python.
- React + Vite comme l'Espace Membre : pas de gain de vitesse visible pour un outil interne ; Next.js permet de lire la base côté serveur sans passer par l'API.

## Conséquences

- Deux langages à maintenir, deux jobs de CI.
- Un démarrage à froid de l'API (une à deux secondes) après une période d'inactivité : les tâches longues partent en arrière-plan.
