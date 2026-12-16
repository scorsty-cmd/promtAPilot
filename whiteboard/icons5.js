// Extra doodles for "3 ETFs That Can Make You a Millionaire" (16 Dec 2026). Same conventions as lib.js: local units, centred at 0,0.
import { arc, circ, ell, rect, shapeRect, qb, bez } from './lib.js';
import { I } from './icons4.js';
const TAU = Math.PI * 2;
const mugOut = [[-62, -70], [-54, 80], [54, 80], [62, -70]];
const cloudOut = [...arc(-90, 10, 52, 46, 1.6, 4.5, 14), ...arc(-24, -38, 70, 62, 3.5, 6.0, 16), ...arc(72, -2, 60, 54, 4.5, 7.7, 14).slice(1), [-90, 56]];
const treeTop = [...arc(-80, -40, 70, 62, 1.3, 4.5, 14), ...arc(0, -110, 92, 76, 3.2, 6.1, 18), ...arc(86, -36, 70, 64, 4.6, 7.9, 14), ...arc(0, 20, 110, 44, .3, 2.85, 14)];
Object.assign(I, {
  moon: (r = 60) => [[...arc(0, 0, r, r, 1.0, TAU - 1.0, 24), ...qb([Math.cos(1) * r, -Math.sin(1) * r], [-r * .05, 0], [Math.cos(1) * r, Math.sin(1) * r], 12).slice(1)]],
  star: (r = 18) => { const o = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; o.push([Math.cos(a) * q, Math.sin(a) * q]); } return [o]; },
  // lottery: three numbered balls are drawn separately; this is the ball outline + shine
  lottoBall: (r = 46) => [circ(0, 0, r), arc(-r * .2, -r * .2, r * .55, r * .55, 3.5, 4.4, 6)],
  // monitor with a candlestick chart
  monitor: () => { const p = [rect(-170, -120, 340, 220, 12), [[-30, 100], [-40, 150], [40, 150], [30, 100]], [[-80, 150], [80, 150]]];
    const C = [[-120, -20, 30], [-80, -40, -20], [-40, 10, 40], [0, -10, -50], [40, -50, -10], [80, -70, -30], [120, -40, -80]];
    for (const [x, a, b] of C) { p.push([[x, Math.min(a, b) - 18], [x, Math.max(a, b) + 18]]); p.push(rect(x - 10, Math.min(a, b), 20, Math.abs(b - a) + 6, 3)); } return p; },
  mug: () => [mugOut, ell(0, -70, 62, 14), arc(66, 4, 34, 38, -1.5, 1.5, 12), arc(66, 4, 18, 22, -1.4, 1.4, 10)],
  mugShape: () => [...mugOut, ...arc(0, -70, 62, 14, 0, Math.PI, 10)],
  steam: () => [bez([-24, 0], [-44, -30], [-4, -50], [-24, -86], 14), bez([12, 0], [-8, -30], [32, -50], [12, -86], 14)],
  chip: () => { const p = [rect(-70, -70, 140, 140, 10), rect(-36, -36, 72, 72, 6)]; for (let i = -2; i <= 2; i++) { const k = i * 26; p.push([[k, -70], [k, -96]], [[k, 70], [k, 96]], [[-70, k], [-96, k]], [[70, k], [96, k]]); } return p; },
  chipShape: () => shapeRect(-70, -70, 140, 140, 10),
  cloudRain: () => [cloudOut],
  cloudRainShape: () => cloudOut,
  rainDrop: (h = 34) => [[[0, 0], [-6, h]]],
  coinStack: (n = 5, w = 70) => { const p = []; for (let i = 0; i < n; i++) p.push(arc(0, -i * 22, w, 18, 0, Math.PI, 14), [[-w, -i * 22], [-w, -i * 22 - 22]], [[w, -i * 22], [w, -i * 22 - 22]]); p.push(ell(0, -n * 22, w, 18)); return p; },
  coinStackShape: (n = 5, w = 70) => [[-w, 0], ...arc(0, 0, w, 18, Math.PI, 0, 10).reverse(), [w, -n * 22], ...arc(0, -n * 22, w, 18, 0, -Math.PI, 12)],
  // circular "self-sustaining cycle" of three arrows around (0,0)
  cycle: (r = 200) => { const p = []; for (let k = 0; k < 3; k++) { const a0 = -Math.PI / 2 + k * TAU / 3 + .32, a1 = a0 + TAU / 3 - .64; const A = arc(0, 0, r, r, a0, a1, 24); const e = A[A.length - 1], ang = a1 + Math.PI / 2;
      p.push(A, [[e[0] + Math.cos(ang + 2.6) * 30, e[1] + Math.sin(ang + 2.6) * 30], e, [e[0] + Math.cos(ang - 2.6) * 30, e[1] + Math.sin(ang - 2.6) * 30]]); } return p; },
  paycheck: () => [rect(-170, -80, 340, 160, 10), [[-140, -44], [-20, -44]], [[-140, -10], [40, -10]], rect(60, -50, 90, 50, 6), [[-140, 46], [-30, 46]], [[40, 50], [140, 40]]],
  paycheckShape: () => shapeRect(-170, -80, 340, 160, 10),
  moneyTree: () => [[[-20, 160], [-14, 30], [-60, -20]], [[20, 160], [14, 30], [50, -10]], [[-14, 70], [14, 70]], treeTop, [[-130, 160], [130, 160]]],
  moneyTreeShape: () => treeTop,
  sun: (r = 50) => { const p = [circ(0, 0, r)]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([[Math.cos(a) * (r + 14), Math.sin(a) * (r + 14)], [Math.cos(a) * (r + 40), Math.sin(a) * (r + 40)]]); } return p; },
  // shopping cart (lib's cart was replaced by the roller-coaster cart in icons4)
  shopCart: () => [[[-140, -80], [-100, -80], [-70, 50], [100, 50], [120, -40], [-90, -40]], circ(-50, 84, 18), circ(80, 84, 18)],
  dice: () => [rect(-60, -60, 120, 120, 18), circ(-28, -28, 9, 0), circ(28, 28, 9, 0), circ(0, 0, 9, 0), circ(28, -28, 9, 0), circ(-28, 28, 9, 0)],
  snail: () => [[...arc(10, -40, 60, 60, Math.PI * .1, Math.PI * 2.3, 30), ...arc(16, -36, 36, 36, Math.PI * .3, Math.PI * 2.1, 20), ...arc(20, -34, 14, 14, 0, Math.PI * 1.8, 10)], [[-110, 20], [110, 20], [130, -10]], [[-110, 20], [-120, -30], [-100, -56]], [[-118, -30], [-140, -70]], circ(-100, -60, 6, 0), circ(-142, -74, 6, 0)],
  yawn: () => [ell(0, 0, 16, 22)],
  finish: (w = 520) => [[[-w / 2, 140], [-w / 2, -150]], [[w / 2, 140], [w / 2, -150]], rect(-w / 2, -150, w, 80, 6)],
  ladder: (h = 400, n = 6) => { const p = [[[-50, 0], [-50, -h]], [[50, 0], [50, -h]]]; for (let i = 1; i <= n; i++) p.push([[-50, -i * h / (n + 1)], [50, -i * h / (n + 1)]]); return p; },
  building: (w, h, wins = 2) => { const p = [rect(-w / 2, -h, w, h, 3)]; const cw = (w - 20) / wins; for (let r = 0; r < Math.floor((h - 20) / 46); r++) for (let c = 0; c < wins; c++) p.push(rect(-w / 2 + 10 + c * cw + cw * .2, -h + 16 + r * 46, cw * .6, 24, 2)); return p; },
  heart: (s = 1) => [[[0, 30 * s], ...bez([0, 30 * s], [-50 * s, -6 * s], [-30 * s, -44 * s], [0, -22 * s], 10).slice(1), ...bez([0, -22 * s], [30 * s, -44 * s], [50 * s, -6 * s], [0, 30 * s], 10).slice(1)]],
  exit: () => [rect(-70, -130, 140, 260, 4), [[-30, -10], [40, -10]], [[20, -30], [40, -10], [20, 10]]],
  jarShape: () => [[-50, -60], [-58, -40], [-58, 90], [58, 90], [58, -40], [50, -60]],
  squeeze: () => [[[-60, -50], [-90, 0], [-60, 50]], [[60, -50], [90, 0], [60, 50]]],
});
export { I };
