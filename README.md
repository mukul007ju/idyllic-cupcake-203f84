# GeoServer Dashboard

A web application that combines an analytics dashboard with an interactive GeoServer WMS map viewer. Built with TanStack Start and deployed on Netlify.

## What it does

- **Analytics Dashboard** (`/`) — displays revenue, user growth, and sales charts powered by Chart.js.
- **Map Viewer** (`/map`) — connects to any GeoServer WMS endpoint and renders the layer on an interactive OpenLayers map over an OpenStreetMap base layer. Layer URL, name, center coordinates, and zoom level are all configurable from the browser — no code changes required.

## Key Technologies

| Purpose | Technology |
|---------|-----------|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19 + Vite 7) |
| Routing | TanStack Router (file-based) |
| Styling | Tailwind CSS 4 |
| Charts | Chart.js + react-chartjs-2 |
| Map | [OpenLayers 10](https://openlayers.org/) |
| Deployment | [Netlify](https://netlify.com) |

## Running locally

```bash
npm install
npm run dev        # starts dev server on http://localhost:3000
```

## Connecting your GeoServer WMS Layer

1. Open the app and click **Map Viewer** in the top navigation.
2. Click **Configure Layer** to open the settings panel.
3. Enter:
   - **GeoServer WMS URL** — e.g. `http://your-server:8080/geoserver/wms`
   - **Layer Name** — e.g. `workspace:layer_name` (as shown in GeoServer Layer Preview)
   - **Center Longitude / Latitude** — map center in decimal degrees
   - **Zoom Level** — 1 (world) to 20 (building detail)
4. Click **Apply & Load Layer**.

> **CORS**: If your GeoServer runs on a different domain from the Netlify site, enable CORS in GeoServer under *Services → WMS → CORS allowed origins* and add the Netlify site URL.

## Deploying to Netlify

Push the repo to GitHub and connect it to a Netlify site (build command: `vite build`, publish directory: `dist/client`). All configuration is in `netlify.toml`.
