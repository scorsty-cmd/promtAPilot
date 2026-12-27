// v10 painted art: every function returns parts [{p,f,c,w,...}] in local units (see engine O()). Feet / base at y = 0 unless noted.
import { arc, circ, ell, rect, shapeRect, qb, bez } from './lib.js';
const TAU = Math.PI * 2, PI = Math.PI, rad = d => d * PI / 180, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lp = (a, b, k) => a + (b - a) * k;
const es = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const INK = '#1D2129', SKIN = '#F6CFAE', GING = '#D8692B', MUST = '#F2B32E', RED = '#D8392C', GRN = '#1E9650', BLU = '#2B67B0', GLD = '#E09A12', GRY = '#8A9099', SKY = '#BFE0F5', PINK = '#F49BB0', WOOD = '#C98E56', DENIM = '#53698F', PAPER = '#FFFFFF';
export const P = (p, f, o = {}) => ({ p, f, ...o });                       // filled + inked
export const L = (p, c, w = 5, o = {}) => ({ p, c, w, o: true, ...o });     // open line
export const N = (p, f, o = {}) => ({ p, f, c: null, ...o });               // fill only
export const xf = (parts, x, y, s = 1, r = 0, sy = null) => { const c = Math.cos(r), d = Math.sin(r), q = sy ?? Math.abs(s), m = ([a, b]) => [x + a * s * c - b * q * d, y + a * s * d + b * q * c]; return parts.map(k => ({ ...k, seg: undefined, w: (k.w || 5) * Math.max(.45, Math.min(1.15, Math.abs(s))), p: k.p.map(m), ...(k.h ? { h: k.h.map(z => z.map(m)) } : {}) })); };
export const C = (x, y, r) => arc(x, y, r, r, 0, TAU);
export const El = (x, y, a, b) => arc(x, y, a, b, 0, TAU);
export const R = (x, y, w, h, r = 8) => { const q = shapeRect(x, y, w, h, r); return [...q, q[0]]; };
const Z = p => [...p, p[0]];
export const ground = (x, y, rx, ry = 12) => N(El(x, y, rx, ry), '#4A5060', { a: .16 });

