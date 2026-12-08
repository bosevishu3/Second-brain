# Second Brain

A personal, offline-first "second brain" PWA: thoughts, tasks, places (with photos) and more.
Everything is stored on the device in IndexedDB. See `CLAUDE.md` for the full plan.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173
npm run dev -- --host  # also reachable from a phone on the same Wi-Fi
npm run build          # production build into dist/
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes to GitHub Pages.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
