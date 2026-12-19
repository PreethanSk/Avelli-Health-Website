<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## How every agent works (Emplotec standard, ERP decision 0514)
Follow Emplotec's engineering standard, shared by every repo and every agent:
https://github.com/Emplotec/Emplotec-ERP/blob/main/docs/engineering/agent-standards.md (private; read it with
`gh api repos/Emplotec/Emplotec-ERP/contents/docs/engineering/agent-standards.md -H "Accept: application/vnd.github.raw"`).
In short: settle what is unclear before building; the smallest surgical diff; tests through public behaviour with
expected values from outside the code; bugs start from a failing repro; done means you ran it, and the PR shows the
command and what you saw; never weaken a check to get green; an independent review; ask before anything you cannot
undo; a mistake made twice becomes a lint, test or script. This repo's own rules win where they are more specific.