// ---------- people ----------
function tube(a, e, b, w1, w2) {
  const k = [e[0] * 1.6 - (a[0] + b[0]) * .3, e[1] * 1.6 - (a[1] + b[1]) * .3], m = qb(a, k, b, 12), l = [], r = [];
  m.forEach((q, i) => { const u = m[Math.max(0, i - 1)], v = m[Math.min(m.length - 1, i + 1)], n = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, w = lp(w1, w2, i / 12) / 2, nx = -(v[1] - u[1]) / n * w, ny = (v[0] - u[0]) / n * w; l.push([q[0] + nx, q[1] + ny]); r.push([q[0] - nx, q[1] - ny]); });
  const th = Math.atan2(l[0][1] - a[1], l[0][0] - a[0]), bk = Math.cos(th + PI * 1.5) * (m[1][0] - a[0]) + Math.sin(th + PI * 1.5) * (m[1][1] - a[1]) < 0; return Z([...l, ...r.reverse(), ...arc(a[0], a[1], w1 / 2, w1 / 2, th + PI, bk ? th + TAU : th, 8)]);
}
const joint = (s, a1, a2, l1, l2, side) => { const e = [s[0] + Math.sin(rad(a1)) * l1 * side, s[1] + Math.cos(rad(a1)) * l1]; return [s, e, [e[0] + Math.sin(rad(a2)) * l2 * side, e[1] + Math.cos(rad(a2)) * l2]]; };
const hash = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
const POSE = { arms: [10, 4, 10, 4], legs: [5, 0, 5, 0], mood: 'happy', look: 0, lookY: 0, dy: 0, dx: 0, lean: 0, tilt: 0 };
// keyframed pose: o.K = [[t, {arms, legs, mood, look, dx, dy, lean}], ...] eases .5 s into each key
export function poseAt(t, o) {
  let a = { ...POSE, ...o.pose };
  for (const [t0, k, d = .5] of o.K || []) { if (t < t0) break; const u = es(cl((t - t0) / d)), n = { ...a };
    for (const key in k) { if (key === 'mood') n.mood = u > .3 ? k.mood : a.mood; else if (Array.isArray(k[key])) n[key] = a[key].map((v, i) => lp(v, k[key][i], u)); else if (typeof k[key] === 'number') n[key] = lp(a[key] ?? 0, k[key], u); else n[key] = k[key]; } a = n; }
  return a;
}
const LOOKS = {
  hero: { skin: SKIN, hair: GING, coat: MUST, tee: '#FFFFFF', pants: DENIM, shoe: '#3A2E2A', style: 'mess' },
  wife: { skin: '#F2C6A0', hair: '#5B3526', coat: '#3E9C8F', tee: null, pants: '#4B4F6B', shoe: '#2B2F38', style: 'long' },
  suit: { skin: '#E8B58E', hair: '#2F2A2A', coat: '#3C4A66', tee: '#FFFFFF', tie: RED, pants: '#333E57', shoe: '#1D2129', style: 'side' },
  dark: { skin: '#9A6240', hair: '#241A18', coat: '#C8503C', tee: '#FFFFFF', pants: '#39445C', shoe: '#1D2129', style: 'short' },
  kid: { skin: SKIN, hair: GING, coat: '#6CB2E2', tee: null, pants: '#C8503C', shoe: '#2B2F38', style: 'mess' },
};
// t in seconds, o: {look:'hero', K, pose, seed, walk:{t0,t1,d}, bust, noShadow, prop:{hand:'R'|'L', parts(t), s, r}}
export function person(t, o = {}) {
  const k = { ...LOOKS[o.who || 'hero'], ...o.style }, q = poseAt(t, o), sd = o.seed || 1, out = [];
  let { arms: ar, legs: lg } = q, dx = q.dx, bob = Math.sin(t * 1.9 + sd) * 1.6, sway = Math.sin(t * 1.3 + sd * 2) * 1.8;
  if (o.walk) { const { t0, t1, d } = o.walk, u = cl((t - t0) / (t1 - t0)); dx += d * u; if (t > t0 && t < t1) { const w = (t - t0) * (o.walk.f || 8.5), s = Math.sin(w); lg = [-s * 30, -s * 14 + 14 * Math.max(0, Math.cos(w)), s * 30, s * 14 + 14 * Math.max(0, -Math.cos(w))]; if (!o.walk.arms) ar = [s * 28 + 6, s * 34 - 8, -s * 28 + 6, -s * 34 - 8]; bob = -Math.abs(Math.cos(w)) * 7; } }
  const X = p => p.map(([a, b]) => [a + dx + (b < -100 ? (-b - 100) * q.lean : 0), b + q.dy + (b < -100 ? bob : 0)]);
  const add = (z, prt) => out.push({ ...z, p: X(z.p), ...prt });
  if (!o.bust) {
    if (!o.noShadow) out.push(ground(dx, 4, 74));
    [[-19, -1], [19, 1]].forEach(([hx, s], i) => { const j = joint([hx, -108], lg[i * 2], lg[i * 2 + 1], 50, 50, s), f = j[2];
      add(P(tube(j[0], j[1], j[2], 36, 27), k.pants)); const dir = o.walk ? Math.sign(o.walk.d) : s;
      add(P(Z([[f[0] - 13 * dir, f[1] - 8], [f[0] + 10 * dir, f[1] - 8], [f[0] + 30 * dir, f[1] + 2], [f[0] + 29 * dir, f[1] + 11], [f[0] - 14 * dir, f[1] + 11]]), k.shoe)); });
  }
  // torso
  add(P(Z([[-40, -204], ...arc(0, -204, 40, 8, PI, TAU, 6).slice(1), [50, -190], [44, -98], [-44, -98], [-50, -190]]), k.coat));
  if (k.tee) { add(P(Z([[-15, -210], [15, -210], [12, -98], [-12, -98]]), k.tee, { w: 4 })); if (k.tie) add(P(Z([[-5, -206], [5, -206], [8, -140], [0, -126], [-8, -140]]), k.tie, { w: 3 })); else { add(L([[-24, -208], [-14, -176]], INK, 4)); add(L([[24, -208], [14, -176]], INK, 4)); } }
  if (o.who === 'hero' || !o.who) { add(L([[-38, -142], [-20, -142]], INK, 3.5)); add(L([[20, -142], [38, -142]], INK, 3.5)); }
  add(P(Z([[-11, -220], [11, -220], [12, -203], [0, -196], [-12, -203]]), k.skin, { w: 4 }));
  // head
  const hx = q.look * 5 + q.tilt * 30, hy = -262 + q.lookY * 3, H = p => p.map(([a, b]) => { const c = Math.cos(q.tilt), d = Math.sin(q.tilt); return [hx + a * c - b * d, hy + a * d + b * c]; });
  const h = (z) => add({ ...z, p: H(z.p) });
  if (k.style === 'long') h(P(Z([...arc(0, -8, 58, 56, PI * .98, TAU + .06, 20), [62, 50], [36, 58], [-36, 58], [-62, 50]]), k.hair));
  h(P(El(-49, 6, 10, 13), k.skin, { w: 4 })); h(P(El(49, 6, 10, 13), k.skin, { w: 4 }));
  h(P(Z([...arc(0, -6, 48, 46, PI, TAU, 18), ...arc(0, 6, 48, 46, 0, PI, 18)]), k.skin));
  if (k.style === 'mess') h(P(Z([[-50, -2], [-58, -26], [-46, -44], [-50, -60], [-26, -56], [-16, -72], [0, -60], [16, -74], [24, -58], [48, -60], [44, -42], [56, -26], [50, -2], [42, -20], [24, -30], [8, -22], [-8, -32], [-26, -24], [-42, -18]]), k.hair, { w: 4.5 }));
  if (k.style === 'side') h(P(Z([[-50, 0], [-54, -34], [-30, -60], [10, -64], [44, -48], [54, -20], [50, 0], [42, -22], [0, -34], [-34, -26]]), k.hair, { w: 4.5 }));
  if (k.style === 'short') h(P(Z([...arc(0, -8, 51, 52, PI * 1.02, PI * 1.98, 16), [40, -26], [0, -34], [-40, -26]]), k.hair, { w: 4.5 }));
  if (k.style === 'long') h(P(Z([[-50, 6], [-52, -30], [-20, -58], [24, -58], [52, -30], [50, 6], [34, -22], [6, -34], [-24, -18]]), k.hair, { w: 4.5 }));
  const bl = (t + sd * 1.37) % 3.4, blink = bl < .13 || (hash(Math.floor((t + sd) / 3.4)) > .6 && bl > .28 && bl < .4), m = q.mood, big = m === 'shock' ? 1.35 : m === 'worried' ? 1.12 : 1, lx = q.look * 5, ly = q.lookY * 4;
  for (const s of [-1, 1]) { const ex = s * 18 + lx * .5, ey = -2;
    if (blink || m === 'tired2') h(L([[ex - 9, ey + 2], [ex, ey + 4], [ex + 9, ey + 2]], INK, 4)); else { h(P(El(ex, ey, 10 * big, 12 * big), '#FFFFFF', { w: 3 })); h(N(C(ex + lx * .7, ey + ly, 5), INK)); if (m === 'tired' || m === 'smug') h(P(Z([...arc(ex, ey, 11, 13, PI, TAU, 8)]), k.skin, { w: 3 })); }
    const by = { shock: [-24, -24], worried: [-17, -26], sad: [-15, -24], happy: [-21, -21], grin: [-24, -23], flat: [-18, -18], tired: [-17, -21], smug: [-24, -19], angry: [-24, -14] }[m] || [-20, -20];
    h(L([[ex + s * 11, ey + by[0]], [ex - s * 9, ey + by[1]]], k.style === 'mess' ? '#9C4517' : INK, 5)); }
  h(L([[lx * .8 - 2, 6], [lx * .8 + 5, 13], [lx * .8 - 3, 15]], INK, 3.5));
  const mx = lx * .6;
  if (m === 'happy') h(L(arc(mx, 20, 15, 9, .15, PI - .15, 8), INK, 4));
  if (m === 'smug') h(L([[mx - 12, 27], [mx + 4, 29], [mx + 15, 21]], INK, 4));
  if (m === 'grin') h(P(Z(arc(mx, 19, 20, 17, 0, PI, 10)), '#FFFFFF', { w: 4 }));
  if (m === 'shock') h(P(El(mx, 29, 9, 11), '#7A2A22', { w: 4 }));
  if (m === 'worried') h(P(Z([[mx - 13, 32], [mx - 7, 24], [mx + 7, 24], [mx + 13, 32], [mx, 30]]), '#7A2A22', { w: 3.5 }));
  if (m === 'sad') h(L(arc(mx, 34, 13, 9, PI + .2, TAU - .2, 8), INK, 4));
  if (m === 'flat' || m === 'tired' || m === 'angry') h(L([[mx - 11, 28], [mx + 11, 27]], INK, 4));
  if (m === 'worried' || m === 'shock' || q.sweat) { const u = (t * .8 + sd) % 1; h(P(Z([[44, -26 + u * 26], [38, -14 + u * 26], [44, -8 + u * 26], [50, -14 + u * 26]]), '#8CC7EE', { w: 2.5, a: 1 })); }
  // arms
  [[-44, -1], [44, 1]].forEach(([sx, s], i) => { const j = joint([sx, -188], ar[i * 2] + sway * .6, ar[i * 2 + 1] + sway, 47, 45, s);
    const pr = o.prop && (o.prop.hand === 'R') === (s === 1) && (!o.prop.t0 || t >= o.prop.t0) ? o.prop : null, put = () => out.push(...xf(typeof pr.parts === 'function' ? pr.parts(t) : pr.parts, X([j[2]])[0][0] + (pr.x || 0), X([j[2]])[0][1] + (pr.y || 0), pr.s || 1, pr.r || 0));
    if (pr && pr.behind) put();
    add(P(tube(j[0], j[1], j[2], 31, 24), k.coat)); if (pr && !pr.behind) put(); add(P(C(j[2][0], j[2][1], 13), k.skin, { w: 4 })); });
  return out;
}
export const handOf = (o, s = 1) => { const q = { ...POSE, ...o }, i = s === 1 ? 2 : 0, j = joint([44 * s, -188], q.arms[i], q.arms[i + 1], 47, 45, s); return j[2]; };
// tiny crowd figure (feet at 0,0, ~100 tall)
export const mini = (col, skin = SKIN) => [P(Z([[-17, 0], [-17, -44], ...arc(0, -46, 17, 16, PI, TAU, 8), [17, 0]]), col, { w: 3.5 }), P(C(0, -76, 15), skin, { w: 3.5 })];

