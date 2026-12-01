#!/usr/bin/env bash
# Transfer SHUN LINK website + bidding bundles to a new server.
#
# Usage:
#   ./scripts/server-migration/transfer-all.sh user@NEW_HOST:/opt/incoming/
#
set -euo pipefail

DEST="${1:?Usage: $0 user@host:/remote/dir/}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"

WEB_BUNDLE="$(ls -t "$ROOT"/backups/migration/shunlink-*.bundle.tar.gz 2>/dev/null | head -n1 || true)"
BID_BUNDLE="$(ls -t "$ROOT/bidding"/backups/migration/bidding-*.bundle.tar.gz 2>/dev/null | head -n1 || true)"

if [[ -z "$WEB_BUNDLE" ]] && [[ -z "$BID_BUNDLE" ]]; then
  echo "No bundles found. Run backup-website.sh and bidding/scripts/server-migration/backup.sh first." >&2
  exit 1
fi

for f in "$WEB_BUNDLE" "$BID_BUNDLE"; do
  [[ -n "$f" ]] || continue
  echo "==> $f"
  rsync -avP "$f" "$DEST"
done

[[ -f "$ROOT/.env.production" ]] && rsync -avP "$ROOT/.env.production" "${DEST%/}/shunlink.env.production"
[[ -f "$ROOT/bidding/.env" ]] && rsync -avP "$ROOT/bidding/.env" "${DEST%/}/bidding.env"

echo "On new server restore website then bidding; update AUTH_URL / TMS_INTEGRATION_BASE_URL to new domains."