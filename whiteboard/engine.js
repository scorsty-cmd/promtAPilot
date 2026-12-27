// Whiteboard engine v10 (v10 = average-american video: O() painted objects/actors with occlusion + live poses, gradient marker fills, attention camera)
// Whiteboard engine v9 (v9 = minimalist-money video: hud() screen-space overlay, anim.blur, anim.sx (stretch/shrink a bar), every() repeating motion)
// Whiteboard engine v8 (v8 = market-crash video: shake(), alarm() red flash, dolly pans (opt.dip), count.colf colour-by-value)
// Whiteboard engine v7 (v7 = ETF video: ride(), counters tied to a drawn curve, camera follow)
// Whiteboard engine v5 — every frame is a pure function of t.
export const W = 1920, H = 1080;
export const INK = '#1D2129', RED = '#D8392C', GRN = '#1E9650', BLU = '#2B67B0', GLD = '#E09A12', GRY = '#8A9099';
export const LRED = '#F8CEC8', LGRN = '#C9EDD3', LBLU = '#D1E3F6', LGLD = '#FBE5AC', LGRY = '#E6E8EC';
export const FONT = '"Shantell Sans"';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const smooth = p => p * p * (3 - 2 * p);
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let SEED = 7;
const rnd = mulberry32(1234);

function resample(pts, step = 6) {
  if (pts.length < 2) return pts.slice();
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = dist(a, b), n = Math.max(1, Math.ceil(L / step));
    for (let k = 1; k <= n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  }
  return out;
}
function wobble(pts, amp) {
  const ph = [rnd(), rnd(), rnd(), rnd()].map(v => v * 6.283); let s = 0;
  return pts.map((p, i) => {
    if (i) s += dist(pts[i - 1], p);
    const n = Math.sin(s * .011 + ph[0]) * .6 + Math.sin(s * .029 + ph[1]) * .4;
    const m = Math.sin(s * .015 + ph[2]) * .6 + Math.sin(s * .041 + ph[3]) * .4;
    return [p[0] + n * amp, p[1] + m * amp];
  });
}
function prepPath(raw, amp) {
  const pts = amp ? wobble(resample(raw), amp) : resample(raw);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  const p2 = new Path2D(); p2.moveTo(...pts[0]); for (const q of pts) p2.lineTo(...q);
  return { pts, cum, len: cum[cum.length - 1], p2 };
}
function pointAt(P, d) { // point at distance d along prepared path
  const c = P.cum; if (d <= 0) return P.pts[0]; if (d >= P.len) return P.pts[P.pts.length - 1];
  let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] < d) lo = m; else hi = m; }
  const f = (d - c[lo]) / (c[hi] - c[lo] || 1); return [lerp(P.pts[lo][0], P.pts[hi][0], f), lerp(P.pts[lo][1], P.pts[hi][1], f)];
}
function idxAt(P, d) { let lo = 0, hi = P.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] < d) lo = m; else hi = m; } return lo; }

