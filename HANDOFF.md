# Handoff — frontend

_Last updated: 2026-10-27 · Next: M4 (checkout complete) — partly blocked, see ROADMAP_

## Status

| Milestone | Status | PR |
|---|---|---|
| M0 + M1 foundations and purchase slice | ✅ | #1 |
| M2 listing (filters, editorial blocks) | ✅ | #2 |
| M2 product page lower sections + sticky bar | ✅ | #3 (needs API PR #2) |
| M3 homepage | ✅ | #4 |
| Fluid vmin sizing across the frontend (D31) | ✅ | #5 (reached main via catch-up #6) |
| M4 bag page, notes, enhancements, order timeline, expired state | ✅ | #7 (needs API #4) |

Every PR targets `main`; when one builds on another its description says which to merge first. Every PR passed lint, typecheck, unit tests and build in a clean clone before it was opened.

## What exists

- Routes: `/`, `/collections`, `/collections/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/orders/[ref]`, branded placeholders for nav/footer targets (`/[slug]`).
- Tokens and fluid sizing in `src/app/globals.css`; copy in `src/content/{site,home}.ts`.
- Catalogue reads cached (`src/features/catalog/data.ts`, `src/features/home/data.ts`); bag/checkout/order are client components on the same-origin `/api` proxy.

## Validation (2026-10-27, branch `feat/fluid-vmin`)

- lint, typecheck, `npm test` (13, incl. the no-px guard), build: pass.
- Playwright 10/10 (serial, cold server): purchase, failed payment, PIN validation, listing refinements, facet collapse, product sections, sticky bar, home sections, tabs, room links.
- Measured at 1280×900, 1366×768, 834×1194: Figma values exactly (header 76px, gutters 64px, H1 40px). At 390×844: no horizontal overflow, gutters 16px, tap targets 44px.

## Known issues / gaps

- Pixel-level verification pending for sections the Figma MCP limit blocked (B10); home imagery reuses product photos.
- Not built yet: real-living-spaces gallery and image zoom (B10), pincode check (B5), reviews pagination, grid/list density toggle, carousel arrows for >3 pairings.
- Cart/checkout still missing: save-for-later (needs wishlist, M5), express-pay buttons and saved addresses (need Razorpay + accounts, B1/M5), COD (B4), coupons (B4).
- Mobile/tablet layouts are fluid but not designed (B8): header menu, filter sheet, etc. follow the proposals in `docs/RESPONSIVE_HANDOFF.md` once approved.
- E2E needs a seeded API; reseed (`go run ./cmd/seed`) before repeated runs.

## Next steps (in order)

1. M7 groundwork that needs no business input: Lighthouse/axe audit and fixes, sitemap + robots, security headers/CSP, error tracking hooks.
2. When Figma access returns: design context for PDP right column (145:11228), cart drawer (145:12504), checkout (145:12680), home sections → pixel pass.
