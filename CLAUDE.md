# CLAUDE.md — Sentinel (Source-Code Security Academy)

Guidance for AI sessions working in this repo. Read this before touching files.

## What this is
A **standalone** static-HTML handbook + course on GitHub/source-code security and vulnerabilities.
It is independent of any sibling project. The *only* external code is the vendored **deepfield**
library (`assets/deepfield.global.js` + `.css`), used purely for the course map UI. Do not add
frameworks, build steps, package managers, or runtime network calls. It must keep working from
`file://`.

## Architecture (the load-bearing facts)
- **`assets/curriculum.js`** — the single source of truth. `window.CURRICULUM` = `{ brand, tagline,
  corePath, domains:[ { id, n, color, title, subtitle, modules:[ { id, title, lessons:[ {slug,
  title, minutes, difficulty, objectives, summary, keywords, cwe, owasp, tools, related} ] } ] } ] }`.
  Helpers: `allLessons()`, `lessonBySlug()`, `totalLessons()`. Works in browser and Node
  (`module.exports`). **Every page derives from this.**
- **`assets/app.js`** — client runtime. Renders the app bar on every page; on lesson pages
  (`body[data-page="lesson"]`) it also builds the sidebar tree, breadcrumb, meta badges, TOC +
  scrollspy, prev/next pager, related grid, and mark-complete bar — all from `curriculum.js`. Also
  owns the Cmd-K search palette, theme toggle, progress (`localStorage` `csa_*`), code-copy, and
  interactive checklists. Exposes `window.Sentinel` for hub pages. **No fetch.**
- **`assets/theme.css`** — the entire design system (tokens, light/dark, three-pane lesson layout,
  components, print, responsive). Domain accent is `--domain`, set per lesson from the domain color.
- **`assets/map.js`** — builds the deepfield forest (domain→module→lesson) from `curriculum.js`,
  colors by domain, navigates on leaf click (looked up by lesson *title*, since deepfield returns the
  node label, not custom fields), and provides a legend, toolbar, and accessible list-view fallback.
- **`assets/aggregates.js`** — curated `window.GLOSSARY` (glossary.html).
- **`assets/search-index.js`** / **`assets/checklists.js`** — AUTO-GENERATED; do not hand-edit.

## Pages
`index.html` (dashboard) · `handbook.html` · `map.html` · `glossary.html` · `checklists.html` ·
`about.html` · `lessons/<slug>.html`. Hub pages load `curriculum.js` → (optional data) → `app.js`
→ an inline renderer keyed off the `sentinel:ready` event. Lesson pages are content-only; `app.js`
injects their chrome. Reference lesson: `lessons/sql-injection.html`.

## Path rules
Root pages reference `assets/…` and `lessons/<slug>.html`. Lesson pages are one level down: they
reference `../assets/…` and sibling lessons as `<slug>.html`. `app.js` computes a `ROOT` prefix
from `data-page`, so links it generates are correct on both.

## Adding / editing a lesson
1. Add/adjust the entry in `assets/curriculum.js` (keep slugs unique; make sure `related[]` and
   `corePath` reference real slugs).
2. Create `lessons/<slug>.html` per **`docs/CONTENT-SPEC.md`** (nine `<section>`s with fixed ids;
   `data-checklist` on the checklist `<ul>`; escaped code; `../assets` paths).
3. Regenerate + verify:
   ```
   node tools/build-search-index.mjs
   node tools/build-checklists.mjs
   node tools/check-links.mjs
   ```

## Finishing / extending pending content
Lessons not yet written are placeholder **stubs** (`data-stub="1"` on `<body>`, ~90 words). To author
every missing/stub lesson: `node tools/gen-lesson-workflow.mjs` → invoke the **Workflow** tool with
the printed `tools/generated-lesson-workflow.js` → re-run the three build/check tools. Do not depend on
an old workflow `runId` (session-scoped); the generator is the durable path. `node tools/validate-lessons.mjs`
lists structural problems and treats stubs as "thin" until real content replaces them.

## Invariants — don't break these
- No build step, no dependencies, no network calls, `file://`-safe.
- `curriculum.js` slugs ↔ `lessons/<slug>.html` filenames must stay in 1:1 sync (`check-links.mjs`
  enforces it).
- Don't hardcode navigation/meta into lesson bodies — it comes from `curriculum.js` via `app.js`.
- deepfield vendored files are unmodified; the class is `window.Deepfield.Deepfield`.
- Keep light **and** dark themes working; keep it keyboard-accessible and printable.

## Context discipline
This project has no `docs/context/` packs. The three files that explain everything are this file,
`docs/CONTENT-SPEC.md`, and `assets/curriculum.js`. Prefer an Explore subagent over bulk-reading
all 100+ lesson files.