// ---------- places & things ----------
export const houseP = (o = {}) => { const w = o.wall || '#F7E3C0', r = o.roof || '#B9573F', out = [ground(20, 4, 250, 14)];
  out.push(P(R(60, -150, 170, 150, 2), w)); out.push(P(Z([[44, -146], [70, -210], [222, -210], [248, -146]]), r)); out.push(P(R(82, -108, 126, 108, 4), '#EDEFF2')); for (const y of [-81, -54, -27]) out.push(L([[84, y], [206, y]], INK, 3));
  out.push(P(R(-120, -292, 34, 80, 2), '#C98E72')); out.push(P(R(-180, -190, 242, 190, 2), w)); out.push(P(Z([[-206, -182], [-59, -312], [88, -182]]), r));
  out.push(P(R(-84, -112, 58, 112, 4), o.door || '#2E7D6B')); out.push(N(C(-38, -54, 4), GLD)); out.push(P(C(-59, -232, 20), o.lit ? '#FFE27A' : SKY, { w: 4 }));
  for (const x of [-160, -6]) { out.push(P(R(x, -140, 54, 56, 3), o.lit ? '#FFE27A' : SKY, { w: 4 })); out.push(L([[x + 27, -140], [x + 27, -84]], INK, 3)); out.push(L([[x, -112], [x + 54, -112]], INK, 3)); }
  out.push(P(El(-140, -10, 40, 24), '#6DB56D', { w: 4 })); out.push(P(El(20, -8, 34, 20), '#6DB56D', { w: 4 })); return out; };
