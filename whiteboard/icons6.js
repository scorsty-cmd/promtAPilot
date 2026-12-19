// Extra doodles for "Why Markets Crash So Fast" (19 Dec 2026). Same conventions as lib.js: local units, centred at 0,0.
import { arc, circ, ell, rect, shapeRect, qb, bez } from './lib.js';
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
import { I } from './icons5.js';
const TAU = Math.PI * 2;
const tombOut = [[-90, 110], [-90, -30], ...arc(0, -30, 90, 90, Math.PI, TAU, 22).slice(1), [90, 110]];
const balloonOut = [...arc(0, 0, 70, 86, Math.PI * .5, Math.PI * 2.5, 30)];
const iceOut = [[-560, -50], [520, -50], [600, 50], [-480, 50]];
const thoughtOut = [...arc(-120, 10, 70, 60, 1.7, 4.5, 14), ...arc(-30, -50, 90, 70, 3.5, 6.0, 16), ...arc(110, -20, 80, 66, 4.4, 7.4, 14).slice(1), ...arc(10, 60, 120, 40, .4, 2.75, 14).slice(1)];
Object.assign(I, {
  // branching crack starting at (0,0) heading right; seed makes it repeatable
  crack: (len = 300, seed = 3, br = 3) => {
    const r = mulberry(seed), out = [], main = [[0, 0]]; let x = 0, y = 0;
    while (x < len) { x += 18 + r() * 22; y += (r() - .5) * 34; main.push([x, y]); }
    out.push(main);
    for (let b = 0; b < br; b++) { const s = main[2 + Math.floor(r() * (main.length - 3))]; const p = [s]; let bx = s[0], by = s[1]; const dir = r() < .5 ? -1 : 1;
      for (let k = 0; k < 3 + Math.floor(r() * 3); k++) { bx += 10 + r() * 20; by += dir * (12 + r() * 20); p.push([bx, by]); } out.push(p); }
    return out; },
  tomb: () => [tombOut, [[-130, 110], [130, 110]]],
  tombShape: () => tombOut,
  balloon: () => [balloonOut, [[0, 86], [-10, 102], [10, 102], [0, 86]], arc(-26, -30, 26, 34, 3.4, 4.4, 8)],
  balloonShape: () => balloonOut,
  virus: (r = 60) => { const p = [circ(0, 0, r)]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p.push([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * (r + 26), Math.sin(a) * (r + 26)]], circ(Math.cos(a) * (r + 34), Math.sin(a) * (r + 34), 8, 0)); }
    p.push(circ(-18, -12, 10, 0), circ(20, 14, 13, 0)); return p; },
  bandage: () => [rect(-130, -40, 260, 80, 40), rect(-42, -40, 84, 80, 6), ...[[-90, -12], [-90, 12], [-70, 0], [70, 0], [90, -12], [90, 12]].map(([x, y]) => circ(x, y, 4, 0))],
  bandageShape: () => shapeRect(-130, -40, 260, 80, 40),
  // pendulum hanging from (0,0), length L (draw it, then rotate around the pivot)
  pendulum: (L = 300, r = 46) => [[[-60, 0], [60, 0]], [[0, 0], [0, L - r]], circ(0, L, r)],
  thought: () => [thoughtOut, circ(-150, 120, 22), circ(-190, 168, 13)],
  thoughtShape: () => thoughtOut,
  ice: () => [iceOut.concat([iceOut[0]]), [[-480, 50], [-480, 80], [600, 80], [600, 50]], [[-380, -20], [-300, -20]], [[100, 10], [220, 10]], [[300, -26], [360, -26]]],
  iceShape: () => iceOut,
  steering: (R = 110) => [circ(0, 0, R), circ(0, 0, R - 18, 0), circ(0, 0, 26), [[-26, 0], [-R + 18, 0]], [[26, 0], [R - 18, 0]], [[0, 26], [0, R - 18]]],
  seesaw: (w = 520) => [[[-w / 2, 0], [w / 2, 0]], [[-w / 2, -10], [w / 2, -10]], [[-50, 120], [0, -4], [50, 120], [-50, 120]]],
  bedrock: (w = 900, h = 110) => { const p = [rect(-w / 2, 0, w, h, 4)]; for (let x = -w / 2 + 30; x < w / 2; x += 60) p.push([[x, h - 6], [x + 50, 6]]); return p; },
  sign: (w = 220, h = 100) => [rect(-w / 2, -h - 60, w, h, 10), [[0, -60], [0, 120]]],
  signShape: (w = 220, h = 100) => shapeRect(-w / 2, -h - 60, w, h, 10),
  warn: (s = 1) => [[[0, -80 * s], [86 * s, 70 * s], [-86 * s, 70 * s], [0, -80 * s]], [[0, -30 * s], [0, 22 * s]], [[0, 44 * s], [1, 46 * s]]],
  warnShape: (s = 1) => [[0, -80 * s], [86 * s, 70 * s], [-86 * s, 70 * s]],
  speed: (w = 160, n = 4) => [...Array(n)].map((_, i) => [[-w / 2 + (i % 2) * 30, -45 + i * 30], [w / 2, -45 + i * 30]]),
  face: (mood = 'shock', r = 60) => { const p = [circ(0, 0, r)];
    if (mood === 'shock') p.push(circ(-20, -10, 9), circ(20, -10, 9), ell(0, 26, 12, 16), [[-34, -34], [-12, -30]], [[12, -30], [34, -34]]);
    if (mood === 'greed') p.push([[-30, -18], [-10, -18]], [[10, -18], [30, -18]], arc(0, 14, 28, 20, .1, Math.PI - .1, 12), [[-28, 17], [28, 17]]);
    if (mood === 'calm') p.push(arc(-20, -8, 10, 6, Math.PI + .2, TAU - .2, 6), arc(20, -8, 10, 6, Math.PI + .2, TAU - .2, 6), arc(0, 16, 22, 14, .3, Math.PI - .3, 10));
    return p; },
  candles: (n = 7, seed = 5, down = true, H = 300) => { const r = mulberry(seed), ds = [];
    for (let i = 0; i < n; i++) ds.push((20 + r() * 40) * (r() < .2 ? -.5 : 1));
    const tot = ds.reduce((a, b) => a + b, 0), k = H / tot, p = []; let y = (down ? -1 : 1) * H / 2;
    ds.forEach((d0, i) => { const x = -((n - 1) / 2) * 56 + i * 56, d = (down ? 1 : -1) * d0 * k, y2 = y + d, wk = 10 + (i * 7 % 13);
      p.push([[x, Math.min(y, y2) - wk], [x, Math.max(y, y2) + wk]], rect(x - 14, Math.min(y, y2), 28, Math.max(10, Math.abs(d)), 3)); y = y2; }); return p; },
  bank2: () => [[[-150, -60], [0, -140], [150, -60], [-150, -60]], [[-140, 90], [140, 90]], [[-160, 118], [160, 118]], ...[-100, -50, 0, 50, 100].map(x => [[x, -46], [x, 90]])],
  podium: () => [rect(-120, -40, 240, 120, 6), [[-150, 80], [150, 80]]],
});
export { I };
