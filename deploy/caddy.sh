#!/usr/bin/env bash
set -euo pipefail
version=2.11.9
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) platform=linux_amd64; digest=5b8cb7faf8726a2028ad96a66e54e6e81e8f361bc6175e5d22bbd997cc5177fb ;;
  Darwin-arm64) platform=mac_arm64; digest=d075afc620376679a77b453399bf7ada264cab3280b2833e4ed1372abc0c1c13 ;;
  *) echo "Use Linux x86-64 or Apple Silicon for the socket test" >&2; exit 1 ;;
esac
mkdir -p release
archive="release/caddy-${platform}.tar.gz"
curl --fail --silent --show-error --location --retry 3 -o "$archive" \
  "https://github.com/caddyserver/caddy/releases/download/v$version/caddy_${version}_${platform}.tar.gz"
echo "$digest  $archive" | shasum -a 256 -c -
tar -xzf "$archive" -C release caddy
release/caddy version