export const houseS = (col = '#F7E3C0', roof = '#B9573F') => [P(R(-32, -44, 64, 44, 2), col, { w: 3.5 }), P(Z([[-42, -42], [0, -82], [42, -42]]), roof, { w: 3.5 }), P(R(-10, -26, 20, 26, 1), '#7A5236', { w: 2.5 })];
export const treeP = (t = 0, s = 1, col = '#5FAE62') => { const a = Math.sin(t * 1.1 + s) * 4, B = (x, y, r) => P(C(x + a * (-y / 200), y, r), col, { w: 5 }); return [ground(0, 3, 60, 9), P(Z([[-13, 0], [-9, -110], [9, -110], [13, 0]]), WOOD), P(Z([...arc(-44 + a, -128, 46, 44, 1.4, 4.5, 14), ...arc(0 + a, -184, 58, 52, 3.3, 6.1, 16), ...arc(46 + a, -130, 46, 44, 4.8, 8, 14), ...arc(0 + a, -108, 40, 20, .3, 2.8, 8)]), col)]; };
export const cloudP = (t, x0 = 0, v = 8) => { const x = x0 + Math.sin(t * .15 + x0) * v * 3; return [P(Z([...arc(-60, 0, 40, 34, 1.6, 4.6, 12), ...arc(-10, -28, 52, 46, 3.4, 5.9, 14), ...arc(56, -2, 42, 36, 4.5, 7.8, 12)]).map(([a, b]) => [a + x, b]), '#FFFFFF', { c: '#9DB6C9', w: 4 })]; };
export const sunP = t => { const o = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .25; o.push(L([[Math.cos(a) * 72, Math.sin(a) * 72], [Math.cos(a) * (94 + 6 * Math.sin(t * 3 + i)), Math.sin(a) * (94 + 6 * Math.sin(t * 3 + i))]], GLD, 7)); } return [...o, P(C(0, 0, 54), '#FFD34D', { c: GLD })]; };
export const wheelP = (x, y, r, a = 0) => { const o = [P(C(x, y, r), '#3A3F4A'), P(C(x, y, r * .55), '#D7DBE2', { w: 4 })]; for (let i = 0; i < 5; i++) { const b = a + i / 5 * TAU; o.push(L([[x, y], [x + Math.cos(b) * r * .5, y + Math.sin(b) * r * .5]], INK, 3.5)); } return o; };
// SUV facing right, wheels on y=0, ~520 long. o: {col, driver: person opts, ang, flat}
export const suv = (t = 0, o = {}) => { const c = o.col || '#3F7FC4', b = o.bounce ? Math.sin(t * 17) * 1.6 : 0, a = o.ang || 0, Y = p => p.map(([x, y]) => [x, y + b]), out = [ground(0, 4, 280, 16)];
  out.push(P(Y(Z([[-226, -112], [-226, -222], [90, -222], [110, -210], [150, -120]])), '#CFE8F6'));
  if (o.driver) out.push(...xf(person(t, { bust: true, ...o.driver }), 28, 2 + b, .62));
  out.push(L(Y([[-150, -246], [60, -246]]), INK, 7)); for (const x of [-130, 40]) out.push(L(Y([[x, -246], [x, -232]]), INK, 6));
  out.push(P(Y(Z([[-250, -50], [-254, -128], [-236, -216], [-214, -234], [84, -234], [114, -222], [164, -142], [246, -122], [264, -98], [264, -50], [242, -38], [-240, -38]])), c, { h: [[[-222, -128], [-210, -206], [-196, -214], [-74, -214], [-74, -128]], [[-54, -128], [-54, -214], [74, -214], [96, -206], [142, -128]]].map(Y) }));
  out.push(L(Y([[-62, -122], [-62, -46]]), INK, 4)); out.push(L(Y([[70, -120], [66, -46]]), INK, 4)); out.push(L(Y([[-240, -82], [252, -78]]), '#FFFFFF', 3, { a: .5 })); out.push(P(Y(R(-46, -108, 30, 9, 4)), '#E6EAF0', { w: 3 })); out.push(P(Y(R(-160, -108, 30, 9, 4)), '#E6EAF0', { w: 3 }));
  out.push(P(Y(El(248, -92, 12, 16)), '#FFE27A', { w: 4 })); out.push(P(Y(R(-256, -110, 14, 30, 4)), RED, { w: 4 }));
  out.push(...wheelP(-150, -40, 42, a), ...wheelP(168, o.flat ? -34 : -40, 42, a)); if (o.flat) out.push(P(Z([[118, 4], [128, -14], [208, -14], [220, 4]]), '#3A3F4A')); return out; };
