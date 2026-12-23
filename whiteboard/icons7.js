// Extra doodles for "5 Minimalist Money Rules" (23 Dec 2026). Same conventions as lib.js: local units, centred at 0,0.
import { arc, circ, ell, rect, shapeRect, qb } from './lib.js';
import { I } from './icons6.js';
const TAU = Math.PI * 2;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cushOut = [[-150, -40], ...arc(0, -40, 150, 28, Math.PI, TAU, 14).slice(1), [150, -40], [168, 30], ...arc(0, 30, 168, 30, 0, Math.PI, 14).slice(1), [-168, 30]];
const weightOut = [[-120, 110], [-80, -40], [80, -40], [120, 110]];
const boulderOut = [[-170, 90], [-190, 10], [-140, -80], [-40, -120], [70, -110], [160, -60], [190, 30], [160, 90]];
const stopOut = [...Array(8)].map((_, i) => [Math.cos(i / 8 * TAU + TAU / 16) * 90, Math.sin(i / 8 * TAU + TAU / 16) * 90]);
Object.assign(I, {
  padlock: () => [rect(-60, -10, 120, 100, 14), arc(0, -10, 42, 56, Math.PI, TAU, 14), circ(0, 32, 12), [[0, 42], [0, 66]]],
  padlockShape: () => shapeRect(-60, -10, 120, 100, 14),
  cushion: () => [cushOut.concat([cushOut[0]]), [[-60, -10], [-40, 10]], [[40, -14], [60, 6]], [[-150, -40], [-176, -66]], [[150, -40], [176, -66]], [[-168, 30], [-196, 56]], [[168, 30], [196, 56]]],
  cushionShape: () => cushOut,
  // fishing hook, eye at the top (0,-140)
  hook: () => [circ(0, -150, 14), [[0, -136], [0, 40]], [...arc(-40, 40, 40, 44, 0, Math.PI * .95, 12)], [[-80, 44], [-70, 18], [-62, 44]]],
  // a messy scribble ball ("the system is a mess")
  tangle: (r = 110, seed = 4) => { const m = mulberry(seed), p = []; let a = 0;
    for (let i = 0; i < 90; i++) { a += .5 + m() * .9; const rr = r * (.25 + .75 * m()); p.push([Math.cos(a) * rr, Math.sin(a) * rr * .85]); } return [p]; },
  stopSign: () => [stopOut.concat([stopOut[0]]), [[0, 90], [0, 260]]],
  stopShape: () => stopOut,
  weight: () => [weightOut.concat([weightOut[0]]), arc(0, -40, 46, 50, Math.PI, TAU, 12)],
  weightShape: () => weightOut,
  boulder: () => [boulderOut.concat([boulderOut[0]]), [[-60, -40], [-10, -10]], [[60, 10], [110, 30]]],
  boulderShape: () => boulderOut,
  coinF: (r = 44) => [circ(0, 0, r), circ(0, 0, r - 10, 0)],
  coinFShape: (r = 44) => circ(0, 0, r),
  face2: (mood = 'stress', r = 60) => { const p = [circ(0, 0, r)];
    if (mood === 'stress') p.push([[-30, -14], [-12, -6]], [[12, -6], [30, -14]], [[-24, 26], [-12, 18], [0, 26], [12, 18], [24, 26]]);
    if (mood === 'bored') p.push([[-30, -8], [-10, -8]], [[10, -8], [30, -8]], [[-16, 26], [16, 26]]);
    if (mood === 'tired') p.push(arc(-20, -8, 11, 6, .2, Math.PI - .2, 6), arc(20, -8, 11, 6, .2, Math.PI - .2, 6), ell(0, 26, 10, 12));
    if (mood === 'happy') p.push(circ(-20, -10, 6, 0), circ(20, -10, 6, 0), arc(0, 12, 26, 18, .2, Math.PI - .2, 10));
    return p; },
  // calendar page with a big blank area for a day number
  page: () => [rect(-100, -110, 200, 220, 14), [[-100, -50], [100, -50]], [[-50, -130], [-50, -90]], [[50, -130], [50, -90]]],
  pageShape: () => shapeRect(-100, -110, 200, 220, 14),
});
export { I };
