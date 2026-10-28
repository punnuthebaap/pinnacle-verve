#!/usr/bin/env bash
# Database dump + uploaded images, kept for BACKUP_KEEP_DAYS, optionally copied off the server with
# rclone (BACKUP_REMOTE). Runs nightly from cron (setup-server.sh) and before every update.
#   bash deploy/backup.sh
set -euo pipefail
cd "$(dirname "$0")"
set -a; . ./.env; set +a

DEST="${BACKUP_DIR:-/var/backups/pinnacle-verve}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$DEST"

# Custom format (compressed, restorable table by table). Written to .tmp first so a failed dump
# never looks like a good one.
docker compose exec -T db pg_dump -U pinnacle -d pinnacle -Fc > "$DEST/db-$TS.dump.tmp"
mv "$DEST/db-$TS.dump.tmp" "$DEST/db-$TS.dump"

docker run --rm -v pinnacle-verve_media:/media:ro -v "$DEST":/backup alpine:3.22 \
  tar czf "/backup/media-$TS.tgz" -C /media .

find "$DEST" -name 'db-*.dump' -mtime +"$KEEP_DAYS" -delete
find "$DEST" -name 'media-*.tgz' -mtime +"$KEEP_DAYS" -delete

if [[ -n "${BACKUP_REMOTE:-}" ]]; then
  rclone copy "$DEST" "$BACKUP_REMOTE" --max-age 2d
fi
echo "$(date -u +%FT%TZ) backup ok: db-$TS.dump ($(du -h "$DEST/db-$TS.dump" | cut -f1)), media-$TS.tgz"