export const cupP = (t, o = {}) => { const s = [0, 1, 2].map(i => { const x = -22 + i * 22, u = (t * .5 + i * .3) % 1; return L([0, 1, 2, 3, 4, 5].map(k => [x + Math.sin(k * 1.2 + t * 3 + i) * 7, -104 - u * 26 - k * 9]), '#A9B4C2', 4); }); return [...s, P(Z([[-46, -84], [-36, 0], [36, 0], [46, -84]]), '#FFFFFF'), P(Z([[-43, -60], [-39, -22], [39, -22], [43, -60]]), '#B9784A', { w: 4 }), P(R(-52, -98, 104, 16, 6), '#6B4630', { w: 4 })]; };
export const clockP = (t, lab) => [P(R(-190, -80, 380, 160, 26), '#2A303C'), P(R(-168, -58, 336, 116, 12), '#101722', { w: 3 })];
export const phoneP = (o = {}) => { const w = o.w || 420, h = o.h || 800; return [ground(0, 6, w * .55, 12), P(R(-w / 2, -h, w, h, 46), '#2A303C'), P(R(-w / 2 + 18, -h + 22, w - 36, h - 44, 30), o.scr || '#F4F8FC', { w: 3 }), P(R(-46, -h + 32, 92, 16, 8), '#2A303C', { w: 2 })]; };
export const handPhone = () => [P(R(-42, -80, 84, 150, 14), '#2A303C'), P(R(-34, -66, 68, 118, 6), '#BFE3F6', { w: 3 }), P(R(-26, -56, 52, 34, 4), RED, { w: 2.5 }), P(Z([[-6, -47], [-6, -31], [8, -39]]), '#FFFFFF', { w: 1.5 })];
export const cardP = (col = BLU, o = {}) => [P(R(-150, -95, 300, 190, 20), col), P(R(-150, -62, 300, 34, 0), '#2A303C', { w: 3 }), P(R(-120, 0, 52, 38, 7), '#F5D36B', { w: 3 }), L([[-120, 64], [20, 64]], '#FFFFFF', 6), P(C(96, 56, 20), RED, { w: 3 }), P(C(118, 56, 20), '#F5B73B', { w: 3, a: .9 })];
export const billP = (w = 180, h = 92) => [P(R(-w / 2, -h / 2, w, h, 6), '#BFE5C4', { c: '#1B6B3C' }), P(R(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 4), '#D8F1DB', { c: '#1B6B3C', w: 2.5 }), P(C(0, 0, h * .29), '#BFE5C4', { c: '#1B6B3C', w: 3.5 }), L([[7, -10], [-2, -14], [-8, -7], [8, 6], [2, 13], [-8, 9]], '#1B6B3C', 4), L([[0, -19], [0, 19]], '#1B6B3C', 3)];
export const coinP = (r = 40) => [P(C(0, 0, r), '#F7C948', { c: '#9A6508' }), P(C(0, 0, r * .74), '#FFDD7A', { c: '#B97F10', w: 3 }), L([[r * .22, -r * .3], [-r * .1, -r * .42], [-r * .26, -r * .2], [r * .26, r * .16], [r * .06, r * .42], [-r * .26, r * .28]], '#9A6508', r * .1), L([[0, -r * .56], [0, r * .56]], '#9A6508', r * .08)];
export const checkP = (w = 620, h = 270) => [N(R(-w / 2 + 10, -h / 2 + 14, w, h, 10), '#4A5060', { a: .16 }), P(R(-w / 2, -h / 2, w, h, 10), '#E4F3EA', { c: '#1B6B3C' }), P(R(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6), '#F4FBF6', { c: '#7DB894', w: 3 }), L([[-w / 2 + 40, h * .28], [-w / 2 + 230, h * .28]], '#7DB894', 4), L(bez([w / 2 - 210, h * .27], [w / 2 - 170, h * .1], [w / 2 - 150, h * .42], [w / 2 - 50, h * .22]), BLU, 4)];
export const shelfP = (w = 420, h = 300, seed = 1, rows = 3) => { const o = [P(R(-w / 2, -h, w, h, 4), '#E9D9C2')], cs = ['#D8503F', '#F2B32E', '#3F7FC4', '#5FAE62', '#8D63C4', '#F08A3C', '#3E9C8F']; let k = seed * 7;
  for (let r = 0; r < rows; r++) { const y = -h + (r + 1) * h / rows; let x = -w / 2 + 14; while (x < w / 2 - 34) { k++; const bw = 24 + hash(k) * 22, bh = (h / rows) * (.42 + hash(k + 40) * .32), c = cs[Math.floor(hash(k + 9) * cs.length)]; if (hash(k + 3) > .6) o.push(P(Z([[x + 4, y - 8], [x + 4, y - bh], [x + bw * .35, y - bh - 10], [x + bw * .65, y - bh - 10], [x + bw - 4, y - bh], [x + bw - 4, y - 8]]), c, { w: 3 })); else o.push(P(R(x, y - bh, bw, bh - 8, 3), c, { w: 3 })); x += bw + 5; } o.push(P(R(-w / 2, y - 10, w, 12, 2), WOOD, { w: 3.5 })); } return o; };
