/* ============================================================================
 * Sentinel — deepfield course map (map.html)
 * Builds a zoomable domain → module → lesson map from window.CURRICULUM.
 * deepfield is vendored, exposes window.Deepfield, makes no network calls.
 * ========================================================================== */
(function () {
  "use strict";

  var C = window.CURRICULUM;
  var DF = window.Deepfield;
  var mapEl = document.getElementById("map");
  var LEVELS = ["domain", "module", "lesson"];

  // slug lookup keyed on the (unique) lesson title, since deepfield hands back
  // the node label — not our custom fields — in callbacks.
  var SLUG_BY_LABEL = {};
  C.allLessons().forEach(function (l) { SLUG_BY_LABEL[l.title] = l.slug; });
  var MIN_BY_LABEL = {};
  C.allLessons().forEach(function (l) { MIN_BY_LABEL[l.title] = l.minutes; });

  // hue (0..1) per domain, derived from its hex so the map echoes the UI palette.
  var HUE = {};
  C.domains.forEach(function (d) { HUE[d.id] = hexToHue(d.color); });

  function hexToHue(hex) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!m) return 0.6;
    var r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, dd = max - min;
    if (dd === 0) h = 0;
    else if (max === r) h = ((g - b) / dd) % 6;
    else if (max === g) h = (b - r) / dd + 2;
    else h = (r - g) / dd + 4;
    h = h * 60; if (h < 0) h += 360;
    return h / 360;
  }

  // Build the nested forest with bottom-up weights (minutes).
  function buildRoots() {
    return C.domains.map(function (d) {
      var mods = d.modules.map(function (m) {
        var lessons = m.lessons.map(function (l) {
          return { label: l.title, key: l.slug, group: d.id, weight: l.minutes, slug: l.slug };
        });
        var w = lessons.reduce(function (a, l) { return a + l.weight; }, 0);
        return { label: m.title, key: d.id + "/" + m.id, group: d.id, weight: w, children: lessons };
      });
      var dw = mods.reduce(function (a, x) { return a + x.weight; }, 0);
      return { label: d.title, key: d.id, group: d.id, weight: dw, children: mods };
    });
  }

  var df = null, listShown = false;

  function initMap() {
    if (!DF || !DF.Deepfield) { showError("The deepfield library failed to load."); return; }
    // WebGL2 preflight — deepfield shows its own message, but we prefer our list view.
    var probe = document.createElement("canvas");
    if (!probe.getContext("webgl2")) { showList(true); return; }

    var data;
    try {
      data = DF.layout(buildRoots(), {
        levels: LEVELS,
        maxChildren: 20,
        weight: function (n) { return n.weight || 1; },
        group: function (n) { return n.group; }
      });
    } catch (e) { console.error("[map] layout failed", e); showError("Could not compute the map layout."); return; }

    try {
      df = new DF.Deepfield(mapEl, {
        data: data,
        levels: LEVELS,
        groupFilter: false,           // we drive filtering from our own legend
        theme: { hue: function (node) { return HUE[node.group] != null ? HUE[node.group] : 0.6; } },
        strings: {
          searchPlaceholder: "Search the map…",
          help: "scroll = zoom · drag = pan · click a lesson to open it",
          home: "Reset view", fullscreen: "Fullscreen",
          allGroups: "All domains",
          noWebGL: "This map needs WebGL2.", noWebGLHint: "Use the list view below instead.",
          emptyTitle: "Nothing here", emptyHint: "Try resetting the view."
        },
        tooltip: function (node) {
          var lvl = LEVELS[node.kind] || node.level || "";
          if (node.isLeaf) return node.label + " · " + (MIN_BY_LABEL[node.label] || "?") + " min";
          return node.label + " · " + lvl;
        },
        onLeafClick: function (node) {
          var slug = SLUG_BY_LABEL[node.label];
          if (slug) location.href = "lessons/" + slug + ".html";
        }
      });
    } catch (e) { console.error("[map] deepfield init failed", e); showList(true); return; }

    buildLegend();
    buildToolbar();
    window.addEventListener("beforeunload", function () { if (df) try { df.destroy(); } catch (e) {} });
  }

  function buildLegend() {
    var host = document.getElementById("map-legend");
    if (!host) return;
    host.className = "map-legend";
    host.innerHTML = "";
    host.appendChild(mk("h4", "Domains — click to focus"));
    var all = mk("div", null, "lg-item");
    all.innerHTML = '<span class="lg-dot" style="background:linear-gradient(90deg,#5b9dff,#f2545b,#34d399)"></span><span>All domains</span>';
    all.onclick = function () { if (df) df.filter(); };
    host.appendChild(all);
    C.domains.forEach(function (d) {
      var it = mk("div", null, "lg-item");
      var dp = window.Sentinel ? window.Sentinel.domainProgress(d.id) : { done: 0, total: d.modules.reduce(function (a, m) { return a + m.lessons.length; }, 0) };
      it.innerHTML = '<span class="lg-dot" style="background:' + d.color + '"></span><span>' + esc(d.title) + '</span>' +
        '<span style="margin-left:auto;color:var(--text-mute);font-size:.72rem">' + dp.done + "/" + dp.total + "</span>";
      it.title = d.subtitle;
      it.onclick = function () { if (df) df.filter(d.id); };
      host.appendChild(it);
    });
  }

  function buildToolbar() {
    var host = document.getElementById("map-toolbar");
    if (!host) return;
    host.className = "map-toolbar";
    host.innerHTML = "";
    host.appendChild(btn("Reset view", function () { if (df) df.home(); }));
    host.appendChild(btn("List view", function () { toggleList(); }));
  }

  function toggleList() {
    var wrap = document.getElementById("list-fallback");
    if (!wrap) return;
    listShown = !listShown;
    wrap.classList.toggle("hidden", !listShown);
    if (listShown && !wrap.getAttribute("data-built")) { renderList(wrap); wrap.setAttribute("data-built", "1"); }
    if (listShown && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: "smooth" });
  }

  function showList(replace) {
    var wrap = document.getElementById("list-fallback");
    if (replace) {
      var nw = document.getElementById("no-webgl"); if (nw) nw.classList.remove("hidden");
    }
    if (wrap) { wrap.classList.remove("hidden"); if (!wrap.getAttribute("data-built")) { renderList(wrap); wrap.setAttribute("data-built", "1"); } }
  }

  function renderList(wrap) {
    var out = mk("div", null, "page");
    out.appendChild(mk("h2", "Course outline"));
    out.appendChild(mk("p", "Every domain, module, and lesson. Use this as the accessible, text-only view of the map.", "muted"));
    C.domains.forEach(function (d) {
      var det = document.createElement("details");
      det.className = "nav-domain";
      det.style.borderLeft = "3px solid " + d.color;
      det.style.margin = "8px 0"; det.style.padding = "6px 12px";
      det.style.background = "var(--bg-2)"; det.style.border = "1px solid var(--border)";
      det.style.borderRadius = "10px";
      var sum = document.createElement("summary");
      sum.style.cursor = "pointer"; sum.style.fontWeight = "650"; sum.style.padding = "6px 0";
      sum.innerHTML = '<span style="color:' + d.color + '">D' + d.n + "</span> · " + esc(d.title);
      det.appendChild(sum);
      d.modules.forEach(function (m) {
        det.appendChild(mk("div", m.title, "nav-module-title"));
        m.lessons.forEach(function (l) {
          var a = document.createElement("a");
          a.href = "lessons/" + l.slug + ".html";
          a.className = "lesson-row";
          a.style.margin = "5px 0";
          a.innerHTML = '<span class="lr-dom" style="background:' + d.color + '"></span>' +
            '<span class="lr-body"><span class="lr-t">' + esc(l.title) + '</span>' +
            '<span class="lr-s">' + esc(l.summary) + "</span></span>" +
            '<span class="lr-meta"><span class="badge">' + l.minutes + " min</span></span>";
          det.appendChild(a);
        });
      });
      out.appendChild(det);
    });
    wrap.innerHTML = "";
    wrap.appendChild(out);
  }

  function showError(msg) {
    mapEl.innerHTML = '<div class="no-webgl">' + esc(msg) + " Showing the list view instead.</div>";
    showList(false);
  }

  /* tiny dom helpers (map.js can run before app.js exposes Sentinel.el) */
  function mk(tag, text, cls) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, fn) { var b = mk("button", label, "icon-btn"); b.style.width = "auto"; b.style.padding = "0 12px"; b.onclick = fn; return b; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initMap);
  else initMap();
})();
