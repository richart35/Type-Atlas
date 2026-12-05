# TYPE ATLAS

An interactive typography field guide built with React + Vite. Designed for GitHub Pages.

## Features
- Responsive full-width classification grid with family filters and search.
- 30+ style entries covering serif, sans serif, slab, scripts, blackletter, historical, display, monospace and digital/experimental categories.
- Individual style pages with specimen editor, characteristics, design rules, historical context, anatomy notes and typeface examples.
- Browser-local font upload lab for TTF, OTF, WOFF and WOFF2. It reads font metadata where possible and provides cautious heuristic suggestions. It does not upload font files.
- No backend or account required.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deploy to GitHub Pages
1. Create a GitHub repository and add these files.
2. In repository Settings → Pages, choose **GitHub Actions** as the source.
3. Add the workflow below at `.github/workflows/deploy.yml`.
4. Push to the `main` branch. The workflow builds and publishes the `dist` folder.

The Vite base path is configured automatically from `GITHUB_REPOSITORY` in Actions.

## Classification note
Typography categories overlap and naming conventions vary. The atlas distinguishes visual structures, historical lineages, use categories and font technologies. The identification lab is intentionally an estimate, not an authoritative classifier.