export const frameP = (w = 480, h = 400) => [N(R(-w / 2 + 12, -h / 2 + 16, w, h, 8), '#4A5060', { a: .18 }), P(R(-w / 2, -h / 2, w, h, 8), '#FFFFFF'), P(R(-w / 2 + 20, -h / 2 + 20, w - 40, h - 100, 3), '#D6ECF8', { w: 3 })];
export const tireP = (flat = 0) => [ground(0, 6, 120, 12), P(Z(arc(0, -86 + flat * 18, 90 + flat * 12, 90 - flat * 18, 0, TAU)), '#3A3F4A'), P(C(0, -86 + flat * 14, 46), '#D7DBE2'), P(C(0, -86 + flat * 14, 12), '#8A9099', { w: 4 }), ...[0, 1, 2, 3, 4].map(i => L([[Math.cos(i * TAU / 5) * 16, -72 + Math.sin(i * TAU / 5) * 16 - 14 + flat * 14], [Math.cos(i * TAU / 5) * 42, -86 + flat * 14 + Math.sin(i * TAU / 5) * 42]], INK, 4)), ...(flat ? [P(Z([[-100, 4], [-70, -26], [70, -26], [100, 4]]), '#3A3F4A')] : [])];
export const pigP = (broken = 0) => { const o = [ground(20, 6, 190, 14)];
  if (!broken) return [...o, P(Z([[-70, -30], [-70, 2], [-40, 2], [-36, -26]]), PINK), P(Z([[50, -30], [54, 2], [86, 2], [88, -34]]), PINK), P(El(10, -92, 138, 84), PINK), P(Z([[-74, -154], [-66, -196], [-32, -168]]), PINK), P(El(-128, -84, 24, 30), '#F7B6C5'), N(C(-134, -84, 4), INK), N(C(-122, -84, 4), INK), N(C(-86, -112, 6), INK), L([[-20, -168], [36, -168]], INK, 8), L(arc(158, -100, 16, 14, 2, 7, 10), INK, 5), L(arc(-84, -64, 16, 10, .3, 2.4, 6), INK, 4)];
  const zz = [[10, -172], [28, -150], [6, -128], [30, -104], [8, -80], [26, -52], [10, -12]];
  o.push(P(Z([...arc(90, -88, 104, 82, -1.9, 1.9, 18), ...zz.map(([a, b]) => [a + 62, b]).reverse()]), PINK), P(Z(zz.map(([a, b]) => [a + 62, b]).concat([[112, -30], [122, -90], [108, -150]])), '#A85468', { w: 4 }), P(Z([[110, -20], [112, 2], [142, 2], [144, -24]]), PINK));
  o.push(P(Z([[-104, -26], [-104, 2], [-74, 2], [-70, -22]]), PINK), P(Z([...zz, ...arc(-40, -88, 104, 80, 1.1, 5.1, 20)]), PINK), P(Z([[-100, -146], [-96, -188], [-62, -164]]), PINK), P(El(-142, -80, 22, 28), '#F7B6C5'), N(C(-148, -80, 4), INK), N(C(-136, -80, 4), INK), N(C(-102, -106, 6), INK), L([[-116, -122], [-92, -128]], INK, 4), L(arc(-100, -50, 15, 9, PI + .3, TAU - .3, 6), INK, 4));
  o.push(P(Z([[-10, 6], [10, -22], [34, 2]]), PINK, { w: 4 }), P(Z([[196, 8], [214, -20], [240, 4]]), PINK, { w: 4 }), P(Z([[-196, 10], [-176, -12], [-158, 8]]), PINK, { w: 4 })); return o; };
