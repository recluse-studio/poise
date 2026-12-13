// Wordless: the Recluse design system for wordless onboarding and play. 600 seconds.
// Every picture is a function of one number, the time in seconds: render(t) draws the whole frame
// and keeps nothing between calls, so frames can be made in any order. The language is Woodland's
// Icon-only view: black ground, bone line icons (jeffries/design-site/icons), a dim wood, serif
// captions. The owl is the guide; the moth is the one thing that moves, and it means "this is next".
// Real app footage, recorded 3 December 2026 and halved exactly, plays inside line-drawn devices.
// Behaviours no app shows yet are drawn here as line diagrams.

const LENGTH = 600, FPS = 30, TAU = Math.PI * 2, BPM = 80;
const I = "../icons/", FOOT = "../footage/";
const cv = document.getElementById("film"), x = cv.getContext("2d"), stage = document.getElementById("stage");
const BONE = "#ecebe6", INK = "#c9c7c1", DIM = "#8a8880", FAINT = "#4c4b50", COPPER = "#d79a5b";
const SERIF = '"Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif', MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const params = new URLSearchParams(location.search), capture = params.has("capture");

// ---------- small tools ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const win = (t, a, b, f = 0.8) => ease((t - a) / f) * ease((b - t) / f);
const up = (t, a, f = 0.8) => ease((t - a) / f);
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const beat = t => Math.exp(-((t * BPM / 60) % 1) * 5);
function key(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) { const [a, va] = ks[i], [b, vb] = ks[i + 1]; if (t < b) return Array.isArray(va) ? va.map((v, k) => lerp(v, vb[k], ease((t - a) / (b - a)))) : lerp(va, vb, ease((t - a) / (b - a))); }
  return ks[ks.length - 1][1];
}
function say(s, px, py, o = {}) {
  const a = o.a ?? 1; if (a <= 0.004) return;
  x.font = `${o.italic ? "italic " : ""}${o.size || 28}px ${o.mono ? MONO : SERIF}`; x.fillStyle = o.color || BONE;
  x.textAlign = o.align || "center"; x.textBaseline = o.base || "alphabetic"; x.letterSpacing = o.track || "0px";
  x.globalAlpha = clamp(a); x.fillText(s, px, py); x.globalAlpha = 1; x.letterSpacing = "0px";
}
function line(pts, a = 1, w = 1.6, color = BONE, dash = null) {
  if (a <= 0.004 || pts.length < 2) return;
  x.globalAlpha = clamp(a); x.strokeStyle = color; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.setLineDash(dash || []);
  x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
}
function rr(px, py, w, h, r, a = 1, lw = 1.6, fill = null, color = BONE, dash = null) {
  if (a <= 0.004) return;
  x.beginPath(); x.roundRect(px, py, w, h, r);
  if (fill) { x.globalAlpha = clamp(a); x.fillStyle = fill; x.fill(); }
  x.globalAlpha = clamp(a); x.strokeStyle = color; x.lineWidth = lw; x.setLineDash(dash || []); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
}
function ring(cx, cy, r, a = 1, w = 1.6, color = BONE, dash = null) {
  if (a <= 0.004 || r <= 0) return; x.globalAlpha = clamp(a); x.strokeStyle = color; x.lineWidth = w; x.setLineDash(dash || []);
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
}
function dot(cx, cy, r, a = 1, color = BONE) { if (a <= 0.004) return; x.globalAlpha = clamp(a); x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.globalAlpha = 1; }
function shade(a) { if (a <= 0.004) return; x.globalAlpha = clamp(a); x.fillStyle = "#000"; x.fillRect(0, 0, 1920, 1080); x.globalAlpha = 1; }

// ---------- pictures: the Woodland icon set ----------
const img = {};
const WOOD = ["fir", "sycamore", "old-tree", "mound", "mushroom", "stone", "log", "mist", "pool", "pond"];
const NAMES = ["owl", "spider", "check", "x", "plus", "settings", "user", "flag", "zzz", "dust", "smoke", "stairs", "place-path", "place-house", "place-edge", "place-inside", "place-near", "place-wood"];
const wanted = {};
for (const n of NAMES) wanted["i-" + n] = `${I}${n}.svg`;
for (const n of WOOD) wanted["w-" + n] = `${I}wood/${n}.svg`;
for (const n of ["moth", "firefly", "snail"]) wanted["f-" + n] = `${I}followers/${n}.svg`;
for (const n of ["owl-head-round", "moth-flutter"]) wanted["m-" + n] = `${I}motion/${n}.svg`;
for (const n of ["boathouse", "watchtower", "windmill", "smithy", "turf-house"]) wanted["h-" + n] = `${I}machines/${n}.svg`;
function icon(name, cx, cy, size, a = 1) { const p = img[name]; if (!p || !p.naturalWidth || a <= 0.004) return; x.globalAlpha = clamp(a); x.drawImage(p, cx - size / 2, cy - size / 2, size, size); x.globalAlpha = 1; }

// Glyphs this film needs that the set does not have, drawn in the set's own hand: a 24-unit box,
// 1.5-unit round strokes in bone.
const GLYPH = {
  hand: "M9 11V4.5a1.5 1.5 0 0 1 3 0V10M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15c0 3.5-2.5 6-6 6h-1c-2.5 0-4-1.2-5.2-3L4 14.5a1.5 1.5 0 0 1 2.5-1.6L9 15",
  door: "M6 21V4h11v17M4 21h16M14 12.5h.5",
  undo: "M9 6L5 10l4 4M5 10h9a5 5 0 0 1 0 10h-3",
  restart: "M19 12a7 7 0 1 1-2.1-5M19 4v4h-4",
  levels: "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",
  lens: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M8.5 10.5a4 4 0 0 1 3-3",
  pouch: "M7 9h10l1.5 10a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19zM9 9c0-3 6-3 6 0M10 6l2 2 2-2",
  bubble: "M5 10.5a7 5 0 1 0 14 0a7 5 0 1 0-14 0M7.5 18.2a1.1 1.1 0 1 0 .1 0M5 21a.6.6 0 1 0 .1 0",
  eye: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15h6M9 18h4",
  box: "M4 4h16v16H4z",
  phone: "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM11 18.5h2",
  mac: "M3 4.5h18v12H3zM9 20h6M12 16.5V20",
  sound: "M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6",
  hush: "M4 10v4h4l5 4V6L8 10zM16 10l4 4M20 10l-4 4",
  still: "M8 5v14M16 5v14",
};
const PATHS = {}; for (const k in GLYPH) PATHS[k] = new Path2D(GLYPH[k]);
function glyph(name, cx, cy, size, a = 1, color = BONE, fillDots = false) {
  if (a <= 0.004) return; const s = size / 24;
  x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(s, s);
  x.globalAlpha = clamp(a); x.strokeStyle = color; x.lineWidth = 1.5; x.lineCap = "round"; x.lineJoin = "round";
  x.stroke(PATHS[name]); x.restore(); x.globalAlpha = 1;
}

