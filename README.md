# Sentinel — Source-Code Security Academy

A self-contained **handbook and course** on GitHub security, source-code security, and
vulnerabilities — written from first principles for engineers who want to *read code the way an
attacker does* and run real source-code reviews.

It covers the platform (GitHub & CI/CD), the full vulnerability catalog, software supply-chain
security, review methodology, and per-domain deep dives for **web & API, mobile, desktop & native,
hardware & firmware, algorithms & cryptography, and agentic AI** — **107 lessons across 12 domains.**

## Run it

It is pure static HTML with **no build step** and **no network calls**. Two ways to open it:

- **Filesystem:** just open `index.html` in a browser. Everything works over `file://` — search,
  progress, and the interactive map included.
- **Local server (optional):** `node serve.mjs` → <http://127.0.0.1:8099>. Uses only Node built-ins.

## What's inside

| Entry point | File | What it is |
|---|---|---|
| Dashboard | `index.html` | Hub: start/resume, progress, core path, domain grid |
| Handbook | `handbook.html` | Searchable reference of every lesson, filter by domain/CWE/OWASP |
| Course map | `map.html` | Zoomable **deepfield** view of the whole curriculum |
| Checklists | `checklists.html` | Copy-ready audit checklists aggregated from every lesson |
| Glossary | `glossary.html` | Cross-linked security vocabulary |
| Lessons | `lessons/<slug>.html` | One file per lesson |

Press <kbd>/</kbd> or <kbd>Ctrl/⌘</kbd>+<kbd>K</kbd> anywhere for the search palette. Progress,
theme, and checklist state are saved in your browser's `localStorage` (keys prefixed `csa_`).

## Architecture (one-minute version)

- **`assets/curriculum.js`** is the single source of truth — every domain, module, and lesson with
  metadata. The dashboard, handbook, sidebar, map, search, and progress all derive from it.
- **`assets/app.js`** renders all shared page chrome from that data at runtime, so ~110 pages stay
  consistent with zero duplicated navigation markup. No framework, no fetch.
- **`assets/theme.css`** is the whole design system (light/dark, reading layout, components).
- **`assets/map.js`** builds the deepfield hierarchy from the curriculum. deepfield is vendored as
  `assets/deepfield.global.js` + `assets/deepfield.css` (unmodified).
- Lessons are plain content files; `app.js` injects their sidebar, breadcrumb, meta, TOC, and pager.

## Tools (all zero-dependency Node)

```bash
node tools/check-links.mjs        # verify every lesson file + internal link resolves
node tools/build-search-index.mjs # regenerate assets/search-index.js from lessons
node tools/build-checklists.mjs   # regenerate assets/checklists.js from lesson checklists
node tools/validate-lessons.mjs   # structural QA: every lesson vs docs/CONTENT-SPEC.md
node tools/gen-lesson-workflow.mjs # emit a Workflow script to author any missing/stub lessons
```

## Extend it

To add a lesson: add an entry to the right module in `assets/curriculum.js`, then create
`lessons/<slug>.html` following [`docs/CONTENT-SPEC.md`](docs/CONTENT-SPEC.md) (reference
implementation: `lessons/sql-injection.html`). Re-run the two build scripts and `check-links`.
Nothing else to wire.

## Scope & responsible use

Everything here is for **defensive** work: reviewing code you are authorized to review and building
safer software. Techniques are taught so you can find and fix weaknesses, not attack systems you do
not own.
