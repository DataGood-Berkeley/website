#!/usr/bin/env bash
# Run on OCF only after the live entrypoint and its socket handling have been reviewed.
set -euo pipefail
umask 077
cd "$HOME"
root=$HOME/datagood-releases
mkdir -p "$root"
[[ ! -e "$root/legacy" ]]
backup=$(mktemp -d "$root/backup.XXXXXXXX")
echo "Private backup: $backup"
cp -a website "$backup/website"
systemctl --user cat datagood.service > "$backup/original.service"
git -C "$backup/website" rev-parse HEAD > "$backup/commit"
# Refuse a partial backup or a concurrently modified source tree.
changes=$(rsync -acni --delete website/ "$backup/website/")
[[ -z $changes ]] || { echo 'Source changed during backup. Inspect the private copy.' >&2; exit 1; }
# Keep the backup pristine. Roll back with the original runtime and no npm hooks.
node=$1
[[ $node == "$HOME"/.nvm/versions/node/*/bin/node && -x $node ]]
[[ -f $backup/website/index.js && -d $backup/website/node_modules ]]
mkdir -p "$root/legacy/deploy"
cp -a "$backup/website" "$root/legacy/website"
ln -s "$node" "$root/legacy/node"
cat > "$root/legacy/deploy/serve.sh" <<'LAUNCH'
#!/usr/bin/env bash
set -euo pipefail
cd -P "$(dirname "$0")/../website"
export PORT=${DG_LEGACY_TEST_SOCKET:-/srv/apps/datagood/datagood.sock}
exec ../node index.js
LAUNCH
chmod 700 "$root/legacy/deploy/serve.sh"