// ---------- footage ----------
let MANIFEST = {}; const frames = new Map(), need = new Set();
function frameUrl(id, i) { return `${FOOT}${id}/${String(i + 1).padStart(5, "0")}.png`; }
function getFrame(id, i) {
  const u = frameUrl(id, i), f = frames.get(u);
  if (f && f.complete && f.naturalWidth) { frames.delete(u); frames.set(u, f); return f; }
  need.add(u); return null;
}
function load(u) {
  if (frames.has(u)) { const f = frames.get(u); return f.complete ? Promise.resolve() : new Promise(r => { f.onload = f.onerror = r; }); }
  const f = new Image(); frames.set(u, f);
  const p = new Promise(r => { f.onload = f.onerror = r; }); f.src = u;
  while (frames.size > 240) frames.delete(frames.keys().next().value);
  return p;
}
// A clip shown at local time lt (seconds). Holds its last frame when the clip is shorter.
function clipImage(id, lt) { const m = MANIFEST[id]; if (!m) return null; const i = clamp(Math.floor(lt * FPS), 0, m.n - 1); return getFrame(id, i); }
// A phone: the game drawn at 2x its grid (360 x 640) inside a bone outline.
function phone(id, lt, cx, cy, a = 1, scale = 2 / 3) {
  if (a <= 0.004) return; const m = MANIFEST[id] || { w: 540, h: 960 };
  const w = m.w * scale, h = m.h * scale, px = Math.round(cx - w / 2), py = Math.round(cy - h / 2);
  rr(px - 14, py - 34, w + 28, h + 68, 34, a, 1.6, "#050506");
  line([[cx - 22, py - 18], [cx + 22, py - 18]], a * 0.5, 3, DIM);
  const f = clipImage(id, lt);
  if (f) { x.imageSmoothingEnabled = false; x.globalAlpha = clamp(a); x.drawImage(f, px, py, w, h); x.globalAlpha = 1; x.imageSmoothingEnabled = true; }
  ring(cx, py + h + 17, 7, a * 0.45, 1.4, DIM);
}
// A Mac window for Veilmote: smooth scaling, a bone outline and a title bar line.
function macWin(id, lt, cx, cy, a = 1, scale = 0.8) {
  if (a <= 0.004) return; const m = MANIFEST[id] || { w: 960, h: 600 };
  const w = m.w * scale, h = m.h * scale, px = Math.round(cx - w / 2), py = Math.round(cy - h / 2);
  rr(px - 10, py - 40, w + 20, h + 50, 14, a, 1.6, "#050506");
  for (let k = 0; k < 3; k++) ring(px + 14 + k * 22, py - 20, 6, a * 0.6, 1.4, DIM);
  const f = clipImage(id, lt);
  if (f) { x.imageSmoothingEnabled = true; x.globalAlpha = clamp(a); x.drawImage(f, px, py, w, h); x.globalAlpha = 1; }
}

// ---------- the wood, the owl and the moth ----------
let TREES = [], TRAILS = [];
function grow() {
  let s = 4120; const r = () => rnd(s++);
  for (let k = 0; k < 70; k++) {
    const kind = WOOD[Math.floor(r() * r() * WOOD.length)], px = r() * 2200 - 140, py = r() * 1160 - 40;
    TREES.push({ kind, px, py, size: ["fir", "sycamore", "old-tree"].includes(kind) ? 54 + r() * 26 : 34 + r() * 14, a: 0.08 + r() * 0.09 });
  }
  for (let k = 0; k < 3; k++) {
    const pts = []; let px = -80, py = 160 + r() * 760;
    for (let j = 0; j < 10; j++) { pts.push([px, py]); px += 230 + r() * 60; py += (r() - 0.5) * 240; }
    TRAILS.push(pts);
  }
}
function ground(t, dim = 1) {
  x.fillStyle = "#000"; x.fillRect(0, 0, 1920, 1080);
  const dx = -t * 2.4;
  for (const p of TRAILS) line(p.map(([px, py]) => [((px + dx) % 2300 + 2300) % 2300 - 120, py]).sort((a, b) => a[0] - b[0]), 0.14 * dim, 3, DIM, [0.1, 14]);
  for (const tr of TREES) icon("w-" + tr.kind, ((tr.px + dx) % 2200 + 2200) % 2200 - 140, tr.py, tr.size, tr.a * dim);
}
function owl(px, py, size, a, t) { icon("i-owl", px, py - 2 * Math.sin(t * TAU * BPM / 240), size, a); }
// The moth: the only thing that moves to mean "this is next". It circles its target slowly.
function moth(cx, cy, a, t, r = 26, size = 26) {
  if (a <= 0.004) return; const ph = t * 0.9; size = Math.max(size, 36); r = Math.max(r, 30);
  icon("f-moth", cx + Math.cos(ph) * r, cy + Math.sin(ph * 1.3) * r * 0.45 - r * 0.6, size, a);
}
function ripple(cx, cy, t0, t, a = 1, color = BONE) {
  const u = (t - t0) / 0.9; if (u < 0 || u > 1) return;
  ring(cx, cy, 12 + u * 64, a * (1 - u) * 0.95, 2, color); ring(cx, cy, 6 + u * 34, a * (1 - u) * 0.7, 1.4, color);
}
// A ghost hand that travels to (tx, ty), presses at tp and leaves.
function ghostHand(tx, ty, tp, t, a = 1) {
  const inA = up(t, tp - 1.6, 1.2), outA = 1 - up(t, tp + 1.2, 1.0), v = inA * outA * a; if (v <= 0.004) return;
  const ox = lerp(tx + 160, tx, ease((t - (tp - 1.6)) / 1.4)), oy = lerp(ty + 140, ty, ease((t - (tp - 1.6)) / 1.4));
  const press = win(t, tp - 0.15, tp + 0.35, 0.15);
  glyph("hand", ox + 8, oy + 18 + press * 4, 64 - press * 6, v * 0.85, INK);
  ripple(tx, ty, tp, t, v);
}

