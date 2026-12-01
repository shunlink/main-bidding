#!/usr/bin/env sh
set -eu

project_dir="/opt/shunlink"
env_file="$project_dir/.env.production"
credentials_file="/home/shunlink/SHUNLINK-WEBMAIL-CREDENTIALS.txt"

cd "$project_dir"
touch "$env_file"
if [ -f "$credentials_file" ] && grep -q '^WEBMAIL_HRITESH_HASH=' "$env_file" && grep -q '^WEBMAIL_GAURAV_HASH=' "$env_file" && grep -q '^WEBMAIL_SUUNIL_HASH=' "$env_file" && grep -q '^WEBMAIL_FOUNDER_HASH=' "$env_file"; then
  exit 0
fi

umask 077
temporary_env="$(mktemp)"
grep -v '^WEBMAIL_.*_HASH=' "$env_file" > "$temporary_env" || true

{
  printf '%s\n' 'SHUN LINK individual webmail credentials'
  printf '%s\n' 'URL: https://mail.shunlink.in'
  printf '%s\n' 'Passwords are case-sensitive.'
} > "$credentials_file"

for employee in hritesh gaurav suunil founder; do
  password="$(openssl rand -hex 10)"
  encoded="$(docker run --rm node:22-bookworm-slim node -e 'const c=require("node:crypto");const p=process.argv[1];const s=c.randomBytes(16).toString("hex");const h=c.pbkdf2Sync(p,Buffer.from(s,"hex"),210000,32,"sha256").toString("hex");process.stdout.write(`210000$${s}$${h}`)' "$password")"
  key="$(printf '%s' "$employee" | tr '[:lower:]' '[:upper:]')"
  printf "WEBMAIL_%s_HASH='%s'\n" "$key" "$encoded" >> "$temporary_env"
  printf '\nLogin ID: %s@shunlink.in\nPassword: %s\n' "$employee" "$password" >> "$credentials_file"
done

mv "$temporary_env" "$env_file"
chmod 600 "$env_file" "$credentials_file"