export const walletP = (t = 0, o = {}) => { const m = (t * 1) % 6, out = [P(Z([[-110, -70], [110, -70], [100, 20], [-100, 20]]), '#5E3A24'), P(Z([[-92, -56], [92, -56], [84, 14], [-84, 14]]), '#3A2214', { w: 4 }), P(Z([[-114, -24], [-104, 62], [104, 62], [114, -24], [60, -8], [0, -4], [-60, -8]]), '#8A5733')]; if (o.moth) { const u = t - o.moth; if (u > 0) { const k = cl(u / 5), x = 10 + Math.sin(u * 2.2) * 46, y = -60 - k * 190, f = Math.abs(Math.sin(t * 16)); out.push(P(Z([[x, y], [x - 26 * f - 4, y - 18], [x - 22 * f - 2, y + 14]]), '#B9B2A8', { w: 3 }), P(Z([[x, y], [x + 26 * f + 4, y - 18], [x + 22 * f + 2, y + 14]]), '#CFC8BD', { w: 3 }), L([[x, y - 12], [x, y + 14]], INK, 4)); } } return out; };
export const tvP = (w = 620, h = 400) => [ground(0, 6, w * .45, 14), P(Z([[-90, 0], [-60, -40], [60, -40], [90, 0]]), '#3A3F4A'), P(R(-w / 2, -h - 36, w, h, 22), '#2A303C'), P(R(-w / 2 + 22, -h - 14, w - 44, h - 44, 10), '#CDE9F8', { w: 3 })];
export const signP = (col = BLU) => [ground(0, 3, 40, 7), P(R(-7, -260, 14, 260, 3), '#9AA3B0', { w: 4 }), P(R(-60, -330, 120, 100, 14), col)];
export const busP = (c = '#8A9099') => [P(R(-36, -40, 72, 56, 8), '#FFFFFF', { w: 3 }), P(R(-28, -32, 56, 24, 3), SKY, { w: 2.5 }), N(C(-18, 18, 8), INK), N(C(18, 18, 8), INK)];
export const hospP = () => [ground(0, 4, 200, 14), P(R(-180, -200, 360, 200, 4), '#F2F6FA'), P(R(-70, -270, 140, 270, 4), '#E4ECF4'), P(Z([[-14, -252], [14, -252], [14, -230], [36, -230], [36, -202], [14, -202], [14, -180], [-14, -180], [-14, -202], [-36, -202], [-36, -230], [-14, -230]]), RED, { w: 4 }), P(R(-30, -74, 60, 74, 3), SKY, { w: 4 }), L([[0, -74], [0, 0]], INK, 3.5), ...[-150, -104, 84, 130].flatMap(x => [-160, -100].map(y => P(R(x - 10, y, 32, 34, 2), SKY, { w: 3 })))];
export const shieldP = (col = '#7DB8E8') => [P(Z([[0, -150], ...qb([0, -150], [60, -112], [120, -118], 8), ...qb([120, -118], [122, 60], [0, 130], 14), ...qb([0, 130], [-122, 60], [-120, -118], 14), ...qb([-120, -118], [-60, -112], [0, -150], 8)]), col), P(Z([[-16, -66], [16, -66], [16, -30], [52, -30], [52, 2], [16, 2], [16, 38], [-16, 38], [-16, 2], [-52, 2], [-52, -30], [-16, -30]]), '#FFFFFF', { w: 4 })];
export const envP = (stamp = RED) => [P(R(-100, -64, 200, 128, 6), '#FFF8EC'), L([[-98, -60], [0, 16], [98, -60]], INK, 4), P(R(-60, 24, 120, 30, 4), '#F8CEC8', { c: stamp, w: 3 })];
export const calP = () => [N(R(-172, -152, 360, 330, 14), '#4A5060', { a: .16 }), P(R(-180, -165, 360, 330, 14), '#FFFFFF'), P(Z([[-180, -98], [-180, -151], ...arc(-166, -151, 14, 14, PI, PI * 1.5, 4), ...arc(166, -151, 14, 14, -PI / 2, 0, 4), [180, -98]]), RED), ...[-90, 90].map(x => P(R(x - 8, -190, 16, 46, 8), '#9AA3B0', { w: 4 })), ...[1, 2, 3].map(i => L([[-180, -98 + i * 66], [180, -98 + i * 66]], '#B9C0CA', 3)), ...[1, 2, 3, 4].map(i => L([[-180 + i * 72, -98], [-180 + i * 72, 165]], '#B9C0CA', 3))];
export const clipP = (w = 300, h = 380) => [N(R(-w / 2 + 10, -h / 2 + 12, w, h, 12), '#4A5060', { a: .16 }), P(R(-w / 2, -h / 2, w, h, 12), WOOD), P(R(-w / 2 + 20, -h / 2 + 34, w - 40, h - 56, 3), '#FFFFFF', { w: 3 }), P(R(-52, -h / 2 - 16, 104, 38, 8), '#9AA3B0')];
export const boltP = () => [P(Z([[20, -190], [-74, 14], [-10, 14], [-44, 190], [86, -44], [16, -44], [66, -190]]), '#FFD34D', { c: '#B97F10' })];
export const dominoP = (w = 74, h = 200, col = '#FFF8EC') => [P(R(-w, -h, w, h, 10), col)];
export const bergP = () => ({ top: [P(Z([[-250, 0], [-190, -90], [-120, -110], [-60, -220], [20, -250], [70, -170], [150, -130], [230, -40], [260, 0]]), '#F3FAFE', { c: '#5F93B8' }), L([[-60, -220], [-30, -120], [-80, -60]], '#9CC4DE', 4), L([[70, -170], [90, -90], [150, -50]], '#9CC4DE', 4)], bot: [P(Z([[-250, 0], [-420, 90], [-380, 230], [-240, 330], [-120, 440], [40, 470], [210, 380], [350, 280], [420, 130], [260, 0]]), '#8FC3E3', { c: '#3E76A0' }), L([[-250, 0], [-160, 160], [-240, 330]], '#5F9DC4', 4), L([[260, 0], [190, 180], [210, 380]], '#5F9DC4', 4)] });
export const cushP = () => [P(Z([[-150, -34], ...arc(0, -40, 150, 26, PI, TAU, 14), [176, -58], [164, 0], [178, 50], ...arc(0, 30, 160, 28, 0, PI, 14), [-178, 50], [-164, 0], [-176, -58]]), '#9BD3AE'), L([[-60, -8], [-40, 10]], INK, 4), L([[44, -10], [62, 8]], INK, 4), P(C(0, 0, 8), '#1E9650', { w: 3 })];
export const wallS = (col, w, h) => [P(R(-w / 2, -h, w, h, 6), col)];
// the INTEREST monster: a shaggy purple sack with horns and a big toothy mouth that opens and shuts
export const beastP = (t, o = {}) => { const a = 18 + 46 * Math.abs(Math.sin(t * (o.v || 4))), B = '#8E5BC2', fur = []; for (let i = 0; i <= 14; i++) fur.push([170 - i * 24.3, i % 2 ? -4 : 10]);
  const teeth = (y, s) => { const z = [[-112, y]]; for (let i = 0; i < 7; i++) { z.push([-112 + (i + .5) * 32, y + s * 26], [-112 + (i + 1) * 32, y]); } return Z(z); };
  return [ground(0, 8, 190, 14), P(Z([[-96, -300], [-120, -370], [-52, -322]]), '#F2E2C4'), P(Z([[96, -300], [120, -370], [52, -322]]), '#F2E2C4'), P(Z([[-170, 0], [-176, -200], ...arc(0, -210, 172, 120, PI, TAU, 22), [176, -200], ...fur]), B), P(R(-126, -150 - a / 2, 252, 40 + a, 24), '#4A1526'), P(teeth(-148 - a / 2, 1), '#FFFFFF', { w: 3 }), P(teeth(-112 + a / 2, -1), '#FFFFFF', { w: 3 }),
    ...[-52, 52].flatMap(x => [P(C(x, -248, 30), '#FFFFFF'), N(C(x + 8, -244, 12), INK)]), L([[-88, -292], [-30, -272]], INK, 8), L([[88, -292], [30, -272]], INK, 8), P(tube([-168, -150], [-220, -110], [-200, -60], 34, 26), B), P(tube([168, -150], [220, -110], [200, -60], 34, 26), B)]; };
