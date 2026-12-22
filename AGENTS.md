# Agent instruction entry point

The canonical project instructions are in [.agents/AGENTS.md](.agents/AGENTS.md). Keep project guidance under `.agents/` and do not duplicate it here.

This reusable website development boilerplate was originally built for Co-Scaling, whose implementation serves as the default reference. Start each project by reviewing its requirements and design references. Follow that project's branding, design system, functionality, and site structure. Adapt the existing design tokens and UI components when a design system is provided, and reuse the architecture, utilities, and features wherever they fit.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
