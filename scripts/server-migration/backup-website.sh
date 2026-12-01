#!/usr/bin/env bash
# Backup SHUN LINK public website: D1-compatible state volume + Caddy TLS data.
#
# Default project path: /opt/shunlink (override with APP_DIR).
#
# Usage:
#   APP_DIR=/opt/shunlink ./scripts/server-migration/backup-website.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/shunlink}"
BACKUP_ROOT="${1:-$APP_DIR/backups/migration}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
RUN_DIR="$BACKUP_ROOT/shunlink-$TIMESTAMP"

cd "$APP_DIR"

mkdir -p "$RUN_DIR"

COMPOSE=(docker compose)
if [[ -f compose.yml ]]; then
  COMPOSE=(docker compose -f compose.yml)
fi

echo "==> Brief pause app for consistent SQLite/D1 state (optional)"
"${COMPOSE[@]}" stop app 2>/dev/null || true
trap '"${COMPOSE[@]}" start app 2>/dev/null || true' EXIT

for vol in shunlink_state shunlink_caddy_data shunlink_caddy_config; do
  if docker volume inspect "$vol" >/dev/null 2>&1; then
    echo "==> Archiving volume: $vol"
    docker run --rm \
      -v "${vol}:/data:ro" \
      -v "$RUN_DIR:/backup" \
      alpine:3.22 \
      sh -c "tar -C /data -czf /backup/${vol}.tar.gz ."
  else
    echo "WARN: volume $vol not found — skipped." >&2
  fi
done

if [[ -f Caddyfile ]]; then
  cp Caddyfile "$RUN_DIR/Caddyfile"
fi
if [[ -f .env.production ]]; then
  cp .env.production "$RUN_DIR/env.production.redacted.sample"
  # Strip obvious secrets from the copy used only as a key checklist (still treat as sensitive)
  sed -E 's/=(.*)/=***REDACTED***/' "$RUN_DIR/env.production.redacted.sample" > "$RUN_DIR/env.keys.only" || true
  rm -f "$RUN_DIR/env.production.redacted.sample"
fi

cat > "$RUN_DIR/manifest.txt" <<EOF
BACKUP_TIMESTAMP=$TIMESTAMP
SOURCE_HOST=$(hostname -f 2>/dev/null || hostname)
APP_DIR=$APP_DIR
EOF

(
  cd "$BACKUP_ROOT"
  tar -czf "shunlink-$TIMESTAMP.bundle.tar.gz" -C "$RUN_DIR" .
)

echo "Bundle: $BACKUP_ROOT/shunlink-$TIMESTAMP.bundle.tar.gz"
echo "Also rsync real .env.production separately (not fully included here)."