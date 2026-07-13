# Lesson content specification

Every lesson is a **standalone static HTML file** at `lessons/<slug>.html`. The shared
chrome (app bar, sidebar tree, breadcrumb, meta badges, TOC, prev/next, related, mark-complete)
is rendered at runtime by `assets/app.js` from `assets/curriculum.js` — **you do not write any
of it.** You write the `<head>`, the fixed skeleton, and the lesson body inside `<article class="prose">`.

The reference implementation is [`lessons/sql-injection.html`](../lessons/sql-injection.html). When in
doubt, match it exactly.

## Audience & voice
- Reader is a **strong engineer who is new to security**. Build every idea from first principles;
  never assume prior security knowledge, but never condescend.
- Concrete over abstract. Short sentences. Active voice. No marketing fluff, no "in today's world".
- Teach the reader to **see the bug in code** and to **fix it**, from a defensive/review standpoint only.
- Target **900–1700 words** of body text.

## Hard requirements (a lesson is invalid without these)
1. `<body data-page="lesson" data-lesson="<slug>">` — the slug must match `curriculum.js` exactly.
2. All asset/script paths use the `../assets/...` prefix (lessons live one directory down).
3. The nine `<section>` blocks below, **in order, with these exact `id`s**:
   `tldr`, `how-it-works`, `lab`, `finding`, `fixing`, `real-world`, `quiz`, `checklist`, `takeaways`.
4. The checklist uses `<ul class="checklist interactive" data-checklist>` — the `data-checklist`
   attribute is how `build-checklists.mjs` harvests it. 5–8 items, each wrapped in a `<span>`.
5. Do **not** hardcode the title/CWE/OWASP badges in the body — `app.js` renders them from
   `curriculum.js`. But the `<title>` and `<h1>` text must match the curriculum title.
6. Code inside `<pre><code>` must HTML-escape `&` `<` `>` as `&amp;` `&lt;` `&gt;`.
7. Only link to lessons that exist in `curriculum.js` (use `<other-slug>.html`, same directory).
   External links get `target="_blank" rel="noopener"`.

## Section-by-section
- **`tldr`** — one punchy `<p class="lead">` (2–4 sentences): what the weakness is and why it matters. No `<h2>`.
- **`how-it-works`** (`<h2>How it works</h2>`) — the mechanism from first principles. A minimal worked
  example is encouraged. Reference the source→sink / trust-boundary framing where relevant.
- **`lab`** (`<h2>In code: vulnerable → fixed</h2>`) — **2–3** vulnerable/fixed pairs in the languages
  natural to the domain. Each pair uses the `.lab` two-column block; follow each with a `.tell` box
  naming exactly what to grep/spot in review.
- **`finding`** (`<h2>Finding it in a source review</h2>`) — the review method: sink inventory (a real
  `rg`/grep line), the dangerous shapes (a small table is good), and **one real tool pattern** — a
  Semgrep rule, CodeQL sketch, or scanner invocation appropriate to the topic.
- **`fixing`** (`<h2>Fixing it</h2>`) — the secure pattern and defense-in-depth, plus at least one
  common *broken* "fix" called out in a `.callout danger`.
- **`real-world`** (`<h2>Real-world</h2>`) — the CWE/OWASP mapping (link CWE to mitre.org) and 1–3
  **accurate** incidents or facts. Do not invent CVE numbers; if unsure of specifics, describe the class.
- **`quiz`** (`<h2>Self-check</h2>`) — **2–4** `<details class="quiz">` with a `<summary>` question and a
  `<div class="answer">` explanation.
- **`checklist`** (`<h2>Review checklist</h2>`) — the `data-checklist` `<ul>`, 5–8 concrete review items.
- **`takeaways`** (`<h2>Key takeaways</h2>`) — 3–5 bullet points, then a `<p class="dim">` "Further
  reading" line with authoritative links (CWE, OWASP cheat sheets, vendor docs).

## Component markup (copy verbatim, fill the content)

Code block with copy bar (the copy button is added by `app.js`):
```html
<div class="code" data-lang="python">
  <div class="code-bar"><span class="file">users.py</span><span class="lang">python</span></div>
  <pre><code>… escaped code …</code></pre>
</div>
```

Vulnerable → fixed lab (side by side) + the tell:
```html
<div class="lab">
  <div class="code lab-bad">
    <div class="code-bar"><span class="lab-label">✗ Vulnerable</span><span class="file">f.py</span><span class="lang">python</span></div>
    <pre><code>… escaped …</code></pre>
  </div>
  <div class="code lab-good">
    <div class="code-bar"><span class="lab-label">✓ Fixed</span><span class="file">f.py</span><span class="lang">python</span></div>
    <pre><code>… escaped …</code></pre>
  </div>
</div>
<div class="tell"><b>The tell:</b> … what to look for in review …</div>
```

Callouts: `<div class="callout note|tip|warn|danger"><div class="callout-title">…</div> … </div>`
Quiz item: `<details class="quiz"><summary>Question?</summary><div class="answer">Answer.</div></details>`
Checklist: `<ul class="checklist interactive" data-checklist><li><span>Item…</span></li></ul>`

## The exact file skeleton
Replace the ALL-CAPS placeholders; keep everything else identical.
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>LESSON TITLE — Sentinel</title>
  <meta name="description" content="ONE SENTENCE." />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23DOMAINHEX' d='M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5z'/%3E%3C/svg%3E" />
  <link rel="stylesheet" href="../assets/theme.css" />
</head>
<body data-page="lesson" data-lesson="SLUG">
  <a class="skip-link" href="#main">Skip to content</a>
  <header id="appbar"></header>
  <div class="layout">
    <aside id="sidebar" class="sidebar" aria-label="Course navigation"></aside>
    <main id="main" class="doc">
      <nav id="breadcrumb" aria-label="Breadcrumb"></nav>
      <div class="doc-head"><h1>LESSON TITLE</h1><div id="lesson-meta"></div></div>
      <article class="prose">
        <section id="tldr">…</section>
        <section id="how-it-works"><h2>How it works</h2>…</section>
        <section id="lab"><h2>In code: vulnerable → fixed</h2>…</section>
        <section id="finding"><h2>Finding it in a source review</h2>…</section>
        <section id="fixing"><h2>Fixing it</h2>…</section>
        <section id="real-world"><h2>Real-world</h2>…</section>
        <section id="quiz"><h2>Self-check</h2>…</section>
        <section id="checklist"><h2>Review checklist</h2>…</section>
        <section id="takeaways"><h2>Key takeaways</h2>…</section>
      </article>
      <div id="complete-bar"></div>
      <div id="pager"></div>
      <div id="related"></div>
    </main>
    <nav id="toc" class="toc" aria-label="On this page"></nav>
  </div>
  <script src="../assets/curriculum.js"></script>
  <script src="../assets/search-index.js" onerror="this.dataset.missing=1"></script>
  <script src="../assets/app.js"></script>
</body>
</html>
```
`%23DOMAINHEX` = the domain's color from `curriculum.js` with the leading `#` written as `%23`
(e.g. domain `catalog` is `#f2545b` → `%23f2545b`).
