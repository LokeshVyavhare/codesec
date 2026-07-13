var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/layout/index.js
var index_exports = {};
__export(index_exports, {
  defaultClusterLabel: () => defaultClusterLabel,
  fromFlat: () => fromFlat,
  fromPaths: () => fromPaths,
  layout: () => layout
});
module.exports = __toCommonJS(index_exports);

// src/layout/pca.js
var POWER_ITERS = 64;
function gram(rows) {
  const n = rows.length;
  const G = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let s = 0;
      const a = rows[i], b = rows[j];
      for (let k = 0; k < a.length; k++) s += a[k] * b[k];
      G[i][j] = s;
      G[j][i] = s;
    }
  }
  return G;
}
function matVec(G, v) {
  const n = v.length;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const row = G[i];
    for (let j = 0; j < n; j++) s += row[j] * v[j];
    out[i] = s;
  }
  return out;
}
var norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
function normalize(v) {
  const m = norm(v);
  if (m < 1e-12) return null;
  for (let i = 0; i < v.length; i++) v[i] /= m;
  return v;
}
function topEigen(G, n, seed) {
  let v = new Float64Array(n);
  for (let i = 0; i < n; i++) v[i] = Math.sin((i + 1) * (seed + 1.7));
  if (!normalize(v)) return null;
  let lambda = 0;
  for (let it = 0; it < POWER_ITERS; it++) {
    const w = matVec(G, v);
    const m = norm(w);
    if (m < 1e-12) return null;
    for (let i = 0; i < n; i++) w[i] /= m;
    lambda = m;
    v = w;
  }
  return { vec: v, value: lambda };
}
function deflate(G, n, vec, value) {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) G[i][j] -= value * vec[i] * vec[j];
  }
}
function pca2(rows) {
  const n = rows.length;
  if (n === 0) return [];
  if (n === 1) return [[0.5, 0.5]];
  const dim = rows[0].length;
  const mean = new Float64Array(dim);
  for (const row of rows) for (let k = 0; k < dim; k++) mean[k] += row[k] / n;
  const centered = rows.map((row) => {
    const out = new Float64Array(dim);
    for (let k = 0; k < dim; k++) out[k] = row[k] - mean[k];
    return out;
  });
  const G = gram(centered);
  const e1 = topEigen(G, n, 0);
  if (!e1) return rows.map(() => [0.5, 0.5]);
  deflate(G, n, e1.vec, e1.value);
  const e2 = topEigen(G, n, 1);
  const s1 = Math.sqrt(Math.max(e1.value, 0));
  const s2 = e2 ? Math.sqrt(Math.max(e2.value, 0)) : 0;
  const coords = [];
  for (let i = 0; i < n; i++) {
    coords.push([e1.vec[i] * s1, e2 ? e2.vec[i] * s2 : 0]);
  }
  for (const axis of [0, 1]) {
    let lo = Infinity, hi = -Infinity;
    for (const c of coords) {
      lo = Math.min(lo, c[axis]);
      hi = Math.max(hi, c[axis]);
    }
    const span = hi - lo;
    for (const c of coords) c[axis] = span > 1e-9 ? (c[axis] - lo) / span : 0.5;
  }
  return coords;
}
function centroid(vectors) {
  const rows = vectors.filter(Boolean);
  if (!rows.length) return null;
  const dim = rows[0].length;
  const c = new Float64Array(dim);
  for (const row of rows) for (let k = 0; k < dim; k++) c[k] += row[k] / rows.length;
  const m = norm(c);
  if (m > 1e-12) for (let k = 0; k < dim; k++) c[k] /= m;
  return c;
}
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-12 ? dot / denom : 0;
}

