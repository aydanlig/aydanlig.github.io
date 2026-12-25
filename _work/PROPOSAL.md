# PROPOSAL: ICM restructure of the website repo (restructure mode, steps 1–5)

Status: **waiting for Aydan's approval.** Nothing has been moved or deleted (step 6 has not run).

## 1. Inventory (tracked top level, 2026-12-10)
- **Live site (about 45 items):** pages and page folders, `css/` (9 files), `js/` (36), `img/` (453), `en/` (18), `data/`, `downloads/` (9 PDFs), favicons, `CNAME`, `sitemap.xml`, `robots.txt`. Almost all of them are linked from other pages.
- **Unlinked public pages:** `learnemup/`, `our-days-8ebddb/`, `where-i-draw/`. No other page in the repo links to them, but people may still use them as direct links.
- **Experiments:** `labor/` (13 test pages for shop ideas: abo, auktion, prints, edition and more).
- **Notes (not part of the site):** `project-management/` (`hormozi-lessons.md`, `live-events-notes.pdf`). These are public on GitHub and on the site.
- **Local and private (gitignored, only in the main checkout):** `outreach/`, `wilhelmsmarkt/`, `Marktanfrage_…pdf`, `Rechnung-*.pdf`, `make_rechnung.py`, `signature.png`, `photos/`, `dl/`.

## 2. Hidden form
The website is the product. The *work around it* is an **Umbrella**: one catalog (this `AGENTS.md`) over four small forms.

## 3. Target tree
```
_work/                      (public in git, never on the site)
├─ AGENTS.md                catalog (done)
├─ _shared/                 factory: voice DE/EN, prices, brand rules, legal basics
├─ shop/                    pipeline: one folder per order
│  ├─ CONTEXT.md            what's for sale, the payment pages (bezahlen, bestellt, danke)
│  ├─ 01_request/ 02_quote/ 03_produce/ 04_deliver/   check: Aydan after 02 and 04
├─ outreach/                record library, PUBLIC-SAFE ONLY
│  ├─ CONTEXT.md            how to approach venues and markets; the real contacts stay in the gitignored outreach/ or in Notion
├─ content/                 pipeline: 01_ideas → 02_drafts → 03_review (Aydan) → published.md log
└─ admin/                   knowledge: Impressum/Datenschutz, consent forms, deadlines (no invoices)
```
Per the skill's guardrail, these folders are only created when the first real piece of work arrives.

## 4–5. Migration map (old → new · role · referrers)
| Old path | New path | Role | Referrers found |
|---|---|---|---|
| `project-management/hormozi-lessons.md` | `_work/_shared/hormozi-lessons.md` | factory | none |
| `project-management/live-events-notes.pdf` | `_work/content/` or gitignored | factory | none (it is public now: check it is OK to publish) |
| `labor/` | **stays** (the experiments are live pages) | product | 39 hits in the repo, mostly internal links |
| `learnemup/`, `our-days-8ebddb/`, `where-i-draw/` | **stay**, or move to `_archive/` only if Aydan confirms nobody uses them | product or dead? | none inside the repo; outside links unknown |
| gitignored private files (`outreach/`, invoices, `wilhelmsmarkt/`) | **stay out of git** and point to them from `_work/admin/CONTEXT.md` | product (private) | `make_rechnung.py` uses the invoice paths |
| all live-site files | **stay** | product | GitHub Pages serves them from the root |

There are no case-folding collisions: the repo has no existing `CONTEXT.md` or `AGENTS.md`.

## Decisions for Aydan
1. Approve the two `project-management/` moves?
2. Are `learnemup/`, `our-days-8ebddb/` and `where-i-draw/` still in use somewhere (QR codes, Instagram, print)?
3. Keep the real outreach contacts in Notion (Business Hub) and keep only templates in `_work/outreach/`?
