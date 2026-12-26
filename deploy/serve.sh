#!/usr/bin/env bash
set -euo pipefail
cd -P "$(dirname "$0")/.."
export DG_SOCKET=/srv/apps/datagood/datagood.sock DG_MODE=0666
exec ./caddy run --config deploy/Caddyfile
