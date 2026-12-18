#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARCHIVE="${1:-}"
TUNNEL_ID="37967c2f-fde7-4bb2-96b7-f24300ea985c"

if [[ -z "$ARCHIVE" || ! -f "$ARCHIVE" ]]; then
  echo "Usage: bash deploy/restore.sh /path/nurqulbi-YYYYMMDD_HHMMSS.tar.gz" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

log() {
  printf '[%s] %s\n' "$(date +'%Y-%m-%d %H:%M:%S')" "$1"
}

log "ekstrak arsip"
tar -C "$TMP" -xzf "$ARCHIVE"
tar -C "$PROJECT_DIR" -xzf "$TMP/project.tar.gz"
tar -C /etc/cloudflared -xzf "$TMP/cloudflared.tar.gz"
tar -C /root/.cloudflared -xzf "$TMP/credentials.tar.gz"

cd "$PROJECT_DIR"
set -a
. ./.env
set +a

log "hentikan stack"
docker compose --env-file .env -f deploy/docker-compose.prod.yml down

log "nyalakan database"
docker compose --env-file .env -f deploy/docker-compose.prod.yml up -d postgres
for i in $(seq 1 45); do
  STATUS="$(docker inspect -f '{{.State.Health.Status}}' nurqulbi-db 2>/dev/null || true)"
  if [[ "$STATUS" == "healthy" ]]; then
    break
  fi
  sleep 2
done

log "restore database"
docker compose --env-file .env -f deploy/docker-compose.prod.yml exec -T postgres \
  pg_restore --clean --if-exists --no-owner -U "$POSTGRES_USER" -d "$POSTGRES_DB" < "$TMP/db.dump"

log "nyalakan semua service"
docker compose --env-file .env -f deploy/docker-compose.prod.yml up -d --build

log "restart cloudflared"
systemctl restart cloudflared

log "tunggu health check"
for i in $(seq 1 45); do
  if curl -fsS --max-time 5 http://127.0.0.1:4001/api/health >/dev/null; then
    log "restore selesai"
    exit 0
  fi
  sleep 2
done

log "health check gagal"
exit 1
