# Testing locally

How to check the shop and API on your own computer before a PR or a deployment. Setup (database, API, website) is in [GETTING_STARTED.md](GETTING_STARTED.md); this page assumes it works.

There are three layers:

1. **Quick checks** (§1): a couple of minutes, and the same ones CI runs on every PR.
2. **Browser tests** (§2): about 2 minutes. They click through the shop and the admin like a person would.
3. **Manual checklist** (§3): about 45 minutes. A walk-through for a person, best done before a release.

## 1. Quick checks (run before every PR)

**Backend** (`pinnacle-verve-back`, database running):

```bash
go vet ./...
go test ./...
```

- Integration tests use a separate database, `pinnacle_test`, on port 5433, which is created automatically. They never touch your `pinnacle` data.
- CI also runs `go test -race`. On Windows `-race` needs a C compiler (gcc); skip it locally if you don't have one.
- If you changed `openapi.yaml` or `db/queries`, also run `go generate ./... && go tool sqlc generate` and commit the output. CI fails when generated code is stale.

**Website** (`pinnacle-verve`):

```bash
npm run lint
npm run typecheck
npm test          # unit tests (Vitest)
npm run build     # production build; catches errors dev mode lets through
```

The build doesn't need the API running.

**Before opening a PR,** repeat these checks in a clean clone, so files that exist only on your machine can't hide a failure:

```bash
git clone <repo-url> /tmp/check
cd /tmp/check
git checkout <your-branch>
# then run the commands above
```

## 2. Browser tests (Playwright)

They cover:
- **Shop:** listing filters, product variants, the bag, checkout with successful and failed payments.
- **Admin:** every area, with role restrictions.
- **Admin changes reaching the shop:** for example, a price edit or a settings change.
- **Accessibility scans** of the key pages.

> ⚠️ **They reset your local data first.** The test setup re-runs `go run ./cmd/seed`, so products, orders, settings and edited content go back to the samples. It also creates the test login `e2e-owner@example.com` / `e2e-owner-password`. Your own admin account is kept.

One-time setup:

```bash
cd pinnacle-verve
npx playwright install chromium
```

