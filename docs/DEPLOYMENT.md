# Deployment

How to put the site on one Linux server: Oracle Cloud's free tier, or any Ubuntu machine with a public IP. Allow about an hour the first time. Updating afterwards is one command.

## What gets deployed

```
Visitor ──HTTPS──► Caddy :443 ──► Next.js storefront ──► Go API ──► PostgreSQL
                  (certificate,     (container "web")     ("api")     ("db", data on a volume)
                   password in                              │
                   staging)                                 └─ uploaded images (volume "media")
```

Everything runs from one Docker Compose file, [`deploy/compose.yml`](../deploy/compose.yml):
- Only Caddy is reachable from the internet, on ports 80 and 443.
- The database and the API are reachable only from inside the stack.
- Caddy gets and renews the HTTPS certificate (Let's Encrypt) by itself.
- Caddy replaces any visitor-supplied `X-Forwarded-For` with the visitor's real address, so the API's per-visitor rate limits can't be bypassed (the HANDOFF deployment requirement).

### Staging first, then production

Real payments need the Razorpay keys (ROADMAP B1), so the first deployment is a **staging** site (`STAGE=staging`):

| | Staging (now) | Production (after B1) |
|---|---|---|
| Who can open it | Anyone with the shared password (browser prompt) | Everyone |
| Payments | Test-mode gateway; no money moves | Razorpay |
| Search engines | Told not to index (`robots.txt` + `X-Robots-Tag`) | Indexed, sitemap published |
| Sample catalogue | Optional (`seed`) | Refused; real products only |
| Secure cookies, strong secrets | Required | Required |

The API refuses to start if a required secret is missing or weak, and production refuses test payments.

## 1. Oracle Cloud account

1. **Sign up** at https://signup.cloud.oracle.com.
   - **Home region:** choose **India South (Hyderabad)** or **India West (Mumbai)**. It can't be changed later, and free resources only exist there.
   - **Card:** one is needed for identity verification; there may be a small temporary hold.
2. **Recommended: upgrade to Pay As You Go** (Billing → Upgrade and Manage Payment).
   - Always Free resources stay free.
   - Oracle stops reclaiming instances it considers idle, which otherwise happens to free accounts.
3. **Add a budget alert** (Billing → Budgets → Create budget, for example ₹100 a month, alert at 1%). You'll hear about it if anything ever costs money.

> **Free limits change.** In 2026 several reports said the free Ampere allowance was halved, from 4 cores / 24 GB to 2 cores / 12 GB. The sizes below fit either way. Check the current figures at https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm before creating anything. Going over the allowance can get instances disabled.

## 2. Network

1. Networking → Virtual Cloud Networks → **Start VCN Wizard** → **Create VCN with Internet Connectivity** → keep the defaults → Create.
2. Open the new VCN, then **Public Subnet** → its **Default Security List** → **Add Ingress Rules**, three times:
   - Source `0.0.0.0/0`, TCP, destination port `80`
   - Source `0.0.0.0/0`, TCP, destination port `443`
   - Source `0.0.0.0/0`, UDP, destination port `443` (HTTP/3; optional)

SSH (port 22) is already allowed by the wizard.

## 3. The server

Compute → Instances → **Create instance**:

| Setting | Value |
|---|---|
| Image | Canonical **Ubuntu 24.04** |
| Shape | **Ampere → VM.Standard.A1.Flex**, **2 OCPUs, 12 GB** memory |
| Networking | The VCN from step 2, **public** subnet, *Assign a public IPv4 address* |
| SSH keys | *Generate a key pair for me* → **download the private key and keep it safe** (it's the only way in) |
| Boot volume | 100 GB |

If you see **"Out of capacity"**, try another availability domain in the same form, or try again later; free Ampere capacity comes and goes. Note the instance's **public IP address**.

## 4. Domain

At your domain registrar's DNS settings, add an **A record** pointing at the server's public IP:
- for a subdomain (for example `preview.yourbrand.in`), name `preview`;
- for the bare domain, name `@`. Production also gets a `www` A record to the same IP; it redirects to the bare domain.

Check it: `nslookup preview.yourbrand.in` should print the server's IP. It can take a few minutes to update.

## 5. Connect and prepare the server

From your computer (Git Bash or PowerShell):

```bash
ssh -i path/to/ssh-key.key ubuntu@<public-ip>
```

On the server:

```bash
mkdir ~/pinnacle-verve-ecom && cd ~/pinnacle-verve-ecom
```

**Get the code.** The storefront repo is private, so the server needs a read-only key for it:

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/pinnacle_storefront
cat ~/.ssh/pinnacle_storefront.pub
```

1. On GitHub, open `pinnacle-verve` → Settings → Deploy keys → **Add deploy key**, paste the key and leave *write access* off.
2. Then:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github-storefront
  HostName github.com
  IdentityFile ~/.ssh/pinnacle_storefront
EOF
git clone git@github-storefront:punnuthebaap/pinnacle-verve.git
git clone https://github.com/punnuthebaap/pinnacle-verve-back.git
```

If the backend repo is made private too, repeat with a second key and `Host github-api`. GitHub doesn't allow one deploy key on two repos.

**Install Docker and the rest.** This also opens the host firewall, turns on automatic security updates, adds swap on small machines and schedules the nightly backup:

```bash
sudo bash pinnacle-verve/deploy/setup-server.sh
exit          # log out and back in so your user can run docker
```

## 6. Configure

```bash
cd ~/pinnacle-verve-ecom/pinnacle-verve/deploy
cp .env.example .env
chmod 600 .env
nano .env
```

| Setting | What to put |
|---|---|
| `STAGE` | `staging` |
| `DOMAIN` | The domain from step 4, without `https://` |
| `ACME_EMAIL` | Your email (certificate expiry notices) |
| `POSTGRES_PASSWORD`, `REVALIDATE_SECRET`, `MOCK_WEBHOOK_SECRET` | Each a different output of `openssl rand -hex 32` |
| `BASIC_AUTH_USER`, `BASIC_AUTH_HASH` | The staging login, for example `preview`, and the hash printed by `docker run --rm caddy:2-alpine caddy hash-password --plaintext 'the-password'`. Keep the **single quotes** around the hash |

Keep a copy of `.env` somewhere safe, such as a password manager. Without `POSTGRES_PASSWORD` the backups can't be restored into a new server.

## 7. Start

```bash
docker compose up -d --build      # first build takes 5–10 minutes
docker compose ps                 # all four services "running", and db/api/web "(healthy)"
docker compose logs caddy | grep -i certificate   # "certificate obtained successfully"
```

**Create the admin owner** (the password is typed in, not left in your shell history):

```bash
read -rsp "Owner password (12+ chars): " ADMIN_PASSWORD && export ADMIN_PASSWORD && echo
docker compose exec -e ADMIN_PASSWORD api admin create-owner -email you@example.com -name "Your Name"
unset ADMIN_PASSWORD
```

**Optional, staging only: load the sample catalogue.** This replaces all products, orders and edited content; staff accounts are kept.

```bash
docker compose exec api seed
```

Open `https://<domain>`. The browser asks for the staging login, then shows the shop; `/admin` takes your owner login. Go through the manual checklist in [TESTING.md](TESTING.md) §3 on the live site.

Quick checks from your computer:

```bash
curl -u preview:<password> https://<domain>/robots.txt             # staging: "Disallow: /"
curl -u preview:<password> https://<domain>/api/v1/health          # {"status":"ok"}
curl -sI -u preview:<password> https://<domain> | grep -i strict-transport   # HSTS header present
```

## 8. Running it

| Task | Command (in `~/pinnacle-verve-ecom/pinnacle-verve/deploy`) |
|---|---|
| Deploy the latest `main` of both repos | `bash update.sh` (backs up, pulls, rebuilds, restarts; migrations run on API start) |
| Status | `docker compose ps` |
| Logs | `docker compose logs --tail=200 api` (or `web`, `caddy`, `db`); add `-f` to follow. API logs are JSON lines with a request id; the storefront logs the "error reference" shown to visitors |
| Restart one service | `docker compose restart web` |
| Stop / start everything | `docker compose stop` / `docker compose up -d` |
| Back up now | `bash backup.sh` |
| Disk usage | `df -h /` and `docker system df` |

Container logs are capped at 50 MB per service. The server restarts the stack by itself after a reboot.

### Backups

- **Schedule and contents:** every night at 02:30 IST, plus before every `update.sh`. Each run writes a database dump and an archive of uploaded images to `/var/backups/pinnacle-verve`. They're kept for 14 days (`BACKUP_KEEP_DAYS`), and the log is `/var/log/pinnacle-verve-backup.log`.
- **Off-server copy:** a backup that lives only on the server is lost with the server, so set one up once. A free option is OCI Object Storage:
  1. Storage → Buckets → Create a bucket, for example `pinnacle-backups`.
  2. Profile → **Customer secret keys** → Generate. Note the access key and the secret.
  3. On the server, run `rclone config` and make a new remote `oci` of type **s3**, provider *Other*, with:
     - the access key and secret from step 2;
     - endpoint `https://<namespace>.compat.objectstorage.<region>.oraclecloud.com` (the namespace is shown on the bucket page; the region is for example `ap-mumbai-1`).
  4. Set `BACKUP_REMOTE=oci:pinnacle-backups` in `.env`.
- **Restore drill (do it once now, then every few months):**
  ```bash
  bash restore.sh /var/backups/pinnacle-verve/db-<timestamp>.dump /var/backups/pinnacle-verve/media-<timestamp>.tgz
  ```
  It asks for confirmation, stops the site, replaces the database and images, and starts the site again.

### Rolling back

Code only:

```bash
git -C .. log --oneline -5
git -C .. checkout <good-sha>        # and/or: git -C ../../pinnacle-verve-back checkout <good-sha>
docker compose up -d --build
```

Return to normal updates with `git -C .. checkout main` (and the same for the backend).

Migrations only move forward. If the bad release changed the database, also restore the backup `update.sh` made just before it (`restore.sh`).

## 9. Going live (production)

Do this when B1 (Razorpay) is done and the real catalogue, legal text and so on are in:

1. Development work, which needs its own PRs:
   - the Razorpay payment provider;
   - Razorpay's origins added to the storefront's Content Security Policy.
2. Back up and keep the staging data if you want it. Then start production on a **clean database**, so no test orders or sample products carry over:
   ```bash
   docker compose down && docker volume rm pinnacle-verve_pgdata pinnacle-verve_media
   ```
3. In `.env`, set:
   - `STAGE=production`;
   - `PAYMENT_PROVIDER=razorpay`, plus its keys;
   - `DOMAIN`, the real domain.

   Remove `MOCK_WEBHOOK_SECRET` and the `BASIC_AUTH_*` lines. Add the `www` DNS record.
4. Run `docker compose up -d --build`, create the owner again, then enter or import the real catalogue.
5. Final pass with [TESTING.md](TESTING.md) §3 using a real low-value payment, then refund it.

## Security notes

- Only ports 22, 80 and 443 are open. The database has no published port.
- `.env` holds every secret. It is git-ignored; keep it `chmod 600` and never paste it anywhere.
- Sign in to the server with the SSH key only. Oracle's Ubuntu images have password login switched off.
- Ubuntu security updates install automatically. Container base images (Node, Alpine, PostgreSQL 17, Caddy 2) are refreshed on every `update.sh`. Run it at least monthly, even without code changes.
- Admin accounts have no 2FA (owner decision). Use long, unique passwords.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Browser can't reach the site at all | Check the security list rules (step 2), DNS (step 4), and that `docker compose ps` shows caddy running |
| Caddy log: `challenge failed` / no certificate | DNS doesn't point at this server yet, or port 80 is blocked. Fix it and run `docker compose restart caddy`. Let's Encrypt rate-limits repeated failures, so wait a few minutes between tries |
| `api` keeps restarting | `docker compose logs api`. It names the missing or weak setting (`REVALIDATE_SECRET must be set…`) |
| `required variable … is missing` from compose | That setting is empty in `.env` |
| Staging password prompt rejects the right password | The hash lost its `$` signs. Put it in single quotes in `.env`, then `docker compose up -d caddy` |
| Admin edits don't show on the shop | `docker compose logs api \| grep revalidate`. The `REVALIDATE_SECRET` value is shared automatically, so rebuild if `DOMAIN` or `STAGE` changed |
| Build fails with "killed" / out of memory | Small instance: run `setup-server.sh` (adds swap) or use 2 OCPU / 12 GB |
| Disk full | `docker system prune` (removes old images), and check `/var/backups` |
