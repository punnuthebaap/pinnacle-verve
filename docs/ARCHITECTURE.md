# Architecture

System-wide view and decision log. Backend internals: `pinnacle-verve-back/docs/ARCHITECTURE.md`. API contract: `pinnacle-verve-back/openapi/openapi.yaml`.

## System

```
Browser ──► Next.js (this repo) ──/api/*, /media/* rewrites──► Go API ──► PostgreSQL
              │ server components fetch Go API directly (API_INTERNAL_URL)
```

- Same-origin: the browser only talks to Next.js; `/api/*` is rewritten to the Go API, so cookies stay first-party and no CORS is needed.
- Catalogue pages render on the server (SEO); cart/checkout are client-interactive.
- Types for the API are generated from the OpenAPI file into `src/lib/api/schema.d.ts` (`npm run gen:api`) and committed, so this repo builds without the backend checked out.

## Frontend structure

```
src/app/(shop)/          storefront routes (layout = header, footer, bag)
src/app/admin/           admin panel: /admin/login + (panel) routes behind the session guard
src/features/admin/      admin session provider, shell and pages
src/components/ui/       design-system primitives (Button, Chip, Badge, inputs, Price, Rating…)
src/components/layout/   Container, Section, AnnouncementBar, Header, Footer, Newsletter
src/features/<domain>/   catalog | product | cart | checkout | orders | home | site (editable copy, contact) — feature components + hooks
src/lib/api/             generated schema + typed client
src/content/             bundled default copy (home sections, footer links); saved copy from Admin → Content overrides it
src/app/globals.css      design tokens (@theme) — the single token source
```

Rules: primitives never fetch data; features compose primitives; pages compose features. Raw hex values and px sizes live only in `globals.css` tokens.

## Decision log

