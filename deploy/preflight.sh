#!/usr/bin/env bash
# Run on apphost. No secrets, command lines, env values or journal output.
set -euo pipefail
cd "$HOME/website"
hostname
uname -rm
getconf GNU_LIBC_VERSION
quota -vs || true
du -sh .
systemctl --user show datagood.service -p ActiveState -p Restart -p WorkingDirectory -p FragmentPath
git rev-parse HEAD
git diff --no-ext-diff --name-status HEAD -- configs src public index.js package.json
git ls-files --others --exclude-standard -- configs src public
ls -ld start-server.sh /srv/apps/datagood/datagood.sock
for program in rsync flock curl sha256sum; do command -v "$program"; done
for binary in "$HOME"/.nvm/versions/node/v2*/bin/node; do
  [[ -x $binary ]] || continue
  echo "$binary"
  "$binary" --version || true
done
grep -Eo 'git pull|git fetch|nvm use|npm start|npm run start|npm install|npm run build|node (\./)?index.js|datagood\.sock' start-server.sh || true
# Compare this manifest to the old master snapshot locally. Never transfer .env.
find configs src public -type f ! -name '.*' -exec sha256sum {} + | LC_ALL=C sort -k2
sha256sum index.js package.json
