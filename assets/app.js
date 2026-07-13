/* ============================================================================
 * Sentinel — Source-Code Security Academy
 * app.js — the whole client runtime. Vanilla JS, no dependencies, no fetch.
 * Renders shared chrome from window.CURRICULUM; drives search, theme, progress.
 * Safe on file:// and over HTTP alike.
 * ========================================================================== */
(function () {
  "use strict";

  var C = window.CURRICULUM;
  if (!C) { console.error("[sentinel] curriculum.js must load before app.js"); return; }

  var body = document.body;
  var PAGE = body.getAttribute("data-page") || "";       // dashboard|map|handbook|glossary|checklists|about|lesson
  var LESSON = body.getAttribute("data-lesson") || "";
  var ON_LESSON = PAGE === "lesson";
  var ROOT = ON_LESSON ? "../" : "";                       // path prefix back to site root

  var LESSONS = C.allLessons();
  var BY_SLUG = {}; LESSONS.forEach(function (l) { BY_SLUG[l.slug] = l; });

  /* ── storage helpers ──────────────────────────────────────────────────── */
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    getJSON: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    setJSON: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var K_THEME = "csa_theme", K_PROG = "csa_progress", K_LAST = "csa_last";

  function progress() { return LS.getJSON(K_PROG, {}); }
  function isDone(slug) { return !!progress()[slug]; }
  function setDone(slug, done) {
    var p = progress();
    if (done) p[slug] = Date.now(); else delete p[slug];
    LS.setJSON(K_PROG, p);
  }
  function domainProgress(domainId) {
    var ls = LESSONS.filter(function (l) { return l.domainId === domainId; });
    var done = ls.filter(function (l) { return isDone(l.slug); }).length;
    return { done: done, total: ls.length, pct: ls.length ? Math.round(done / ls.length * 100) : 0 };
  }

  function href(slug) { return ROOT + "lessons/" + slug + ".html"; }
  function page(name) { return ROOT + name; }

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") e.className = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
      else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  var ICON = {
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    shield: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z"/></svg>'
  };

  /* ── theme ────────────────────────────────────────────────────────────── */
  function currentTheme() {
    var t = LS.get(K_THEME, null);
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function applyTheme(t) { document.documentElement.setAttribute("data-theme", t); }
  function toggleTheme() {
    var t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    LS.set(K_THEME, t); applyTheme(t); renderThemeBtn();
  }
  var _themeBtn;
  function renderThemeBtn() {
    if (!_themeBtn) return;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    _themeBtn.innerHTML = dark ? ICON.sun : ICON.moon;
    _themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  applyTheme(currentTheme());

  /* ── app bar (every page) ─────────────────────────────────────────────── */
  function buildAppbar() {
    var mount = document.getElementById("appbar");
    if (!mount) return;
    var navLinks = [
      ["Course", page("index.html"), "dashboard"],
      ["Handbook", page("handbook.html"), "handbook"],
      ["Map", page("map.html"), "map"],
      ["Checklists", page("checklists.html"), "checklists"],
      ["Glossary", page("glossary.html"), "glossary"]
    ];
    var nav = el("nav", { "aria-label": "Primary" }, navLinks.map(function (n) {
      return el("a", { href: n[1], "class": PAGE === n[2] ? "active" : "" }, [n[0]]);
    }));

    var menuBtn = el("button", { "class": "icon-btn menu-btn", "aria-label": "Open navigation", html: ICON.menu,
      onclick: function () { body.classList.toggle("nav-open"); } });

    var brand = el("a", { href: page("index.html"), "class": "brand" }, [
      el("span", { "class": "mark", html: ICON.shield }),
      el("span", {}, [C.brand]),
      el("span", { "class": "brand-sub" }, ["· " + C.tagline])
    ]);

    var trigger = el("button", { "class": "search-trigger", "aria-label": "Search (press /)",
      onclick: openPalette }, [
      el("span", { "class": "s-ico", html: ICON.search }),
      el("span", {}, ["Search lessons…"]),
      el("span", { "class": "kbd-hint" }, [el("kbd", {}, [navigatorMac() ? "⌘K" : "Ctrl K"])])
    ]);

    _themeBtn = el("button", { "class": "icon-btn", onclick: toggleTheme });

    mount.className = "appbar";
    mount.innerHTML = "";
    [menuBtn, brand, nav, el("span", { "class": "spacer" }), trigger, _themeBtn].forEach(function (n) { mount.appendChild(n); });
    renderThemeBtn();
  }
  function navigatorMac() { return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent); }

  /* ── sidebar tree (lesson pages) ──────────────────────────────────────── */
  function buildSidebar() {
    var mount = document.getElementById("sidebar");
    if (!mount) return;
    var cur = BY_SLUG[LESSON];
    var totalDone = LESSONS.filter(function (l) { return isDone(l.slug); }).length;

    var head = el("div", { "class": "sidebar-head" }, [
      el("div", { "class": "mono", style: "font-size:.72rem;color:var(--text-mute);letter-spacing:.05em" }, ["CURRICULUM"]),
      el("div", { "class": "sidebar-progress" }, [totalDone + " / " + LESSONS.length + " lessons complete"])
    ]);
    mount.appendChild(head);

    C.domains.forEach(function (d) {
      var isCurrentDomain = cur && cur.domainId === d.id;
      var dEl = el("details", { "class": "nav-domain", style: "--domain:" + d.color });
      if (isCurrentDomain) dEl.setAttribute("open", "");
      var dp = domainProgress(d.id);
      dEl.appendChild(el("summary", {}, [
        el("span", { "class": "dot" }),
        el("span", {}, [d.title]),
        el("span", { "class": "pill-count" }, [dp.done + "/" + dp.total]),
        el("span", { "class": "chev", html: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>' })
      ]));
      d.modules.forEach(function (m) {
        var mEl = el("div", { "class": "nav-module" });
        mEl.appendChild(el("div", { "class": "nav-module-title" }, [m.title]));
        m.lessons.forEach(function (l) {
          var cls = "nav-lesson" + (l.slug === LESSON ? " current" : "") + (isDone(l.slug) ? " done" : "");
          mEl.appendChild(el("a", { "class": cls, href: href(l.slug) }, [
            el("span", { "class": "tick", html: "✓" }),
            el("span", {}, [l.title])
          ]));
        });
        dEl.appendChild(mEl);
      });
      mount.appendChild(dEl);
    });

    // mobile scrim
    if (!document.querySelector(".nav-scrim")) {
      body.appendChild(el("div", { "class": "nav-scrim", onclick: function () { body.classList.remove("nav-open"); } }));
    }
    // keep current lesson visible
    var cel = mount.querySelector(".nav-lesson.current");
    if (cel && cel.scrollIntoView) try { cel.scrollIntoView({ block: "center" }); } catch (e) {}
  }

  /* ── lesson chrome: breadcrumb, meta, pager, related, complete ────────── */
  function buildLessonChrome() {
    var cur = BY_SLUG[LESSON];
    if (!cur) { console.warn("[sentinel] unknown lesson slug:", LESSON); return; }
    document.documentElement.style.setProperty("--domain", cur.domainColor);

    // record visit
    LS.setJSON(K_LAST, { slug: cur.slug, t: Date.now() });

    // breadcrumb
    var bc = document.getElementById("breadcrumb");
    if (bc) {
      bc.className = "breadcrumb";
      bc.innerHTML = "";
      [["Course", page("index.html")], [cur.domainTitle, page("handbook.html") + "#" + cur.domainId], [cur.moduleTitle, null]].forEach(function (c, i, a) {
        if (c[1]) bc.appendChild(el("a", { href: c[1] }, [c[0]])); else bc.appendChild(el("span", {}, [c[0]]));
        if (i < a.length - 1) bc.appendChild(el("span", { "class": "sep" }, ["›"]));
      });
    }

    // meta badges into #lesson-meta
    var meta = document.getElementById("lesson-meta");
    if (meta) {
      meta.className = "meta-row";
      meta.innerHTML = "";
      meta.appendChild(el("span", { "class": "badge diff-" + cur.difficulty }, [cur.difficulty]));
      meta.appendChild(el("span", { "class": "badge" }, ["⏱ " + cur.minutes + " min"]));
      meta.appendChild(el("span", { "class": "badge", style: "--domain:" + cur.domainColor }, [
        el("span", { "class": "b-dot" }), cur.domainTitle
      ]));
      (cur.cwe || []).forEach(function (c) { meta.appendChild(el("a", { "class": "badge cwe", href: "https://cwe.mitre.org/data/definitions/" + c.replace(/\D/g, "") + ".html", target: "_blank", rel: "noopener" }, [c])); });
      (cur.owasp || []).forEach(function (o) { meta.appendChild(el("span", { "class": "badge owasp" }, [o])); });
    }

    // complete bar
    var cb = document.getElementById("complete-bar");
    if (cb) renderCompleteBar(cb, cur);

    // pager (prev/next in flat order)
    var idx = LESSONS.findIndex(function (l) { return l.slug === cur.slug; });
    var pager = document.getElementById("pager");
    if (pager) {
      pager.className = "pager";
      var prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
      pager.innerHTML = "";
      pager.appendChild(prev
        ? el("a", { href: href(prev.slug) }, [el("div", { "class": "dir" }, ["‹ Previous"]), el("div", { "class": "ttl" }, [prev.title])])
        : el("span", { "class": "disabled" }, [el("div", { "class": "dir" }, ["‹ Previous"]), el("div", { "class": "ttl" }, ["—"])]));
      pager.appendChild(next
        ? el("a", { "class": "next", href: href(next.slug) }, [el("div", { "class": "dir" }, ["Next ›"]), el("div", { "class": "ttl" }, [next.title])])
        : el("span", { "class": "next disabled" }, [el("div", { "class": "dir" }, ["Next ›"]), el("div", { "class": "ttl" }, ["—"])]));
    }

    // related
    var rel = document.getElementById("related");
    if (rel && cur.related && cur.related.length) {
      rel.className = "related";
      rel.innerHTML = "";
      rel.appendChild(el("h3", {}, ["Related lessons"]));
      var grid = el("div", { "class": "related-grid" });
      cur.related.forEach(function (slug) {
        var r = BY_SLUG[slug]; if (!r) return;
        grid.appendChild(el("a", { href: href(r.slug), style: "border-left:3px solid " + r.domainColor }, [
          el("div", { "class": "r-dom" }, [r.domainTitle]),
          el("div", { "class": "r-ttl" }, [r.title])
        ]));
      });
      rel.appendChild(grid);
    }
  }

  function renderCompleteBar(cb, cur) {
    var done = isDone(cur.slug);
    cb.className = "complete-bar" + (done ? " done" : "");
    cb.innerHTML = "";
    cb.appendChild(el("div", { style: "font-size:1.4rem" }, [done ? "✅" : "📘"]));
    cb.appendChild(el("div", { style: "flex:1" }, [
      el("div", { style: "font-weight:650" }, [done ? "Lesson complete" : "Mark this lesson complete"]),
      el("div", { "class": "muted", style: "font-size:.85rem" }, [done ? "Nice. It will show a check in the sidebar and map." : "Track your progress across the course."])
    ]));
    cb.appendChild(el("button", { "class": "btn" + (done ? "" : " primary"), onclick: function () {
      setDone(cur.slug, !isDone(cur.slug));
      renderCompleteBar(cb, cur);
      // refresh sidebar ticks
      var s = document.getElementById("sidebar"); if (s) { s.innerHTML = ""; buildSidebar(); }
    } }, [done ? "Mark incomplete" : "Mark complete"]));
  }

  /* ── table of contents + scrollspy ────────────────────────────────────── */
  function buildTOC() {
    var mount = document.getElementById("toc");
    var prose = document.querySelector(".prose");
    if (!mount || !prose) return;
    var heads = [].slice.call(prose.querySelectorAll("h2, h3"));
    if (!heads.length) { mount.style.display = "none"; return; }
    var list = el("div", {});
    heads.forEach(function (h) {
      if (!h.id) h.id = slugify(h.textContent);
      // clickable anchor
      if (!h.querySelector(".anchor")) {
        var a = el("a", { "class": "anchor", href: "#" + h.id, "aria-hidden": "true" }, ["#"]);
        h.appendChild(a);
      }
      list.appendChild(el("a", { href: "#" + h.id, "class": h.tagName === "H3" ? "lvl-3" : "lvl-2", "data-tid": h.id }, [h.textContent.replace(/#$/, "").trim()]));
    });
    mount.innerHTML = "";
    mount.appendChild(el("h4", {}, ["On this page"]));
    mount.appendChild(list);

    var links = [].slice.call(mount.querySelectorAll("a"));
    var spy = function () {
      var y = window.scrollY + 120, active = heads[0];
      heads.forEach(function (h) { if (h.offsetTop <= y) active = h; });
      links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-tid") === active.id); });
    };
    window.addEventListener("scroll", throttle(spy, 100), { passive: true });
    spy();
  }
  function slugify(s) { return String(s).toLowerCase().replace(/#/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function throttle(fn, ms) { var t = 0, id; return function () { var now = Date.now(); if (now - t >= ms) { t = now; fn(); } else { clearTimeout(id); id = setTimeout(function () { t = Date.now(); fn(); }, ms); } }; }

  /* ── enhance content: code copy, checklists ───────────────────────────── */
  function enhanceContent() {
    // copy buttons
    [].slice.call(document.querySelectorAll(".code")).forEach(function (block) {
      var bar = block.querySelector(".code-bar");
      var pre = block.querySelector("pre");
      if (!pre) return;
      if (!bar) { // synthesize a minimal bar if a lesson forgot one
        bar = el("div", { "class": "code-bar" }, [el("span", { "class": "lang" }, [block.getAttribute("data-lang") || "code"])]);
        block.insertBefore(bar, pre);
      }
      var btn = bar.querySelector(".copy");
      if (!btn) { btn = el("button", { "class": "copy" }, ["Copy"]); bar.appendChild(btn); }
      btn.addEventListener("click", function () {
        var text = pre.innerText;
        var done = function () { btn.textContent = "Copied"; btn.classList.add("copied"); setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallbackCopy.bind(null, text, done));
        else fallbackCopy(text, done);
      });
    });
    // interactive checklists (persist per-lesson)
    [].slice.call(document.querySelectorAll(".checklist.interactive")).forEach(function (ul, ui) {
      var key = "csa_check_" + (LESSON || PAGE) + "_" + ui;
      var saved = LS.getJSON(key, {});
      [].slice.call(ul.children).forEach(function (li, i) {
        if (saved[i]) li.classList.add("checked");
        li.addEventListener("click", function () {
          li.classList.toggle("checked");
          var s = LS.getJSON(key, {}); s[i] = li.classList.contains("checked"); LS.setJSON(key, s);
        });
      });
    });
  }
  function fallbackCopy(text, done) {
    try { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); done(); } catch (e) {}
  }

  /* ── command palette / search ─────────────────────────────────────────── */
  var searchData = (window.SEARCH_INDEX && window.SEARCH_INDEX.length)
    ? window.SEARCH_INDEX
    : LESSONS.map(function (l) {
        return { slug: l.slug, title: l.title, domain: l.domainTitle, color: l.domainColor,
                 summary: l.summary, keywords: (l.keywords || []).concat(l.cwe || [], l.owasp || []).join(" ") };
      });

  var _pal, _palInput, _palResults, _palSel = 0, _palItems = [];
  function ensurePalette() {
    if (_pal) return;
    _pal = el("div", { "class": "cmdk-overlay", onclick: function (e) { if (e.target === _pal) closePalette(); } });
    var box = el("div", { "class": "cmdk", role: "dialog", "aria-modal": "true", "aria-label": "Search" });
    _palInput = el("input", { type: "text", placeholder: "Search lessons, weaknesses, tools…", "aria-label": "Search", autocomplete: "off", spellcheck: "false" });
    box.appendChild(el("div", { "class": "cmdk-input" }, [el("span", { "class": "cmdk-ico", html: ICON.search }), _palInput]));
    _palResults = el("div", { "class": "cmdk-results" });
    box.appendChild(_palResults);
    box.appendChild(el("div", { "class": "cmdk-foot" }, [
      el("span", {}, [el("kbd", {}, ["↑↓"]), " navigate"]),
      el("span", {}, [el("kbd", {}, ["↵"]), " open"]),
      el("span", {}, [el("kbd", {}, ["esc"]), " close"])
    ]));
    _pal.appendChild(box);
    body.appendChild(_pal);
    _palInput.addEventListener("input", function () { runSearch(_palInput.value); });
    _palInput.addEventListener("keydown", paletteKeys);
  }
  function openPalette() { ensurePalette(); _pal.classList.add("open"); _palInput.value = ""; runSearch(""); _palInput.focus(); }
  function closePalette() { if (_pal) _pal.classList.remove("open"); }

  function scoreItem(q, it) {
    q = q.toLowerCase();
    var t = it.title.toLowerCase(), s = (it.summary || "").toLowerCase(), k = (it.keywords || "").toLowerCase();
    if (t === q) return 100;
    var score = 0, pos = t.indexOf(q);
    if (pos === 0) score += 60; else if (pos > 0) score += 40;
    if (k.indexOf(q) >= 0) score += 20;
    if (s.indexOf(q) >= 0) score += 10;
    // subsequence fuzzy on title
    if (score === 0 && fuzzy(q, t)) score += 8;
    return score;
  }
  function fuzzy(q, t) { var i = 0; for (var j = 0; j < t.length && i < q.length; j++) if (t[j] === q[i]) i++; return i === q.length; }

  function runSearch(q) {
    q = (q || "").trim();
    var items;
    if (!q) {
      items = searchData.slice(0, 8);
    } else {
      items = searchData.map(function (it) { return { it: it, sc: scoreItem(q, it) }; })
        .filter(function (r) { return r.sc > 0; })
        .sort(function (a, b) { return b.sc - a.sc; })
        .slice(0, 30).map(function (r) { return r.it; });
    }
    _palItems = items; _palSel = 0;
    _palResults.innerHTML = "";
    if (!items.length) { _palResults.appendChild(el("div", { "class": "cmdk-empty" }, ['No matches for “' + q + '”'])); return; }
    items.forEach(function (it, i) {
      var row = el("div", { "class": "cmdk-item" + (i === 0 ? " sel" : ""), "data-i": i,
        onclick: function () { gotoItem(it); },
        onmousemove: function () { setSel(i); } }, [
        el("span", { "class": "ci-dot", style: "background:" + (it.color || "var(--primary)") }),
        el("span", { "class": "ci-body" }, [
          el("div", { "class": "ci-t", html: highlight(it.title, q) }),
          el("div", { "class": "ci-s" }, [it.domain + " · " + (it.summary || "")])
        ]),
        el("span", { "class": "ci-k" }, ["↵"])
      ]);
      _palResults.appendChild(row);
    });
  }
  function highlight(text, q) {
    if (!q) return esc(text);
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function setSel(i) {
    _palSel = i;
    [].slice.call(_palResults.children).forEach(function (c, j) { c.classList.toggle("sel", j === i); });
    var sel = _palResults.children[i]; if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: "nearest" });
  }
  function paletteKeys(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(Math.min(_palSel + 1, _palItems.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel(Math.max(_palSel - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (_palItems[_palSel]) gotoItem(_palItems[_palSel]); }
    else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
  }
  function gotoItem(it) { location.href = href(it.slug); }

  // global shortcuts
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); openPalette(); }
    else if (e.key === "/" && !/input|textarea|select/i.test((e.target.tagName || "")) && !(_pal && _pal.classList.contains("open"))) { e.preventDefault(); openPalette(); }
  });

  /* ── boot ─────────────────────────────────────────────────────────────── */
  function step(name, fn) { try { fn(); } catch (e) { console.error("[sentinel] " + name + " failed:", e); } }
  function boot() {
    step("appbar", buildAppbar);
    if (ON_LESSON) {
      step("sidebar", buildSidebar);
      step("lessonChrome", buildLessonChrome);
      step("toc", buildTOC);
    }
    step("enhanceContent", enhanceContent);
    // expose a tiny API for hub pages that render their own content
    window.Sentinel = {
      C: C, LESSONS: LESSONS, BY_SLUG: BY_SLUG,
      ROOT: ROOT, href: href, page: page, el: el, esc: esc,
      isDone: isDone, setDone: setDone, domainProgress: domainProgress,
      progress: progress, lastVisited: function () { return LS.getJSON(K_LAST, null); },
      openPalette: openPalette
    };
    document.dispatchEvent(new CustomEvent("sentinel:ready"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