// ---------------- scene model ----------------
export const boards = [], items = [], moves = [], sfx = [], frees = [];
let cur = null, lastEnd = 0;
export function board(pos, trans, t, opt = {}) {
  const b = { id: boards.length, pos, trans, t, items: [], hideAt: Infinity, ...opt };
  if (cur) {
    if (trans === 'erase') { cur.eraseAt = t; cur.eraseDur = opt.eraseDur || 1.0; cur.hideAt = t + cur.eraseDur; b.start = t + cur.eraseDur; sfx.push({ k: 'erase', t, d: cur.eraseDur }); }
    else { moves.push({ t0: t, t1: t + (opt.panDur || .95), from: cur.pos, to: pos, dip: opt.dip ?? .1 }); b.start = t + .55; sfx.push({ k: 'whoosh', t }); for (const ob of boards) if (ob.hideAt === Infinity && ob !== cur) ob.hideAt = t + 1; }
  } else b.start = t;
  boards.push(b); cur = b; lastEnd = Math.max(lastEnd, b.start); return b;
}
function place(it, at) {
  it.board = cur; it.at = at;
  it.minT = cur.start; it.at0 = at; it.g = it.gap ?? .03; it.dur0 = it.dur;
  (it.free ? frees : items).push(it); cur.items.push(it); return it;
}
// strokes: paths = array of point arrays (board-local)
export function S(at, paths, o = {}) {
  const amp = o.amp ?? 1.6;
  const P = (o.frames ? o.frames[0] : paths).map(r => prepPath(r, amp));
  const frames = o.frames ? o.frames.map(f => f.map(r => prepPath(r, amp))) : null;
  const segs = []; let a = 0;
  P.forEach((pp, k) => {
    if (k) { const air = dist(P[k - 1].pts[P[k - 1].pts.length - 1], pp.pts[0]) * .3; segs.push({ air: true, k, a0: a, a1: a + air }); a += air; }
    segs.push({ air: false, k, a0: a, a1: a + pp.len }); a += pp.len;
  });
  const speed = (o.speed || 1500) * 1.7;
  const dur = o.dur ?? clamp(a / speed, .25, 3.2);
  return place({ kind: 's', P, frames, segs, total: a, dur, col: o.col || INK, w: o.w || 6, layer: o.layer ?? 1, anim: o.anim, name: o.name, gap: o.gap, dash: o.dash, alpha: o.alpha, free: o.free }, at);
}
// marker colouring of a closed shape
export function F(at, shape, col, o = {}) {
  const xs = shape.map(p => p[0]), ys = shape.map(p => p[1]);
  const x0 = Math.min(...xs) - 10, x1 = Math.max(...xs) + 10, y0 = Math.min(...ys) - 10, y1 = Math.max(...ys) + 10;
  const g = o.g || 30, zig = []; let dir = 1;
  for (let y = y0 + g / 2; y < y1 + g / 2; y += g * .8) { const sl = g * .7; zig.push(dir > 0 ? [x0, y + sl] : [x1, y + sl]); zig.push(dir > 0 ? [x1, y - sl] : [x0, y - sl]); dir = -dir; }
  const clip = new Path2D(); clip.moveTo(...shape[0]); for (const p of shape) clip.lineTo(...p); clip.closePath();
  const P = [prepPath(zig, 0)]; const total = P[0].len; const bb = [x0, y0, x1, y1];
  const dur = o.dur ?? clamp(total / 7000, .2, .9);
  return place({ kind: 'f', bb, P, segs: [{ air: false, k: 0, a0: 0, a1: total }], total, dur, col, w: g * 1.35, clip, layer: 0, anim: o.anim, gap: o.gap ?? .02, free: o.free }, at);
}
// v10: painted object / living actor. parts: array or (t)=>array of {p:[pts], f:fill, c:stroke|null, w, o:open, a:alpha, d:dash}. Painted in order, so later parts hide earlier ones.
// While it is being drawn the hand follows the outlines and the colour floods in; afterwards parts(t) is evaluated every frame (blinking, walking, driving...).
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mixc = (h, k) => { const c = hex(h), t = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${c.map(v => Math.round(v + (t - v) * a)).join(',')})`; };
const gcache = new Map(); const shade = h => { let v = gcache.get(h); if (!v) gcache.set(h, v = h[0] === '#' ? [mixc(h, .2), h, mixc(h, Math.min(...hex(h)) > 195 ? -.035 : -.1)] : [h, h, h]); return v; };
function wob(pts, k) { let s = 0; const a = 1.1; return pts.map((p, i) => { if (i) s += dist(pts[i - 1], p); return [p[0] + Math.sin(s * .021 + k) * a, p[1] + Math.sin(s * .027 + k * 1.7) * a]; }); }
export function O(at, parts, o = {}) {
  const fn = typeof parts === 'function' ? parts : () => parts;
  const p0 = fn(o.t0 ?? at).filter(q => q.p && q.p.length > 1);
  let st = p0.filter(q => q.c !== null); if (!st.length) st = p0.length ? [p0[0]] : [{ p: [[900, 540], [1020, 540]] }]; /* fill-only objects still give the pen a path */ const P = st.map(q => prepPath(q.p, 0)); const segs = []; let a = 0;
  P.forEach((pp, k) => { if (k) { const air = Math.min(120, dist(P[k - 1].pts[P[k - 1].pts.length - 1], pp.pts[0]) * .15); segs.push({ air: true, k, a0: a, a1: a + air }); a += air; } segs.push({ air: false, k, a0: a, a1: a + pp.len }); a += pp.len; });
  st.forEach((q, k) => { q.seg = segs.find(s => !s.air && s.k === k); });
  return place({ kind: 'o', fn, p0, P, segs, total: a, dur: o.dur ?? clamp(a / 5200, .35, 1.5), col: INK, w: 5, layer: o.layer ?? 1, anim: o.anim, name: o.name || 'obj', gap: o.gap, free: o.free, live: typeof parts === 'function', alpha: o.alpha }, at);
}
function paintPart(g, q, k, colA, upto) {
  const pts = q.seg ? wob(q.p, k) : wob(q.p, k); g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]);
  if (q.h) for (const hp of q.h) { g.moveTo(...hp[0]); for (let i = 1; i < hp.length; i++) g.lineTo(...hp[i]); g.closePath(); }
  if (q.f && upto == null) { if (!q.o) g.closePath(); const ga = g.globalAlpha;
    if (colA < 1 && q.a == null) { g.fillStyle = '#FBFBF8'; g.fill(q.h ? 'evenodd' : 'nonzero'); }
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [x, y] of pts) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    const s = shade(q.f), gr = g.createLinearGradient(x0, y0, x0 + (x1 - x0) * .35, y1); gr.addColorStop(0, s[0]); gr.addColorStop(.45, s[1]); gr.addColorStop(1, s[2]);
    g.globalAlpha = ga * colA * (q.a ?? 1); g.fillStyle = gr; g.fill(q.h ? 'evenodd' : 'nonzero'); g.globalAlpha = ga; }
  if (q.c !== null) { g.strokeStyle = q.c || INK; g.lineWidth = q.w || 5; if (q.d) g.setLineDash(q.d);
    if (upto != null) { let s = 0; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { s += dist(pts[i - 1], pts[i]); g.lineTo(...pts[i]); if (s > upto) break; } }
    g.stroke(); if (q.d) g.setLineDash([]); }
}
function drawObj(g, it, t, p) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const colA = clamp((t - (it.t0 + it.dur * .35)) / (it.dur * .5 + .25));
  if (p >= 1) { (it.live ? it.fn(t) : it.p0).forEach((q, k) => { if (q.p && q.p.length > 1) paintPart(g, q, k, colA); }); return; }
  const a = p * it.total; let reached = true;
  it.p0.forEach((q, k) => { if (q.c === null) { if (reached) paintPart(g, q, k, colA); return; }
    if (a >= q.seg.a1) paintPart(g, q, k, colA); else { reached = false; if (a > q.seg.a0) paintPart(g, q, k, colA, a - q.seg.a0); } });
}
let tmp = null;
let mctx = null;
export function setMeasure(c) { mctx = c; }
// handwritten text
// o.maxW: shrink the font until the text fits that width (no more labels spilling out of boxes)
// o.count: {from, to, fmt(v)->string, d}: once written, the number rolls from `from` to `to` over d seconds
export function T(at, str, x, y, size, o = {}) {
  const wt = o.wt || 600; let font = `${wt} ${size}px ${FONT}`;
  mctx.font = font; let w = mctx.measureText(str).width;
  if (o.maxW && w > o.maxW) { size = Math.floor(size * o.maxW / w); font = `${wt} ${size}px ${FONT}`; mctx.font = font; w = mctx.measureText(str).width; }
  const al = o.al || 'c'; const x0 = al === 'c' ? x - w / 2 : al === 'r' ? x - w : x;
  const dur = o.dur ?? clamp(str.length * .038 * Math.sqrt(size / 60), .22, 1.6);
  return place({ kind: 't', str, x0, y, xc: x, al, size, w, font, dur, col: o.col || INK, layer: 2, anim: o.anim, name: str, gap: o.gap, rot: o.rot || 0, count: o.count, free: o.free }, at);
}
// v6 (Dec 2026, buybacks): path-follow + pop-in + fade helpers for item anims
// along(pts, t0, dur): the item (drawn at pts[0]) travels the polyline; o.rot tilts it to the path; o.hold keeps it at the end (else alpha fades out over o.fade s)
export function along(pts, t0, dur, o = {}) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i])); const L = cum[cum.length - 1];
  return (_, t) => { if (t < t0) return null; const u = (t - t0) / dur, k = (o.ease || ease)(clamp(u)), d = L * k;
    let i = 0; while (i < cum.length - 2 && cum[i + 1] < d) i++; const f = (d - cum[i]) / (cum[i + 1] - cum[i] || 1);
    const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
    const r = { dx: x - pts[0][0], dy: y - pts[0][1], ox: pts[0][0], oy: pts[0][1] };
    if (o.rot) r.rot = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * o.rot;
    if (o.fade != null && u > 1) r.alpha = clamp(1 - (u - 1) * dur / o.fade);
    return r; };
}
const backOut = p => { const c = 2.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
// pop(x, y): the item springs in from 55% size with an overshoot as it is drawn
export const pop = (x, y, d = .42) => u => { const p = clamp((u + .12) / d); return p >= 1 ? null : { sc: .55 + .45 * backOut(p), ox: x, oy: y }; };
// fadeAt(t0, to, d, dy): after absolute t0 the item fades to `to` (and drifts dy)
export const fadeAt = (t0, to = 0, d = .6, dy = 0) => (_, t) => t < t0 ? null : (k => ({ alpha: lerp(1, to, k), dy: dy * k }))(ease(clamp((t - t0) / d)));
// v7: polyAt(pts)(p) -> point at fraction p of the polyline's length (same parametrisation as a stroke being drawn)
export function polyAt(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i])); const L = cum[cum.length - 1];
  return p => { const d = L * clamp(p); let i = 0; while (i < cum.length - 2 && cum[i + 1] < d) i++; const f = (d - cum[i]) / (cum[i + 1] - cum[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }; }
// v7: ride(ref, pts): the item (drawn at pts[0]) rides the tip of `ref` (a stroke item along pts) while it is being drawn
export const ride = (ref, pts, o = {}) => { const P = polyAt(pts); return (_, t) => { if (ref.t0 == null) return null; const [x, y] = P(clamp((t - ref.t0) / ref.dur)); return { dx: x - pts[0][0] + (o.dx || 0), dy: y - pts[0][1] + (o.dy || 0) }; }; };
// camera push-in on a board-local point of the current board
export const focuses = [];
export function focus(at, x, y, z = 1.22, dur = 3) { focuses.push({ t0: at, t1: at + dur, wx: cur.pos[0] + x, wy: cur.pos[1] + y, z }); }
// v7: camera follows the tip of a stroke item while it is drawn (+ hold s afterwards)
export function follow(ref, pts, z = 1.25, hold = 1.5) { focuses.push({ ref, P: polyAt(pts), bx: cur.pos[0], by: cur.pos[1], z, hold }); }
// v8: camera shake (decaying jitter) for crash moments
export const shakes = [];
export function shake(t0, dur = .7, amp = 16) { shakes.push({ t0, dur, amp }); sfx.push({ k: 'thud', t: t0, a: amp }); }
function shakeCam(c, t) { for (const k of shakes) { const u = (t - k.t0) / k.dur; if (u < 0 || u > 1) continue; const a = k.amp * Math.pow(1 - u, 2) / c.z;
  c.x += a * (Math.sin(t * 61) * .6 + Math.sin(t * 37 + 1) * .4); c.y += a * (Math.sin(t * 53 + 2) * .6 + Math.sin(t * 29) * .4); } return c; }
// v8: red alarm flash around the frame edges (pulses `n` times over dur)
export const alarms = [];
export function alarm(t0, dur = 1.8, n = 2, rgb = '216,57,44') { alarms.push({ t0, dur, n, rgb }); sfx.push({ k: 'alarm', t: t0, d: dur, n }); }
function drawAlarms(g, t) { for (const a of alarms) { const u = (t - a.t0) / a.dur; if (u < 0 || u > 1) continue;
  const k = Math.pow(Math.sin(Math.PI * u * a.n), 2) * (1 - u * .35); const gr = g.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .98);
  gr.addColorStop(0, `rgba(${a.rgb},0)`); gr.addColorStop(1, `rgba(${a.rgb},${(.42 * k).toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); } }
