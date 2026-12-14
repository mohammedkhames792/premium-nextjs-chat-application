# Lumora — Premium Messaging (React + TypeScript)

A polished, **frontend-only** messaging experience: direct chats, group spaces, rich message interactions, shared media, search and notifications — all persisted locally in the browser. No backend, no database, no WebSockets, no auth service.

Built with **React 19**, **TypeScript (strict)**, **Vite 7**, **Tailwind CSS 4**, **Zustand**, **TanStack Query**, **React Hook Form + Zod**, **Framer Motion**, **Lucide React**, **Sonner** and **date-fns**.

> Demo account: `demo@lumora.app` / `Demo1234` — or click **Continue with demo account** on the login screen.

![Login](./docs/screenshots/login.png)

| Conversation | Mobile |
| :---: | :---: |
| ![Conversation](./docs/screenshots/conversation.png) | ![Mobile](./docs/screenshots/mobile.png) |

---

## Table of Contents

- [Highlights](#highlights)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Architecture Notes](#architecture-notes)
- [Quality Checks & Tests](#quality-checks--tests)
- [Deployment](#deployment)
- [Security & Privacy Notes](#security--privacy-notes)
- [Author](#author)

---

## Highlights

- **Simulated auth with route guards** — login, register, forgot-password, "remember me" (session vs. persistent), one-click demo login.
- **Three-pane workspace** — sidebar (chats/contacts), chat timeline, and an info panel with shared media, files, members and settings. Fully responsive: phone layout switches between list and chat.
- **Rich messaging** — send, simulated replies with typing indicators, edit, delete, reply, forward, copy, emoji reactions, pin, mark unread, delivery/read receipts, drag-and-drop and paste-to-attach uploads (downscaled images, files up to 8 MB).
- **Groups** — create groups, rename, change photo, add/remove members, admin badges, leave group, system messages.
- **Search everywhere** — global search across contacts, chats, message text and media names; in-conversation search with jump-to-message and highlighting; recent searches.
- **Notifications** — in-app dropdown with read states, toasts and an optional chime, per-conversation mute.
- **Theming** — dark-first navy palette, light mode, "system" mode that follows OS changes live with no flash on load (pre-paint script in `index.html`).
- **Accessibility & UX** — keyboard focus states, ARIA labels/roles, `Ctrl/⌘ + K` to search, `Esc` to close menus/dialogs/reply state, reduced-motion support, safe-area insets, modal focus handling and scroll locking.
- **Resilience** — storage errors never crash the app, an error boundary replaces blank pages, tests cover validation, filtering, routing and store logic.

## Tech Stack

| Category      | Technology                        | Purpose                                                      |
| :------------ | :-------------------------------- | :----------------------------------------------------------- |
| Framework     | React 19 + Vite 7                 | Fast dev server, HMR, optimized production build             |
| Language      | TypeScript (strict)               | End-to-end typed messages, conversations, stores             |
| Styling       | Tailwind CSS 4 (`@tailwindcss/vite`) | Token-based theme, responsive layout, dark/light modes    |
| State         | Zustand 5 (persisted)             | Auth, conversations, messages, contacts, notifications, UI   |
| Data/forms    | TanStack Query, React Hook Form, Zod | Simulated async flows, validated forms                     |
| UI polish     | Framer Motion, Lucide, Sonner, date-fns | Transitions, icons, toasts, localized timestamps        |
| Testing       | Vitest + Testing Library (jsdom)  | Unit tests for logic and stores                              |
| Code quality  | ESLint 10 (flat config) + Prettier | Linting (React Hooks/Compiler rules) and formatting         |

## Getting Started

### Prerequisites

- **Node.js 20.19+** (or 22 LTS — see `.nvmrc`)
- npm (or pnpm / yarn)

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev
```

### Available Scripts

| Script               | Description                                                    |
| :------------------- | :------------------------------------------------------------- |
| `npm run dev`        | Start Vite dev server with HMR                                 |
| `npm run build`      | Type-check, then build to `dist/` (cache-friendly assets)      |
| `npm run build:spa`  | Build only (used by Vercel; skips the separate type-check)     |
| `npm run build:single` | Build one self-contained page in `dist-single/` (fonts/JS inlined)|
| `npm run preview`    | Serve the production build locally                             |
| `npm run typecheck`  | `tsc --noEmit`                                                 |
| `npm run lint`       | ESLint (zero warnings by design)                               |
| `npm run format`     | Prettier write                                                 |
| `npm test`           | Vitest run                                                     |
| `npm run verify`     | typecheck + lint + tests                                       |

## Project Structure

```text
src/
├── components/            # UI primitives (Avatar, Button, Field, Modal, FloatingMenu…)
├── constants/             # App constants, storage keys, emoji groups, mock seed
├── features/
│   ├── auth/              # Login / Register / Forgot password / shared auth layout
│   ├── conversation/      # Chat panel, header, message list/bubbles/menu, composer, lightbox
│   ├── info/              # Right info panel, members, shared media, in-chat search
│   ├── modals/            # New chat/group, add members, forward, profile, settings
│   ├── notifications/     # Notifications dropdown
│   ├── search/            # Global search results & suggestions
│   ├── sidebar/           # Sidebar, conversation list/item/menus, contact list
│   └── ChatShell.tsx      # Three-pane responsive shell
├── hooks/                 # useTheme, useHotkeys, useMediaQuery, useLongPress…
├── lib/                   # Router, storage helpers, validation schemas, reply simulator
├── services/              # Auth, chat, messaging, notifications, simulation
├── stores/                # Zustand stores (persisted) + transient typing store
├── types/                 # Shared TypeScript contracts
└── utils/                 # Formatting, clipboard, files, cn()
```

## Architecture Notes

- **Persistence:** Zustand `persist` with a safe `localStorage` wrapper (`lib/storage.ts`) that never throws. Each store merges persisted data defensively so new fields keep working after upgrades.
- **Demo seed stability:** demo conversations are timestamped "N minutes ago". The reference time is pinned once (`lumora.seed.v1`) so lists don't re-time on reload; **Reset demo data** in Settings regenerates it.
- **Simulation:** `services/simulationService.ts` simulates typing indicators, replies, ambient messages and presence changes. It is fully cancellable (Strict-Mode safe) and disabled when *Simulate incoming messages* is off — messages then only reach "delivered".
- **Routing:** dependency-free hash router (`lib/router.ts`). Redirects use `replace` so the browser Back button doesn't bounce between auth and chat.
- **Theme:** `applyThemeClass()` is the single source of truth; an inline script applies the saved theme before first paint to avoid a flash.
- **No real security:** passwords are hashed with a non-cryptographic helper and stored client-side purely for the demo flow.

## Quality Checks & Tests

```bash
npm run verify   # typecheck + lint + tests
```

Current suite: **28 unit tests** covering validation schemas, conversation filters/counts, router history behavior, formatting helpers and all persisted stores (append/edit/react/delete, delivery status ordering, pin/archive rules, unread clamping, recent searches).

## Deployment

### Vercel

The repository ships with `vercel.json` (Vite preset, SPA fallback rewrite, long-cache asset headers, basic security headers).

```bash
# Option A — Git integration
# Import the repo in Vercel → framework preset "Vite" is detected automatically.

# Option B — CLI
npm i -g vercel
vercel --prod
```

### Any static host

```bash
npm run build           # → dist/
npm run build:single    # → dist-single/index.html you can open directly
```

`dist/` is a static bundle — deploy it to Netlify, GitHub Pages, Cloudflare Pages, S3, etc. Configure a SPA fallback to `index.html` if you use real paths (the app itself uses hash routes, so it works even without rewrites).

## Security & Privacy Notes

- 100% client-side: no messages or credentials are ever transmitted. Everything lives in `localStorage` of the current browser.
- Uploaded files are read locally as data URLs (images are downscaled before storage).
- The demo login is **not** real authentication — do not reuse real passwords.
- Browser storage limits apply (~5 MB); clearing site data resets the demo.

## Author

**Mohamed Khamis** — Front-End Developer

- GitHub: [@mohammedkhames792](https://github.com/mohammedkhames792)
- LinkedIn: [Mohamed Khamis](https://www.linkedin.com/in/mohamed-khamis-b50485270/)

---

Built with care for the details: timestamps, empty states, loading states, focus rings and reduced motion.
