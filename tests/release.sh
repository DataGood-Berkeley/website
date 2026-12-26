#!/usr/bin/env bash
# Run activation in an isolated home with no real network, service or delay.
set -euo pipefail
script=$PWD/deploy/activate.sh
export HOME=$(mktemp -d /tmp/dg-mock.XXXXXXXX)
trap 'rm -rf -- "$HOME"' EXIT
cd "$HOME"
mkdir bin datagood-releases
export PATH="$HOME/bin:$PATH"
if command -v gmv >/dev/null; then ln -s "$(command -v gmv)" bin/mv; fi
if ! command -v sha256sum >/dev/null; then printf '#!/bin/bash\nexec shasum -a 256 "$@"\n' > bin/sha256sum; fi
for tool in sleep flock systemctl; do printf '#!/bin/bash\nexit 0\n' > "bin/$tool"; done
cat > bin/curl <<'MOCK'
#!/bin/bash
if [[ -e fail && $(cat fail) == $(cat datagood-current/out/revision.txt) ]]; then exit 1; fi
if [[ $* == *"/dev/null"* ]]; then exit 0; fi
cat datagood-current/out/revision.txt
MOCK
chmod +x bin/curl bin/sleep bin/flock bin/systemctl
[[ -L bin/sha256sum || ! -f bin/sha256sum ]] || chmod +x bin/sha256sum
a=$(printf '%040d' 1)
b=$(printf '%040d' 2)
c=$(printf '%040d' 3)
root=$HOME/datagood-releases
mkdir -p "$root/legacy/deploy"
touch "$root/legacy/deploy/serve.sh"
chmod +x "$root/legacy/deploy/serve.sh"
stage() {
  upload=$(mktemp -d datagood-releases/incoming.XXXXXXXX)
  (
    cd "$upload"
    mkdir out deploy
    echo "$1" > out/revision.txt
    echo 'exit 0' > deploy/test-socket.sh
    tar czf site.tar.gz out deploy
    sha256sum site.tar.gz > SHA256SUMS
    rm -r out deploy
  )
}
stage "$a"
bash "$script" "$a" --stage-only "$upload"
[[ ! -e datagood-current ]]
stage "$a"
# Reuse the original archive (tar timestamps may differ).
cp "$root/$a/"{site.tar.gz,SHA256SUMS} "$upload/"
bash "$script" "$a" --first-launch "$upload"
[[ $(readlink datagood-current) == "$root/$a" ]]
stage "$b"
bash "$script" "$b" --release "$upload"
[[ $(readlink datagood-current) == "$root/$b" ]]
stage "$c"
echo "$c" > fail
if bash "$script" "$c" --release "$upload"; then exit 1; fi
rm fail
[[ $(readlink datagood-current) == "$root/$b" ]]
bash "$script" rollback
[[ $(readlink datagood-current) == "$root/$a" ]]
stage "$c"
echo tampered >> "$upload/site.tar.gz"
if bash "$script" "$c" --release "$upload"; then exit 1; fi
[[ $(readlink datagood-current) == "$root/$a" ]]
echo 'Release tests passed'