// v9: screen-space overlays (they ignore the camera): a running scoreboard / meter that lives across boards
export const huds = [];
export function hud(t0, t1, draw) { huds.push({ t0, t1, draw }); }
// v9: repeating motion, e.g. drips or coins falling again and again: phase u in [0,1) every `per` seconds from t0
export const every = (t0, per, fn) => (u, t) => t < t0 ? fn(-1, t) : fn(((t - t0) % per) / per, t);
function schedule(from) {
  for (let i = from; i < items.length; i++) { const it = items[i], pv = items[i - 1];
    it.t0 = Math.max(it.at, it.minT, pv ? pv.t1 + it.g : 0); it.t1 = it.t0 + it.dur; }
}
export function solve() {
  const floor = it => it.kind === 'f' ? .08 : .14;
  // v7: items are drawn in time order, not in the order they were written in scenes.js (stable sort, key = earliest possible start)
  items.sort((a, b) => Math.max(a.at, a.minT) - Math.max(b.at, b.minT));
  schedule(0);
  for (let pass = 0; pass < 400; pass++) {
    let i = items.findIndex(it => it.t0 - it.at > .3);
    if (i < 0) break;
    let r = i - 1; while (r > 0 && items[r].t0 - Math.max(items[r].at, items[r].minT) > .02) r--;
    const win = items[i].at + .3 - items[r].t0 - items.slice(r + 1, i + 1).reduce((a, it) => a + it.g, 0);
    const run = items.slice(r, i), D = run.reduce((a, it) => a + it.dur, 0);
    const f = clamp(win / D, .3, .97);
    let changed = false; for (const it of run) { const nd = Math.max(floor(it), it.dur * f); if (nd < it.dur - 1e-4) { it.dur = nd; changed = true; } }
    schedule(r);
    if (!changed) { items[i].at = items[i].t0; }
  }
  for (const it of items) if (it.t0 - it.at0 > .6) console.warn(`lag ${(it.t0 - it.at0).toFixed(2)} at ${it.at0.toFixed(2)} ${it.name || it.kind}`);
  const sq = items.filter(it => it.dur < it.dur0 * .45); console.warn('heavily squeezed: ' + sq.length + ' ' + sq.slice(0, 30).map(it => it.at.toFixed(1)).join(' '));
}

