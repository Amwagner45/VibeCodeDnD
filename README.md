# VibeCodeDnD

Browser-only VTT MVP hosted on GitHub Pages.

## Run locally

```bash
npm install
npm run dev
```

- Open the local URL.
- Upload a map image, adjust grid cell size and offsets, pan with right/middle mouse, zoom with wheel. Reset view from the header.

## Deploy to GitHub Pages
- Push to `main`. GitHub Actions will build and deploy to Pages.
- Ensure `vite.config.ts` `base` matches your repo name (`/VibeCodeDnD/`).
- SPA fallback handled by `404.html`.

## Milestone M1
- PixiJS canvas with map render
- Grid overlay with size/offset controls
- Pan/zoom and reset view

## Next
- Token sprites with snap-to-grid drag
- IndexedDB persistence & export/import
