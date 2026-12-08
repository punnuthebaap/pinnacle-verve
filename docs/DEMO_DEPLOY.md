# Free demo: Netlify + Render

A free, public demo of the shop:
- the **storefront** on Netlify;
- the **API and database** on Render.

Allow about 45 minutes the first time. Afterwards, every merge into `main` redeploys both sites by itself.

This is for showing the shop, not for selling. Payments are the test-mode gateway, the products are the sample catalogue, and search engines are told to stay away. For the real launch, see [DEPLOYMENT.md](DEPLOYMENT.md).

```
Visitor ──► Netlify (storefront, https://<name>.netlify.app)
              │  /api/* and /media/* forwarded
              ▼
            Render (Go API, https://<name>.onrender.com) ──► Render PostgreSQL
```

## What "free" means here

| Limit | Effect on the demo | Workaround |
|---|---|---|
| The API **sleeps after 15 minutes** without visitors and takes about a minute to wake | The first page after a quiet spell may show "We couldn't load this page". Reload after a minute | Optional keep-awake ping, step 6 |
| The free database **expires 30 days after it's created** (deleted 14 days later) | The demo stops working after a month | Recreate it and reload the samples (step 7), or move the database to Neon's free plan |
| Render's disk is wiped on every restart | Images uploaded in the admin disappear after the API sleeps or redeploys. The sample product photos are part of the storefront and stay | None on the free plan. Fine for a demo |
| All visitors reach the API through Netlify | The API sees Netlify, not each visitor, so the per-minute limits are shared by everyone (for example 20 orders a minute in total) | None needed for a demo |
| No password protection (a paid Netlify feature) | Anyone with the link can open the shop and place **test** orders | Admin still needs your login. Share the link only with the people you're showing it to |