// ---------------- camera ----------------
function camAt(t) {
  let pos = boards[0].pos, z = 1, restStart = 0;
  for (const m of moves) {
    if (t < m.t0) break;
    if (t < m.t1) { const p = ease((t - m.t0) / (m.t1 - m.t0)); const dip = 1 - m.dip * Math.sin(Math.PI * p);
      return { x: lerp(m.from[0], m.to[0], p) + 960, y: lerp(m.from[1], m.to[1], p) + 540, z: dip }; }
    pos = m.to; restStart = m.t1;
  }
  const nxt = moves.find(m => m.t0 > t); const re = nxt ? nxt.t0 : restStart + 20;
  // gentle push-in while resting, eased back during the next pan (dip starts at 1)
  const p = smooth(clamp((t - restStart) / Math.max(1, re - restStart)));
  z = 1 + .028 * p * (1 - smooth(clamp((t - (re - .35)) / .35)));
  const c = { x: pos[0] + 960, y: pos[1] + 540, z };
  // v10: attention — the frame leans gently toward whatever is being drawn
  { const env = smooth(clamp((t - restStart) / 1.2)) * (1 - smooth(clamp((t - (re - .5)) / .5))); if (env > 0 && ATT) { let sw = 1.2, sx = 0, sy = 0;
    for (const it of ATT) { if (it.t0 - .5 > t) break; if (t - it.t1 > 5 || it.board.pos[0] !== pos[0] || it.board.hideAt < t) continue; const w = smooth(clamp((t - it.t0 + .5) / 1.1)) * smooth(clamp(1 - (t - it.t1 - .6) / 4)) * Math.min(1, it.dur * 1.5); sw += w; sx += w * (it.cx - 960); sy += w * (it.cy - 540); }
    c.x += sx / sw * .085 * env; c.y += sy / sw * .06 * env; c.z *= 1 + .022 * env; } }
  for (const f of focuses) {
    if (t < f.t0 || t > f.t1) continue;
    const r = Math.min(.8, (f.t1 - f.t0) / 2), w = ease(clamp((t - f.t0) / r)) * ease(clamp((f.t1 - t) / r));
    let wx = f.wx, wy = f.wy;
    if (f.P) { const q = f.P(clamp((t - f.ref.t0) / f.ref.dur)); wx = f.bx + q[0]; wy = f.by + q[1]; }
    c.x = lerp(c.x, wx, w * .85); c.y = lerp(c.y, wy, w * .85); c.z *= lerp(1, f.z, w);
  }
  return c;
}
let ATT = null;
function buildAtt() { for (const it of items) { if (it.kind === 't') { it.cx = it.x0 + it.w / 2; it.cy = it.y - it.size * .3; } else { let n = 0, x = 0, y = 0; for (const p of it.P) for (let i = 0; i < p.pts.length; i += 6) { n++; x += p.pts[i][0]; y += p.pts[i][1]; } it.cx = clamp(x / (n || 1), 200, 1720); it.cy = clamp(y / (n || 1), 150, 930); } } ATT = items.slice().sort((a, b) => a.t0 - b.t0); }
function toScreen(c, wx, wy) { return [(wx - c.x) * c.z + 960, (wy - c.y) * c.z + 540]; }

