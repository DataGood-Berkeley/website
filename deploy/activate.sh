#!/usr/bin/env bash
# Runs via ssh on apphost. Serialize staging, activation, monitoring and rollback.
set -euo pipefail
umask 077
cd "$HOME"
root=$HOME/datagood-releases
current=$HOME/datagood-current
previous=$HOME/datagood-previous
unit=datagood.service
override=$HOME/.config/systemd/user/$unit.d/90-datagood-release.conf
socket=/srv/apps/datagood/datagood.sock
exec 9>"$root/.lock"
flock -n 9 || { echo 'Another release is running' >&2; exit 1; }
link() {
  ln -s "$1" "$2.new.$$"
  mv -Tf "$2.new.$$" "$2"
}
check_release() {
  [[ $1 == "$root/"* && ${1##*/} =~ ^[a-f0-9]{40}$ && -f $1/out/revision.txt && $(cat "$1/out/revision.txt") == "${1##*/}" ]]
}
healthy() {
  systemctl --user is-active --quiet "$unit" &&
    [[ $(curl -fsS --max-time 5 --unix-socket "$socket" http://localhost/revision.txt) == "$1" ]] &&
    [[ $(curl -fsS --max-time 8 "https://datagood.studentorg.berkeley.edu/revision.txt?check=$1") == "$1" ]] &&
    curl -fsS --max-time 8 -o /dev/null https://datagood.studentorg.berkeley.edu/
}
old=$(readlink "$current" || true)
first=false
if [[ $1 == rollback ]]; then
  check_release "$old"
  target=$(readlink "$previous")
  if [[ $target == "$root/legacy" ]]; then
    [[ -f $override && -x $target/deploy/serve.sh ]]
  else
    check_release "$target"
  fi
else
  [[ $1 =~ ^[a-f0-9]{40}$ && $3 =~ ^datagood-releases/incoming\.[a-zA-Z0-9]{8}$ ]]
  target=$root/$1
  upload=$HOME/$3
  (
    cd "$upload"
    grep -Ex '[a-f0-9]{64}  site.tar.gz' SHA256SUMS | sha256sum -c -
    tar -xzf site.tar.gz
    [[ $(cat out/revision.txt) == "$1" ]]
    bash deploy/test-socket.sh
  )
  if [[ -e $target ]]; then
    cmp "$target/SHA256SUMS" "$upload/SHA256SUMS"
    check_release "$target"
    (cd "$target" && bash deploy/test-socket.sh)
    rm -rf -- "$upload"
  else
    mv -T "$upload" "$target"
  fi
  if [[ $2 == --stage-only ]]; then echo "Staged $target"; exit; fi
  if [[ $2 == --first-launch ]]; then
    [[ -z $old && ! -e $current && ! -e $override && -x $root/legacy/deploy/serve.sh ]]
    old=$root/legacy
    first=true
  else
    [[ -f $override ]]
    if [[ $old != "$root/legacy" ]]; then check_release "$old"; fi
  fi
fi
[[ $old != "$target" ]] || { echo 'Already active'; exit 0; }
restore() {
  trap - ERR INT TERM HUP
  set +e
  echo 'Restoring previous deployment' >&2
  link "$old" "$current" && systemctl --user daemon-reload && systemctl --user restart "$unit" || {
    echo 'URGENT: restore failed, check the service journal' >&2; exit 2;
  }
  for attempt in {1..15}; do
    if [[ $old == "$root/legacy" ]]; then
      if curl -fsS --max-time 5 --unix-socket "$socket" http://localhost/ -o /dev/null; then
        echo "Restored legacy site" >&2; exit 1
      fi
    elif healthy "${old##*/}"; then echo "Restored ${old##*/}" >&2; exit 1; fi
    sleep 2
  done
  echo "URGENT: restored service did not pass health checks" >&2
  exit 2
}
if $first; then
  mkdir -p "$(dirname "$override")"
  cat > "$override.tmp" <<'UNIT'
[Service]
WorkingDirectory=%h/datagood-current
ExecStart=
ExecStart=/bin/bash %h/datagood-current/deploy/serve.sh
UNIT
  mv "$override.tmp" "$override"
fi
trap restore ERR INT TERM HUP
link "$target" "$current"
systemctl --user daemon-reload
systemctl --user restart "$unit"
ready=false
for attempt in {1..15}; do
  if [[ $target == "$root/legacy" ]]; then
    if systemctl --user is-active --quiet "$unit" && curl -fsS --max-time 5 --unix-socket "$socket" http://localhost/ -o /dev/null; then ready=true; break; fi
  elif healthy "${target##*/}"; then ready=true; break; fi
  sleep 2
done
if ! $ready; then restore; fi
if [[ $target != "$root/legacy" ]]; then
  for i in {1..20}; do
    sleep 30
    healthy "${target##*/}" || { sleep 3; healthy "${target##*/}" || restore; }
  done
fi
link "$old" "$previous"
trap - ERR INT TERM HUP
echo "Active release: ${target##*/}"