Free-plan terms change, so check them when you sign up:
- [Render: Deploy for free](https://render.com/docs/free)
- [Render: free Postgres expiry](https://render.com/changelog/free-postgresql-instances-now-expire-after-30-days-previously-90)
- [Netlify: Next.js 16 support](https://www.netlify.com/changelog/next-js-16-deploy-on-netlify/)

## 1. Pick the two names first

Each site needs the other's address, so decide both names before you start:

- **Netlify site name.** For example `pinnacle-verve-demo`, which gives `https://pinnacle-verve-demo.netlify.app`. Open that address in a browser: "Site not found" means the name is free.
- **Render API name.** The blueprint uses `pinnacle-verve-api`. Render shows the final address after creation, for example `https://pinnacle-verve-api.onrender.com`. If the name is taken, it adds a suffix, so use the address it actually shows.

Below, `<site>` is your Netlify address and `<api>` is your Render address, both with `https://` and no trailing `/`.

## 2. Render: API and database

1. Sign up at https://render.com with your GitHub account.
2. **New → Blueprint**, then pick the `pinnacle-verve-back` repository. Render reads [`render.yaml`](https://github.com/punnuthebaap/pinnacle-verve-back/blob/main/render.yaml) from the repo. It creates a free PostgreSQL database and the API, both in Singapore (closest to India).
3. Render asks for two values:
   - `ALLOWED_ORIGINS` = `<site>`, for example `https://pinnacle-verve-demo.netlify.app`
   - `STOREFRONT_REVALIDATE_URL` = `<site>/internal/revalidate`
4. Click **Apply**. The first build takes about 5–10 minutes.
5. When the API shows **Live**, open `<api>/api/v1/health`. It should say `{"status":"ok"}`.
6. Open the API service → **Environment**, and copy the value of `REVALIDATE_SECRET`. Netlify needs it in step 4.

The other secrets are generated for you, and the API runs in **staging** mode: secure cookies, test payments allowed.

## 3. Load the sample shop and create your admin login

Render's free plan has no command shell, so run these from your own computer against the Render database.

1. In Render, open the database → **Connect** → copy the **External Database URL**.
2. In a **new** PowerShell window:

```powershell
cd D:\codes\pinnacle-verve-ecom\pinnacle-verve-back
$env:DATABASE_URL='<paste the External Database URL>'
go run ./cmd/seed
$env:ADMIN_PASSWORD='choose-12-or-more-characters'
go run ./cmd/admin create-owner -email you@example.com -name "Your Name"
exit
```

`seed` prints `seed: development fixtures loaded`, and `create-owner` prints `owner … created`.

The final `exit` closes the window, so neither the database address nor the password stays set anywhere. Running `seed` again later resets the demo's products, orders and edited content. Staff logins are kept.

## 4. Netlify: storefront

1. Sign up at https://app.netlify.com with your GitHub account.
2. **Add new project → Import an existing project → GitHub**, then pick `pinnacle-verve`. It's a private repo, so allow Netlify access when GitHub asks.
3. Set **Project name** to the name from step 1. Leave the build settings alone; they come from [`netlify.toml`](../netlify.toml).
4. Under **Environment variables** (or later in Project configuration → Environment variables), add:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `<site>` |
| `API_INTERNAL_URL` | `<api>` |
| `REVALIDATE_SECRET` | The value copied from Render in step 2 |

5. Click **Deploy**. The build takes about 3–5 minutes.

If Netlify gave you a different address than you planned:
1. In Render → API → Environment, update `ALLOWED_ORIGINS` and `STOREFRONT_REVALIDATE_URL`, then save (it redeploys).
2. In Netlify, update `NEXT_PUBLIC_SITE_URL` and run Deploys → **Trigger deploy**.

## 5. Try it

- **Shop:** `<site>`. The first load can take about a minute if the API was asleep.
- **Admin:** `<site>/admin`, signing in with the login from step 3.
- **Checklist:** go through [TESTING.md](TESTING.md) §3. Uploaded images only last until the API next sleeps.

Quick checks in PowerShell:

```powershell
curl.exe -s <site>/robots.txt          # "Disallow: /": search engines stay out
curl.exe -s <site>/api/v1/health       # {"status":"ok"}: Netlify reaches the API
```

## 6. Optional: keep the API awake

1. Create a free account at https://cron-job.org.
2. Add a job that opens `<api>/api/v1/health` every 10 minutes.

This prevents the one-minute wake-up wait. One service running all month uses about 730 of Render's 750 free hours, so don't add a second always-on service.

## 7. Later

- **Updates:** merge into `main`. Netlify and Render both redeploy on their own, and the API applies new database migrations when it starts.
- **Before day 30** (Render emails you), pick one:
  - Delete the database in Render and run **Blueprints → Manual sync**, which creates a new empty one. Then repeat step 3.
  - Create a free database at https://neon.tech, put its connection string into the API's `DATABASE_URL` on Render, and repeat step 3. Neon's free plan doesn't expire.
- **Taking the demo down:** delete the project in Netlify, and the blueprint (with its service and database) in Render.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "We couldn't load this page" | The API was asleep. Wait a minute and reload. Check `<api>/api/v1/health` |
| Add to bag does nothing / `403 forbidden_origin` | Render's `ALLOWED_ORIGINS` must exactly match the address in your browser bar: `https://`, no trailing `/` |
| Admin edits don't show on the shop | `REVALIDATE_SECRET` must be identical on Render and Netlify, and `STOREFRONT_REVALIDATE_URL` must be `<site>/internal/revalidate`. Render → API → Logs shows the attempt |
| Render deploy fails with `… must be set to a strong value in staging` | A secret was typed by hand. Use 24 or more characters |
| Netlify build stops with "Your version of Next.js is affected by a known security vulnerability" | Next.js needs updating. Run `npm install --save-exact next@<patched> eslint-config-next@<patched>` and merge |
| `seed` says `ping database … refused` / timeout | Use the **External** Database URL (not the internal one), copied whole |
| Product images uploaded in the admin are gone | Expected on the free plan (see the limits table) |
