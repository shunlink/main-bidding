#!/usr/bin/env bash
# Restore SHUN LINK website volumes from backup-website.sh bundle.
#
# Usage:
#   APP_DIR=/opt/shunlink ./scripts/server-migration/restore-website.sh shunlink-*.bundle.tar.gz
#
set -euo pipefail

BUNDLE="${1:?Usage: $0 shunlink-bundle.tar.gz}"
APP_DIR="${APP_DIR:-/opt/shunlink}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$APP_DIR"
mkdir -p "$WORK"
tar -xzf "$BUNDLE" -C "$WORK"

COMPOSE=(docker compose)
if [[ -f compose.yml ]]; then
  COMPOSE=(docker compose -f compose.yml)
fi

"${COMPOSE[@]}" down 2>/dev/null || true

restore_vol() {
  local vol="$1"
  local archive="$WORK/${vol}.tar.gz"
  [[ -f "$archive" ]] || return 0
  docker volume create "$vol" >/dev/null
  docker run --rm \
    -v "${vol}:/data" \
    -v "$WORK:/backup:ro" \
    alpine:3.22 \
    sh -c "rm -rf /data/* /data/.[!.]* 2>/dev/null; tar -xzf /backup/${vol}.tar.gz -C /data"
  echo "Restored $vol"
}

restore_vol shunlink_state
restore_vol shunlink_caddy_data
restore_vol shunlink_caddy_config

if [[ -f "$WORK/Caddyfile" ]] && [[ ! -f Caddyfile ]]; then
  cp "$WORK/Caddyfile" Caddyfile
fi

if [[ ! -f .env.production ]]; then
  echo "Place .env.production on this host before: docker compose up -d --build" >&2
fi

"${COMPOSE[@]}" up -d --build
echo "Verify HTTPS on the domain and /ops login."