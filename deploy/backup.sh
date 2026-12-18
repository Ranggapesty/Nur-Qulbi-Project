#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

set -a
. ./.env
set +a

BACKUP_DIR="/data/backups/nurqulbi"
CRYPT_REMOTE="nurqulbi-crypt:"
TUNNEL_ID="37967c2f-fde7-4bb2-96b7-f24300ea985c"
TS="$(date +%Y%m%d_%H%M%S)"
TMP="$(mktemp -d)"
OUT="$BACKUP_DIR/nurqulbi-$TS.tar.gz"

trap 'rm -rf "$TMP"' EXIT
mkdir -p "$BACKUP_DIR" "$TMP"

log() {
  printf '[%s] %s\n' "$(date +'%Y-%m-%d %H:%M:%S')" "$1"
}

log "dump database"
docker exec nurqulbi-db pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB" > "$TMP/db.dump"

log "arkipkan env, uploads, cloudflared"
tar -C "$PROJECT_DIR" -czf "$TMP/project.tar.gz" .env backend/uploads
tar -C /etc/cloudflared -czf "$TMP/cloudflared.tar.gz" config.yml
tar -C /root/.cloudflared -czf "$TMP/credentials.tar.gz" "$TUNNEL_ID.json"

log "buat arsip"
tar -C "$TMP" -czf "$OUT" db.dump project.tar.gz cloudflared.tar.gz credentials.tar.gz

log "upload ke R2 terenkripsi"
rclone copy "$OUT" "$CRYPT_REMOTE" --transfers=1 --checkers=1

log "bersihkan backup lokal dan remote lebih dari 30 hari"
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'nurqulbi-*.tar.gz' -mtime +30 -delete
rclone delete "$CRYPT_REMOTE" --min-age 30d

log "selesai: $OUT"
