# main

A full-stack TypeScript task manager used as the baseline development experience
for this repository. It is an npm workspaces monorepo:

- `server/` — Express + TypeScript REST API (`/api/tasks`, in-memory store)
- `web/` — Vite + React + TypeScript single-page app

## Prerequisites

- Node.js >= 20 (developed against Node 22)
- npm 10+

## Getting started

```bash
npm install        # install all workspaces
npm run dev        # start API (:3001) and web (:5173) together
```

Then open http://localhost:5173. The Vite dev server proxies `/api/*` to the
API on port 3001, so the frontend and backend work together out of the box.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run API + web dev servers concurrently |
| `npm run dev:server` | Run only the API (`tsx watch`) |
| `npm run dev:web` | Run only the web app (Vite) |
| `npm run build` | Type-check and build both workspaces |
| `npm run typecheck` | Type-check both workspaces |
| `npm test` | Run the API test suite (Vitest + Supertest) |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness probe |
| `GET` | `/api/tasks` | List tasks |
| `POST` | `/api/tasks` | Create a task (`{ "title": "…" }`) |
| `PATCH` | `/api/tasks/:id` | Update `title` and/or `done` |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment: it runs
`npm install` on setup and launches the `server` and `web` dev servers as
terminals so the app is ready to use as soon as an agent starts.