// src/layout/pack.js
var GOLDEN_ANGLE = 2.399963229728653;
function spiral(n, cx, cy, rho) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const rr = rho * Math.sqrt((k + 0.5) / n);
    const th = k * GOLDEN_ANGLE;
    pts.push([cx + rr * Math.cos(th), cy + rr * Math.sin(th)]);
  }
  return pts;
}
function relax(children, iterations) {
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < children.length; i++) {
      for (let j = i + 1; j < children.length; j++) {
        const a = children[i], b = children[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const need = (a.r + b.r) * 0.9;
        if (dist < 1e-9) {
          dx = 1;
          dy = 0;
          dist = 1;
        }
        if (dist < need) {
          const push = (need - dist) / 2;
          const ux = dx / dist, uy = dy / dist;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
}
function clamp(parent, children) {
  for (const c of children) {
    const dx = c.x - parent.x, dy = c.y - parent.y;
    const dist = Math.hypot(dx, dy);
    const limit = Math.max(0, parent.r - c.r);
    if (dist > limit && dist > 1e-9) {
      c.x = parent.x + dx / dist * limit;
      c.y = parent.y + dy / dist * limit;
    }
  }
}
function placeChildren(parent, children, opts) {
  const n = children.length;
  if (!n) return;
  const cents = children.map((c) => c.centroid || null);
  const have = cents.map((c, i) => c ? i : -1).filter((i) => i >= 0);
  const inner = parent.r * opts.spread;
  let pts;
  if (have.length >= 3 && n >= 3) {
    const coords = Array.from({ length: n }, () => [0.5, 0.5]);
    const projected = pca2(have.map((i) => cents[i]));
    have.forEach((i, k) => {
      coords[i] = projected[k];
    });
    const missing = [];
    for (let i = 0; i < n; i++) if (!cents[i]) missing.push(i);
    if (missing.length) {
      const rim = spiral(missing.length, 0.5, 0.5, 0.45);
      missing.forEach((i, k) => {
        coords[i] = rim[k];
      });
    }
    pts = coords.map(([cx, cy]) => [
      parent.x + (cx - 0.5) * 2 * inner,
      parent.y + (cy - 0.5) * 2 * inner
    ]);
  } else {
    pts = spiral(n, parent.x, parent.y, inner * 0.8);
  }
  const totalW = children.reduce((s, c) => s + c.weight, 0) || 1;
  const pack = Math.sqrt(opts.packingFraction);
  children.forEach((child, i) => {
    child.x = pts[i][0];
    child.y = pts[i][1];
    child.r = Math.max(parent.r * 0.02, parent.r * Math.sqrt(child.weight / totalW) * pack);
  });
  if (n <= 40 && children.some((c) => c.kind !== opts.leafKind)) {
    relax(children, opts.relaxIterations);
  }
  clamp(parent, children);
}
var LEAF_S_MAX = 64;
function bands(node, isLeaf) {
  const r = Math.max(node.r, 1e-5);
  const sOpt = Math.max(-1.5, Math.min(8.5, Math.log2(0.25 / (2 * r))));
  const sMin = node.depth > 0 ? sOpt - 1.3 : -2;
  const sMax = isLeaf ? LEAF_S_MAX : sOpt + 1.7;
  return [sMin, sOpt, sMax];
}

// src/layout/fracture.js
function greedyCluster(vectors, threshold) {
  const labels = new Array(vectors.length).fill(-1);
  const seeds = [];
  vectors.forEach((v, i) => {
    let best = -1, bestSim = threshold;
    seeds.forEach((seed, c) => {
      const sim = cosine(v, seed);
      if (sim >= bestSim) {
        bestSim = sim;
        best = c;
      }
    });
    if (best === -1) {
      seeds.push(v);
      labels[i] = seeds.length - 1;
    } else labels[i] = best;
  });
  return labels;
}
function fracture(children, opts) {
  const max = opts.maxChildren;
  if (children.length <= max) return children;
  const groups = /* @__PURE__ */ new Map();
  const cents = children.map((c) => c.centroid || null);
  const allHaveVectors = cents.every(Boolean);
  if (allHaveVectors && children.length >= 3) {
    let labels = null;
    for (let t = 0.75; t >= 0.4 - 1e-9; t -= 0.05) {
      const lab = greedyCluster(cents, t);
      if (new Set(lab).size <= max) {
        labels = lab;
        break;
      }
    }
    if (!labels || new Set(labels).size <= 1) {
      labels = children.map((_, i) => i % max);
    }
    labels.forEach((g, i) => {
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(children[i]);
    });
  } else {
    const size = Math.ceil(children.length / max);
    children.forEach((c, i) => {
      const g = Math.floor(i / size);
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(c);
    });
  }
  const out = [];
  for (const g of [...groups.keys()].sort((a, b) => a - b)) {
    const members = groups.get(g);
    if (members.length === 1) {
      out.push(members[0]);
      continue;
    }
    const leaves = members.flatMap((m) => m.leaves);
    out.push({
      kind: opts.clusterKind,
      key: `~c${g}`,
      label: opts.labelCluster(members, g),
      ref: null,
      synthetic: true,
      leaves,
      children: members,
      weight: Math.max(1, leaves.length),
      centroid: centroid(members.map((m) => m.centroid)),
      x: 0,
      y: 0,
      r: 0,
      depth: 0
    });
  }
  return out;
}
function defaultClusterLabel(members, index) {
  const STOP = /* @__PURE__ */ new Set([
    "the",
    "a",
    "an",
    "and",
    "or",
    "of",
    "for",
    "to",
    "in",
    "on",
    "at",
    "by",
    "with",
    "from",
    "is",
    "are",
    "was",
    "be",
    "as",
    "it",
    "its",
    "this",
    "that",
    "new"
  ]);
  const freq = /* @__PURE__ */ new Map();
  for (const m of members) {
    for (const word of String(m.label || "").toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
      if (word.length < 3 || STOP.has(word)) continue;
      freq.set(word, (freq.get(word) || 0) + 1);
    }
  }
  const top = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([w]) => w);
  if (top.length) return top.join(", ");
  const first = members.find((m) => m.label);
  return first ? String(first.label).slice(0, 48) : `Group ${index + 1}`;
}

// src/layout/index.js
var DEFAULTS = {
  levels: ["root", "branch", "cluster", "leaf"],
  /** Above this many children, insert synthetic grouping nodes (see fracture.js). */
  maxChildren: 9,
  /** How much of the parent's radius children may spread across. */
  spread: 0.6,
  /** Fraction of the parent disc the children's combined area aims to fill. */
  packingFraction: 0.62,
  relaxIterations: 24,
  labelCluster: defaultClusterLabel
};
function asRoots(input) {
  if (Array.isArray(input)) return input;
  if (input && Array.isArray(input.children) && input.label === void 0) return input.children;
  return [input];
}
function fromFlat(rows, { idKey = "id", parentKey = "parent" } = {}) {
  const byId = new Map(rows.map((r) => [r[idKey], { ...r, children: [] }]));
  const roots = [];
  for (const row of byId.values()) {
    const parent = row[parentKey] != null ? byId.get(row[parentKey]) : null;
    if (parent) parent.children.push(row);
    else roots.push(row);
  }
  return roots;
}
function fromPaths(rows, { pathKey = "path", separator = "/" } = {}) {
  const roots = [];
  const index = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const parts = String(row[pathKey]).split(separator).filter(Boolean);
    let prefix = "";
    let siblings = roots;
    parts.forEach((part, depth) => {
      prefix = prefix ? `${prefix}${separator}${part}` : part;
      let node = index.get(prefix);
      if (!node) {
        const isLast = depth === parts.length - 1;
        node = { key: part, label: part, children: [], ...isLast ? row : {} };
        node.label = isLast && row.label || part;
        index.set(prefix, node);
        siblings.push(node);
      }
      siblings = node.children;
    });
  }
  return roots;
}
function ingest(raw, opts, depth, keyFallback) {
  const kids = (raw.children || []).map((child, i) => ingest(child, opts, depth + 1, String(i)));
  const key = String(raw.key ?? raw.id ?? raw.label ?? keyFallback);
  const isLeaf = kids.length === 0;
  const node = {
    key,
    label: String(raw.label ?? raw.name ?? key),
    ref: raw.id ?? null,
    group: raw.group,
    source: raw,
    children: kids,
    synthetic: false,
    depth,
    x: 0,
    y: 0,
    r: 0
  };
  node.leaves = isLeaf ? [node] : kids.flatMap((k) => k.leaves);
  const explicit = opts.weight ? opts.weight(raw) : raw.weight;
  node.weight = Math.max(1, explicit ?? node.leaves.length);
  const vector = opts.vector ? opts.vector(raw) : raw.vector;
  node.centroid = isLeaf ? vector || null : centroid(kids.map((k) => k.centroid));
  if (!isLeaf && vector) node.centroid = vector;
  return node;
}
var sortChildren = (kids) => kids.slice().sort((a, b) => b.weight - a.weight || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
function build(node, opts, depth) {
  node.depth = depth;
  if (!node.children.length) return;
  node.children = fracture(sortChildren(node.children), opts);
  placeChildren(node, node.children, opts);
  for (const child of node.children) build(child, opts, depth + 1);
}
function layout(input, options = {}) {
  const opts = { ...DEFAULTS, ...options };
  const levels = opts.levels;
  const leafKind = levels.length - 1;
  const clusterKind = opts.clusterKind ?? Math.max(0, leafKind - 1);
  opts.leafKind = leafKind;
  opts.clusterKind = clusterKind;
  const roots = sortChildren(asRoots(input).map((r, i) => ingest(r, opts, 0, String(i))));
  if (!roots.length) return { count: 0, levels, nodes: {} };
  const world = { key: "", label: "", x: 0.5, y: 0.5, r: 0.5, depth: -1, weight: 1, children: roots };
  placeChildren(world, roots, opts);
  for (const root of roots) build(root, opts, 0);
  const cols = {
    id: [],
    kind: [],
    ref: [],
    parent: [],
    x: [],
    y: [],
    r: [],
    s_min: [],
    s_opt: [],
    s_max: [],
    weight: [],
    label: [],
    group: [],
    lineage: []
  };
  const kindOf = (node) => {
    if (node.synthetic) return clusterKind;
    if (!node.children.length) return leafKind;
    return Math.min(node.depth, Math.max(0, leafKind - 1));
  };
  let next = 0;
  const emit = (node, parentIndex, lineage, group, parentSMax) => {
    const i = next++;
    const kind = kindOf(node);
    let [sMin, sOpt, sMax] = bands(node, kind === leafKind);
    if (parentSMax != null) {
      sMin = Math.min(sMin, parentSMax - 0.5);
      sOpt = Math.max(sOpt, sMin + 0.1);
    }
    cols.id.push(i);
    cols.kind.push(kind);
    cols.ref.push(node.ref ?? -1);
    cols.parent.push(parentIndex);
    cols.x.push(node.x);
    cols.y.push(node.y);
    cols.r.push(node.r);
    cols.s_min.push(sMin);
    cols.s_opt.push(sOpt);
    cols.s_max.push(sMax);
    cols.weight.push(node.weight);
    cols.label.push(node.label);
    cols.group.push(group);
    cols.lineage.push(lineage);
    for (const child of node.children) {
      emit(child, i, `${lineage}/${child.key}`, group, sMax);
    }
  };
  for (const root of roots) {
    const group = (opts.group ? opts.group(root.source) : root.group) ?? root.key;
    emit(root, -1, root.key, String(group), null);
  }
  return { count: next, levels, nodes: cols };
}
