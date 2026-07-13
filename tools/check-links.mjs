/* check-links.mjs — zero-dependency integrity check for the static site.
 * Verifies: every curriculum lesson has a file, every lesson's data-lesson slug
 * matches, and every internal href resolves to a real file. Exit 1 on problems.
 * Run: node tools/check-links.mjs
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const C = require("../assets/curriculum.js");

const problems = [];
const warn = [];
const lessons = C.allLessons();
const lessonsDir = join(ROOT, "lessons");

// 1. every curriculum lesson has a file
let present = 0;
for (const l of lessons) {
  const f = join(lessonsDir, l.slug + ".html");
  if (!existsSync(f)) { problems.push(`MISSING FILE  lessons/${l.slug}.html  (curriculum lesson "${l.title}")`); continue; }
  present++;
  const html = readFileSync(f, "utf8");
  const m = html.match(/data-lesson="([^"]+)"/);
  if (!m) problems.push(`NO data-lesson  lessons/${l.slug}.html`);
  else if (m[1] !== l.slug) problems.push(`SLUG MISMATCH  lessons/${l.slug}.html declares data-lesson="${m[1]}"`);
}

// 2. orphan lesson files not in curriculum
const known = new Set(lessons.map((l) => l.slug));
if (existsSync(lessonsDir)) {
  for (const f of readdirSync(lessonsDir)) {
    if (f.endsWith(".html") && !known.has(f.replace(/\.html$/, ""))) warn.push(`ORPHAN FILE   lessons/${f} is not referenced by curriculum.js`);
  }
}

// 3. internal links resolve (in every html file across the site)
function htmlFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
let linkCount = 0;
for (const f of htmlFiles(ROOT)) {
  // strip code samples first — escaped href=/src= inside <pre>/<code> are content, not links
  const html = readFileSync(f, "utf8").replace(/<pre[\s\S]*?<\/pre>/gi, "").replace(/<code[\s\S]*?<\/code>/gi, "");
  const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (let href of hrefs) {
    if (/^(https?:|mailto:|data:|#|javascript:)/i.test(href)) continue;
    href = href.split("#")[0].split("?")[0];
    if (!href) continue;
    linkCount++;
    const target = resolve(dirname(f), href);
    if (!existsSync(target)) problems.push(`DEAD LINK     ${f.replace(ROOT, ".")}  ->  ${href}`);
  }
}

// report
console.log(`Sentinel link check`);
console.log(`  curriculum lessons : ${lessons.length}`);
console.log(`  lesson files found : ${present}`);
console.log(`  internal links     : ${linkCount} checked`);
if (warn.length) { console.log(`\n  warnings (${warn.length}):`); warn.forEach((w) => console.log("   - " + w)); }
if (problems.length) {
  console.log(`\n  PROBLEMS (${problems.length}):`);
  problems.forEach((p) => console.log("   ✗ " + p));
  process.exit(1);
}
console.log(`\n  OK — no broken links.`);
