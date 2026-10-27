# Handoff — frontend

_Last updated: 2026-10-27 · Next: admin A2 (catalogue)_

## Status

| Work | Status | PR |
|---|---|---|
| M0–M3 + fluid vmin sizing | ✅ | #1–#5 (in `main` via catch-up #6) |
| M4 bag page, notes, enhancements, timeline | ✅ | #7 (needs API #4) |
| Admin A1: sign-in, shell, users, audit, account | ✅ | #8 (needs API #5) |

Every PR targets `main`; its description says which PRs to merge first. Each passed lint, typecheck, unit tests and build in a clean clone before opening.

## What exists

- Storefront `src/app/(shop)`: `/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/orders/[ref]`, placeholders.
- Admin `src/app/admin`: `/admin/login`, `/admin` dashboard, `/admin/users` (owner), `/admin/audit` (owner), `/admin/account`. Catalogue/Orders/Settings/Content show as "coming" (A2–A6).
- Tokens + vmin fluid sizing in `src/app/globals.css`; copy in `src/content/{site,home}.ts`.

## Validation (2026-10-27, branch `feat/admin-a1-shell`)

- lint, typecheck, 17 unit tests (incl. px guard, admin permissions, safe redirects), build: pass.
- Playwright 16/16, three consecutive runs, cold server: storefront journeys + admin (redirect to sign-in and back, wrong password, user creation/disable, audit, sign-out, role-restricted navigation, noindex header).

## Known issues / gaps

- Pixel-level verification pending where the Figma MCP limit blocked design context (B10).
- Not built: real-living-spaces gallery/zoom (B10), pincode check (B5), reviews pagination, save-for-later (M5), express pay/saved addresses (B1/M5), COD/coupons (B4).
- Admin: no 2FA (owner decision); reset-password uses a browser prompt (replace with a dialog in A2's form kit).

## Next steps (in order)

1. Admin A2 catalogue: API (CRUD + image upload via storage interface + revalidation call to Next) and UI (product list/search, product editor with variants/options/images).
2. Admin A3 orders, A4 settings.
3. When Figma access returns: pixel pass on PDP right column, cart drawer, checkout, home.
