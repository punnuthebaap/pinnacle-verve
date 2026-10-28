# Getting started

A step-by-step setup for a developer new to this project. Expect about 30 minutes on a fresh machine. When the steps here are done you will have the shop and the admin panel running on your computer with sample data.

Testing (automated and by hand) is covered in [TESTING.md](TESTING.md).

## 1. What you are setting up

Pinnacle Verve is an online shop for luxury mirrors and table lamps (India only, prices in ₹). It is split into two Git repositories that must sit **next to each other in the same folder**:

| Repo | What it is | Language | Runs on |
|---|---|---|---|
| `pinnacle-verve` (this one) | The website: shop pages and the `/admin` panel | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | http://localhost:3000 |
| `pinnacle-verve-back` | The API: products, cart, orders, payments, admin data | Go 1.26 | http://localhost:8080 |
| (database) | Stores everything | PostgreSQL 17 | port **5433** (not the usual 5432) |

```
Browser ──► Next.js :3000 ──(/api/* and /media/* forwarded)──► Go API :8080 ──► PostgreSQL :5433
```

The browser only ever talks to the website on port 3000. The website forwards `/api/...` requests to the Go API, so you never call port 8080 from the browser.

## 2. Install the tools (once)

| Tool | Version | Check with | Notes |
|---|---|---|---|
| Git | any recent | `git --version` | On Windows, Git for Windows also installs **Git Bash**; the commands below are written for it |
| Node.js | 24 or newer (includes npm 11) | `node -v` | https://nodejs.org |
| Go | 1.26 or newer | `go version` | https://go.dev/dl |
| A database, **one of:** | | | |
| Docker Desktop (easiest) | any recent | `docker --version` | Runs PostgreSQL in a container for you |
| PostgreSQL 17 installed directly | 17 | `psql --version` | Use this if you can't run Docker |

An editor: VS Code works well (install the Go, ESLint, Prettier and Tailwind CSS extensions).

> **Windows shells.** Commands are written for Git Bash. Where PowerShell needs different syntax (mostly setting an environment variable for one command), the PowerShell version is shown too.

## 3. Get the code

```bash
mkdir pinnacle-verve-ecom && cd pinnacle-verve-ecom
git clone https://github.com/punnuthebaap/pinnacle-verve.git
git clone https://github.com/punnuthebaap/pinnacle-verve-back.git
```

You should now have `pinnacle-verve-ecom/pinnacle-verve` and `pinnacle-verve-ecom/pinnacle-verve-back` side by side. Several scripts rely on that layout.

## 4. Start the database

Pick **one** option.

**Option A: Docker**

```bash
cd pinnacle-verve-back
docker compose up -d        # PostgreSQL 17 on localhost:5433, user/password postgres/postgres, database "pinnacle"
docker compose ps           # STATUS should say "healthy" after a few seconds
```

It keeps running in the background, including after a reboot once Docker Desktop starts. Stop it with `docker compose stop`. `docker compose down -v` also **deletes** the data.

**Option B: PostgreSQL installed on Windows, no Docker**

This creates a private database cluster inside the repo (`.local/pgdata`, ignored by Git) on port 5433. It leaves any PostgreSQL you already run on 5432 alone.

```bash
cd pinnacle-verve-back
B="/c/Program Files/PostgreSQL/17/bin"
"$B/initdb.exe" -D .local/pgdata -U postgres --auth=trust -E UTF8 --locale=C   # first time only
"$B/pg_ctl.exe" -D .local/pgdata -o "-p 5433" -l .local/postgres.log -w start  # after every reboot
"$B/createdb.exe" -h localhost -p 5433 -U postgres pinnacle                    # first time only
```

Stop it with `"$B/pg_ctl.exe" -D .local/pgdata stop`.

## 5. Start the API (backend)

```bash
cd pinnacle-verve-back
go run ./cmd/seed          # creates the tables and loads sample products (first run downloads Go modules)
```

`seed` prints `seed: development fixtures loaded`. Running it again later **resets** products, carts, orders, newsletter, settings and edited page content back to the samples. Staff accounts are kept.

Create your admin login (once; there is no default password):

```bash
# Git Bash
ADMIN_PASSWORD='pick-12-or-more-chars' go run ./cmd/admin create-owner -email you@example.com -name "Your Name"
```

```powershell
# PowerShell
$env:ADMIN_PASSWORD='pick-12-or-more-chars'; go run ./cmd/admin create-owner -email you@example.com -name "Your Name"
```

Forgot the password? Run the same command with `-dev-reset` added at the end. It only works on a development machine.

Start the API and leave this terminal open:

```bash
go run ./cmd/server
```

Check it from another terminal: `curl http://localhost:8080/api/v1/health` should print `{"status":"ok"}`. Each request is logged as one JSON line in the API terminal. Stop the API with **Ctrl+C**.

> **Configuration.** The defaults in the code match this setup, so no config file is needed locally. `.env.example` lists every setting. The API reads real environment variables only; it does **not** load a `.env` file by itself. To override a setting for one run: `PORT=8081 go run ./cmd/server` (Git Bash) or `$env:PORT='8081'; go run ./cmd/server` (PowerShell).

## 6. Start the website (frontend)

In a **new** terminal:

```bash
cd pinnacle-verve
cp .env.example .env.local     # PowerShell: Copy-Item .env.example .env.local
npm ci                          # installs exact dependency versions (a few minutes the first time)
npm run dev
```

You may see an npm warning about `unrs-resolver` install scripts; it is safe to ignore.

Open:

- Shop: http://localhost:3000 (the first visit compiles pages, so allow about 10 seconds)
- Admin: http://localhost:3000/admin, signing in with the email and password from step 5

