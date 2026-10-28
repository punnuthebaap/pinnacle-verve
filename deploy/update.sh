#!/usr/bin/env bash
# Deploy the latest main of both repos: pull, rebuild, restart changed containers.
# Database migrations run automatically when the API starts.
#   bash deploy/update.sh
set -euo pipefail
cd "$(dirname "$0")"

git -C .. pull --ff-only
git -C ../../pinnacle-verve-back pull --ff-only
echo "storefront $(git -C .. rev-parse --short HEAD) · api $(git -C ../../pinnacle-verve-back rev-parse --short HEAD)"

# Back up first so a bad migration can be undone (see docs/DEPLOYMENT.md, "Rolling back").
bash ./backup.sh
# --pull refreshes the Node/Go/Alpine base images; `pull` refreshes PostgreSQL and Caddy (security fixes).
docker compose pull db caddy
docker compose build --pull
docker compose up -d
docker image prune -f >/dev/null
docker compose ps
