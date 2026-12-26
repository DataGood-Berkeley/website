#!/usr/bin/env bash
# Run on apphost with a verified private snapshot. Never launch the original index.js for a test.
set -euo pipefail
umask 077
root=$HOME/datagood-releases
backup=$1
[[ $backup == "$root"/backup.* && ${backup##*/} =~ ^backup\.[a-zA-Z0-9]{8}$ ]]
[[ -d $backup && ! -L $backup && ! -e $root/legacy && ! -L $root/legacy ]]
cd "$backup"
sha256sum -c checksums
[[ -f check && ! -s check ]]
legacy=$(mktemp -d "$root/recovery.XXXXXXXX")
mkdir "$legacy/deploy"
cp -p node "$legacy/node"
cp -a website "$legacy/website"
rsync -acni --delete website/ "$legacy/website/" > "$legacy/copy-check"
test ! -s "$legacy/copy-check"
cmp node "$legacy/node"
cd "$legacy"
[[ -f website/index.js && ! -L website/index.js ]]
python3 - <<'PY'
import hashlib
from pathlib import Path
p = Path('website/index.js')
src = p.read_bytes()
marker = b"const SOCKET_PATH = '/srv/apps/datagood/datagood.sock';"
# The live checkout has a hard-coded unlink before listen. Only use the
# audited Express body and replace that entire tail in this disposable copy.
if src.count(marker) != 1:
    raise SystemExit('Unknown listener. Review the snapshot before continuing.')
body = src.split(marker)[0].rstrip()
if hashlib.sha256(body).hexdigest() != '5ffe72207d9b597bc64c2d78d2140c071ed719ffc14349944da0cc4ddc1705fa':
    raise SystemExit('Legacy application changed. Review it before continuing.')
p.write_bytes(body + b"""
const socket = process.env.DG_BIND_SOCKET;
if (!socket || !socket.startsWith('/')) throw new Error('Missing absolute socket path');
app.listen(socket, () => fs.chmodSync(socket, process.env.DG_LEGACY_TEST_SOCKET ? 0o600 : 0o766));
""")
PY
cat > deploy/serve.sh <<'LAUNCH'
#!/usr/bin/env bash
set -euo pipefail
cd -P "$(dirname "$0")/../website"
export NODE_ENV=production
if [[ -n ${DG_LEGACY_TEST_SOCKET:-} ]]; then
  [[ $DG_LEGACY_TEST_SOCKET =~ ^/tmp/dg-legacy\.[A-Za-z0-9]{8}/test\.sock$ ]]
  dir=${DG_LEGACY_TEST_SOCKET%/*}
  [[ ! -L $dir && -O $dir && $(stat -c %a "$dir") == 700 ]]
  export DG_BIND_SOCKET=$DG_LEGACY_TEST_SOCKET
else
  # No implicit production startup during rehearsal.
  [[ "$(readlink -f "$HOME/datagood-current")" == "$(dirname "$PWD")" ]]
  export DG_BIND_SOCKET=/srv/apps/datagood/datagood.sock
fi
exec ../node index.js
LAUNCH
chmod 700 deploy/serve.sh
./node --check website/index.js
! grep -Eq '/srv/apps/|unlinkSync' website/index.js
mv -T "$legacy" "$root/legacy"
echo 'Frozen rollback copy prepared'