Edits to files under `src/` reload the browser automatically. Edits to Go code need the API restarted (Ctrl+C, then `go run ./cmd/server` again).

## 7. Every day after that

1. Start the database (Docker Desktop running, or the `pg_ctl ... start` line).
2. `cd pinnacle-verve-back && go run ./cmd/server`
3. `cd pinnacle-verve && npm run dev`
4. After pulling new code: run `npm ci` if `package-lock.json` changed. Restart the API: new database migrations apply automatically when it starts.

## 8. Find your way around

Read these, in order, before your first change:

1. Each repo's `README.md`, which lists its commands and settings.
2. [`HANDOFF.md`](../HANDOFF.md) here and in the backend: what is built, known gaps, next steps.
3. [`docs/ROADMAP.md`](ROADMAP.md): milestones and **blockers** (business facts we are waiting on; don't invent them).
4. [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) (the decision log) and the backend's `docs/ARCHITECTURE.md` and `docs/API.md`.
5. `AI_CONTEXT.md` in each repo: the short list of conventions, written for AI assistants and handy for humans too.

Where things live:

| Want to change… | Look in |
|---|---|
| A shop page | `src/app/(shop)/…` (route) and `src/features/<area>/…` (components) |
| An admin screen | `src/app/admin/(panel)/…` and `src/features/admin/…` |
| Colours, fonts, spacing | `src/app/globals.css` (design tokens; no raw colours elsewhere) |
| Default copy shown before anyone edits it in the admin | `src/content/` and `src/features/site/defaults.ts` |
| An API endpoint's shape | `pinnacle-verve-back/openapi/openapi.yaml` (the contract between the two repos) |
| API behaviour | `pinnacle-verve-back/internal/<area>/` (services) and `internal/httpapi/` (handlers) |
| Database tables | `pinnacle-verve-back/db/migrations/` (new numbered file) and `db/queries/` (SQL) |
| Sample data | `pinnacle-verve-back/db/seed/dev.sql` |

## 9. Rules that matter here

- **Money is whole paise** (₹1 = 100 paise), and prices include GST. Only the API calculates prices and totals; the website only displays them (`formatPaise`).
- **Never hand-edit generated files:**
  - `pinnacle-verve-back/internal/api/api.gen.go`
  - `pinnacle-verve-back/internal/store/*`
  - `pinnacle-verve/src/lib/api/schema.d.ts`
- **Changing an endpoint:**
  1. Edit `openapi.yaml`.
  2. In the backend, run `go generate ./...`.
  3. In the website, run `npm run gen:api`.
  4. Implement the change.
- **Changing SQL:** edit `db/queries/*.sql`, run `go tool sqlc generate`, then add a migration for schema changes. Never edit a migration that is already merged; add a new one.
- **Styling:** use the token classes (`text-ink`, `bg-sand`, `p-6`…). Sizes scale with the screen (vmin), and a unit test fails on hard-coded `px` classes.
- **Next.js 16 is newer than most tutorials** and differs in places. Check `node_modules/next/dist/docs/` before using an API you're unsure of.
- **Unknown business values:** tax details, prices, legal text, delivery data and similar are never made up. They are settings or placeholders, listed as blockers in the ROADMAP.

## 10. Making a change

1. **Branch:** `git checkout main && git pull`, then `git checkout -b feat/short-name` (or `fix/…`, `docs/…`).
2. **Make the change, with tests:**
   - Go: unit tests next to the code, HTTP flows in `internal/app/*_test.go`.
   - Website: Vitest tests (`*.test.ts(x)`) and, for user journeys, Playwright specs in `e2e/`.
3. **Run the checks** in [TESTING.md](TESTING.md) §1. CI runs the same ones and must pass.
4. **Commit and open a pull request** into `main`, one PR per step. If the change spans both repos, open one PR in each and say in each description which one to merge first (usually the backend).
5. **Update the docs** your change affects: README, HANDOFF and ROADMAP, plus `docs/API.md` for API conventions.

## 11. Troubleshooting

| Symptom | Fix |
|---|---|
| `ping database` / `connection refused` when starting the API or seed | The database isn't running on 5433. Redo step 4, and check `docker compose ps` or `.local/postgres.log` |
| `Port 3000 is in use` / `address already in use :8080` | Another copy is still running. Git Bash: `netstat -ano \| grep :3000`. PowerShell: `netstat -ano \| findstr :3000`. Then close that terminal or `taskkill /PID <pid> /F` |
| Shop pages show "We couldn't load this page" | The API isn't running, or isn't on 8080 |
| Add to bag does nothing / `403 forbidden_origin` | The site isn't on `http://localhost:3000`. If you use another port, start the API with `ALLOWED_ORIGINS=http://localhost:<port>` |
| Admin edits don't show on the shop until restart | Start the API with `STOREFRONT_REVALIDATE_URL=http://localhost:<port>/internal/revalidate` when the site isn't on port 3000. Also check `REVALIDATE_SECRET` matches in both repos (the defaults do) |
| `409 out_of_stock` | Sample stock is small on purpose; run `go run ./cmd/seed` |
| `429 rate_limited` | You hit a per-minute limit (sign-in 20, orders 20…). Wait a minute, or start the API with `RATE_LIMIT_ENABLED=false` |
| Admin: "account locked" | 5 wrong passwords lock it for 15 minutes; or reset with `create-owner … -dev-reset` |
| TypeScript errors about API types after pulling | `npm run gen:api` (needs the backend repo next to this one) |
| CI says generated code is out of date (backend) | `go generate ./... && go tool sqlc generate`, then commit |
