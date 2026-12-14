# Deploying Lumora

The app is a static Vite build — it deploys anywhere. Vercel is pre-configured.

## Vercel (recommended)

A Vercel project named **`lumora-premium-messaging`** is already created on your account
with the right settings:

| Setting            | Value             |
| :----------------- | :---------------- |
| Framework preset   | Vite              |
| Build command      | `npm run build:spa` |
| Output directory   | `dist`            |

### Option A — GitHub import (keeps auto-deploys)

1. Create a GitHub repository (e.g. `nextjs-chat-application` or `lumora`).
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "feat: Lumora premium messaging"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
3. In the Vercel dashboard open **lumora-premium-messaging → Settings → Git** and
   connect the repository (or import the repo and pick the existing project).
4. Every push to `main` now deploys to production automatically.

### Option B — Vercel CLI (fastest, no Git needed)

```bash
npm i -g vercel
vercel login
vercel link --project lumora-premium-messaging
vercel --prod
```

### Option C — Drag & drop

```bash
npm run build          # produces dist/
```
Then drop the `dist/` folder onto <https://vercel.com/new> (or into the project's
Deployments page). `vercel.json` already handles the SPA rewrite and cache headers.

## Verified before shipping

```
npm run verify   # typecheck + lint (0 warnings) + 28 tests
npm run build    # production build
```

## After deploying

- The login screen is pre-filled with the demo account (`demo@lumora.app` / `Demo1234`).
- Data is stored per-browser in `localStorage`; each visitor gets a fresh demo.
- Update the README badges with the final URL once the first production deploy is ready.
