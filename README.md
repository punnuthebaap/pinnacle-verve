# Pinnacle Verve — Storefront

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind v4 storefront and admin panel (`/admin`) for Pinnacle Verve luxury mirrors and table lamps. The Go API lives in [`pinnacle-verve-back`](https://github.com/punnuthebaap/pinnacle-verve-back), which must be checked out next to this repo.

**New to the project?** Start with [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) (step-by-step setup) and [docs/TESTING.md](docs/TESTING.md) (automated tests and a manual checklist).

## Prerequisites

- Node 24+, npm 11+
- The backend running on `http://localhost:8080` (see its README)

## Setup

```bash
cp .env.example .env.local
npm ci
npm run dev            # http://localhost:3000 (proxies /api/* and /media/* to the Go API); admin at /admin
```

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop / production build / serve the build (`start` needs `.env.local`) |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript (`typecheck` generates route types first) |
| `npm test` | Unit tests (Vitest) |
| `npx playwright test` | E2E against a running stack (API + `npm start`). **Reseeds the backend's dev database**, see [docs/TESTING.md](docs/TESTING.md) |
| `npm run gen:api` | Regenerate `src/lib/api/schema.d.ts` from `../pinnacle-verve-back/openapi/openapi.yaml` |
| `npx prettier --write <files>` | Format the files you changed (`npm run format` rewrites the whole repo) |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, unit tests and build on every PR.

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `API_INTERNAL_URL` | `http://localhost:8080` | Go API origin for the `/api` and `/media` rewrites and server fetches |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical/OG base URL, sitemap and robots URLs; `https://…` also turns on HSTS |
| `SITE_NOINDEX` | unset | `true` (at build time) serves `robots.txt` `Disallow: /` and `X-Robots-Tag: noindex` everywhere, for staging |
| `NEXT_OUTPUT` | unset | `standalone` builds the self-contained server used by the Docker image |
| `REVALIDATE_SECRET` | `dev-revalidate-secret` outside production | Shared with the API; authorises `/internal/revalidate` (cache refresh after admin edits). **Required** with `next start`/production |

## Docs

- [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md): setup for new developers.
- [docs/TESTING.md](docs/TESTING.md): local testing and the release checklist.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): putting the site on a server (Oracle Cloud), updates, backups.
- [docs/DEMO_DEPLOY.md](docs/DEMO_DEPLOY.md): free demo on Netlify (storefront) + Render (API, database).
- [HANDOFF.md](HANDOFF.md): current state and next steps.
- [docs/ROADMAP.md](docs/ROADMAP.md): milestones and blockers.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): system overview and decision log.
- [docs/RESPONSIVE_HANDOFF.md](docs/RESPONSIVE_HANDOFF.md): for the designer.
- [AI_CONTEXT.md](AI_CONTEXT.md): conventions in brief.

## Troubleshooting

- **Listing/product pages error or spin**: the API isn't reachable at `API_INTERNAL_URL`. Check `curl localhost:8080/api/v1/health`.
- **Bag never updates / 403 on add to cart**: the API's `ALLOWED_ORIGINS` must include the site origin (default `http://localhost:3000`).
- **`Port 3000 is in use`**: an earlier `npm run dev`/`npm start` is still running. Find it with `netstat -ano | findstr :3000` and stop it with `taskkill /PID <pid> /F`.
- **Types out of date after a contract change**: run `npm run gen:api`.
- **E2E fails on a port other than 3000**: start the API with matching `ALLOWED_ORIGINS` and `STOREFRONT_REVALIDATE_URL`, and set `BASE_URL` ([docs/TESTING.md](docs/TESTING.md) §2).

More in [docs/GETTING_STARTED.md §11](docs/GETTING_STARTED.md#11-troubleshooting).