// ---------- captions and section labels ----------
function caption(t, list) {
  let any = 0; for (const [a, b] of list) any = Math.max(any, win(t, a, b, 0.7)); if (any <= 0) return;
  const band = x.createLinearGradient(0, 900, 0, 1080); band.addColorStop(0, "rgba(0,0,0,0)"); band.addColorStop(0.45, "rgba(0,0,0,0.85)"); band.addColorStop(1, "rgba(0,0,0,0.9)");
  x.globalAlpha = any; x.fillStyle = band; x.fillRect(0, 900, 1920, 180); x.globalAlpha = 1;
  for (const [a, b, s] of list) { const v = win(t, a, b, 0.7); if (v > 0) say(s, 960, 1000, { size: 34, a: v, color: BONE }); }
}
function label(t, a0, a1, n, s) {
  const v = win(t, a0, a1, 1.0); if (v <= 0) return;
  say(n, 96, 96, { size: 18, a: v * 0.7, mono: true, color: DIM, align: "left", track: "3px" });
  say(s, 96, 136, { size: 30, a: v, align: "left" });
  line([[96, 156], [96 + 220 * up(a1 > 0 ? t : 0, a0 + 0.3, 1.2), 156]], v * 0.5, 1.2, DIM);
}
function tag(s, px, py, a, o = {}) { say(s, px, py, { size: o.size ?? 18, a: a * (o.alpha ?? 0.75), mono: true, color: o.color ?? DIM, align: o.align ?? "center", track: "2px" }); }
// Section openers: the number in mono, the name in serif, centred over a veiled wood.
function opener(t, a0, n, s, sub) {
  const v = win(t, a0, a0 + 5.2, 0.9); if (v <= 0) return;
  shade(v * 0.55);
  say(n, 960, 470, { size: 20, a: v * 0.7, mono: true, color: DIM, track: "4px" });
  say(s, 960, 548, { size: 60, a: v });
  if (sub) say(sub, 960, 606, { size: 28, a: v * 0.8, italic: true, color: INK });
}

// =============================================================================================
// 0. Open (0 to 30)
function sOpen(t) {
  ground(t, up(t, 1, 6));
  const oa = win(t, 7, 29, 2);
  owl(960, 400, 120, oa, t);
  moth(960, 400, oa * up(t, 10, 2), t, 90, 30);
  const v = win(t, 12, 28.6, 1.4);
  say("Wordless", 960, 590, { size: 84, a: v });
  say("A design system for onboarding and play in every Recluse app", 960, 650, { size: 30, a: v * 0.85, italic: true, color: INK });
  tag("RECLUSE STUDIO", 960, 720, up(t, 15, 1.5) * v);
}

// 1. Why (30 to 75)
function sWhy(t) {
  ground(t, 0.8);
  caption(t, [[31.5, 38.5, "Every Recluse app teaches its player without a single word."],
    [39.5, 46.5, "Our first builds opened onto everything at once. Nobody knew where to start."],
    [47.5, 55.5, "The answer is a system, not a screen: one way to teach, in every app."],
    [56.5, 66.5, "Three parts: a language, one shared kit, and a test every build must pass."],
    [67.5, 74.2, "First, the language."]]);
  // Everything at once against one thing at a time.
  const a = win(t, 38.5, 55.8, 1.2);
  if (a > 0) {
    rr(380, 210, 360, 600, 34, a, 1.6, "#050506"); rr(1180, 210, 360, 600, 34, a, 1.6, "#050506");
    const many = ["lens", "door", "undo", "restart", "levels", "pouch", "bubble", "eye", "sound", "still", "file", "box"];
    for (let k = 0; k < 24; k++) {
      const jx = Math.sin(t * (0.7 + rnd(k) * 0.9) + k) * 5, jy = Math.cos(t * (0.6 + rnd(k + 9)) + k) * 5;
      glyph(many[k % many.length], 430 + (k % 4) * 86 + jx, 270 + Math.floor(k / 4) * 88 + jy, 40, a * (0.55 + 0.3 * rnd(k + 3)), INK);
    }
    tag("EVERYTHING AT ONCE", 560, 860, a);
    const one = up(t, 47.5, 1.5);
    glyph("lens", 1360, 510, 72, a * (0.4 + 0.6 * one));
    moth(1360, 510, a * one, t, 40, 28);
    tag("ONE THING AT A TIME", 1360, 860, a * one);
  }
  // The three parts.
  const b = win(t, 56.2, 74.5, 1.2);
  if (b > 0) {
    const parts = [["bubble", "a language"], ["box", "one shared kit"], ["check", "one test"]];
    parts.forEach(([g, s], k) => {
      const v = b * up(t, 57 + k * 1.8, 1.0), cx = 560 + k * 400, hot = k === 0 ? up(t, 67.5, 1) : 0;
      rr(cx - 150, 360, 300, 260, 22, v, 1.6, "#060607", hot > 0 ? BONE : INK);
      if (g === "check") icon("i-check", cx, 470, 76, v); else glyph(g, cx, 470, 76, v);
      say(s, cx, 580, { size: 28, a: v, color: INK });
      if (k === 0) moth(cx, 470, v * hot, t, 70, 28);
    });
  }
}

