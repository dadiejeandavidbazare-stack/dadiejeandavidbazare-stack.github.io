# Portfolio — David BAZARE

Vite + React + Three.js (react-three-fiber) + Framer Motion. Bilingue FR/EN.

```bash
npm install
npm run dev        # http://localhost:5173  (?q=high|low|off force le niveau 3D)
npm run build      # → dist/
npm run check      # vérifie la présence des CV PDF avant déploiement
```

## À fournir avant mise en ligne
- `public/cv/CV_David_Bazare_FR.pdf` et `public/cv/CV_David_Bazare_EN.pdf`
- Visuels RelanceCash : déposer les PNG/JPG dans `source-images/` (ex. `relancecash.png`), lancer `npm run images`, puis mettre `image: '/img/relancecash.webp'` dans `src/data/projects.js`.
- Formspree : définir `VITE_FORMSPREE_ID` (fichier `.env` en local ; *Settings → Variables → Actions* sur GitHub). Sans identifiant, le formulaire ouvre un `mailto:`.

## Ajouter un projet
1. Copier un bloc dans `src/data/projects.js` (id, textes `fr` / `en`, `stack`, `image`, `link`).
2. (Optionnel) déposer le visuel dans `source-images/` puis `npm run images`.
3. Enregistrer : la carte et l'étude de cas apparaissent automatiquement.

## Déploiement
GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages. Dans le dépôt `dadiejeandavidbazare-stack.github.io` : *Settings → Pages → Source : GitHub Actions*.
