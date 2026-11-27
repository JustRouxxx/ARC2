# ARC — tableau de bord personnel (PWA iPhone)

React + TypeScript + Vite, sans dépendance externe à l'exécution. Publié sur GitHub Pages par `.github/workflows/deploy.yml`.

- `src/App.tsx` : défilement horizontal, cartes Liquid Glass, transitions
- `src/bubbles/` : une bulle = un fichier (`Compact` sur le tableau de bord, `Detail` en plein écran)
- `src/lib/` : réglages, stockage local, météo (Open-Meteo, sur autorisation), rappels, retour haptique
- `public/` : manifest, service worker, icônes

Ajouter une bulle : créer `src/bubbles/X.tsx`, l'ajouter dans `BUBBLES` (App.tsx) et `ALL_BUBBLES` (lib/settings.ts).