// 2. The child's budget (75 to 126)
function sBudget(t) {
  ground(t, 0.55);
  opener(t, 75.5, "PART 1", "The child's budget", "how much a ten-year-old can hold");
  label(t, 81, 125.4, "PART 1", "The child's budget");
  caption(t, [[81.5, 89.5, "A ten-year-old holds about two new things at once. Never ask for three."],
    [90.5, 99, "One new element per lesson, with nothing else new beside it."],
    [100, 110, "Each one is used two or three times, unaided, before the next appears."],
    [111, 125.2, "Each app has eight symbols at most, met one at a time."]]);
  // Two slots of attention; a third is refused.
  const a = win(t, 81.5, 99.5, 1.0);
  if (a > 0) {
    for (let k = 0; k < 3; k++) {
      const v = a * up(t, 82.5 + k * 1.6, 0.8), cx = 300 + k * 190;
      rr(cx - 70, 380, 140, 140, 20, v, 1.6, "#060607", k < 2 ? BONE : FAINT, k < 2 ? null : [6, 8]);
      if (k < 2) glyph(["lens", "door"][k], cx, 450, 64, v);
      else { glyph("restart", cx, 450, 64, v * 0.35, DIM); icon("i-x", cx + 56, 396, 30, v * up(t, 86.5, 0.6)); }
    }
    tag("NEW THINGS ON SCREEN: TWO AT MOST", 490, 580, a);
  }
  // A stair of lessons: one new glyph per step.
  const b = win(t, 99.8, 125.4, 1.2);
  if (b > 0) {
    const steps = ["lens", "lens", "door", "undo", "bubble", "restart", "levels", "pouch"];
    steps.forEach((g, k) => {
      const v = b * up(t, 101 + k * (k < 3 ? 2.6 : 1.6), 0.8), px = 150 + k * 92, py = 760 - k * 58;
      line([[px - 40, py + 34], [px + 52, py + 34], [px + 52, py - 24]], v * 0.5, 1.4, DIM);
      glyph(g, px + 6, py, 44, v);
      if (k < 3) for (let c = 0; c < 3; c++) icon("i-check", px - 18 + c * 22, py + 56, 18, v * up(t, 102 + k * 2.6 + c * 0.6, 0.4) * 0.8);
    });
    const nextK = clamp(Math.floor((t - 101) / 2.2), 0, 7);
    moth(150 + nextK * 92 + 6, 760 - nextK * 58, b * 0.9, t, 30, 24);
    tag("ONE NEW ELEMENT PER LESSON", 470, 860, b);
  }
  // Dimloom shows it: one lens, then three, then the three-by-three.
  const pv = win(t, 88.5, 125.4, 1.2);
  if (pv > 0) {
    const lt = t - 88.5;
    if (lt < 8) phone("dimloom-03-first-lens", lt, 1400, 500, pv);
    else if (lt < 17) phone("dimloom-04-grow", lt - 8, 1400, 500, pv);
    else phone("dimloom-05-lessons-3x3", lt - 17, 1400, 500, pv);
    tag("DIMLOOM", 1400, 868, pv);
  }
}

// 3. The first minute (126 to 186)
const FIRST = [["THRESHOLD", 132], ["ESTABLISH", 143], ["GOAL", 154], ["FIRST CONTROL", 165], ["REST AND THE DOOR", 176]];
function sFirst(t) {
  ground(t, 0.5);
  opener(t, 126.5, "PART 2", "The first minute", "five beats, the same in every game");
  label(t, 132, 185.4, "PART 2", "The first minute");
  caption(t, [[132.5, 142, "Threshold. The app opens on its own world, already playable, and waits."],
    [143.5, 153, "Establish. One slow camera move shows where you are. Four seconds at most."],
    [154.5, 164, "Goal. A picture in a thought bubble shows what done looks like."],
    [165.5, 175, "First control. Exactly one thing to touch, and the first touch cannot fail."],
    [176.5, 185.2, "Rest. The scene settles; only then does the door to help and settings rise."]]);
  // The strip of five beats along the left.
  const s = win(t, 131.6, 185.6, 1.0);
  if (s > 0) FIRST.forEach(([n, at], k) => {
    const on = win(t, at, at + 11, 0.6), py = 260 + k * 110;
    dot(150, py, 6, s * (0.35 + 0.65 * on)); if (k < 4) line([[150, py + 14], [150, py + 96]], s * 0.35, 1.2, DIM, [2, 8]);
    say(`G${k + 1}`, 190, py + 7, { size: 18, a: s * (0.5 + 0.5 * on), mono: true, color: on > 0.5 ? BONE : DIM, align: "left" });
    say(n.toLowerCase(), 240, py + 9, { size: 28, a: s * (0.45 + 0.55 * on), color: on > 0.5 ? BONE : DIM, align: "left" });
    if (on > 0.5) moth(150, py, s * on, t, 22, 22);
  });
  // G1: two titles waiting, untouched.
  const g1 = win(t, 132, 143, 0.8);
  phone("dimloom-01-title", t - 132, 1000, 500, g1); phone("wellroads-01-title", t - 132, 1500, 500, g1);
  tag("DIMLOOM", 1000, 868, g1); tag("WELLROADS", 1500, 868, g1);
  // G2: the establishing glide.
  const g2 = win(t, 143, 154, 0.8); phone("reedpost-02-opening-glide", t - 143 + 0.6, 1250, 500, g2); tag("REEDPOST", 1250, 868, g2);
  // G3: goals in thought bubbles.
  const g3 = win(t, 154, 165, 0.8);
  phone("dimloom-02-opening", t - 154 + 1.5, 1000, 500, g3); phone("wellroads-02-opening", t - 154 + 0.5, 1500, 500, g3);
  tag("DIMLOOM", 1000, 868, g3); tag("WELLROADS", 1500, 868, g3);
  // G4: the one lit lens.
  const g4 = win(t, 165, 176, 0.8); phone("dimloom-03-first-lens", t - 165, 1250, 500, g4); tag("DIMLOOM", 1250, 868, g4);
  // G5: the door rises.
  const g5 = win(t, 176, 185.6, 0.8); phone("wiretinker-03-lesson1-first-light", t - 176, 1250, 500, g5); tag("WIRETINKER", 1250, 868, g5);
  if (g5 > 0) { glyph("door", 1620, 260, 56, g5 * up(t, 181, 0.8)); line([[1588, 262], [1460, 262]], g5 * up(t, 181.4, 0.8) * 0.5, 1.2, DIM, [2, 8]); }
}

