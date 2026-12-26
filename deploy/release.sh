#!/usr/bin/env bash
# Run from a trusted checkout on an officer's machine. No SSH secrets in CI.
set -euo pipefail
repo=DataGood-Berkeley/website
host=datagood@apphost.ocf.berkeley.edu
action=${1:-}
if [[ $action != rollback && ! $action =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Usage: npm run deploy -- FULL_MASTER_SHA [--stage-only | --first-launch] or npm run rollback' >&2
  exit 2
fi
mode=${2:---release}
case "$mode" in --release|--stage-only|--first-launch) ;; *) exit 2 ;; esac
[[ $# -le 2 ]]
tmp=$(mktemp -d /tmp/dg-release.XXXXXXXX)
trap 'rm -rf -- "$tmp"' EXIT
ssh_opts=(-o StrictHostKeyChecking=yes -o ForwardAgent=no -o ControlMaster=auto -o ControlPersist=60 -o ControlPath="$tmp/ssh")
remote() { ssh "${ssh_opts[@]}" "$host" "$@"; }
if [[ $action == rollback ]]; then
  remote bash -s -- rollback < deploy/activate.sh
  exit
fi
run=$(gh run list -R "$repo" --workflow build.yml --event push --branch master --commit "$action" \
  --status success --json databaseId --limit 1 --jq '.[0].databaseId // empty')
[[ $run =~ ^[0-9]+$ ]] || { echo 'No successful master build for this SHA' >&2; exit 1; }
gh run download "$run" -R "$repo" --name "site-$action" --dir "$tmp"
(cd "$tmp" && grep -Ex '[a-f0-9]{64}  site.tar.gz' SHA256SUMS | shasum -a 256 -c -)
if [[ $mode == --first-launch ]]; then
  hooks=$(gh api "repos/$repo/hooks" --paginate --jq '.[] | select(.active and (.events | any(. == "push" or . == "*")) and (.config.url | contains("/webhook"))) | .id')
  [[ -z $hooks ]] || { echo 'Disable the legacy push webhook before launch' >&2; exit 1; }
  read -r -p 'Approved launch, live diff reviewed and rollback rehearsed? Type LAUNCH: ' confirm
  [[ $confirm == LAUNCH ]]
fi
upload=$(remote 'set -eu; umask 077; mkdir -p datagood-releases; mktemp -d datagood-releases/incoming.XXXXXXXX')
[[ $upload =~ ^datagood-releases/incoming\.[a-zA-Z0-9]{8}$ ]]
rsync -a -e "ssh ${ssh_opts[*]}" "$tmp/site.tar.gz" "$tmp/SHA256SUMS" "$host:$upload/"
remote bash -s -- "$action" "$mode" "$upload" < deploy/activate.sh
