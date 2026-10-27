# Responsive design handoff (for the designer)

The desktop designs (1280px frames) are implemented as the `xl` layout. Engineering has built fluid foundations; we need approved layouts for the items below. Please design at **375px (mobile)** and **834px (tablet)**.

## Breakpoints and grid we build against

| Name | Range | Columns | Gutter |
|---|---|---|---|
| Mobile | < 768 | 4 | 16px |
| Tablet | 768–1023 | 8 | 32px |
| Desktop | ≥ 1024 (design at 1280) | 12 | 64px; content max 1152 |

Fluid sizing is vmin-based: all spacing scales from 100% (vmin ≥ 720px) to 75% on phones; page gutters go 16px (390px phones) → 64px. Body text stays fixed; tap targets stay ≥ 44px. Please design mobile spacing on that basis or tell us where it must differ.

Type scale: headings scale fluidly between your mobile and desktop sizes — please specify the mobile size for each heading level (Display, H1–H3).

## Decisions we need from you (engineering proposal in brackets)

1. **Header** — menu pattern below 1024px [hamburger → left drawer; logo centred; search/cart icons kept].
2. **Announcement bar** — [rotate one message at a time].
3. **Listing filters** — [sidebar becomes a "Filter" button opening a bottom sheet; sort stays visible].
4. **Product grid** — [2 columns on mobile and tablet; editorial cards span full width].
5. **Category chips / tabs** — [single row, horizontal scroll].
6. **Product gallery** — [swipeable carousel with dots; thumbnails hidden on mobile].
7. **Product sticky buy bar** — [fixed bottom bar: price + Add to Cart].
8. **Cart drawer** — [full-screen sheet on mobile].
9. **Checkout** — [order summary collapses into a "Show order summary · ₹total" bar at the top].
10. **Footer** — [link columns become accordions].
11. **Home bento / room grids** — [stack in one column; room tiles 2-up].
12. **Touch** — all tap targets ≥ 44px; hover-only affordances (e.g. "hover to expand") need a tap equivalent.

## Also missing from the desktop file

Please supply (any breakpoint): hover/focus/disabled/loading/error states for buttons and inputs, empty cart, search, wishlist, login/OTP, account & orders, 404/error, payment failed/pending, size guide, collection/room landing pages.

Until then we use consistent defaults derived from the existing tokens; these are listed in `docs/ARCHITECTURE.md` decision log.
