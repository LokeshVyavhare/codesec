/* validate-lessons.mjs — structural QA for generated lesson files.
 * Checks each curriculum lesson's HTML against docs/CONTENT-SPEC.md.
 * Reports per-lesson problems and a summary. Exit 1 if any lesson fails.
 * Run: node tools/validate-lessons.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const C = require("../assets/curriculum.js");

const SECTIONS = ["tldr", "how-it-works", "lab", "finding", "fixing", "real-world", "quiz", "checklist", "takeaways"];
const MOUNTS = ["appbar", "sidebar", "breadcrumb", "lesson-meta", "complete-bar", "pager", "related", "toc"];

function words(html) {
  const body = (html.match(/<article class="prose">([\s\S]*?)<\/article>/) || [, ""])[1];
  return body.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").split(/\s+/).filter(Boolean).length;
}

let failed = 0, missing = 0;
const rows = [];
const slugSet = new Set(C.allLessons().map((l) => l.slug));

for (const l of C.allLessons()) {
  const f = join(ROOT, "lessons", l.slug + ".html");
  if (!existsSync(f)) { missing++; rows.push({ slug: l.slug, ok: false, problems: ["FILE MISSING"], w: 0 }); failed++; continue; }
  const html = readFileSync(f, "utf8");
  const p = [];

  const dl = (html.match(/data-lesson="([^"]+)"/) || [])[1];
  if (dl !== l.slug) p.push(`data-lesson="${dl}" != ${l.slug}`);
  for (const s of SECTIONS) if (!new RegExp(`id="${s}"`).test(html)) p.push(`missing section #${s}`);
  for (const m of MOUNTS) if (!new RegExp(`id="${m}"`).test(html)) p.push(`missing mount #${m}`);
  if (!/data-checklist/.test(html)) p.push("no data-checklist");
  else if (((html.match(/<ul[^>]*data-checklist[^>]*>([\s\S]*?)<\/ul>/) || [, ""])[1].match(/<li/g) || []).length < 3) p.push("checklist < 3 items");
  if (!/class="lab"/.test(html)) p.push("no vulnerable/fixed .lab block");
  if (!/class="quiz"/.test(html)) p.push("no .quiz");
  if (!/\.\.\/assets\/curriculum\.js/.test(html)) p.push("missing curriculum.js script");
  if (!/\.\.\/assets\/app\.js/.test(html)) p.push("missing app.js script");
  if (!/\.\.\/assets\/theme\.css/.test(html)) p.push("missing theme.css link");

  // internal lesson links must resolve
  const links = [...html.matchAll(/href="([a-z0-9-]+)\.html"/g)].map((m) => m[1]);
  for (const t of links) if (!slugSet.has(t)) p.push(`dead link -> ${t}.html`);

  const w = words(html);
  if (w < 550) p.push(`thin content (${w} words)`);

  const ok = p.length === 0;
  if (!ok) failed++;
  rows.push({ slug: l.slug, ok, problems: p, w });
}

// report only failures + summary
const bad = rows.filter((r) => !r.ok);
if (bad.length) {
  console.log(`Lessons with problems (${bad.length}):`);
  for (const r of bad) console.log(`  ✗ ${r.slug}  [${r.w}w]  — ${r.problems.join("; ")}`);
}
const present = rows.length - missing;
const avg = present ? Math.round(rows.filter((r) => r.w).reduce((a, r) => a + r.w, 0) / present) : 0;
console.log(`\nSummary: ${rows.length} lessons · ${present} present · ${rows.length - failed} clean · ${failed} with problems · avg ${avg} words`);
process.exit(failed ? 1 : 0);
