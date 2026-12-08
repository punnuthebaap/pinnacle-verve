# Roadmap

Status: ⬜ not started · 🟡 in progress · ✅ done · ⛔ blocked (see Blockers)

| # | Milestone | Scope | Acceptance | Status |
|---|---|---|---|---|
| M0 | Foundations | Repos, tooling, CI, migrations, OpenAPI contract, tokens, fonts, layout primitives, header/footer/newsletter, docs | CI config green locally; header/footer match Figma at 1280px | ✅ 2026-10-27 |
| M1 | Purchase slice | Seeded catalogue → listing (facets, sort, pagination) → product variants → cart + drawer → checkout (guest, address, add-on, server pricing) → mock payment + signed webhook → confirmation | Go integration test + Playwright purchase/failed-payment specs pass against real API + DB | ✅ 2026-10-27 |
| M2 | Listing/product complete | Collapsible facet groups, price-range + in-stock filters UI, grid/list toggle, PDP thumbnails zoom, spec accordion + dimension drawing, real-spaces gallery, care cards, reviews (read), pincode check (B5), pairs-well-with, sticky buy bar, editorial in-grid cards, guarantees strip | Visual match to Figma (pixel pass needs Figma access, B10) | ✅ 2026-10-27 (gallery zoom, real-spaces, pincode pending: B5/B10) |
| M3 | Home + editorial | All home sections from typed content | Visual match; Lighthouse ≥ 90 perf/SEO/a11y | ✅ 2026-10-27; Lighthouse 2026-10-28: perf 99–100, a11y 97, SEO 92–100, best practices 100 |
| M4 | Checkout complete | ✅ designed cart page (notes, enhancements), pending-order expiry, order timeline · ⛔ coupons (B4), Razorpay and express pay buttons (B1), invoices (B3), email/SMS (B2), save-for-later and saved addresses (M5) · COD removed (owner, 2026-10-28) | Pricing/tax unit tests; idempotent webhooks; correct invoices | ⛔ partly |
| M5 | Accounts & support | OTP login, addresses, orders, wishlist, search, custom-quote form | Defined once designs exist | ⛔ designs |
| M6 | Responsive | Apply approved tablet/mobile designs | No horizontal scroll; ≥44px targets | ⛔ B8 |
| M7 | Launch | Security review, rate limiting, a11y audit, SEO (sitemap, OG), observability, deploy | Launch checklist passes | 🟡 rate limits + gateway-after-commit (API #14), CSP/HSTS/Permissions-Policy, sitemap/robots/OG, automated a11y checks, error logging (storefront #16), deployment kit for a single server with staging mode (docs/DEPLOYMENT.md) · ⛔ server/domain set-up by the owner (B9), production launch (B1), gold contrast (B12) |

## Admin panel (owner request 2026-10-27; decisions D32–D37)

| # | Phase | Scope | Status |
|---|---|---|---|
| A1 | Access | Sign-in, roles (owner/catalog/orders/content), users, audit log, admin shell | ✅ API #5 · storefront #8 |
| A2 | Catalogue | Categories, filters, products, variants/options, prices, stock, SKUs, image upload, specs/care/facts, badges, pairings; storefront cache revalidation | ✅ A2a (API #7 · storefront #9), A2b images (API #8 · storefront #10) |
| A3 | Orders | Search, detail, fulfilment status, cancellations, late-capture follow-up | ✅ API #9 · storefront #11 (refunds recorded manually until B1) |
| A4 | Settings | White-glove threshold, add-ons, GST rate, payment methods, order expiry, WhatsApp number (env → DB) | ✅ API #10 · storefront #12; WhatsApp number added as a setting (API #11 · storefront #13) |
| A5 | Reviews & marketing | Review moderation, newsletter export | ✅ API #12 · storefront #14 (public review submission waits on who-may-review decision, M5) |
| A6 | Content | Homepage, navigation, footer, category texts, legal pages | ✅ API #13 · storefront #15 (category texts in the catalogue editor; legal text awaits B7) |

Critical path: A2 (real catalogue entry) → Razorpay (B1) → M4 → M7. A3/A4 can follow A2 in either order.

## Blockers — business facts needed (only the listed feature waits)

| ID | Needed | Affects | Interim behaviour |
|---|---|---|---|
| B1 | Razorpay account + test keys; approval for custom UPI (QR/VPA) checkout | Real payments (M4) | Mock provider + test-mode gateway dialog |
| B2 | SMS/email providers + sender identity (DLT registration for SMS) | OTP login, notifications | None sent |
| B3 | GST registration state, HSN codes, invoice series format | CGST/SGST vs IGST split, tax invoice PDF | Single "GST included" line. Owner approved a placeholder 18% rate (2026-10-28); editable per product (product editor) and for add-ons (Settings) |
| B4 | Confirmed commercial values: pairing/bundle ("set starting from") prices, free white-glove threshold, wall-mount price (₹499 vs ₹999), care-kit price, coupon rules, EMI provider | Cart/checkout rules | Editable in Admin → Settings (threshold ₹15,000, mount ₹499 seeded). Cash on delivery removed (owner, 2026-10-28) |
| B5 | Pincode serviceability source + delivery SLAs | Pincode check, ETA | Format validation only |
| B6 | Real catalogue data, product photography (Figma images are 512px), logo SVG/font | Launch content | 13 Figma placeholder fixtures |
| B7 | Legal pages (privacy, terms, returns, transit insurance) | Footer links | Placeholder pages; the text can be entered in Admin → Content → Pages once supplied |
| B8 | Tablet/mobile designs | M6 | Responsive foundations only |
| B9 | Oracle Cloud account (home region Mumbai/Hyderabad), Ampere server, domain + DNS record (owner chose Oracle Cloud Always Free, 2026-10-28) | Deploy (M7) | Deployment kit ready (docs/DEPLOYMENT.md); staging until B1. Free demo on Netlify + Render meanwhile (owner, 2026-12-05; docs/DEMO_DEPLOY.md) |
| B11 | Instagram handle confirmation (WhatsApp ✅ +91 80840 47949, editable in Admin → Settings) | UGC link | Design handle |
| B12 | Approve a deeper gold for small text on light backgrounds: brand gold #c5a880 is 2.0–2.3:1 there (WCAG AA needs 4.5:1); #86693c passes (4.55–5.12:1) and keeps #c5a880 for accents and dark backgrounds | Accessibility (eyebrows, labels) | Unchanged; the a11y test tolerates only this colour |
| B10 | Figma MCP call limit (Starter plan) reached on 2026-10-27 | Exact values for un-inspected sections (home, PDP lower sections, cart drawer, checkout, confirmation) | Built from screenshots + extracted tokens; pixel pass when access returns or plan is upgraded |
