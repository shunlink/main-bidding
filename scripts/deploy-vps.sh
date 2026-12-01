#!/usr/bin/env sh
set -eu

project_dir="/opt/shunlink"
credentials_file="/home/shunlink/SHUNLINK-CREDENTIALS.txt"

cd "$project_dir"
chmod +x scripts/backup.sh scripts/deploy-vps.sh scripts/provision-webmail.sh

if [ ! -f .env.production ]; then
  umask 077
  ops_password="$(openssl rand -hex 12)"
  docker pull caddy:2-alpine >/dev/null
  ops_hash="$(docker run --rm caddy:2-alpine caddy hash-password --plaintext "$ops_password")"
  {
    printf '%s\n' 'ACME_EMAIL=admin@shunlink.in'
    printf '%s\n' 'OPS_USERNAME=admin'
    printf "OPS_PASSWORD_HASH='%s'\n" "$ops_hash"
  } > .env.production
  {
    printf '%s\n' 'SHUN LINK employee operations login'
    printf '%s\n' 'URL: https://shunlink.in/ops'
    printf '%s\n' 'Username: admin'
    printf 'Password: %s\n' "$ops_password"
  } > "$credentials_file"
  chmod 600 .env.production "$credentials_file"
fi

scripts/provision-webmail.sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
