/* gen-lesson-workflow.mjs — emit a Workflow script that authors every lesson
 * that is still MISSING or a STUB (data-stub="1"). Session-independent way to
 * finish or extend the course.
 *
 * Usage:
 *   node tools/gen-lesson-workflow.mjs
 * then hand the printed script path to the Workflow tool:
 *   Workflow({ scriptPath: "<printed path>" })
 * Authored lessons overwrite their stubs. Re-run the build + check tools after.
 */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const C = require("../assets/curriculum.js");

const all = C.allLessons();
const allSlugs = all.map((l) => l.slug);

function isPending(slug) {
  const f = join(ROOT, "lessons", slug + ".html");
  if (!existsSync(f)) return true;
  return /data-stub="1"/.test(readFileSync(f, "utf8"));
}

const pending = all.filter((l) => isPending(l.slug)).map((l) => ({
  slug: l.slug, title: l.title, domainId: l.domainId, domainTitle: l.domainTitle,
  moduleTitle: l.moduleTitle, hex: l.domainColor.replace("#", ""),
  minutes: l.minutes, difficulty: l.difficulty, objectives: l.objectives,
  summary: l.summary, keywords: l.keywords, cwe: l.cwe, owasp: l.owasp,
  tools: l.tools, related: l.related
}));

if (!pending.length) { console.log("Nothing pending — every lesson is authored. 🎉"); process.exit(0); }

const script = `export const meta = {
  name: 'sentinel-author-pending',
  description: 'Author pending Sentinel source-code security lessons (missing or stub) as static HTML',
  phases: [{ title: 'Author', detail: 'one expert agent per pending lesson, grouped by domain' }]
};

const LESSONS = ${JSON.stringify(pending)};
const ALL_SLUGS = ${JSON.stringify(allSlugs)};

const RESULT = {
  type: 'object', additionalProperties: false,
  properties: {
    slug: { type: 'string' }, written: { type: 'boolean' },
    words: { type: 'number' }, sections_ok: { type: 'boolean' }, notes: { type: 'string' }
  },
  required: ['slug', 'written', 'sections_ok']
};

function buildPrompt(L) {
  var rel = (L.related || []).join(', ');
  return [
    'You are a senior application-security engineer and educator writing ONE lesson for "Sentinel", a source-code security course. The reader is a strong software engineer who is NEW to security: build every idea from first principles, be concrete, and teach them to SEE the weakness in code and FIX it. Defensive framing only.',
    '',
    'FIRST, read these two files to learn the exact required format:',
    '  1. D:/Project/ltron/codesec-academy/docs/CONTENT-SPEC.md   (the contract — follow it exactly)',
    '  2. D:/Project/ltron/codesec-academy/lessons/sql-injection.html   (the gold-standard reference to imitate in structure, depth, and tone)',
    '',
    'THEN write the lesson to this exact path (use the Write tool; overwrite any stub there):',
    '  D:/Project/ltron/codesec-academy/lessons/' + L.slug + '.html',
    '',
    'LESSON METADATA (authoritative — the page title and H1 must equal the title):',
    '  slug:        ' + L.slug,
    '  title:       ' + L.title,
    '  domain:      ' + L.domainTitle + '  (module: ' + L.moduleTitle + ')',
    '  faviconHex:  ' + L.hex + '   (use %23' + L.hex + ' in the favicon href)',
    '  difficulty:  ' + L.difficulty + ' · ~' + L.minutes + ' min',
    '  summary:     ' + L.summary,
    '  objectives:  ' + JSON.stringify(L.objectives),
    '  CWE:         ' + (L.cwe.join(', ') || '(none — omit CWE badges/links)'),
    '  OWASP:       ' + (L.owasp.join(', ') || '(none)'),
    '  tools:       ' + (L.tools.join(', ') || '(none)'),
    '  keywords:    ' + (L.keywords.join(', ')),
    '',
    'HARD REQUIREMENTS:',
    '  - Use the exact skeleton from CONTENT-SPEC: <body data-page="lesson" data-lesson="' + L.slug + '">, ../assets paths, the empty mount points (#appbar #sidebar #breadcrumb #lesson-meta #complete-bar #pager #related #toc), and the three <script> tags. Do NOT hand-write nav/sidebar/meta/badges — app.js renders them.',
    '  - NINE <section> blocks in order with ids: tldr, how-it-works, lab, finding, fixing, real-world, quiz, checklist, takeaways. Each (except tldr) opens with the <h2> named in the spec.',
    '  - 900-1700 words. <section id="lab">: 2-3 vulnerable->fixed pairs (.lab markup) in the language(s) natural to this topic, each followed by a .tell box.',
    '  - <section id="finding">: a real sink-inventory grep/ripgrep line AND one real tool pattern (Semgrep rule / CodeQL sketch / scanner invocation) where the topic supports it.',
    '  - <section id="fixing">: secure pattern + defense in depth, and a common BROKEN "fix" in <div class="callout danger">.',
    '  - <section id="real-world">: link CWE(s) to https://cwe.mitre.org/data/definitions/<N>.html, note OWASP, give 1-3 ACCURATE facts. Never invent CVE numbers or fake breaches.',
    '  - <section id="quiz">: 2-4 <details class="quiz">. <section id="checklist">: <ul class="checklist interactive" data-checklist> with 5-8 <span>-wrapped items (data-checklist REQUIRED). <section id="takeaways">: 3-5 bullets + <p class="dim"> further-reading links.',
    '  - HTML-escape code inside <pre><code> (& -> &amp;, < -> &lt;, > -> &gt;).',
    '  - Internal links ONLY to existing slugs (as <slug>.html): ' + ALL_SLUGS.join(', ') + '. Prefer: ' + (rel || '(none)') + '.',
    '',
    'STYLE: short sentences, active voice, no filler. Match the reference lesson quality. Before finishing, re-open the file and confirm all nine section ids, data-checklist, the script tags, ../assets paths, and data-lesson="' + L.slug + '". Return only the structured result.'
  ].join('\\n');
}

phase('Author');
log('Authoring ' + LESSONS.length + ' pending lessons.');
const results = await parallel(LESSONS.map(function (L) {
  return function () {
    return agent(buildPrompt(L), { label: L.slug, phase: L.domainTitle, agentType: 'general-purpose', effort: 'high', schema: RESULT });
  };
}));
const ok = results.filter(Boolean);
return { requested: LESSONS.length, written: ok.filter(function (r) { return r.written; }).length, results: ok };
`;

const outPath = join(ROOT, "tools", "generated-lesson-workflow.js");
writeFileSync(outPath, script);
console.log("Pending lessons: " + pending.length);
pending.forEach((l) => console.log("  · " + l.slug + "  (" + l.domainTitle + ")"));
console.log("\nWrote workflow script:\n  " + outPath);
console.log("\nNext: invoke the Workflow tool with { scriptPath: \"" + outPath.replace(/\\/g, "/") + "\" }");
console.log("Then: node tools/build-search-index.mjs && node tools/build-checklists.mjs && node tools/check-links.mjs && node tools/validate-lessons.mjs");