Each run, start the stack in production mode (closest to the real site, and the tests' timings assume it):

```bash
# terminal 1: pinnacle-verve-back
go run ./cmd/server

# terminal 2: pinnacle-verve
npm run build && npm start          # http://localhost:3000; needs .env.local (copy of .env.example)

# terminal 3: pinnacle-verve
npx playwright test                 # expect "33 passed"
```

Useful variations:

| Command | Does |
|---|---|
| `npx playwright test e2e/purchase.spec.ts` | One file |
| `npx playwright test --headed` | Watch the browser while it runs |
| `npx playwright test --ui` | Interactive runner: pick tests, step through them |
| `npx playwright show-trace e2e/.results/<test>/trace.zip` | Replay a failure step by step (path printed in the failure) |
| `E2E_SKIP_SETUP=1 npx playwright test` | Don't reseed (when you prepared data yourself) |

**Testing on a port other than 3000:**

1. Start the website with `npm start -- -p 3001`.
2. Start the API with:
   ```bash
   ALLOWED_ORIGINS=http://localhost:3001 STOREFRONT_REVALIDATE_URL=http://localhost:3001/internal/revalidate go run ./cmd/server
   ```
3. Run the tests with `BASE_URL=http://localhost:3001 npx playwright test`.

The tests run one at a time because they share one database. A second run straight after the first is fine because each run reseeds.

## 3. Manual checklist

Do this with `npm run dev` or `npm start` running, after a fresh `go run ./cmd/seed`. Use a normal browser window for the shopper and a **private window** for the admin, so the two sessions don't mix. Tick each line as you go.

Nothing real happens: payments use a **test-mode gateway** (no money moves, no Razorpay yet), and no emails or SMS are sent.

### Shop: http://localhost:3000

**Home page**
- [ ] The announcement bar, hero, collections, rooms, best sellers, pairings, craftsmanship, testimonials and Instagram tiles all show.
- [ ] The **WhatsApp Floor Stylist** button (in the dark size-guide banner) opens a chat with +91 80840 47949.
- [ ] The footer newsletter form accepts an email and thanks you.

**Listing pages** (`/collections/mirrors` and `/collections/table-lamps`)
- [ ] Filters narrow the products and the counts update. Clicking a selected filter again removes it.
- [ ] Sorting by price changes the order.
- [ ] Page numbers appear only above 12 products. The samples fit on one page, so this shows once the real catalogue is in.

**Product page** (`/products/contour-architectural-vanity-mirror`)
- [ ] Choosing options (size and so on) changes the price and the stock message.
- [ ] Thumbnails switch the main image.
- [ ] The spec accordion, care section, reviews and "pairs well with" all show.
- [ ] A bar with the buy button stays at the top of the screen once you scroll past the main one.
- [ ] **Add to bag** opens the bag drawer, and the header count goes up.

**Bag** (`/cart`)
- [ ] Changing the quantity updates the totals. You can't go past the stock.
- [ ] Add-ons (wall mount ₹499, care kit ₹699) add to the total.
- [ ] Installation notes are saved.
- [ ] Free white-glove delivery appears at ₹15,000 and above.

**Checkout** (`/checkout`)
- [ ] Wrong input is caught: phone not 10 digits, PIN not 6 digits, missing fields.
- [ ] Payment options are UPI, card, net banking and EMI. There is **no** cash on delivery.
- [ ] Place the order, then choose **Simulate successful payment**. You land on the order confirmation with an order number (keep it for the admin checks), and the bag is empty.
- [ ] Put an item back in the bag and check out again, choosing **Simulate failed payment**. You get a failure message, the bag still holds the item, and the stock is back.

**Order page**
- [ ] `/orders/<number>` shows the order in the same browser.
- [ ] The same URL in another browser says the order isn't found. This is on purpose, until customer accounts exist.

**Content pages**
- [ ] The footer's Privacy Policy, Terms of Service and Transit Insurance links each open a page. Placeholder text is expected until the real text is entered (ROADMAP B7).

### Admin: http://localhost:3000/admin (private window, your owner login)

**Sign-in**
- [ ] A wrong password is refused.
- [ ] After 5 wrong attempts the account locks for 15 minutes (use a second staff account for this, or reset with `-dev-reset`).
- [ ] Signing out works.

**Dashboard**
- [ ] It shows counts for orders to fulfil and orders that need attention.

**Catalogue**
- [ ] Edit a product's name or a variant's price, save, and refresh the shop page. The change shows **without restarting anything**.
- [ ] Upload two images, reorder them, set alt text, and make one the main image. The shop shows it.
- [ ] Delete an image (there's a confirmation first).
- [ ] Switch a product off. It disappears from the shop, and switching it back on brings it back.
- [ ] Categories: edit the description text, and the listing page shows it.

**Orders**
- [ ] The order you paid for is in **To fulfil**. Searching by its number or your email finds it.
- [ ] Mark it dispatched with a carrier and tracking number. The shopper's order page (normal window) shows them.
- [ ] Add an internal note. It shows in the timeline with your name and never on the shop.
- [ ] Place and pay a second order, then **Cancel** it with a reason.
  - It moves to **Needs attention: refund due**.
  - The shopper sees the cancellation.
  - **Record refund** with any reference clears it.

**Settings** (owner only)
- [ ] Change shipping to ₹499 and switch off net banking. Checkout shows the shipping charge, and net banking is gone. Change both back.
- [ ] Change the WhatsApp number. The homepage button uses the new number. Change it back to +91 80840 47949.
- [ ] Add-ons: change the wall-mount price. The bag shows the new price.

**Reviews**
- [ ] Reject a published review. It disappears from the product page and the star average changes. Publish it again.

**Newsletter**
- [ ] The email you subscribed with is listed.
- [ ] **Download CSV** contains it.
- [ ] **Remove** deletes it.

**Content**
- [ ] Change the announcement text and a footer link, then save. The shop shows both.
- [ ] A `javascript:` link is refused.
- [ ] Edit a homepage heading.
- [ ] Pages: edit a page, preview it, publish it, and open it on the shop. Unpublish it and it's gone.

**Users and audit**
- [ ] Create a staff user with the **catalog** role and sign in as them in another private window. They see only Catalogue; Orders, Settings and Users are not available.
- [ ] The **Audit log** lists the changes you just made, with who and when.

### Optional: things that need waiting or tools

- [ ] **Unpaid order expiry:** place an order, and when the test-mode payment dialog opens, close the browser tab without choosing. After the hold time (30 minutes by default; you can lower it to 10 in Settings) the order shows as expired in the admin and the stock is released.
- [ ] **Rate limit:** more than 20 sign-in attempts in a minute from one browser get "Too many requests".
- [ ] **Lighthouse:** with `npm start` running, use Chrome DevTools → Lighthouse (desktop) on the home, listing and product pages. Last scores: performance 99–100, accessibility 97, best practices 100, SEO 92–100.
- [ ] **Phone/tablet layouts** aren't final; the designs are still awaited (ROADMAP B8). Only check that nothing is badly broken.

### Starting over

`go run ./cmd/seed` in the backend restores all sample data. Stop the API first, or restart it afterwards. To start completely fresh with Docker, run `docker compose down -v && docker compose up -d` and then seed again; this also deletes staff accounts.

## 4. What isn't testable locally yet

| Feature | Why | Blocker |
|---|---|---|
| Real payments and refunds (Razorpay) | No account keys yet; the test-mode gateway stands in | B1 |
| Order emails / SMS, OTP login | No provider chosen | B2 |
| Tax invoices, CGST/SGST split | GST details needed | B3 |
| Coupons, EMI provider | Rules not decided | B4 |
| Pincode delivery check | No pincode data | B5 |
| HTTPS, real domain, real visitor IPs for rate limits | Needs the hosting set-up | B9 |
