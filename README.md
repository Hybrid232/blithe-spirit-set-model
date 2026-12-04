# Blithe Spirit Set Model

An interactive 3D and 2D model of the set for a blackbox production of Noël Coward's *Blithe Spirit*. It shows a 1930s country-house living room with three-sided thrust seating.

Built with React, three.js, @react-three/fiber and @react-three/drei.

## Features

- **3D model** with orbit, zoom and pan, plus camera presets: Overview, House centre, House left, House right and Séance table.
- **2D ground plan**: a top-down orthographic view on a 1 m grid.
- **Arrange furniture**: drag pieces to move them. Q and E rotate the selected piece, and the arrow keys nudge it.
- **Colour schemes**: emerald and brass, claret and walnut, and blush and plum. Each colour can also be changed with a colour picker or a hex code.
- **Séance lighting**, auto-rotate and clickable labels with design notes.

Colour and layout changes are saved in the viewer's own browser.

This is a concept model for discussion. Positions and sizes are approximate, not construction drawings.

## Run locally

```bash
npm install
npm run dev
```

Then open the `/app.html` page that Vite prints. `app.html` is the source entry. The `index.html` in the repo root is a prebuilt copy of the site, so GitHub Pages works whether it serves the `main` branch, the `gh-pages` branch or the Actions build. After changing the source, run `npm run publish-root` to refresh it.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. **Settings → Pages** can be set to **GitHub Actions** (recommended), or to **Deploy from a branch** using either `main` or `gh-pages` at `/ (root)`.
