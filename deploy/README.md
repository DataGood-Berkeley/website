# OCF release runbook

**The first migration is complete.** Use this guide for routine releases from [DataGood-Berkeley/website](https://github.com/DataGood-Berkeley/website). The former Express app, its backups and the retired migration scripts are for disaster recovery only.

## What runs where

- GitHub Actions checks PRs and builds a Linux release on every push to `master`. Only successful push builds publish the `site-<SHA>` artifact. Artifacts expire after 30 days. No OCF credentials are stored in the workflow.
- OCF terminates HTTPS and proxies the domain to `/srv/apps/datagood/datagood.sock`. The user service `datagood.service` starts Caddy via `~/datagood-current/deploy/serve.sh`. Only the release's `out/` is served. The server needs no Node install, npm build or Git pull.
- `~/datagood-current` and `~/datagood-previous` are symlinks into `~/datagood-releases/`. The version in [revision.txt](https://datagood.studentorg.berkeley.edu/revision.txt) identifies the live build. Compare it with the approved SHA, which may differ from today's master.
- The disabled GitHub push webhook stays disabled. **Never start the old app in `~/website`.** Its npm hooks pull code and its listener unlinks the live socket even if PORT is set. Never run `--first-launch`, the legacy backup scripts or the old migration checklist for a normal release.

## Access and preflight

Use a trusted local checkout of the official repo. You need npm, Bash, GitHub CLI with Actions read access, OpenSSH, rsync and shasum. Use an authorized officer's SSH key or enter the password at the SSH prompt. The release script uses strict host-key checking. On a new machine, verify the fingerprint with OCF or an independently trusted machine before accepting it. Stop if the key changes unexpectedly.

Never paste credentials, private service files or unfiltered logs into GitHub, chat or an agent prompt. The scripts do not read `.env.ocf`. Never put a password on a command line. If a credential has been shared in plaintext, arrange its rotation with the account owners.

```sh
git remote get-url origin
git status --short --branch
git fetch origin master
gh auth status
gh run list --workflow build.yml --event push --branch master --limit 5
curl -fsS https://datagood.studentorg.berkeley.edu/revision.txt
ssh datagood@apphost.ocf.berkeley.edu 'systemctl --user is-active datagood.service; readlink ~/datagood-current; readlink ~/datagood-previous; quota -vs'
```

Record the current and previous targets before activating. If the live service is unhealthy or another rollout is running, investigate before starting a new one. The active release, past releases and private backup share the account quota.

## Stage and publish

Set `SHA` to the full approved merge commit. From the local repo, confirm the matching **push** run succeeded. The release command uses the local deploy scripts, so use a reviewed checkout corresponding to the release.

```sh
SHA=REPLACE_WITH_APPROVED_40_CHARACTER_SHA
gh run list --workflow build.yml --event push --branch master --commit "$SHA"
npm run deploy -- "$SHA" --stage-only
```

Staging verifies checksums locally and remotely, uploads by rsync, checks the revision, starts a temporary private Unix socket and tests pages, redirects, bundles and the disabled editor. It stops the test server and leaves the public service unchanged. If any check fails, stop and inspect the failure. A missing or expired artifact requires a fresh successful build.

With production approval, run the following from a stable terminal.

```sh
npm run deploy -- "$SHA"
```

The command repeats verification, switches the current symlink, reloads systemd and restarts the service. Stay connected until `Active release` and the expected SHA appear. The script checks both the socket and public revision, then checks health every 30 seconds for ten minutes. A failed check after retry triggers an attempt to restore the old target. It updates the previous symlink only after successful monitoring.

**One operation at a time.** Staging, deploying and rolling back share a lock, including the monitoring window. If you see `Another release is running`, wait for it to finish. Never delete the lock or bypass the monitor. A public revision can change before the deployment command has finished.

## Verify and recover

```sh
curl -fsS https://datagood.studentorg.berkeley.edu/revision.txt
ssh datagood@apphost.ocf.berkeley.edu
systemctl --user status datagood.service --no-pager
readlink ~/datagood-current
readlink ~/datagood-previous
journalctl --user -u datagood.service -n 50 --no-pager
exit
```

Check the public revision against the intended SHA. On desktop and mobile, open all six pages, scroll to the last team portraits and company logos, open a dialog and check Join links. Confirm the footer, favicon and social preview tags. If you see intermittent missing images, check for HTTP 429 responses and the gallery JSON request before replacing files.

- **Disconnect or uncertain outcome** — Check the service, both symlinks and public revision before retrying. The monitor can restore the previous site after a failure. A busy lock means an operation is still active.
- **Approved manual rollback** — Confirm the previous target is the intended known-good release, then run `npm run rollback` locally. Wait for monitoring and verify the public revision again. A second rollback can switch back to the version you just left.
- **Failed recovery** — If the original site does not recover, stop issuing deploy commands. Inspect the user service and private journal with the launch owner. Preserve all snapshots. Never unlink the production socket or start an unmodified backup.
- **Storage** — Retain the active release, at least two known-good releases and the private original snapshot. Check both symlinks and review any cleanup with the account owner first.

See [OCF app hosting](https://docs.ocf.berkeley.edu/user-docs/services/webapps/) for platform details. The [original migration checklist](https://github.com/DataGood-Berkeley/website/blob/391739a3fafe088ae247d3b22e7cd1cb5a1b0bf3/deploy/README.md) is historical context only.
