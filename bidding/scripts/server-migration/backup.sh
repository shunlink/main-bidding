#!/usr/bin/env bash
# Backup ShunLink Bidding: PostgreSQL + local KYC files from running containers.
#
# Run from bidding/ (contains docker-compose.prod.yml).
#
# Usage:
#   cd /opt/shunlink/bidding   # or your path
#   ./scripts/server-migration/backup.sh
#
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
BACKUP_ROOT="${1:-$APP_DIR/backups/migration}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
RUN_DIR="$BACKUP_ROOT/bidding-$TIMESTAMP"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env}"

cd "$APP_DIR"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a
source "$ENV_FILE"
set +a

POSTGRES_USER="${POSTGRES_USER:-bidding}"
POSTGRES_DB="${POSTGRES_DB:-shunlink_bidding}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
COMPOSE=(docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE")

mkdir -p "$RUN_DIR"

cleanup() {
  "${COMPOSE[@]}" start bidding-web bidding-outbox-worker 2>/dev/null || true
}
trap cleanup EXIT

echo "==> KYC / local storage from bidding-web container"
WEB_CID="$("${COMPOSE[@]}" ps -q bidding-web 2>/dev/null | head -n1 || true)"
if [[ -n "$WEB_CID" ]]; then
  if docker exec "$WEB_CID" test -d /app/.data 2>/dev/null; then
    docker exec "$WEB_CID" tar -C /app -czf - .data 2>/dev/null > "$RUN_DIR/bidding_local_data.tar.gz" || true
  fi
elif [[ -d "$APP_DIR/.data" ]]; then
  tar -C "$APP_DIR" -czf "$RUN_DIR/bidding_local_data.tar.gz" .data
fi

echo "==> Stop web + outbox (postgres stays up)"
"${COMPOSE[@]}" stop bidding-web bidding-outbox-worker 2>/dev/null || true

echo "==> PostgreSQL dump"
"${COMPOSE[@]}" exec -T postgres pg_dump \
  -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  --format=custom \
  --no-owner \
  --no-acl \
  > "$RUN_DIR/postgres.dump"

cat > "$RUN_DIR/manifest.env" <<EOF
BACKUP_TIMESTAMP=$TIMESTAMP
POSTGRES_USER=$POSTGRES_USER
POSTGRES_DB=$POSTGRES_DB
SOURCE_HOST=$(hostname -f 2>/dev/null || hostname)
EOF

(
  cd "$BACKUP_ROOT"
  tar -czf "bidding-$TIMESTAMP.bundle.tar.gz" -C "$RUN_DIR" .
)

echo "Bundle: $BACKUP_ROOT/bidding-$TIMESTAMP.bundle.tar.gz"