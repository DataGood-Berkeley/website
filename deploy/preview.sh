#!/usr/bin/env bash
set -euo pipefail
# Serve exactly the exported routes locally, replacing only the Unix listener.
sed -e 's/^:80 {/http:\/\/127.0.0.1:4395 {/' -e 's|bind unix/.*|bind 127.0.0.1|' deploy/Caddyfile > release/Caddyfile
exec release/caddy run --config release/Caddyfile
