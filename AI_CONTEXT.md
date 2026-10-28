# AI context — frontend

Read first: `HANDOFF.md` (current state), `docs/GETTING_STARTED.md` (local setup), `docs/TESTING.md` (checks before a PR), `docs/ARCHITECTURE.md` (decision log), `AGENTS.md` (Next 16 differs from training data — read `node_modules/next/dist/docs/` before using unfamiliar APIs).

## Facts

- Two repos side by side: this one (Next.js) and `../pinnacle-verve-back` (Go API, owns `openapi/openapi.yaml`).
- Design source: Figma file `D8uTpyptQ48jZ33xRLUKfb` — 7 desktop frames at 1280px (Home 145:9640, Mirrors PLP 145:10434, PDP 145:11201, Cart drawer 145:12100, Checkout 145:12678, Confirmation 145:13359, Lamps PLP 145:13865). It is an HTML import: no components/variables; tokens were extracted into `src/app/globals.css`.
- India-only: INR, GST-inclusive prices, Indian phone/PIN formats.

## Conventions

- Money is integer paise from the API; format with `formatPaise`. Never compute totals client-side.
- Visual values only via tokens in `globals.css` (`text-ink`, `bg-sand`, `label-caps`, `page-frame`, `font-display`…). No raw hex in components.
- Responsive sizing is **vmin-based** (D31): use spacing-scale utilities (`p-6`, `h-90`, `leading-4.5`) — they scale via the fluid `--spacing`; headings use `text-display/h1/h2/h3`; small text uses `text-2xs/3xs/4xs` (rem). Never write px arbitrary classes (`src/styles.test.ts` fails); interactive controls keep fixed rem sizes (`size-[2.75rem]`) so tap targets don't shrink.
- Headings use Playfair Display (`font-display`); UI uses Plus Jakarta Sans. Figma's "Liberation Serif" is a fallback-font artifact (D21).
- `src/components/ui` = data-free primitives; `src/features/<domain>` = feature components; `src/app` = routes only.
- Catalogue reads: cached helpers in `src/features/catalog/data.ts` (`"use cache"` + `cacheLife`). Pages await `params` inside `<Suspense>` so builds never need the API.
- Cart/checkout/order: client components via `api` (same-origin `/api/v1`). Session cookie is httpOnly; never read it in JS.
- Next 16 keeps previous routes mounted (hidden). Close modal `<dialog>`s on unmount; in Playwright prefer role locators (they skip hidden nodes).
- While a Suspense boundary streams, the DOM briefly holds a hidden duplicate (`div[hidden]#S:n`) for ~1–2s; `getByLabel`/`getByText` can match both. Use role locators or `.filter({ visible: true })`.
- `npm run typecheck` runs `next typegen` first (route types like `PageProps` are generated); before opening a PR, reproduce CI in a clean clone.
- Editable copy (announcement, nav, footer, homepage text, content pages) comes from the API via `src/features/site/content.ts` (cache tag `content`); `src/content/{site,home}.ts` and `src/features/site/defaults.ts` are the bundled fallback when nothing is saved or the API is down.
- Routes: storefront under `src/app/(shop)` (its layout renders `ShopChrome`), admin under `src/app/admin` (login + `(panel)` guarded by `AdminSessionProvider`). Admin pages are client components; check `can(role, area)` for UI and rely on the API for enforcement.
- Admin catalogue writes make the Go API POST `/internal/revalidate` (secret header) → `revalidateTag(tag, { expire: 0 })`. Keep reads tagged (`catalog`, `reviews`, `settings`, `content`) so edits show immediately; new tags must be added to the allow-list in `src/app/internal/revalidate`.
- Admin form kit: `src/features/admin/ui.tsx` (hints via aria-describedby, not inside labels); repeatable rows via `ListEditor`. Money inputs are rupees in the UI, paise in the API (`rupeesToPaise`).
- Buttons that act before data is ready use `useHydrated()` so they're disabled until React is interactive.
- Deployment: `Dockerfile` + `deploy/` (Compose, Caddy, scripts), guide in `docs/DEPLOYMENT.md`. `NEXT_PUBLIC_SITE_URL`, `API_INTERNAL_URL` and `SITE_NOINDEX` are read by `next build` (rewrites, headers, robots), so they're build args, not runtime settings.
- E2E: `e2e/global-setup.ts` reseeds the backend and ensures the E2E owner via `../pinnacle-verve-back` (`E2E_SKIP_SETUP=1` to skip). Fixture IDs are deterministic, so cached pages stay valid across reseeds. Direct API calls in specs use `origin()` from `e2e/origin.ts` (CSRF check).

## Constraints

- Don't invent tax rules, legal copy, real product data or commercial commitments; unconfirmed values are configurable (ROADMAP blockers).
- Tablet/mobile designs are pending (M6): build responsive-ready, don't invent final layouts.
- Figma MCP is on a Starter plan with a call limit — reuse the screenshots/notes instead of re-fetching.
