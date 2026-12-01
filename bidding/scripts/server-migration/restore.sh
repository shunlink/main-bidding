#!/usr/bin/env bash
# Restore Bidding PostgreSQL + local KYC data on a new VPS.
#
# Usage:
#   ./scripts/server-migration/restore.sh /path/to/bidding-*.bundle.tar.gz
#
set -euo pipefail

BUNDLE="${1:?Usage: $0 bidding-bundle.tar.gz}"
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$APP_DIR"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Copy .env from source server first (cp .env.example .env and edit)." >&2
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

tar -xzf "$BUNDLE" -C "$WORK"

echo "==> Start postgres"
"${COMPOSE[@]}" up -d postgres
for _ in $(seq 1 30); do
  if "${COMPOSE[@]}" exec -T postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

"${COMPOSE[@]}" stop bidding-web bidding-outbox-worker 2>/dev/null || true

echo "==> pg_restore"
cat "$WORK/postgres.dump" | "${COMPOSE[@]}" exec -T postgres pg_restore \
  -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  --clean \
  --if-exists \
  --no-owner \
  --no-acl

echo "==> Start stack"
"${COMPOSE[@]}" up -d --build

if [[ -f "$WORK/bidding_local_data.tar.gz" ]]; then
  WEB_CID="$("${COMPOSE[@]}" ps -q bidding-web | head -n1)"
  if [[ -n "$WEB_CID" ]]; then
    docker exec -i "$WEB_CID" sh -c "rm -rf /app/.data && mkdir -p /app" \
      && cat "$WORK/bidding_local_data.tar.gz" | docker exec -i "$WEB_CID" tar -xzf - -C /app
  fi
fi

echo "Verify: curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:${BIDDING_PORT:-3003}/bidding/"