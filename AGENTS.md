# AGENTS.md

Project architecture reference for AI agents and developers.

## Project Overview

An analytics + GIS dashboard. The analytics tab shows Chart.js charts; the map tab renders a GeoServer WMS layer with OpenLayers over an OSM base map. Built with TanStack Start, deployed on Netlify.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | TanStack Start 1.x (React 19, Vite 7) |
| Routing | TanStack Router — file-based under `src/routes/` |
| Styling | Tailwind CSS 4 (`@import "tailwindcss"` in styles.css) |
| Maps | OpenLayers 10 (`ol` package, dynamically imported) |
| Charts | Chart.js 4 + react-chartjs-2 |
| Deployment | Netlify (config in `netlify.toml`) |

## Directory Structure

```
src/
  routes/
    __root.tsx        # Root layout: top nav bar (Analytics + Map Viewer links)
    index.tsx         # /   — Analytics dashboard (bar, line, doughnut charts)
    map.tsx           # /map — GeoServer WMS map viewer (OpenLayers)
  styles.css          # Tailwind 4 + OpenLayers CSS imports
  router.tsx          # TanStack Router instantiation
public/               # Static assets served as-is
netlify.toml          # Build command, publish dir, dev server port
```

## Key Conventions

- **File-based routing** — every file in `src/routes/` becomes a route. API routes use the pattern `api.*.ts`.
- **Dynamic imports** — OpenLayers is loaded with `import()` inside `useEffect` to avoid SSR issues. Keep this pattern for any large browser-only library.
- **Tailwind 4** — uses `@import "tailwindcss"` (not `@tailwind` directives). Do not mix v3 syntax.
- **TypeScript strict mode** — `@/*` path alias resolves to `src/*`.
- **No global state library** — local `useState`/`useRef` is sufficient for current features.

## Non-Obvious Decisions

- **OpenLayers CSS** is imported in `styles.css` via `@import "ol/ol.css"`. Without this, zoom controls and attribution are unstyled.
- **WMS config is client-side only** — GeoServer URL and layer name live in React state so users can reconfigure without a redeploy. If persistence is needed, use Netlify Blobs or a database.
- **crossOrigin: 'anonymous'** is set on the TileWMS source — required for GeoServer endpoints on a different origin. GeoServer must have CORS enabled for the Netlify site domain.

## Adding New Map Layers

Edit `src/routes/map.tsx`. The `DEFAULT_CONFIG` object at the top controls the initial WMS endpoint. The `useEffect` that runs `initMap()` tears down and recreates the map whenever `config` state changes.

## Development Commands

```bash
npm install
npm run dev      # Vite dev server on port 3000
npm run build    # Production build → dist/
```
