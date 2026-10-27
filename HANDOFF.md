# Handoff — frontend

_Last updated: 2026-10-27 · Current milestone: M2 (next)_

## Done (M0 + M1)

- Next.js 16 scaffold (Cache Components, Partial Prefetching, Turbopack), Tailwind v4 tokens in `src/app/globals.css`, Playfair Display + Plus Jakarta Sans.
- Shared layout: announcement bar, canonical header (D9), footer + newsletter (D10), skip link, 404/error/placeholder pages.
- Typed API client generated from the backend OpenAPI file (`npm run gen:api`).
- Listing `/collections/[slug]`: category header, quick chips, active-filter tags, sort, facet sidebar, 3-col grid, pagination, empty state, skeleton, noindex for filtered URLs.
- Product `/products/[slug]`: gallery + thumbnails, option chips/swatches → variant price, quantity, add to bag, "Why We Love It", Product JSON-LD.
- Bag: context provider, header count, `<dialog>` drawer with white-glove progress, `/cart` page.
- Checkout `/checkout`: one page, 3 sections, native validation, add-on toggle (server-priced), payment method, idempotency key, test-mode gateway dialog.
- Confirmation `/orders/[ref]`: polls until payment settles; paid/pending/failed states.
- CI workflow (lint, typecheck, unit tests, build). Figma placeholder images in `public/images/products`, icons in `public/icons`.

## Validation (2026-10-27)

- `npm run lint`, `npm run typecheck`: clean. `npm test`: 11 passed. `npm run build`: success (no API needed).
- `npx playwright test` against `next start` + seeded API: 3 passed (purchase, failed payment keeps bag, PIN validation).
- Visual check vs Figma at 1280px: listing and product match layout/typography closely; remaining differences listed below.

## M2 progress

- ✅ Step 1 — listing: collapsible facet groups, price-range + in-stock form (rupees in URL, paise to API), removable chips for every refinement, editorial interstitial + custom-quote card in grid (first page), guarantees strip. E2E: `e2e/listing.spec.ts`.
- ✅ Step 2 — PDP lower sections: spec sheet (drawing + facts + accordion), care grid, reviews summary + written reviews, "Pairs Well With" with add-to-bag, sticky quick-order bar. Needs API PR "product content, reviews and related products". E2E: `e2e/product.spec.ts`.
## M3 progress

- ✅ Homepage: hero (live featured price), pillars, collections bento, best-seller tabs (live, ARIA tabs), rooms → filtered listing, pairings, craftsmanship, size-guide banner, testimonials (placeholder copy, B6), community strip. Copy in `src/content/home.ts`. E2E: `e2e/home.spec.ts`.

- ⬜ Remaining M2: real-living-spaces gallery and gallery zoom (need Figma assets, B10), pincode check (B5), carousel arrows for >3 pairings, reviews pagination.

## Known issues / gaps

- Pixel-level details not yet verified for sections Figma MCP couldn't return (B10).
- Listing: grid/list density toggle not built (low value until mobile designs).
- Cart drawer: no "save to vault"/enhancements; COD disabled; express-pay buttons absent (M4).
- Tailwind "canonical class" editor hints (e.g. `leading-[22px]` → `leading-5.5`) are style-only; not yet normalised.
- E2E depends on seeded stock; reseed the backend between repeated runs.
- Changes are **not committed**; review and commit when ready.

## Next steps (in order)

1. Fluid responsive sizing with vmin across the frontend (requested 2026-10-27).
2. When Figma access returns: fetch design context for PDP right column (145:11228), cart drawer (145:12504), checkout (145:12680) and do a pixel pass.