// ---------------- item rendering ----------------
function itemPen(it, p) { // board-local pen point at progress p
  if (it.kind === 't') { const x = it.x0 + it.w * p; return [x, it.y - it.size * .32 + Math.sin(p * it.w / it.size * 7) * it.size * .2]; }
  const a = p * it.total; let s = it.segs[0];
  for (const sg of it.segs) { if (a >= sg.a0) s = sg; }
  if (s.air) { const A = it.P[s.k - 1], B = it.P[s.k]; const f = (a - s.a0) / (s.a1 - s.a0 || 1); const e = A.pts[A.pts.length - 1]; return [lerp(e[0], B.pts[0][0], f), lerp(e[1], B.pts[0][1], f)]; }
  return pointAt(it.P[s.k], a - s.a0);
}
function animOf(it, t) { return it.anim ? it.anim(t - it.t1, t) : null; }
function drawItem(g, it, t) {
  if (t < it.t0) return;
  const p = clamp((t - it.t0) / it.dur);
  const an = animOf(it, t);
  g.save();
  if (an) { const ox = an.ox ?? 0, oy = an.oy ?? 0; g.translate(ox + (an.dx || 0), oy + (an.dy || 0)); if (an.rot) g.rotate(an.rot); if (an.sc) g.scale(an.sc, an.sc); if (an.sx != null) g.scale(an.sx, 1); g.translate(-ox, -oy); if (an.alpha != null) g.globalAlpha = an.alpha; if (an.blur) g.filter = `blur(${an.blur.toFixed(1)}px)`; }
  if (it.alpha != null) g.globalAlpha *= it.alpha;
  if (it.kind === 'o') { if (g.globalAlpha < .995 && g.globalAlpha > 0) { // fade the finished drawing as one picture (no see-through overlaps)
      tmp = tmp || Object.assign(document.createElement('canvas'), { width: W, height: H }); const q = tmp.getContext('2d'), al = g.globalAlpha; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(g.getTransform()); drawObj(q, it, t, p); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; g.drawImage(tmp, 0, 0);
    } else if (g.globalAlpha > 0) drawObj(g, it, t, p); }
  else if (it.kind === 't') {
    g.font = it.font; g.fillStyle = it.col; g.textBaseline = 'alphabetic';
    if (it.rot) { const cx = it.x0 + it.w / 2, cy = it.y - it.size * .35; g.translate(cx, cy); g.rotate(it.rot); g.translate(-cx, -cy); }
    if (p < 1) { g.beginPath(); g.rect(it.x0 - 20, it.y - it.size * 1.4, it.w * p + 20 + it.size * .1, it.size * 2); g.clip(); }
    let str = it.str, x0 = it.x0;
    if (it.count) { const k = it.count; const kp = k.ref ? clamp((t - k.ref.t0) / k.ref.dur) : (k.ease || ease)(clamp((t - (k.t0 ?? it.t1)) / (k.d || 1.6))); const v = k.val ? k.val(kp) : lerp(k.from, k.to, kp); str = k.fmt(v); if (k.colf) g.fillStyle = k.colf(v, kp);
      const w = g.measureText(str).width; x0 = it.al === 'c' ? it.xc - w / 2 : it.al === 'r' ? it.xc - w : it.x0; }
    g.fillText(str, x0, it.y);
  } else {
    g.strokeStyle = it.col; g.lineWidth = it.w; g.lineCap = 'round'; g.lineJoin = 'round';
    if (it.dash) g.setLineDash(it.dash);
    if (it.kind === 'f') { g.clip(it.clip); const s = shade(it.col), b = it.bb, gr = g.createLinearGradient(b[0], b[1], b[0] + (b[2] - b[0]) * .35, b[3]); gr.addColorStop(0, s[0]); gr.addColorStop(.5, s[1]); gr.addColorStop(1, s[2]); g.strokeStyle = gr; }
    const P = (p >= 1 && it.frames && an && an.frame != null) ? it.frames[an.frame % it.frames.length] : it.P;
    const a = p * it.total;
    for (const s of it.segs) {
      if (s.air) continue;
      const pp = P[s.k];
      if (a >= s.a1 || p >= 1) { g.stroke(pp.p2); continue; }
      if (a <= s.a0) break;
      const d = a - s.a0, i = idxAt(pp, d), q = pointAt(pp, d);
      g.beginPath(); g.moveTo(...pp.pts[0]); for (let j = 1; j <= i; j++) g.lineTo(...pp.pts[j]); g.lineTo(...q); g.stroke();
    }
  }
  g.restore();
}

