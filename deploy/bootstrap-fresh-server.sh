#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/Ranggapesty/Nur-Qulbi-Project.git"
PROJECT_DIR="/data/projects/nurqulbi"
BACKUP_SOURCE="${1:-}"

if [[ -z "$BACKUP_SOURCE" ]]; then
  echo "Usage: bash deploy/bootstrap-fresh-server.sh nurqulbi-YYYYMMDD_HHMMSS.tar.gz" >&2
  exit 1
fi

if [[ ! -f /root/.config/rclone/rclone.conf ]]; then
  echo "rclone.conf belum ada di /root/.config/rclone/rclone.conf" >&2
  exit 1
fi

log() {
  printf '[%s] %s\n' "$(date +'%Y-%m-%d %H:%M:%S')" "$1"
}

log "instal prerequisite"
apt-get update
apt-get install -y ca-certificates curl gnupg git docker.io docker-compose-plugin
systemctl enable --now docker

log "instal cloudflared"
if ! command -v cloudflared >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | gpg --dearmor -o /etc/apt/keyrings/cloudflare.gpg
  echo "deb [signed-by=/etc/apt/keyrings/cloudflare.gpg] https://pkg.cloudflare.com/cloudflared any main" > /etc/apt/sources.list.d/cloudflared.list
  apt-get update
  apt-get install -y cloudflared
fi

log "instal rclone"
if ! command -v rclone >/dev/null 2>&1; then
  curl -fsSL https://rclone.org/install.sh | bash
fi

log "siapkan repo"
mkdir -p "$PROJECT_DIR"
if [[ ! -d "$PROJECT_DIR/.git" ]]; then
  git clone "$REPO_URL" "$PROJECT_DIR"
fi
cd "$PROJECT_DIR"
git remote set-url origin "$REPO_URL"
git fetch origin
git reset --hard origin/main

log "unduh backup"
mkdir -p /data/backups/nurqulbi
if [[ "$BACKUP_SOURCE" != /* ]]; then
  rclone copy "nurqulbi-crypt:$BACKUP_SOURCE" /data/backups/nurqulbi/
  BACKUP_SOURCE="/data/backups/nurqulbi/$BACKUP_SOURCE"
fi

log "restore dari $BACKUP_SOURCE"
bash deploy/restore.sh "$BACKUP_SOURCE"

log "pasang cron backup harian"
CRON_LINE='30 3 * * * cd /data/projects/nurqulbi && bash deploy/backup.sh >> /var/log/nurqulbi-backup.log 2>&1'
(crontab -l 2>/dev/null | grep -Fv 'deploy/backup.sh' || true; printf '%s\n' "$CRON_LINE") | crontab -

log "bootstrap selesai"