export const crownP = () => [P(Z([[-60, 30], [-72, -36], [-32, -4], [0, -54], [32, -4], [72, -36], [60, 30]]), '#FFD34D', { c: '#B97F10' })];
export const globeP = (t, r = 130) => { const k = (t * 14) % (r * 2); return [ground(0, r + 14, r * .9, 12), P(C(0, 0, r), '#9FD3F0'), ...[[-60, -50, 44, 30], [30, -20, 52, 40], [-20, 60, 50, 26], [80, 60, 24, 18]].map(([x, y, a, b]) => P(El(x + Math.sin(t * .4) * 12, y, a, b), '#7CC48A', { w: 3.5 })), L(C(0, 0, r), INK, 6)]; };
export const cashP = (n = 5, w = 150) => [...Array(n)].flatMap((_, i) => { const y = -i * 22; return [P(R(-w / 2 + hash(i) * 8 - 4, y - 20, w, 20, 4), '#BFE5C4', { c: '#1B6B3C', w: 3.5 }), N(R(-16 + hash(i) * 8 - 4, y - 19, 32, 18, 1), '#F5E6B8')]; });
export const toolP = () => [P(Z([[-60, 90], [-90, 60], [30, -60], ...arc(60, -80, 50, 50, 2.6, 5.2, 8), [66, -92], [86, -66], ...arc(60, -80, 50, 50, -.3, 1.8, 8)]), '#B9C0CA')];
export { tube, hash, Z, es, cl, lp };