// ---------------- hand + eraser ----------------
function skinGrad(g, x0, y0, x1, y1) { const s = g.createLinearGradient(x0, y0, x1, y1); s.addColorStop(0, '#F6D7BD'); s.addColorStop(.6, '#E9B994'); s.addColorStop(1, '#CF946E'); return s; }
function blob(g, pts) { g.beginPath(); const n = pts.length; g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); }
function capsule(g, a, b, r) { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); g.beginPath(); g.arc(a[0], a[1], r, ang + Math.PI / 2, ang - Math.PI / 2); g.arc(b[0], b[1], r, ang - Math.PI / 2, ang + Math.PI / 2); g.closePath(); }
function drawHand(g, x, y, lift, col, wig) {
  g.save(); g.translate(x, y); g.scale(.78, .78); g.rotate(-.88 + wig);
  const L = 1 + lift; // rotated frame: marker along +x, palm on +y side (screen down-right)
  g.shadowColor = 'rgba(25,28,35,.20)'; g.shadowBlur = 34; g.shadowOffsetX = 16 + lift * 40; g.shadowOffsetY = 26 + lift * 50;
  // sleeve
  g.fillStyle = '#2E3A4F'; g.beginPath(); g.moveTo(236, 250); g.lineTo(452, 222); g.lineTo(760, 3000); g.lineTo(250, 3000); g.closePath(); g.fill();
  g.fillStyle = '#3A4963'; g.beginPath(); g.moveTo(226, 236); g.quadraticCurveTo(340, 206, 462, 206); g.lineTo(474, 272); g.quadraticCurveTo(350, 266, 238, 296); g.closePath(); g.fill();
  // back of hand / palm
  g.fillStyle = skinGrad(g, 150, -60, 440, 260); blob(g, [[150, -36], [300, -64], [430, -40], [470, 120], [420, 270], [260, 240], [168, 130], [150, 40]]); g.fill();
  // curled ring + middle fingers below the marker
  g.fillStyle = skinGrad(g, 100, 20, 300, 200);
  capsule(g, [118, 40], [250, 118], 27); g.fill();
  capsule(g, [150, 70], [280, 160], 25); g.fill();
  g.shadowColor = 'transparent';
  // marker
  g.fillStyle = '#2A2D33'; g.beginPath(); g.moveTo(0, 0); g.lineTo(34, -15); g.lineTo(34, 15); g.closePath(); g.fill();
  const mg = g.createLinearGradient(0, -22, 0, 22); mg.addColorStop(0, '#FFFFFF'); mg.addColorStop(.5, '#E8EAEE'); mg.addColorStop(1, '#A9B0BA');
  g.fillStyle = mg; g.beginPath(); g.roundRect(30, -21, 330, 42, 12); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(290, -24, 92, 48, 13); g.fill();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(298, -18, 74, 6);
  g.fillStyle = col; g.fillRect(52, -21, 26, 42); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(52, -18, 26, 5);
  // thumb (over the marker, near side)
  g.shadowColor = 'rgba(25,28,35,.18)'; g.shadowBlur = 10; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
  g.fillStyle = skinGrad(g, 90, 0, 260, 120); capsule(g, [96, 14], [232, 72], 28); g.fill();
  // index finger on top of the marker
  g.fillStyle = skinGrad(g, 70, -60, 300, 10); capsule(g, [78, -20], [262, -46], 25); g.fill();
  g.shadowColor = 'transparent';
  // nails + knuckle creases
  g.fillStyle = 'rgba(255,236,225,.75)'; g.beginPath(); g.ellipse(86, -26, 15, 10, -.15, 0, 7); g.fill();
  g.beginPath(); g.ellipse(103, 6, 15, 11, .4, 0, 7); g.fill();
  g.strokeStyle = 'rgba(160,96,66,.55)'; g.lineWidth = 3; g.lineCap = 'round';
  for (const [a, b] of [[[168, -34], [172, -52]], [[214, -42], [218, -60]], [[168, 32], [158, 50]], [[300, 50], [330, 70]]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.restore();
}
function drawEraser(g, x, y, lift) {
  g.save(); g.translate(x, y); g.scale(.85, .85); g.rotate(-.1);
  g.shadowColor = 'rgba(25,28,35,.22)'; g.shadowBlur = 30; g.shadowOffsetX = 18 + lift * 30; g.shadowOffsetY = 26 + lift * 40;
  g.fillStyle = '#2E3A4F'; g.beginPath(); g.moveTo(30, 10); g.lineTo(190, -40); g.lineTo(1100, 800); g.lineTo(820, 1040); g.closePath(); g.fill();
  g.fillStyle = '#5A5F68'; g.beginPath(); g.roundRect(-150, -62, 300, 124, 18); g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = '#D8392C'; g.beginPath(); g.roundRect(-150, -62, 300, 80, 18); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-128, -52, 256, 8);
  g.fillStyle = '#3A4963'; g.beginPath(); g.moveTo(40, 30); g.lineTo(200, -26); g.lineTo(236, 12); g.lineTo(70, 76); g.closePath(); g.fill();
  g.shadowColor = 'rgba(25,28,35,.2)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  g.fillStyle = skinGrad(g, -60, -110, 180, 60); blob(g, [[-70, -66], [40, -96], [160, -60], [196, 10], [120, 60], [10, 30], [-84, -10]]); g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(160,96,66,.5)'; g.lineWidth = 3; g.lineCap = 'round';
  for (const [p, q] of [[[-30, -70], [-24, -40]], [[10, -82], [16, -50]], [[50, -86], [56, -54]]]) { g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
  g.restore();
}

// hand timeline: list of {t0,t1,type,pen(t)->world pt}
let HEV = [];
function buildHand() {
  HEV = [];
  for (const it of items) {
    const b = it.board.pos;
    HEV.push({ t0: it.t0, t1: it.t1, type: 'pen', col: it.kind === 'f' ? it.col : it.col, pen: t => { const q = itemPen(it, clamp((t - it.t0) / it.dur)); const an = animOf(it, t); return [q[0] + b[0], q[1] + b[1]]; } });
  }
  for (const bd of boards) if (bd.eraseAt != null) {
    const b = bd.pos, rows = 4; const path = [];
    for (let r = 0; r < rows; r++) { const y = 120 + r * (840 / (rows - 1)); path.push(r % 2 ? [1880, y] : [40, y], r % 2 ? [40, y] : [1880, y]); }
    const P = prepPath(path, 0);
    bd.ePath = P;
    HEV.push({ t0: bd.eraseAt, t1: bd.eraseAt + bd.eraseDur, type: 'eraser', pen: t => { const q = pointAt(P, P.len * ease(clamp((t - bd.eraseAt) / bd.eraseDur))); return [q[0] + b[0], q[1] + b[1]]; } });
  }
  HEV.sort((a, b) => a.t0 - b.t0);
}
function handAt(t, c) {
  let i = -1; for (let k = 0; k < HEV.length; k++) { if (HEV[k].t0 <= t) i = k; else break; }
  const sc = q => toScreen(c, q[0], q[1]);
  const OFF = (q) => [q[0] + 520, q[1] + 760];
  if (i >= 0 && t <= HEV[i].t1) return { type: HEV[i].type, pt: sc(HEV[i].pen(t)), lift: 0, col: HEV[i].col };
  const prev = i >= 0 ? HEV[i] : null, next = HEV[i + 1];
  if (!prev && !next) return null;
  const pe = prev ? sc(prev.pen(prev.t1)) : null, ns = next ? sc(next.pen(next.t0)) : null;
  if (prev && next && prev.type === next.type && next.t0 - prev.t1 < 1.6) {
    const f = ease((t - prev.t1) / (next.t0 - prev.t1)); const lift = Math.sin(Math.PI * f) * .5;
    return { type: prev.type, pt: [lerp(pe[0], ns[0], f), lerp(pe[1], ns[1], f) - lift * 40], lift, col: next.col };
  }
  if (prev && t < prev.t1 + .55) { const f = ease((t - prev.t1) / .55); const o = OFF(pe); return { type: prev.type, pt: [lerp(pe[0], o[0], f), lerp(pe[1], o[1], f)], lift: f * .6, col: prev.col }; }
  if (next && t > next.t0 - .55) { const f = ease((next.t0 - t) / .55); const o = OFF(ns); return { type: next.type, pt: [lerp(ns[0], o[0], f), lerp(ns[1], o[1], f)], lift: f * .6, col: next.col }; }
  return null;
}

// ---------------- board paper ----------------
let paper = null;
function makePaper() {
  paper = document.createElement('canvas'); paper.width = W; paper.height = H; const g = paper.getContext('2d');
  g.fillStyle = '#FBFBF8'; g.fillRect(0, 0, W, H);
  const r = mulberry32(99);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, rr = 120 + r() * 380; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(200,205,215,${.05 + r() * .05})`); gr.addColorStop(1, 'rgba(200,205,215,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,45,60,.13)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
let off = null;
export function init(canvas) {
  solve();
  // v8: `free` items appear exactly on their cue, outside the hand's queue (labels that pop in while a long line is still being drawn)
  for (const it of frees) { it.t0 = Math.max(it.at, it.minT); it.t1 = it.t0 + it.dur; }
  for (const f of focuses) if (f.ref) { f.t0 = f.ref.t0 - .7; f.t1 = f.ref.t1 + f.hold; }
  for (const f of focuses) { const m = moves.find(m => m.t0 > f.t0); if (m && f.t1 > m.t0 - .1) f.t1 = m.t0 - .1; const b = boards.find(b => b.eraseAt != null && b.eraseAt > f.t0); if (b && f.t1 > b.eraseAt) f.t1 = b.eraseAt; }
  makePaper(); buildAtt(); buildHand(); off = document.createElement('canvas'); off.width = W; off.height = H;
}
function drawBoard(g, bd, t, c) {
  g.save(); g.translate(960, 540); g.scale(c.z, c.z); g.translate(-c.x + bd.pos[0], -c.y + bd.pos[1]);
  for (const L of [0, 1, 2]) for (const it of bd.items) if (it.layer === L) drawItem(g, it, t);
  g.restore();
}
export function render(g, t) {
  const c = shakeCam(camAt(t), t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(paper, 0, 0);
  // faint board grid to sell camera motion
  for (const bd of boards) {
    if (t < bd.t - .1 || t >= bd.hideAt) continue;
    const s = toScreen(c, bd.pos[0], bd.pos[1]); if (s[0] > W + 40 || s[0] + W * c.z < -40) continue;
    if (bd.eraseAt != null && t >= bd.eraseAt) {
      const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); drawBoard(o, bd, t, c);
      const P = bd.ePath, p = ease(clamp((t - bd.eraseAt) / bd.eraseDur)), d = P.len * p;
      o.save(); o.translate(960, 540); o.scale(c.z, c.z); o.translate(-c.x + bd.pos[0], -c.y + bd.pos[1]);
      o.globalCompositeOperation = 'destination-out'; o.lineCap = 'round'; o.lineJoin = 'round'; o.lineWidth = 300;
      o.beginPath(); o.moveTo(...P.pts[0]); const i = idxAt(P, d); for (let j = 1; j <= i; j++) o.lineTo(...P.pts[j]); o.lineTo(...pointAt(P, d)); o.stroke();
      o.restore(); g.drawImage(off, 0, 0);
    } else drawBoard(g, bd, t, c);
  }
  drawAlarms(g, t);
  for (const h of huds) if (t >= h.t0 && t < h.t1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); h.draw(g, t); g.restore(); }
  const h = handAt(t, c);
  if (h) { const wig = Math.sin(t * 2.1) * .015; if (h.type === 'eraser') drawEraser(g, h.pt[0], h.pt[1], h.lift); else drawHand(g, h.pt[0], h.pt[1], h.lift, h.col || INK, wig); }
}
export function handX(t) { const c = camAt(t); const h = handAt(t, c); return h && h.lift < .25 && h.pt[0] > 0 && h.pt[0] < 1920 ? h.pt[0] : null; }
export function exportSched() {
  return {
    items: items.map(it => ({ k: it.kind, t0: it.t0, t1: it.t1, n: it.kind === 's' ? it.P.length : 1, len: it.total || it.w, segs: it.segs ? it.segs.filter(s => !s.air).map(s => [it.t0 + it.dur * s.a0 / it.total, it.t0 + it.dur * s.a1 / it.total]) : [[it.t0, it.t1]] })),
    sfx, boards: boards.map(b => ({ t: b.t, trans: b.trans, chapter: !!b.chapter })),
  };
}
