#!/usr/bin/env sh
set -eu

project_dir="/opt/shunlink"
backup_dir="$project_dir/backups"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$backup_dir"
cd "$project_dir"
docker compose stop app
trap 'docker compose start app >/dev/null 2>&1 || true' EXIT
docker run --rm -v shunlink_state:/data:ro -v "$backup_dir:/backup" alpine:3.22 sh -c "tar -C /data -czf /backup/shunlink-state-$timestamp.tar.gz ."
docker compose start app
trap - EXIT
find "$backup_dir" -type f -name 'shunlink-state-*.tar.gz' -mtime +14 -delete
printf 'Backup created: %s\n' "$backup_dir/shunlink-state-$timestamp.tar.gz"
