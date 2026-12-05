# Handoff — frontend

_Last updated: 2026-10-28 · All PRs below are merged into `main` · Next: free demo on Netlify + Render ([docs/DEMO_DEPLOY.md](docs/DEMO_DEPLOY.md)); Oracle staging later ([docs/DEPLOYMENT.md](docs/DEPLOYMENT.md))_

## Status

| Work | Status | PR |
|---|---|---|
| M0–M3 + fluid vmin sizing | ✅ | #1–#5 (in `main` via catch-up #6) |
| M4 bag page, notes, enhancements, timeline | ✅ | #7 (needs API #4) |
| Admin A1: sign-in, shell, users, audit, account | ✅ | #8 (API #5 merged) |
| Admin A2a: catalogue — product list/search, categories & filters, product editor (details, options, content, variants, filter values, pairings), storefront revalidation endpoint | ✅ | #9 (needs API #6, #7) |
| Admin A2b: product images (upload several at once or drag-and-drop, reorder, main image, alt text, delete with confirmation), `/media` proxy, reset-password dialog | ✅ | #10 (needs API #8) |
| Admin A3: orders — queues (to fulfil / needs attention) with counts, search & filters, order detail (items, totals, customer, payment, timeline), fulfilment with tracking, cancel, record refund, reinstate late payments, internal notes; dashboard counts; shopper order page shows tracking and staff cancellations | ✅ | #11 (needs API #9) |
| Admin A4: settings — commercial values (white-glove threshold, shipping, add-on GST, payment methods, unpaid-order hold) and service add-ons, owners only; checkout reads enabled payment methods from `/checkout-options` | ✅ | #12 (needs API #10) |
| WhatsApp number from settings (homepage button, editable), cash on delivery removed from checkout | ✅ | #13 (needs API #11) |
| Admin A5: review moderation (pending queue, publish/reject, ratings update on the storefront) and newsletter (search, CSV download, remove) | ✅ | #14 (needs API #12) |
| Admin A6: content — announcement bar, navigation, footer (columns, legal links, payment badges, copyright), homepage text (hero, section headings, testimonials), content pages (draft/published, plain-text format with preview); storefront reads saved copy with the bundled copy as fallback; "COD available" badge removed | ✅ | #15 (needs API #13) |
| M7 hardening: CSP / Permissions-Policy / HSTS (https only), sitemap.xml + robots.txt, Open Graph defaults, automated WCAG 2.1 AA checks (axe) on key pages, structured server error logging with the error reference shown to users | ✅ | #16 (needs API #14) |
| Setup + testing guides, E2E origin from `BASE_URL` | ✅ | #17 |
| Deployment: Dockerfile (Next standalone, opt-in via `NEXT_OUTPUT`), `deploy/` (Compose stack with Caddy HTTPS + staging password, server setup, update, backup/restore scripts), `SITE_NOINDEX` for staging, docs/DEPLOYMENT.md (Oracle Cloud step by step) | ✅ | #18 (needs API #17) |
| Free demo hosting: `netlify.toml` (staging no-index, Node 24), docs/DEMO_DEPLOY.md; Next.js 16.4.3 → 16.4.6 (7 advisories on 16.0.0–16.4.4, several about `use cache`/Cache Components and the image optimiser; Netlify's build refuses vulnerable versions) | ✅ | this PR (needs API "render.yaml") |

Every PR targets `main`; its description says which PRs to merge first. Each passed lint, typecheck, unit tests and build in a clean clone before opening. #1–#16 are merged (2026-10-28).

New developers: [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) (setup), [docs/TESTING.md](docs/TESTING.md) (checks, E2E, manual release checklist).

## What exists

- Storefront `src/app/(shop)`: `/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/orders/[ref]`, placeholders.
- Admin `src/app/admin`: `/admin/login`, dashboard, `/admin/catalog` (+ `/categories`, `/products/new`, `/products/[id]`), `/admin/orders` (+ `/[ref]`), `/admin/settings`, `/admin/reviews`, `/admin/newsletter`, `/admin/content`, `/admin/users`, `/admin/audit`, `/admin/account`. All admin phases A1–A6 are built.
- `/internal/revalidate` (POST, `X-Revalidate-Secret`): called by the API after catalogue edits.
- `/media/*` is rewritten to the API, which serves uploaded images from local disk until hosting is chosen (B9); `next/image` optimises them like any local image.
- Tokens + vmin fluid sizing in `src/app/globals.css`; copy in `src/content/{site,home}.ts`.

## Validation

- **2026-10-28, merged `main`, fresh clones of both repos** following docs/GETTING_STARTED.md: lint, typecheck, 33 unit tests, build, backend `go vet` + `go test ./...`: pass; Playwright 33/33 on port 3001 (after making the specs derive the `Origin` header from `BASE_URL` via `e2e/origin.ts`; three specs had `http://localhost:3000` hard-coded and failed on any other port). `npm run dev` smoke test of home, listing, product and admin sign-in: 200.
- Earlier (branch `feat/admin-a4-settings`): lint, typecheck, 30 unit tests, build: pass.
- Lighthouse 13.5 desktop (production build, 2026-10-28): home 100/97/100/100, listing 100/97/100/92, product 99/97/100/92 (performance/accessibility/best practices/SEO). Accessibility is held back only by the gold contrast (B12). The SEO "no meta description" flag is Next 16 streaming metadata: browsers and Googlebot (which renders JS) get it streamed; non-JS bots (Bing, link previews) get it in `<head>` (`htmlLimitedBots`).
- Playwright 33/33 (2026-10-28, branch `feat/m7-hardening-web`, production CSP on, API rate limits on), incl. axe scans of home, listing, product, content page, admin sign-in, bag and checkout: the only serious finding is the brand gold's contrast on light backgrounds (B12). Earlier: 27/27 twice on `feat/admin-a6-content`: announcement + footer link edit (and a `javascript:` link refused) show on the storefront; homepage badge edit; publish/unpublish a content page. Content pages read `params` inside Suspense so they can be regenerated after a publish (outside it, regeneration fails with NEXT_STATIC_GEN_BAILOUT). Earlier: 24/24 on `feat/admin-a5-reviews-newsletter`: review reject → gone from the product page → publish → back; newsletter search → CSV download contains the address → remove. Before that, 22/22 on `feat/settings-whatsapp-no-cod`: homepage WhatsApp button links to the configured number; changing it in settings updates the homepage via revalidation. Earlier: admin settings (shipping ₹499 + net banking off + wall-mount price ₹999 + a switched-off new add-on → checkout shows all of it immediately; values restored afterwards so later specs see the seed). Also admin orders (to-fulfil queue → dispatch with tracking → shopper sees carrier and number → note with staff name; cancel a paid order → refund due → shopper sees the cancellation → needs-attention queue → record refund → shopper sees it refunded). Earlier: storefront journeys, admin A1 (now including the reset-password dialog), admin catalogue, and admin images (wrong type caught in the browser → upload two → alt text + make main → storefront shows it and the file is served through `/media` and the optimiser → delete with cancel/confirm).
- Free demo (2026-12-05, Next 16.4.6): `netlify build --offline` (Next.js Runtime v5.16.10) succeeds; `netlify serve` against the API in staging mode: robots `Disallow: /`, CSP and `X-Robots-Tag` headers, pages, `/api` and `/media` proxy, image CDN, cart cookie, and admin content edits reach the storefront within ~1 s (checked with curl and in Chromium, edit and revert). Playwright 30/33 there: the 3 failures are timeouts (the local emulator takes ~8 s per page; the specs allow 10 s per check, 30 s per test), not behaviour. Lint, typecheck, 33 unit tests, `next build`: pass.
- Deployment (2026-10-28): API cross-compiled for linux/arm64; `docker compose config` resolves with a sample `.env`; all deploy scripts pass `bash -n`; standalone build with `SITE_NOINDEX=true` served by `node server.js` against the API in `APP_ENV=staging` (secure cookies, strong secrets): robots `Disallow: /`, `X-Robots-Tag` on every page, image optimiser (sharp) works, Playwright 33/33. Not yet run: the images and Caddy inside Docker (Docker Desktop's engine wouldn't start on the dev machine), so the first real build happens on the server.
- Local `next start` needs `.env.local` (copy `.env.example`) for `REVALIDATE_SECRET`.

## Known issues / gaps

- Pixel-level verification pending where the Figma MCP limit blocked design context (B10).
- Not built: real-living-spaces gallery/zoom (B10), pincode check (B5), reviews pagination, save-for-later (M5), express pay/saved addresses (B1/M5), COD/coupons (B4).
- Admin: no 2FA (owner decision).
- E2E product fixtures with 1×1 images: don't assert `naturalWidth` (srcset density rounds it to 0); fetch `currentSrc` instead.

## Next steps (in order)

1. Staging deployment by the owner (docs/DEPLOYMENT.md): Oracle account, server, domain; then the TESTING.md §3 checklist on the live site.
2. Production (DEPLOYMENT.md §9) after B1: Razorpay provider, its origins in the CSP, clean database, `STAGE=production`.
3. Gold text contrast once B12 is decided.
4. When Figma access returns: pixel pass on PDP right column, cart drawer, checkout, home.
