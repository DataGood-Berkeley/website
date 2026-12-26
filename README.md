# DataGood at Berkeley

[Public site](https://datagood.studentorg.berkeley.edu/) · [OCF app hosting](https://docs.ocf.berkeley.edu/user-docs/services/webapps/)

This repository is the source for the six-page Next.js website. The redesign was imported from `dg-landing` at `38122c2bed9a83aec4aa8c81c4e91946409606d7`. The old Express site remains in Git history. The actual running copy must also be preserved before the first merge.

## Local development

Use Node 24 (`nvm install && nvm use`), then run `npm ci` and `npm run dev`. Open http://localhost:3000. The local heart editor is at `/?tune`. Saving writes a local staging file. Use `npm run heart:promote -- --dry-run` to review changes before promoting them.

- Edit dates, Discord and the closed application flag in `config/join.ts`. When changing Discord, update the shortcut in `deploy/Caddyfile` and its socket test too.
- Edit `config/team.ts` and matching square WebP photos in `public/team`. Update `config/projects.ts` and transparent project logos in `public/projects`.
- Keep the OCF badge and Berkeley disclaimer in the footer on every page. New exported pages must use TSX and have a clean URL rewrite in the Caddyfile. The .ts heart editor endpoint is development-only.
- Use reviewed, tracked assets. Anything under `public` can be published. Never put private notes, credentials or installers there.

## Verify a change

```sh
npm run lint
npm run build
npm run typecheck
bash deploy/caddy.sh
bash deploy/test-socket.sh release/caddy
bash tests/release.sh
npx playwright install chromium
npm test
```

The pinned Caddy download supports Linux x86-64 and Apple Silicon. Run `npm start` after the build and download to preview the export at http://127.0.0.1:4395. Stop that preview before running the browser tests.

The PR checks run on Linux. A successful push build on `master` also packages the exported site, the server, its configuration, a revision marker and socket tests. Artifacts expire after 30 days. No OCF credentials go into GitHub Actions. Only the server's `out` directory is public.

## Publish an approved release

Complete [first migration](deploy/README.md) before using this routine. Use a trusted checkout with Bash, GitHub CLI, SSH, rsync, shasum and an independently verified OCF host key. Sign into `gh` with repository access. SSH authenticates interactively or with an officer's configured key. Scripts never source a password file.

1. Merge a reviewed PR and wait for **Build website** on `master` to pass.
2. Copy the full 40-character commit SHA of that build. Run `npm run deploy -- FULL_MASTER_SHA`. Add `--stage-only` to verify a candidate without publishing.
3. Keep the terminal connected for ten minutes. The script verifies checksums, stages privately, runs the socket tests, switches the release symlink and restarts the service. It checks the live revision and homepage and attempts automatic recovery if checks fail.
4. Confirm the homepage, project dialog, Join page and recruitment links on a phone. Use `npm run rollback` to return to the previous release if necessary.

On the OCF app host, use `systemctl --user status datagood.service`, `journalctl --user -u datagood.service -n 50` and `readlink ~/datagood-current` to diagnose problems. Keep logs private. If SSH disconnects during the switch, verify the service and the public /revision.txt before retrying. Check `quota -vs` regularly. Keep the live release, at least the last two known-good versions and the private original backup. Review older releases before removing any.

### Gallery delivery on OCF

OCF limits simultaneous requests across the domain. Use `npm run build` so the postbuild script packs each page’s gallery into a single JSON response. Continue editing the original files under `public`. The gallery component reuses those same bytes in the grid and dialogs and retries temporary failures. Keep automatic link prefetching disabled to leave room for page assets.
