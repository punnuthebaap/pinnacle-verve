# Pinnacle Verve — Storefront

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind v4 storefront for Pinnacle Verve luxury mirrors and table lamps. The Go API lives in [`pinnacle-verve-back`](https://github.com/punnuthebaap/pinnacle-verve-back).

## Prerequisites

- Node 24+, npm 11+
- The backend running on `http://localhost:8080` (see its README)

## Setup

```bash
cp .env.example .env.local
npm ci
npm run dev            # http://localhost:3000 (proxies /api/* to the Go API)
```

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Develop / production build / serve |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npx playwright test` | E2E against a running stack (API seeded + `next start`) |
| `npm run gen:api` | Regenerate `src/lib/api/schema.d.ts` from `../pinnacle-verve-back/openapi/openapi.yaml` |

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `API_INTERNAL_URL` | `http://localhost:8080` | Go API origin for the `/api` and `/media` rewrites and server fetches |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical/OG base URL |
| `REVALIDATE_SECRET` | `dev-revalidate-secret` outside production | Shared with the API; authorises `/internal/revalidate` (cache refresh after admin edits). **Required** with `next start`/production |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | — | Shows WhatsApp CTAs when set |

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (system overview + decision log), [docs/ROADMAP.md](docs/ROADMAP.md) (status, blockers) and [docs/RESPONSIVE_HANDOFF.md](docs/RESPONSIVE_HANDOFF.md) (for the designer).

## Troubleshooting

- **Listing/product pages error or spin** — the API isn't reachable at `API_INTERNAL_URL`; check `curl localhost:8080/api/v1/health`.
- **Bag never updates / 403 on add to cart** — the API's `ALLOWED_ORIGINS` must include the site origin.
- **Types out of date after a contract change** — run `npm run gen:api`.
- **E2E fails on second run** — reseed the API (`go run ./cmd/seed` in the backend) to restore stock.
