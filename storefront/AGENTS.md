# NG Gaming storefront

- This is a standalone customer-facing Next.js app; do not merge its UI into `admin/`.
- The app uses the same pinned Next.js and React versions as `admin/`. Before changing framework conventions, consult the local Next.js guides in `node_modules/next/dist/docs/` after installing dependencies.
- Keep first-release business claims conservative: shipping is coordinated after the customer shares their address, and online checkout is not enabled yet.
- FAQ and policy text is provisional and must be confirmed by the business before launch.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