// 4. Controls arrive when needed (186 to 234)
function bar(cx, cy, items, a, t, revealAt) {
  const n = items.length, w = Math.max(120, 30 + n * 84);
  rr(cx - w / 2, cy - 40, w, 80, 20, a, 1.6, "#060607");
  items.forEach((g, k) => { const v = a * up(t, revealAt[k], 0.8); glyph(g, cx - (n - 1) * 42 + k * 84, cy + (1 - v) * 10, 44, v); });
}
function sControls(t) {
  ground(t, 0.5);
  opener(t, 186.5, "PART 3", "Controls arrive when needed", "the bar grows as the player learns");
  label(t, 192, 233.4, "PART 3", "Controls arrive when needed");
  caption(t, [[192.5, 199.5, "A control the player cannot use yet is not on screen."],
    [200.5, 209.5, "The bar starts empty and grows. Here the pouch arrives with the first thing picked up."],
    [213.5, 222, "On the Mac it is the same: undo and save rise only after the first box is drawn."],
    [223, 233.2, "Anything you can touch differs from the background by one feature. Decoration never borrows it."]]);
  // The growing bar, drawn.
  const a = win(t, 192.3, 212.5, 1.0);
  if (a > 0) {
    const n = 1 + Math.floor(clamp((t - 193) / 3.2, 0, 3)), items = ["pouch", "undo", "restart", "levels"].slice(0, n);
    bar(470, 520, items, a, t, [193, 196.2, 199.4, 202.6]);
    tag("LESSON " + n, 470, 620, a);
    moth(470 - (n - 1) * 42 + (n - 1) * 84, 520, a, t, 30, 22);
  }
  const p = win(t, 192.3, 212.5, 1.0); phone("wellroads-03-lesson-walk-pick", t - 192.3, 1300, 500, p); tag("WELLROADS", 1300, 868, p);
  const m = win(t, 212.8, 222.6, 1.0); macWin("veilmote-05-first-box", t - 212.8, 960, 470, m); tag("VEILMOTE", 960, 820, m);
  // One salient feature: touchable things wear the copper rim; decoration never does.
  const c = win(t, 222.8, 233.6, 1.0);
  if (c > 0) {
    for (let k = 0; k < 5; k++) {
      const cx = 520 + k * 220, live = k === 1 || k === 3;
      glyph(live ? "lens" : ["eye", "lens", "still", "lens", "file"][k], cx, 470, 80, c * (live ? 1 : 0.35), live ? BONE : DIM);
      if (live) ring(cx, 470, 54, c * 0.9, 2.2, COPPER);
    }
    moth(740, 470, c, t, 60, 24);
    tag("TOUCHABLE: ONE FEATURE, USED ONLY FOR THIS", 960, 640, c);
  }
}

// 5. Every touch answered (234 to 288)
function sFeedback(t) {
  ground(t, 0.5);
  opener(t, 234.5, "PART 4", "Every touch is answered", "and nothing is ever lost");
  label(t, 240, 287.4, "PART 4", "Every touch is answered");
  caption(t, [[240.5, 247.5, "Every touch gets a visible and audible answer, wrong touches included."],
    [248.5, 259, "A wrong try is plainly, harmlessly wrong. The stone sinks, and undo arrives to take it back."],
    [260, 272, "Try, see the result, swap, try again. Nothing is lost."],
    [273, 287.2, "No fail screens, no timers, no scores as judgement. Undo and restart are pictures, and they are free."]]);
  // Touches anywhere, all answered.
  const a = win(t, 240.3, 248.2, 0.9);
  if (a > 0) {
    const spots = [[520, 380], [820, 560], [1180, 420], [1460, 600], [700, 700], [1300, 300]];
    spots.forEach(([sx, sy], k) => glyph(["lens", "pouch", "door", "lens", "bubble", "eye"][k], sx, sy, 56, a * 0.5, k === 5 ? DIM : INK));
    spots.forEach(([sx, sy], k) => { const tp = 241 + k * 0.55 + Math.floor((t - 241 - k * 0.55) / 3.3) * 3.3; glyph("hand", sx + 14, sy + 30, 52, a * win(t, tp - 0.6, tp + 0.7, 0.3) * 0.8, INK); ripple(sx, sy, tp, t, a, k % 2 ? COPPER : BONE); glyph("sound", sx + 60, sy - 40, 26, a * win(t, tp, tp + 0.8, 0.2) * 0.6, DIM); });
  }
  const w = win(t, 248.3, 259.6, 0.9); phone("wellroads-04-lesson-slab", t - 248.3, 1300, 500, w); tag("WELLROADS", 1300, 868, w);
  if (w > 0) { glyph("undo", 560, 480, 96, w * up(t, 252.5, 1)); tag("UNDO ARRIVES WHEN IT IS NEEDED", 560, 600, w * up(t, 252.5, 1)); }
  const s = win(t, 259.8, 272.6, 0.9); phone("wiretinker-06-lesson6-case-strip", t - 259.8, 1300, 500, s); tag("WIRETINKER", 1300, 868, s);
  if (s > 0) { icon("i-x", 500, 440, 56, s * win(t, 261, 266, 0.6)); icon("i-check", 620, 440, 56, s * up(t, 266.5, 0.6)); tag("TRY, SWAP, TRY AGAIN", 560, 540, s); }
  // A drawn wrong try: a piece goes to the wrong socket, bounces home with a small puff.
  const d = win(t, 272.8, 287.6, 1.0);
  if (d > 0) {
    const cyc = (t - 273) % 7, sx = 560, sy = 520, wx = 960, gx = 1360;
    rr(wx - 60, sy - 60, 120, 120, 18, d * 0.7, 1.4, null, DIM, [6, 8]); rr(gx - 60, sy - 60, 120, 120, 18, d, 1.6, null, BONE, [6, 8]);
    let px = sx, py = sy;
    if (cyc < 1.4) { px = lerp(sx, wx, ease(cyc / 1.4)); py = sy - Math.sin(Math.PI * cyc / 1.4) * 80; }
    else if (cyc < 2.2) { const u = (cyc - 1.4) / 0.8; px = lerp(wx, sx, ease(u)); py = sy - Math.sin(Math.PI * u) * 50; }
    else if (cyc < 3.6) px = sx;
    else if (cyc < 5.2) { const u = (cyc - 3.6) / 1.6; px = lerp(sx, gx, ease(u)); py = sy - Math.sin(Math.PI * u) * 90; }
    else px = gx;
    glyph("lens", px, py, 64, d);
    icon("i-smoke", wx, sy - 20, 46, d * win(cyc, 1.3, 2.1, 0.25));
    if (cyc > 5.2) { ring(gx, sy, 50, d * win(cyc, 5.2, 7, 0.4), 2.2, COPPER); }
    glyph("undo", 760, 760, 52, d * 0.85); glyph("restart", 1160, 760, 52, d * 0.85);
    tag("DRAWN EXAMPLE: A WRONG TRY BOUNCES HOME", 960, 660, d * 0.9);
  }
}

