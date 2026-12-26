<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## DataGood website

- This is the canonical production repository, `DataGood-Berkeley/website`. Branch from current `master`. Read [README.md](README.md) for editing, testing and the gallery request limit.
- Keep the static export compatible with OCF. Use `npm run build` to include postbuild gallery bundles, preserve the linked badge and disclaimer, and verify changes against the exported site.
- A push builds an artifact. It does not authorize deployment. Read [deploy/README.md](deploy/README.md) before staging, publishing or rolling back. Check the live SHA at `/revision.txt`, respect the ten-minute release lock and report what was verified.
- The migration is complete. Never use `--first-launch`, run the old `~/website` app, re-enable the legacy webhook or clear the production socket. Keep credentials and raw server logs private.
