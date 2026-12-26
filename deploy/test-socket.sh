#!/usr/bin/env bash
# Run from the release root, on a private socket. Never point this test at the live socket.
set -euo pipefail
dir=$(mktemp -d /tmp/dg-test.XXXXXXXX)
export DG_SOCKET="$dir/site.sock" DG_MODE=0600
caddy=${1:-./caddy}
pid=
cleanup() {
  if [[ -n $pid ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" || true; fi
  rm -rf -- "$dir"
}
trap cleanup EXIT
"$caddy" validate --config deploy/Caddyfile
"$caddy" run --config deploy/Caddyfile >"$dir/log" 2>&1 &
pid=$!
for i in {1..100}; do
  [[ -S $DG_SOCKET ]] && break
  sleep .1
done
if [[ ! -S $DG_SOCKET ]]; then cat "$dir/log"; exit 1; fi
check() {
  local response
  response=$(curl --max-time 8 --unix-socket "$DG_SOCKET" -sS -o "$dir/body" -D "$dir/headers" -w '%{http_code}' "http://localhost$1")
  if [[ $response != "$2" ]]; then echo "$1 returned $response, expected $2" >&2; exit 1; fi
  if [[ -n ${3:-} ]]; then
    tr -d '\r' < "$dir/headers" | grep -Fxi "Location: $3" || { cat "$dir/headers"; exit 1; }
  fi
}
for path in / /about /projects /join /team /student-life /partner; do
  check "$path" 200
  grep -Fq 'We are a student group acting independently' "$dir/body"
  grep -Fq '/ocf-hosted-penguin.svg' "$dir/body"
done
check /mission 308 '/about#mission'
check /values 308 '/about#values'
check /culture 308 /student-life
check /careers 308 '/student-life#careers'
check /education 308 '/join#tracks'
check /discord 302 'https://discord.gg/eUwWhfmFNM'
for path in /zoom /mtm /infosession /welcomenight /datathon; do check "$path" 302 /join; done
for group in team projects student-life home; do
  check "/galleries/$group.json" 200
  grep -iq 'Content-Type: application/json' "$dir/headers"
  cmp "$dir/body" "out/galleries/$group.json"
done
check /team/ 308 /team
check /partner/ 308 /partner
check /api/heart-config 404
check /missing-test-page 404
check /models/station.bin 200
check /home/club.webp 200
check /about.txt 200
check /ocf-hosted-penguin.svg 200
grep -iq 'Content-Type: image/svg+xml' "$dir/headers"
grep -Fq 'id="values"' out/about.html
grep -Fq 'id="mission"' out/about.html
grep -Fq 'id="careers"' out/student-life.html
grep -Fq 'id="tracks"' out/join.html
grep -Fq 'Page not found' out/404.html
[[ ! -e out/api && ! -e out/.env.ocf ]]
echo 'Socket tests passed'