// 6. The hint ladder (288 to 351)
const RUNGS = [["0", "nothing"], ["1", "a pulse on the next thing"], ["2", "the room dims; the goal returns"], ["3", "a ghost hand shows the move"]];
function sHints(t) {
  ground(t, 0.5);
  opener(t, 288.5, "PART 5", "The hint ladder", "help climbs one rung at a time");
  label(t, 294, 350.4, "PART 5", "The hint ladder");
  caption(t, [[294.5, 301, "When a player is stuck, help climbs one rung at a time, and only as far as needed."],
    [301.5, 311.5, "After ten quiet seconds, or three wrong tries: one pulse on the next thing to touch."],
    [312.5, 322.5, "Eight seconds later the room dims around it, and the goal picture returns."],
    [323.5, 333.5, "Eight more, and a ghost hand does the move in the player's own view, then hands back."],
    [334.5, 342.5, "Any touch stops the ladder. Hints are silent: no sound ever calls an idle player."],
    [343.5, 350.2, "After two unaided uses a skill retires, and its hints never come back."]]);
  const L = win(t, 294.2, 343.2, 1.0);
  if (L > 0) {
    line([[180, 230], [180, 800]], L * 0.6, 1.6, INK); line([[720, 230], [720, 800]], L * 0.6, 1.6, INK);
    const lvl = t < 301.5 ? 0 : t < 312.5 ? 1 : t < 323.5 ? 2 : 3;
    RUNGS.forEach(([n, s], k) => {
      const py = 760 - k * 160, on = k === lvl ? 1 : k < lvl ? 0.55 : 0.3;
      line([[180, py], [720, py]], L * on, k === lvl ? 2.4 : 1.4, k === lvl ? BONE : DIM);
      say(n, 210, py - 18, { size: 22, a: L * on, mono: true, color: k === lvl ? BONE : DIM, align: "left" });
      say(s, 250, py - 16, { size: 26, a: L * on, color: k === lvl ? BONE : DIM, align: "left" });
    });
    const times = ["", "10 s or 3 wrong", "+ 8 s", "+ 8 s"];
    times.forEach((s, k) => s && tag(s, 750, 760 - k * 160 - 16, L * (k <= lvl ? 0.9 : 0.4), { align: "left" }));
    moth(660, 760 - lvl * 160 - 30, L, t, 30, 22);
  }
  const h = win(t, 299, 334.2, 1.0);
  if (h > 0) {
    // The recorded ladder replays from the step each rung describes.
    const lt = t < 301.5 ? 0 : t < 312.5 ? t - 301.5 : t < 323.5 ? t - 312.5 + 3.5 : t - 323.5 + 6;
    phone("dimloom-11-hint", lt, 1400, 500, h); tag("DIMLOOM: THE LADDER ON A PLATE", 1400, 868, h);
  }
  const v = win(t, 334, 350.6, 1.0); macWin("veilmote-04-sample-ghost-pointer", t - 334 + 2.5, 1180, 480, v, 0.75); tag("VEILMOTE: THE GHOST POINTER", 1180, 790, v);
  if (v > 0) {
    glyph("hush", 360, 460, 80, v * win(t, 334, 343.5, 0.8));
    const r = win(t, 343, 350.6, 0.8);
    for (let k = 0; k < 2; k++) icon("i-check", 300 + k * 60, 600, 40, r * up(t, 344 + k * 1.2, 0.5));
    icon("i-zzz", 470, 580, 46, r * up(t, 346.5, 0.8));
  }
}

// 7. Levels that teach (351 to 399)
function sTeach(t) {
  ground(t, 0.5);
  opener(t, 351.5, "PART 6", "Levels that teach", "the lesson is the level");
  label(t, 357, 398.4, "PART 6", "Levels that teach");
  caption(t, [[357.5, 365.5, "Every teaching level is unsolvable without its idea, and every shortcut around it is closed."],
    [366.5, 375, "Observe before build: see the machine work, then make one."],
    [376, 386, "Light or motion marks the first object. Everything else stays away until the lesson lands."],
    [387, 398.2, "Tap and drag only. One gesture, one meaning, everywhere."]]);
  const a = win(t, 357.2, 366.2, 0.9); phone("wiretinker-05-lesson5-not-gate", t - 357.2, 1300, 500, a); tag("WIRETINKER: ONLY THE NOT GATE LIGHTS IT", 1300, 868, a);
  if (a > 0) { rr(380, 400, 180, 120, 16, a, 1.6, null, BONE, [6, 8]); say("?", 470, 478, { size: 54, a: a * 0.7, color: DIM }); glyph("lens", 470, 640, 48, a * 0.0); tag("THE GAP ONLY ONE IDEA FILLS", 470, 580, a); }
  const b = win(t, 366.2, 375.6, 0.9); phone("wiretinker-04-lesson4-plug-drag", t - 366.2, 1300, 500, b); tag("WIRETINKER", 1300, 868, b);
  if (b > 0) { glyph("eye", 400, 470, 80, b); say("then", 520, 482, { size: 28, a: b * up(t, 368.5, 0.6), italic: true, color: INK }); glyph("hand", 640, 470, 80, b * up(t, 369.5, 0.6)); }
  const c = win(t, 375.6, 386.4, 0.9); phone("reedpost-03-board-and-sail", t - 375.6, 1300, 500, c); tag("REEDPOST", 1300, 868, c);
  if (c > 0) { icon("h-boathouse", 470, 470, 110, c); moth(470, 470, c, t, 60, 26); for (let k = 0; k < 4; k++) icon("w-" + ["fir", "stone", "mound", "log"][k], 300 + k * 110, 640, 40, c * 0.15); }
  const d = win(t, 386.2, 398.6, 0.9);
  if (d > 0) {
    const tp = 388 + ((t - 388) % 5);
    glyph("lens", 640, 480, 70, d); ghostHand(640, 480, 388 + Math.floor((t - 388) / 5) * 5 + 1.8, t, d);
    const u = clamp(((t - 388) % 5 - 1) / 2.4); const gx = lerp(1060, 1360, ease(u));
    rr(1300, 420, 120, 120, 18, d, 1.6, null, BONE, [6, 8]); glyph("pouch", gx, 480, 64, d); glyph("hand", gx + 16, 512, 56, d * win((t - 388) % 5, 0.6, 3.8, 0.4) * 0.85, INK);
    tag("TAP", 640, 620, d); tag("DRAG", 1200, 620, d);
    glyph("hand", 960, 780, 40, d * 0.3, DIM); tag("NO LONG-PRESS, NO DOUBLE-TAP, NO PINCH", 960, 850, d);
  }
}

