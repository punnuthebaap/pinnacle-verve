#!/usr/bin/env bash
# Restore a backup made by backup.sh. REPLACES the current database (and images, if a media archive
# is given). The site is stopped while it runs.
#   bash deploy/restore.sh /var/backups/pinnacle-verve/db-<ts>.dump [/var/backups/pinnacle-verve/media-<ts>.tgz]
set -euo pipefail
cd "$(dirname "$0")"
DUMP="${1:?usage: restore.sh <db-dump> [media-archive]}"
MEDIA="${2:-}"
[[ -f "$DUMP" ]] || { echo "no such file: $DUMP" >&2; exit 1; }

read -r -p "Replace the live database with $(basename "$DUMP")? Type 'restore' to continue: " answer
[[ "$answer" == "restore" ]] || { echo "cancelled"; exit 1; }

docker compose stop caddy web api
docker compose exec -T db pg_restore -U pinnacle -d pinnacle --clean --if-exists --no-owner < "$DUMP"
if [[ -n "$MEDIA" ]]; then
  docker run --rm -v pinnacle-verve_media:/media -v "$(cd "$(dirname "$MEDIA")" && pwd)":/backup:ro alpine:3.22 \
    sh -c "rm -rf /media/* && tar xzf /backup/$(basename "$MEDIA") -C /media"
fi
docker compose start api web caddy
echo "restored. Check the site, then the admin's latest orders."
