# Handoff — frontend

_Last updated: 2026-10-27 · Next: admin A2b (product images)_

## Status

| Work | Status | PR |
|---|---|---|
| M0–M3 + fluid vmin sizing | ✅ | #1–#5 (in `main` via catch-up #6) |
| M4 bag page, notes, enhancements, timeline | ✅ | #7 (needs API #4) |
| Admin A1: sign-in, shell, users, audit, account | ✅ | #8 (API #5 merged) |
| Admin A2a: catalogue — product list/search, categories & filters, product editor (details, options, content, variants, filter values, pairings), storefront revalidation endpoint | ✅ | #9 (needs API #6, #7) |

Every PR targets `main`; its description says which PRs to merge first. Each passed lint, typecheck, unit tests and build in a clean clone before opening.

## What exists

- Storefront `src/app/(shop)`: `/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/orders/[ref]`, placeholders.
- Admin `src/app/admin`: `/admin/login`, dashboard, `/admin/catalog` (+ `/categories`, `/products/new`, `/products/[id]`), `/admin/users`, `/admin/audit`, `/admin/account`. Orders/Settings/Content show as "coming" (A3–A6).
- `/internal/revalidate` (POST, `X-Revalidate-Secret`): called by the API after catalogue edits.
- Tokens + vmin fluid sizing in `src/app/globals.css`; copy in `src/content/{site,home}.ts`.

## Validation (2026-10-27, branch `feat/admin-a2a-catalog-ui`)

- lint, typecheck, 25 unit tests (incl. rupee↔paise, slugs, variant combinations), build: pass.
- Playwright 18/18, three consecutive runs: storefront journeys, admin A1, and admin catalogue (create → variant validation → publish → storefront shows it → reprice → storefront updates immediately; SKU search; role restriction).
- Local `next start` needs `.env.local` (copy `.env.example`) for `REVALIDATE_SECRET`.

## Known issues / gaps

- Pixel-level verification pending where the Figma MCP limit blocked design context (B10).
- Not built: real-living-spaces gallery/zoom (B10), pincode check (B5), reviews pagination, save-for-later (M5), express pay/saved addresses (B1/M5), COD/coupons (B4).
- Admin: no 2FA (owner decision); reset-password uses a browser prompt (replace with a dialog in A2's form kit).

## Next steps (in order)

1. Admin A2b: image upload/reorder/alt text/delete (API storage interface + editor panel); replace the reset-password prompt with a dialog.
2. Admin A3 orders, A4 settings.
3. When Figma access returns: pixel pass on PDP right column, cart drawer, checkout, home.