// 8. Stories without words (399 to 450)
function sStory(t) {
  ground(t, 0.5);
  opener(t, 399.5, "PART 7", "Stories without words", "goals as pictures, choices as trials");
  label(t, 405, 449.4, "PART 7", "Stories without words");
  caption(t, [[405.5, 414.5, "In story games the goal lives in a character's thought bubble."],
    [415.5, 425.5, "Hold an item over its place and the result shows as a trial. Let go to commit."],
    [426.5, 436.5, "Cause and effect sit side by side. Characters and colours never change between scenes."],
    [437.5, 449.2, "Every solved beat ends on a still, saved, resting frame. The next starts on the player's touch."]]);
  const a = win(t, 405.2, 415.4, 0.9); phone("wellroads-02-opening", t - 405.2 + 2, 1300, 500, a); tag("WELLROADS", 1300, 868, a);
  if (a > 0) { glyph("bubble", 520, 430, 150, a); icon("i-place-house", 520, 420, 52, a * up(t, 407, 1)); icon("i-owl", 400, 600, 64, a * 0.9); }
  const b = win(t, 415.4, 426.4, 0.9); phone("reedpost-06-stair-drag-found", t - 415.4, 1300, 500, b); tag("REEDPOST", 1300, 868, b);
  if (b > 0) {
    const u = clamp((t - 416.5) / 3), hold = win(t, 419.5, 423, 0.4);
    rr(560, 430, 140, 140, 18, b, 1.6, null, BONE, [6, 8]);
    glyph("pouch", lerp(300, 630, ease(u)), 500, 60, b);
    rr(560, 430, 140, 140, 18, b * hold * 0.8, 2.2, null, COPPER, [3, 6]);
    tag(t < 423 ? "HELD: THE TRIAL SHOWS" : "LET GO: COMMITTED", 630, 640, b);
    if (t > 423) icon("i-check", 700, 430, 36, b * up(t, 423, 0.5));
  }
  const c = win(t, 426.4, 437.4, 0.9); phone("wellroads-06-roads-choose", t - 426.4, 1300, 500, c); tag("WELLROADS: EACH ROAD TRIED BEFORE IT IS TAKEN", 1300, 868, c);
  if (c > 0) { icon("i-place-path", 420, 480, 70, c); say("→", 520, 494, { size: 40, a: c * 0.7, color: DIM }); icon("i-place-house", 620, 480, 70, c * up(t, 428, 0.8)); }
  const d = win(t, 437.4, 449.6, 0.9); phone("wellroads-07-waystone-pool", t - 437.4, 1300, 500, d); tag("WELLROADS: A RESTING FRAME", 1300, 868, d);
  if (d > 0) { glyph("still", 520, 470, 80, d); icon("i-check", 620, 470, 44, d * 0.8); moth(520, 470, d * 0.0, t); }
}

// 9. Calm (450 to 501)
function sCalm(t) {
  ground(t, 0.45);
  opener(t, 450.5, "PART 8", "Calm", "a refuge, not a demand");
  label(t, 456, 500.4, "PART 8", "Calm");
  caption(t, [[456.5, 466, "Motion means one thing: this is next. Nothing pulses forever; nothing decorates the edges."],
    [467, 477, "The world breathes slowly. Moods change over minutes, never in a flash."],
    [478, 488, "Darkness frames a refuge, never a threat. No chase, no death, no countdown."],
    [489, 500.2, "With Reduce Motion or the still control on, the world holds still, and every lesson still works."]]);
  const one = win(t, 456.2, 488.6, 1.2);
  phone("dimloom-09-night-still", t - 456.2, 560, 500, one * 0.95); phone("reedpost-12-mood-water-moon-mist", t - 456.2, 960, 500, one * 0.95); phone("wiretinker-09-mood-change-small-hours", t - 456.2, 1360, 500, one * 0.95);
  tag("DIMLOOM", 560, 868, one); tag("REEDPOST", 960, 868, one); tag("WIRETINKER", 1360, 868, one);
  const st = win(t, 488.4, 500.6, 1.0);
  if (st > 0) {
    phone("wellroads-07-waystone-pool", 0, 1300, 500, st);
    rr(380, 420, 260, 100, 22, st, 1.6, "#060607"); glyph("still", 450, 470, 54, st); glyph("eye", 570, 470, 54, st * 0.45, DIM);
    tag("ONE STILL CONTROL, OUTSIDE THE PLAY BAR", 510, 600, st);
  }
}

// 10. The Mac (501 to 540)
function sMac(t) {
  ground(t, 0.5);
  opener(t, 501.5, "PART 9", "The same language on the Mac", "Veilmote");
  label(t, 507, 539.4, "PART 9", "The same language on the Mac");
  caption(t, [[507.5, 516.5, "On the Mac, the empty window is the orientation: a drop target, a sample, one way to begin."],
    [517.5, 527.5, "Left alone, the same ladder climbs: corners pulse, the rest dims, the goal appears."],
    [528.5, 539.2, "Once you have done it yourself twice, the hints go quiet for good."]]);
  const a = win(t, 507.2, 517.4, 1.0); macWin("veilmote-01-empty-window-lamp", t - 507.2, 960, 480, a);
  const b = win(t, 517.4, 528.4, 1.0); macWin("veilmote-02-empty-hint-ladder", t - 517.4, 960, 480, b);
  const c = win(t, 528.4, 539.6, 1.0); macWin("veilmote-16-graduated-empty", t - 528.4, 960, 480, c);
  tag("VEILMOTE", 960, 790, Math.max(a, b, c));
}

