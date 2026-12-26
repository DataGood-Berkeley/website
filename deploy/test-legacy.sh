#!/usr/bin/env bash
# Run on apphost. Only the child we start here is stopped.
set -euo pipefail
umask 077
cd "$HOME/datagood-releases/legacy"
dir=$(mktemp -d /tmp/dg-legacy.XXXXXXXX)
export DG_LEGACY_TEST_SOCKET=$dir/test.sock
pid=
cleanup() {
  if [[ -n $pid ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" || true; fi
  rm -f "$dir/test.sock" "$dir/test.log" "$dir/frozen" "$dir/live"
  rmdir "$dir"
}
trap cleanup EXIT
live=/srv/apps/datagood/datagood.sock
before=$(stat -c '%i:%Y' "$live")
[[ ! -L website/index.js && -f website/index.js ]]
if grep -Eq '/srv/apps/|unlinkSync' website/index.js; then echo 'Unsafe legacy listener' >&2; exit 1; fi
./deploy/serve.sh > "$dir/test.log" 2>&1 &
pid=$!
for i in {1..100}; do
  [[ -S $DG_LEGACY_TEST_SOCKET ]] && break
  kill -0 "$pid" || exit 1
  sleep .1
done
[[ -S $DG_LEGACY_TEST_SOCKET && $(stat -c %a "$DG_LEGACY_TEST_SOCKET") == 600 ]]
for path in / /team /join /projects /culture /careers /values /mission; do
  curl -fsS --max-time 10 --unix-socket "$DG_LEGACY_TEST_SOCKET" "http://localhost$path" > "$dir/frozen"
  curl -fsS --max-time 10 --unix-socket "$live" "http://localhost$path" > "$dir/live"
  cmp -s "$dir/frozen" "$dir/live" || { echo "Response differs for $path"; exit 1; }
  echo "$path matches production"
done
[[ $(stat -c '%i:%Y' "$live") == "$before" ]]
echo 'Private legacy test passed'
