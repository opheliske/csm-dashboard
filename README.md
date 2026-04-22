# Teale CSM Dashboard

Dashboard personnel pour Customer Success Manager — suivi de gestion de projet clients B2B (plateforme Teale, santé mentale).

## Stack technique

- React 18 + Vite 4 + TypeScript
- Tailwind CSS 3 + design system custom (palette santé mentale)
- Radix UI (composants UI accessibles)
- Recharts (graphiques santé client)
- date-fns (manipulation de dates, locale FR)
- React Router DOM v6
- Stockage : **localStorage** (100% client-side, pas de backend)

## Installation

```bash
# Prérequis : Node >= 16
npm install
```

## Lancement

```bash
npm run dev
# Ouvre http://localhost:5173
```

## Build production

```bash
npm run build
npm run preview
```

## Structure du projet

```
src/
├── components/
│   ├── layout/         # Sidebar, Layout (avec contexte Toast)
│   ├── client/
│   │   ├── HealthChart.tsx        # Graphique santé (recharts)
│   │   └── tabs/                  # Onglets fiche client
│   │       ├── NotesTab.tsx
│   │       ├── RdvTab.tsx
│   │       ├── SanteTab.tsx
│   │       ├── KitsTab.tsx
│   │       ├── AteliersTab.tsx
│   │       └── UpsellTab.tsx
│   ├── modals/         # AddClientModal
│   └── ui/             # Composants (Button, Card, Badge, Dialog, Tabs, Select, Toast…)
├── pages/
│   ├── Dashboard.tsx           # KPI + liste clients + alertes
│   ├── Clients.tsx             # Liste avec recherche
│   ├── ClientDetail.tsx        # Fiche client + onglets par phase
│   ├── CatalogueAteliers.tsx
│   └── CatalogueKits.tsx
├── hooks/
│   ├── useLocalStorage.ts
│   ├── useClients.ts           # CRUD clients + toutes sous-entités
│   ├── useCatalogueKits.ts
│   ├── useCatalogueAteliers.ts
│   ├── useToast.ts
│   └── useDarkMode.ts
├── lib/
│   └── utils.ts          # cn(), calcul churn, couleurs phase/santé
├── types/
│   └── index.ts          # Types TypeScript stricts
└── data/
    └── demoData.ts       # 3 clients + catalogues démo
```

## Données de démo

3 clients fictifs pré-chargés au premier lancement :

| Client | Phase | Santé | Collaborateurs |
|---|---|---|---|
| NovaTech Solutions | Run | Bon | 320 |
| Groupe Santé Plus | Onboarding | À risque | 850 |
| EcoStart | Kickoff | Excellent | 75 |

Pour repartir de zéro : `localStorage.clear()` dans la console du navigateur.

## Fonctionnalités

### Dashboard (`/`)
- KPIs : nb clients, clients à risque, churn notice <30j, opportunités upsell actives
- Alertes visuelles automatiques (bannière ambre)
- Liste triée par priorité (À risque en premier, puis par jours avant churn)
- Compte à rebours J-X coloré (rouge <30j, orange <90j, neutre sinon)

### Fiche client (`/client/:id`)
- Header avec sélecteur de phase, badge santé, churn countdown
- Onglets Kickoff / Onboarding / Run / Renew (chaque onglet filtre les données par phase)
- Sections : RDV (timeline prévu/réalisé/annulé), Notes, Kits partagés, Ateliers, Santé, Upsell
- Graphique d'évolution santé (recharts line chart)
- Alerte si santé "À risque"

### Catalogues (`/catalogue/ateliers`, `/catalogue/kits`)
- CRUD complet (créer, modifier, supprimer avec confirmation)
- Filtres par thématique et format
- Sélection depuis fiche client (modale avec recherche intégrée)

### UX
- Dark mode persisté (toggle sidebar)
- Toasts de confirmation sur toutes les actions
- Animations fade-in + hover micro-animations sur cards
- Design inspiré Linear/Notion : aéré, typographie nette