// 11. One system (540 to 579)
function sSystem(t) {
  ground(t, 0.5);
  opener(t, 540.3, "PART 10", "One system, every app", "a lesson file, a shared kit, a test");
  label(t, 545.5, 578.4, "PART 10", "One system, every app");
  caption(t, [[546, 553.5, "Each app supplies a lesson file: its symbols, its lessons in order, its targets and goals."],
    [554.5, 563.5, "One shared kit plays the first minute, the hint ladder, the bar and the door, the same way everywhere."],
    [564.5, 578.2, "A test checks every build: one action, two new things at most, every touch answered. A failing build does not ship."]]);
  const v = win(t, 545.8, 578.6, 1.0); if (v <= 0) return;
  // Lesson file
  const fA = v * up(t, 546.2, 0.8);
  rr(160, 300, 330, 420, 18, fA, 1.6, "#060607");
  tag("LESSONS", 325, 345, fA, { color: INK });
  ["lens", "lens", "door", "undo", "bubble", "restart"].forEach((g, k) => { glyph(g, 210, 400 + k * 52, 30, fA * up(t, 547 + k * 0.5, 0.4)); line([[245, 400 + k * 52], [430 - (k % 3) * 40, 400 + k * 52]], fA * up(t, 547 + k * 0.5, 0.4) * 0.6, 3, DIM); });
  tag("SYMBOLS: 8 AT MOST", 325, 700, fA);
  // Kit
  const kA = v * up(t, 554.6, 0.8);
  line([[500, 510], [640, 510]], kA * 0.7, 1.4, BONE, [0.1, 12]);
  rr(650, 260, 500, 500, 22, kA, 1.6, "#060607");
  tag("SHARED KIT", 900, 305, kA, { color: INK });
  [["bubble", "first minute"], ["hand", "hint ladder"], ["levels", "growing bar"], ["door", "the door"], ["sound", "tap answer"], ["still", "still and motion"]].forEach(([g, s], k) => {
    const cx = 760 + (k % 2) * 250, cy = 380 + Math.floor(k / 2) * 120, a = kA * up(t, 555.2 + k * 0.6, 0.5);
    glyph(g, cx - 50, cy, 40, a); say(s, cx - 20, cy + 9, { size: 24, a, color: INK, align: "left" });
  });
  // Apps
  const aA = v * up(t, 559, 0.8);
  line([[1160, 510], [1280, 510]], aA * 0.7, 1.4, BONE, [0.1, 12]);
  ["phone", "phone", "phone", "phone", "mac"].forEach((g, k) => glyph(g, 1330 + (k % 3) * 0, 330 + k * 90, 56, aA * up(t, 559.4 + k * 0.4, 0.4)));
  ["DIMLOOM", "WIRETINKER", "WELLROADS", "REEDPOST", "VEILMOTE"].forEach((s, k) => tag(s, 1380, 337 + k * 90, aA * up(t, 559.4 + k * 0.4, 0.4), { align: "left", size: 16 }));
  // The test gate
  const gA = v * up(t, 564.8, 0.8);
  line([[1560, 510], [1640, 510]], gA * 0.7, 1.4, BONE, [0.1, 12]);
  rr(1650, 430, 150, 160, 18, gA, 1.6, "#060607");
  const pass = up(t, 568, 0.6);
  icon("i-check", 1725, 490, 60, gA * pass); tag("TEST", 1725, 570, gA, { color: INK });
  icon("i-flag", 1725, 690, 54, gA * up(t, 571, 0.8)); tag("RELEASE", 1725, 760, gA * up(t, 571, 0.8));
  moth(1725, 490, gA * (1 - up(t, 571, 0.8)), t, 40, 22);
}

// 12. Close (579 to 600)
function sClose(t) {
  ground(t, 1 - up(t, 594, 4));
  const v = win(t, 580, 597, 1.6);
  owl(960, 420, 110, v, t); moth(960, 420, v, t, 80, 28);
  say("One thing at a time.", 960, 600, { size: 58, a: v });
  tag("RECLUSE STUDIO", 960, 670, v * up(t, 584, 1.5));
  shade(up(t, 597, 2.5));
}

// ---------- the reel ----------
const SECTIONS = [[0, 30, sOpen], [30, 75, sWhy], [75, 126, sBudget], [126, 186, sFirst], [186, 234, sControls], [234, 288, sFeedback],
  [288, 351, sHints], [351, 399, sTeach], [399, 450, sStory], [450, 501, sCalm], [501, 540, sMac], [540, 579, sSystem], [579, 600.01, sClose]];
function render(t) {
  t = clamp(t, 0, LENGTH - 1 / FPS); x.setTransform(1, 0, 0, 1, 0, 0);
  const s = SECTIONS.find(([a, b]) => t >= a && t < b) || SECTIONS[SECTIONS.length - 1];
  s[2](t);
  // A soft dip at each section boundary, never to full black.
  if (s[0] > 0) shade(0.6 * (1 - up(t, s[0], 0.7)));
  if (s[1] < LENGTH) shade(0.6 * up(t, s[1] - 0.7, 0.7));
}
async function loadAll(obj) { await Promise.all(Object.entries(obj).map(([k, u]) => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { img[k] = im; r(); }; im.src = u; }))); }
// For capture: draw once to learn which footage frames this moment needs, load them, draw again.
window.seek = async function (t) {
  need.clear(); render(t);
  if (need.size) { await Promise.all([...need].map(load)); need.clear(); render(t); }
  return need.size === 0;
};
function fit() { const s = capture ? 1 : Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; stage.style.left = (capture ? 0 : (innerWidth - 1920 * s) / 2) + "px"; stage.style.top = (capture ? 0 : (innerHeight - 1080 * s) / 2) + "px"; }
(async () => {
  MANIFEST = await (await fetch(FOOT + "manifest.json")).json();
  await loadAll(wanted); grow(); fit();
  let t = +params.get("t") || 0; await window.seek(t); window.READY = true;
  if (capture) return;
  addEventListener("resize", fit);
  let playing = true, last = performance.now();
  addEventListener("keydown", e => { if (e.key === " ") playing = !playing; if (e.key === "ArrowRight") t += 5; if (e.key === "ArrowLeft") t = Math.max(0, t - 5); });
  (function tick(now) { if (playing) t += (now - last) / 1000; last = now; if (t > LENGTH) t = 0; need.clear(); render(t); for (const u of need) load(u); requestAnimationFrame(tick); })(last);
})();
