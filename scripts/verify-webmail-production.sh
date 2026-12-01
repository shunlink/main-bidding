#!/usr/bin/env sh
set -eu

cd /opt/shunlink
credentials="/home/shunlink/SHUNLINK-WEBMAIL-CREDENTIALS.txt"
app_ip="$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' shunlink-app-1)"
origin="http://$app_ip:3000"
page_status="$(curl -sS -o /tmp/mail-page.html -w '%{http_code}' "$origin/mail")"
grep -q 'Opening your secure mailbox' /tmp/mail-page.html

for employee in hritesh gaurav suunil founder; do
  password="$(awk -v target="Login ID: $employee@shunlink.in" '$0==target { getline; sub(/^Password: /, ""); print; exit }' "$credentials")"
  test -n "$password"
  headers="$(mktemp)"
  body="$(mktemp)"
  login_status="$(curl -sS -D "$headers" -o "$body" -w '%{http_code}' -H "Origin: $origin" -H 'Content-Type: application/json' --data "{\"action\":\"login\",\"loginId\":\"$employee@shunlink.in\",\"password\":\"$password\"}" "$origin/api/webmail")"
  test "$login_status" = 200
  cookie="$(sed -n 's/^[Ss]et-[Cc]ookie: \([^;]*\).*/\1/p' "$headers" | tr -d '\r')"
  state_status="$(curl -sS -o "$body" -w '%{http_code}' -H "Cookie: $cookie" "$origin/api/webmail")"
  test "$state_status" = 200
  grep -q "\"email\":\"$employee@shunlink.in\"" "$body"
  grep -q "\"address\":\"$employee@shunlink.in\"" "$body"
  printf '%s_login=%s private_mailbox=%s\n' "$employee" "$login_status" "$state_status"
  if [ "$employee" = hritesh ]; then hritesh_cookie="$cookie"; fi
  rm -f "$headers" "$body"
done

cross_status="$(curl -sS -o /dev/null -w '%{http_code}' -H "Origin: $origin" -H "Cookie: $hritesh_cookie" -H 'Content-Type: application/json' --data '{"action":"updateThread","threadId":"WELCOME-USR-FOUNDER","starred":true}' "$origin/api/webmail")"
test "$cross_status" = 404
public_status="$(curl -sS -o /dev/null -w '%{http_code}' https://shunlink.in/)"
hash_count="$(docker exec shunlink-app-1 env | grep -c '^WEBMAIL_.*_HASH=')"
rm -f /tmp/mail-page.html
printf 'mail_page=%s cross_mailbox=%s public_site=%s hash_bindings=%s\n' "$page_status" "$cross_status" "$public_status" "$hash_count"
docker compose ps
