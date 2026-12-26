# DataGood at Berkeley

[Live website](https://datagood.studentorg.berkeley.edu/) · [Live revision](https://datagood.studentorg.berkeley.edu/revision.txt) · [Builds](https://github.com/DataGood-Berkeley/website/actions/workflows/build.yml) · [OCF operations](deploy/README.md)

**Work here on a branch from `DataGood-Berkeley/website` → `master`.** The migration is complete. The old `dg-landing` project is a design reference. The production website runs on OCF.

Merging builds a release. **Publishing is a separate manual action.** A newer commit on GitHub can coexist with an older live revision, for example after documentation changes. Check `/revision.txt` to find the deployed commit.

## Develop locally

Use Node 24 and npm. From the repository root, run the following commands.

```sh
nvm install
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). If you already have Node 24, skip the nvm commands. Read [AGENTS.md](AGENTS.md) before changing Next.js code.

| Change | Where to edit |
| --- | --- |
| Recruitment dates, application status and invite | `config/join.ts`. Keep the Discord shortcut in `deploy/Caddyfile` and `deploy/test-socket.sh` in sync. |
| Roster and headshots | `config/team.ts` and square `public/team/<id>.webp` photos |
| Projects and logos | `config/projects.ts` and transparent `public/projects/<id>.png` logos |
| Browser title and social cards | `app/layout.tsx` and `public/datagood-group.jpg`. The heart tab icon is `app/favicon.ico`. |
| Footer | `components/SiteFooter.tsx` and its CSS module. Preserve the linked OCF badge and Berkeley disclaimer. |
| Routes and redirects | `app/<route>/page.tsx` plus the clean URL rewrite in `deploy/Caddyfile`. Update route and browser tests. |
| Heart animation | Open `/?tune` in development. Preview saved edits with `npm run heart:promote -- --dry-run`, then use `npm run heart:promote` to update `config/heart.json`. |

Use tracked, reviewed source files. Everything in `public` can be served, including untracked files in a local build. Keep credentials, private notes, installers and build output out of commits and release uploads.

## Build and test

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

Run `npm run build` so the postbuild script creates the gallery bundles. The public site serves a static export. Development features such as the heart editor API are excluded. The production config includes only TSX page modules. Keep route changes compatible with a static server.

The Caddy helper verifies a pinned binary on Apple Silicon or Linux x86-64. After the build and download, use `npm start` to preview the export at [127.0.0.1:4395](http://127.0.0.1:4395). Stop that preview before `npm test`. GitHub Actions runs the full suite on Linux. The release rehearsal uses a temporary home and simulated services.

### Why the galleries are bundled

OCF limits requests across the entire domain. A cold Team load once returned 17 HTTP 429 responses while individual photo URLs worked. Keep automatic link prefetching disabled. Use `GalleryImage` for photo and logo grids and maintain their original files under `public`. The build packs each gallery into a JSON response, which the client shares between cards and dialogs and retries on temporary failures. Check the browser tests on desktop and mobile before changing this behavior.

## Publish an approved change

1. Open a PR against `master`, review its diff and require passing checks before merging. A docs-only change normally ends here.
2. For a site release, wait for the successful **push** build of the approved master commit. Record its full 40-character SHA.
3. Follow [the release runbook](deploy/README.md) for SSH access, private staging, activation, the ten-minute monitor and rollback.

Never run the old `~/website` checkout, re-enable the old push webhook or use `--first-launch` for routine updates.
