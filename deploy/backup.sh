#!/usr/bin/env bash
# Run on apphost after inspecting the live service and actual Node executable.
set -euo pipefail
umask 077
node=${1:?Pass the absolute path to the running Node binary}
[[ $node == "$HOME"/.nvm/versions/node/*/bin/node && -x $node ]]
cd "$HOME"
root=$HOME/datagood-releases
[[ ! -L $root ]]
mkdir -p "$root"
[[ -O $root && $(stat -c %a "$root") == 700 ]]
backup=$(mktemp -d "$root/backup.XXXXXXXX")
echo "Private backup: $backup"
cp -a website "$backup/website"
systemctl --user cat datagood.service > "$backup/original.service"
cp -a .config/systemd/user/datagood.service "$backup/datagood.service"
git -C "$backup/website" rev-parse HEAD > "$backup/commit"
cp -p "$node" "$backup/node"
cmp "$node" "$backup/node"
printf '%s\n' "$node" > "$backup/node.path"
# Dry run only. Catch changed, missing and extra files.
rsync -acni --delete website/ "$backup/website/" > "$backup/check"
test ! -s "$backup/check"
cmp .config/systemd/user/datagood.service "$backup/datagood.service"
cd "$backup"
sha256sum node datagood.service original.service website/index.js website/package.json website/start-server.sh > checksums
sha256sum -c checksums
