# AGENTS.md: entry file for the SmileyFoxyPortraits work

**Where am I:** `_work/` in the website repo of Aydan Lig'on (SmileyFoxyPortraits). Aydan is a Berlin artist who does live portraits, events, team workshops and art markets. The live site is everything outside `_work/` and dot-folders. GitHub Pages publishes it from the repo root.

**Status:** the ICM structure is only *proposed* so far. See [PROPOSAL.md](PROPOSAL.md). Nothing has been moved yet.

## Rules
- The repo is **public**. Never put private data in `_work/`: client contacts, phone numbers, invoices or signatures. Those stay in gitignored folders or in Notion.
- Jekyll leaves out folders whose names start with `_`, so `_work/` never appears on the website.
- Write drafts only. Never send, post, publish or push without Aydan saying so.
- Site edits go on a dev branch. Commit or push only when Aydan says.

## Routing
| Task | Go to |
|---|---|
| See the target structure and the migration map | [PROPOSAL.md](PROPOSAL.md) |
| Change the live site | repo root (pages, `css/`, `js/`, `img/`) |
| Check that the links in `_work/` resolve | `python -I _work/_tools/links.py _work` |
| Build or restructure with ICM | the `icm-architect` skill in `.claude/skills/` |