| # | Decision | Status |
|---|---|---|
| D1 | Next.js 16 App Router + TypeScript + Tailwind v4 (tokens via `@theme`) | Adopted |
| D2 | Go modular monolith (stdlib `net/http`, pgx, sqlc, goose), one service, one Postgres | Adopted |
| D3 | OpenAPI 3 is the contract; Go server types via oapi-codegen, TS types via openapi-typescript; requests validated against the spec | Adopted |
| D4 | Anonymous server-side session (httpOnly cookie) owns cart and guest orders; login attaches customer later | Adopted |
| D5 | Money = integer paise; server computes every price, discount, tax and total | Adopted |
| D6 | Order `status`, `payment_status`, `fulfilment_status` are separate fields | Adopted |
| D7 | Payment provider behind an interface; `mock` provider (HMAC-signed webhook) until Razorpay credentials exist | Adopted |
| D8 | Prices are GST-inclusive; GST component = price × rate/(100+rate), rate per product (18% per design). CGST/SGST vs IGST split deferred | Partially blocked (B3) |
| D9 | Canonical header = logo-left variant (listing/product pages) + search, wishlist, account, cart-count icons. The "₹84,000" cart pill is dropped | Adopted |
| D10 | Canonical footer = homepage variant (Shop column lists mirrors and lamps) | Adopted |
| D11 | One listing template for all categories: mirrors-page card style, 3-column grid, facets defined per category in data | Adopted |
| D12 | Listing pagination = numbered pages (crawlable); "Load more" deferred | Adopted |
| D13 | Product page: "Ambient Luminescence Profile" uses the same option-chip style as Dimension; sticky buy bar appears after the main CTA scrolls out | Adopted |
| D14 | Checkout is one page with three numbered sections (stepper is a progress indicator, not routes) | Adopted |
| D15 | Unconfirmed commercial values (free white-glove threshold, add-on prices, COD token) are configuration/seed data, flagged in ROADMAP | Adopted |
| D16 | Figma imagery used as development placeholders only; seed products are fixtures, not real catalogue | Adopted |
| D17 | Logo renders as uppercase serif text (as in Figma) until a logo SVG is supplied | Interim |
| D18 | Excluded from build: "Prototype flow" bar, AR/3D view (CTA hidden), live Instagram feed (static tiles) | Adopted |
| D19 | Styling breakpoints: `sm 640 / md 768 / lg 1024 / xl 1280`; desktop design = `xl`. Content max-width 1152 + 64px gutters | Adopted |
| D20 | Two repos: frontend `pinnacle-verve`, backend `pinnacle-verve-back` (owns the contract) | Adopted |
| D21 | Figma's "Liberation Serif" (logo, card titles, H1s) is a missing-font artifact; all headings use Playfair Display | Adopted |
| D22 | Catalogue pages: cached reads + `<Suspense>` around `await params` (no build-time API dependency). Cart/checkout/order pages are client-rendered | Adopted |
| D23 | Facet filters are server-rendered `nofollow` links; filtered listings are `noindex` with canonical to the unfiltered URL | Adopted |
| D24 | Orders are readable only by the session that placed them (until accounts, M5) | Adopted |
| D25 | Nav/footer targets without approved design render a branded placeholder page (`src/content/site.ts → pendingPages`) instead of 404 | Interim |
| D26 | Until Razorpay (B1), checkout shows a labelled "Test-mode gateway" dialog that drives the signed mock webhook | Interim |
| D27 | Product ratings are derived from published reviews (rating-only reviews allowed); cards and the review breakdown use the same source | Adopted |
| D29 | Homepage collection CTAs omit hard-coded item counts (Figma "(14)" etc. would go stale); best sellers are live top-rated products per tab | Adopted |
| D30 | Homepage imagery reuses product photography until editorial images are supplied; the curator note sits above the hero price label instead of covering it | Interim |
| D31 | Fluid sizing uses **vmin** (owner request): `--spacing`, gutters and headings are vmin `clamp()`s calibrated to the Figma value at vmin ≥ 720 and shrinking on phones. Body text and tap targets stay in rem (zoom/accessibility, iOS input zoom); breakpoints stay width-based. A unit test forbids px arbitrary classes | Adopted |
| D32 | Admin panel lives in this app at `/admin` (route groups keep it free of storefront chrome); noindex + no-store; client-rendered against `/api/v1/admin` | Adopted (owner) |
| D33 | Admin sign-in: email + password only (no 2FA, owner decision), hardened with argon2id, 5-attempt/15-min lockout, SameSite=Strict session scoped to `/api/v1/admin`, 12h/2h expiry, full audit log | Adopted (owner) |
| D34 | Admin delivery order: A1 auth/users/audit → A2 catalogue → A3 orders → A4 settings (commercial values move from env to DB) → A5 reviews/newsletter → A6 page content | Adopted (owner) |
| D35 | Uploaded images go through a storage interface; local disk in development, cloud bucket chosen with hosting (B9) | Adopted (owner) |
| D36 | Catalogue writes from the admin must revalidate the storefront's cached pages (tag `catalog`) immediately; dev seed uses deterministic IDs for the same reason | Required for A2 |
| D37 | Interactive commerce buttons stay disabled until hydrated (`useHydrated`) so early clicks are never silently lost | Adopted |
| D38 | Store settings (commercial values, WhatsApp number) live in the database, editable by owners; storefront pages showing them use cache tag `settings`, revalidated on save | Adopted (owner) |
| D39 | No cash on delivery for now; placeholder 18% GST accepted until the tax adviser confirms (B3) | Owner, 2026-10-28 |
| D40 | Editable copy is stored as typed documents (site, home) and plain-text pages; the storefront bundles the original copy as fallback and caches saved copy with tag `content` | Adopted |
| D41 | Hosting: one server (Oracle Cloud Ampere, owner's choice) running Docker Compose — Caddy (HTTPS, replaces client X-Forwarded-For) → Next standalone → Go API → PostgreSQL, images on a volume, nightly dumps. First deployed as **staging** (`APP_ENV`/`STAGE=staging`: production safeguards, shared password, noindex, test payments) until Razorpay (B1) | Adopted 2026-10-28 |
| D28 | Product-page sections render only when their data exists (spec, care, reviews, pairings), so products without rich content stay clean | Adopted |
