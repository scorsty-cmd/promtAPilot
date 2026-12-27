// "The Average American Is Worse Off Than You Think" storyboard (27 Dec 2026). Every anchor is a spoken phrase from words.json (built by prep.py).
import { board, S, F, T, O, focus, follow, along, ride, pop, fadeAt, sfx, shake, alarm, hud, every, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease, lerp } from '../../engine.js';
import { arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, qb, bez, tf } from '../../lib.js';
import * as A from '../../art.js';
const { P, L, N, xf, C, R, Z, El, person } = A;
let WD = [], CUR = 0;
function W(phrase, off = 0) {
  const p = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/);
  for (let i = 0; i < WD.length; i++) { if (WD[i][0] < CUR - 17) continue; if (p.every((x, k) => WD[i + k] && WD[i + k][2] === x)) { CUR = WD[i][0]; return WD[i][0] + off; } }
  throw new Error('phrase not found: ' + phrase);
}
let px = 0;
const pan = (t, o = {}) => board([px += 2100, 0], 'pan', t, o), dolly = t => pan(t, { dip: .42, panDur: 1.5 });
const erase = (t, chapter) => board([px, 0], 'erase', t, { chapter });
const PUR = '#7B4FB8', MUST = A.MUST;
const money = v => '$' + Math.round(v).toLocaleString('en-US');
const k01 = (t, a, d) => ease(clamp((t - a) / d));
// painted object at (x, y): f = parts or (t) => parts
const ob = (at, f, x, y, s = 1, o = {}) => O(at, typeof f === 'function' ? t => xf(f(t), x, y, s, typeof o.r === 'function' ? o.r(t) : o.r || 0) : xf(f, x, y, s, typeof o.r === 'number' ? o.r : 0), { ...o, anim: o.anim ?? (o.pop ? pop(x, y - (o.py || 0)) : undefined) });
const man = (at, x, y, s, o = {}, oo = {}) => ob(at, t => person(t, o), x, y, s, oo);
const txt = (at, s, x, y, size, o = {}) => T(at, s, x, y, size, { wt: 800, ...o });
const pin = (at, s, x, y, size, o = {}) => T(at, s, x, y, size, { wt: 800, free: true, dur: .22, anim: pop(x, y - size * .3), ...o });
const title = (at, s, col = INK, size = 70) => txt(at, s, 920, 130, size, { col, maxW: 1260 });
const src = (at, s, x = 960, y = 1052) => T(at, s, x, y, 26, { wt: 600, col: GRY, free: true, dur: .3 });
const hl = (at, x, y, w, col = '#FFE45C') => S(at, [[[x, y + 4], [x + w * .5, y - 2], [x + w, y + 3]]], { col, w: 54, alpha: .55, layer: 0, amp: .6, dur: .3, gap: .01 });
function label(at, s, x, y, w, col, fc, size = 44, h = 86, o = {}) { O(at, [P(R(x - w / 2, y - h / 2, w, h, 18), fc, { c: col, w: 5 })], { free: true, dur: .25, anim: o.anim || pop(x, y) }); T(at + .08, s, x, y + size * .34, size, { wt: 800, col: o.tcol || col, maxW: w - 30, free: true, dur: .2, anim: o.anim || pop(x, y) }); }
function stamp(at, s, x, y, col, fc, w = 520, size = 60, r = -.06, layer = 1) { const h = size * 1.9; O(at, xf([P(R(-w / 2, -h / 2, w, h, 12), fc, { c: col, w: 8 }), L([...R(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8)], col, 3)], x, y, 1, r), { free: true, dur: .16, layer, anim: pop(x, y, .3) }); T(at + .03, s, x, y + size * .35, size, { wt: 800, col, rot: r, maxW: w - 50, free: true, dur: .1, anim: pop(x, y, .3) }); sfx.push({ k: 'stamp', t: at + .06 }); }
const X = (at, x, y, s = 1.6, o = {}) => S(at, cross(x, y, s), { col: RED, w: 13, dur: .25, ...o });
const V = (at, x, y, s = 1.4, o = {}) => S(at, check(x, y, s), { col: GRN, w: 13, dur: .25, ...o });
const jolt = (t0, amp = 10, d = .6) => t => t > t0 && t < t0 + d ? Math.sin((t - t0) * 46) * amp * (1 - (t - t0) / d) : 0;

// ---- HUD: "CASH LEFT" battery that loses a cell with every bill ----
let HUD0 = 1e9, HUD1 = 0; const DR = [];
function battery(g, t) {
  if (globalThis.NOHUD) return;
  const k = ease(clamp((t - HUD0) / .5)) * (1 - ease(clamp((t - HUD1 + .5) / .5))), x = 1588, y = 24, w = 304, h = 100; if (k <= 0) return;
  g.globalAlpha = k; g.translate(0, (1 - k) * -50);
  const left = 6 - DR.filter(d => t > d[0] + .3).length, col = left > 4 ? GRN : left > 2 ? GLD : RED, hit = DR.find(d => t > d[0] && t < d[0] + .5); if (hit) g.translate(Math.sin((t - hit[0]) * 50) * 7 * (1 - (t - hit[0]) * 2), 0);
  g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill(); g.stroke();
  g.font = '800 25px "Shantell Sans"'; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('CASH LEFT', x + w / 2 - 6, y + 33);
  g.lineWidth = 4.5; g.beginPath(); g.roundRect(x + 24, y + 45, 244, 40, 9); g.stroke(); g.fillStyle = INK; g.beginPath(); g.roundRect(x + 270, y + 56, 10, 18, 4); g.fill();
  for (let i = 0; i < 6; i++) { const d = DR[5 - i] ; const q = i === 0 ? 1 : d ? 1 - clamp((t - d[0]) / .45) : 1; if (q <= 0) continue; g.save(); g.globalAlpha = k * q * (left === 1 ? .55 + .45 * Math.sin(t * 7) : 1); g.fillStyle = col; g.beginPath(); g.roundRect(x + 31 + i * 39, y + 51 - (1 - q) * 30, 34, 28, 5); g.fill(); g.restore(); }
  for (const [d, l] of DR) { const u = (t - d) / 2.2; if (u > 0 && u < 1) { g.globalAlpha = k * Math.min(1, (1 - u) * 3); g.fillStyle = RED; g.font = '800 32px "Shantell Sans"'; g.fillText('– ' + l, x + w / 2, y + h + 40 + 10 * u); } }
}
const drain = (t, l) => { DR.push([t, l]); sfx.push({ k: 'drain', t }); };
// chapter card in the pause before each part
function chapter(t, n, big, sub, col, art) {
  erase(t - 2.75, true);
  O(t - 1.75, xf([N(C(8, 12, 118), '#4A5060', { a: .15 }), P(C(0, 0, 118), col)], 420, 500, 1), { dur: .3, anim: pop(420, 500) });
  T(t - 1.55, String(n), 420, 562, 170, { wt: 800, col: '#FFFFFF', dur: .2, anim: pop(420, 500) });
  txt(t - 1.35, big, 590, 520, 124, { col, al: 'l', dur: .5, maxW: 900 }); T(t - .85, sub, 594, 612, 50, { wt: 700, col: INK, al: 'l', dur: .35, maxW: 860 });
  S(t - .6, under(594, 548, 700, 7), { col, w: 8, dur: .25 }); if (art) art(t - 1.0);
}
const road = (x0, x1, y) => [N(R(x0, y - 26, x1 - x0, 70, 0), '#C9CED6'), L([[x0, y - 26], [x1, y - 26]], INK, 5), L([[x0, y + 44], [x1, y + 44]], INK, 5)];
const family = (at, x, y, s, moods = ['happy', 'happy', 'happy']) => { man(at, x - 105 * s / .8, y, s, { who: 'wife', seed: 2, pose: { mood: moods[1] } }); man(at + .2, x + 100 * s / .8, y, s, { seed: 1, pose: { mood: moods[0], arms: [20, 60, 10, 4] } }); man(at + .4, x, y, s * .62, { who: 'kid', seed: 3, pose: { mood: moods[2], arms: [40, 150, 40, 150] } }); };

export function build(words) {
  WD = words; CUR = 0; DR.length = 0;
  // ================= HOOK =================
  board([0, 0], 'start', 0);
  { const co = W('grabs a coffee'), su = W('gets into'), lv = W('and leaves'), wk = W('for work');
    ob(0, A.sunP, 1560, 230, 1.1, { dur: .5 }); ob(1, t => A.cloudP(t), 1180, 200, 1.1, { free: true, dur: .5 }); ob(1.4, t => A.cloudP(t, 40), 330, 170, .9, { free: true, dur: .5 });
    O(.1, road(-300, 2300, 940), { dur: .3 });
    ob(.4, A.houseP(), 420, 900, 1.75, { dur: 1.3 }); ob(1.6, t => A.treeP(t), 960, 900, 1.15, { dur: .4, free: true });
    man(W('average american'), 960, 962, 1.0, { K: [[co, { arms: [10, 4, 40, 140], look: 1 }], [co + 1, { mood: 'smug' }]], pose: { mood: 'tired', look: 0 }, prop: { hand: 'R', t0: co - .1, parts: t => A.cupP(t), s: .52, y: 16 } }, { dur: .7, anim: (_, t) => t > su + .35 ? { alpha: 1 - clamp((t - su - .35) / .25) } : null });
    O(W('at 6') - .35, xf(A.clockP(), 1500, 480, 1), { dur: .35 }); T(W('at 6'), '6:00 AM', 1500, 506, 76, { maxW: 300, wt: 800, col: '#6BE38F', dur: .25 });
    ob(su - .25, t => { const u = Math.max(0, t - lv - .1), d = 260 * u * u; return xf(A.suv(t, { bounce: t > su + .5, ang: d / 60, driver: t > su + .55 ? { pose: { mood: 'happy', look: 1 } } : null }), d, 0, 1); }, 1420, 950, 1.0, { dur: .8 });
    sfx.push({ k: 'car', t: lv }); }

  pan(W('from the outside', -.35));
  title(W('from the outside', -.1), 'FROM THE OUTSIDE: PICTURE PERFECT', GRN, 64);
  { const a = W('wide streets') - .75, b = W('stocked grocery'), c = W('87460');
    const fr = (at, x, r, cap) => { O(at, xf(A.frameP(500, 440), x, 470, 1, r), { dur: .35 }); T(at + .5, cap, x, 660, 44, { wt: 800, rot: r, dur: .25 }); };
    fr(a, 350, -.05, 'wide streets'); O(a + .2, xf([N(R(-230, -200, 460, 340, 0), '#BFE3F6'), N(R(-230, 0, 460, 140, 0), '#8CC98F'), N(Z([[-20, 0], [20, 0], [150, 140], [-150, 140]]), '#AEB5C0'), L([[0, 14], [0, 36]], '#FFFFFF', 5), L([[0, 56], [0, 92]], '#FFFFFF', 7), L([[0, 112], [0, 138]], '#FFFFFF', 9), ...xf(A.houseS(), -150, 24, 1.2), ...xf(A.houseS('#DDE9F5', '#5B7FA8'), 150, 24, 1.2), ...xf(A.houseS('#E9F2DC', '#7B9A5B'), -74, 6, .6), ...xf(A.houseS(), 76, 6, .6), ...xf(A.treeP(0), -196, 66, .5), ...xf(A.treeP(0), 200, 66, .5)], 350, 470, 1, -.05), { dur: .5 });
    fr(b - .5, 955, .03, 'stocked aisles'); O(b - .25, xf([N(R(-230, -200, 460, 340, 0), '#F3EEE2'), ...xf(A.shelfP(440, 320, 2, 3), 0, 132, 1)], 955, 470, 1, .03), { dur: .6 });
    fr(c - .7, 1560, -.03, 'salary on paper'); O(c - .5, xf([N(R(-230, -200, 460, 340, 0), '#DDEBFA'), ...xf(A.checkP(400, 220), 0, -30, 1)], 1560, 470, 1, -.03), { dur: .4 });
    T(c - .15, '$87,460', 1552, 462, 84, { wt: 800, col: GRN, rot: -.03, dur: .3, count: { from: 0, to: 87460, t0: c - .15, d: 1.3, fmt: money } });
    V(W('on paper'), 1700, 830, 1.5); V(b + .6, 1080, 830, 1.5); V(a + 1.1, 480, 830, 1.5); }

  pan(W('after watching', -.35));
  { const vi = W('enough videos'), on = W('one thought'), th = W('they really have');
    man(vi - .9, 480, 1000, 1.45, { who: 'dark', seed: 4, K: [[th, { mood: 'grin', look: 1, lookY: -1 }]], pose: { mood: 'smug', look: .6, arms: [10, 4, 34, 120] }, prop: { hand: 'R', parts: A.handPhone(), s: 1, y: -26 } }, { dur: .8 });
    [[960, 300, RED], [1220, 260, GLD], [1500, 300, BLU]].forEach(([x, y, c], i) => ob(vi + .1 + i * .25, [P(R(-105, -66, 210, 132, 14), c), P(Z([[-22, -34], [-22, 34], [38, 0]]), '#FFFFFF', { w: 4 })], x, y, 1, { dur: .22, pop: 1 }));
    S(on, [...[[740, 640, 14], [800, 600, 22]].map(q => circ(...q))], { col: GRY, w: 5, dur: .2 });
    O(on + .2, [P(Z(arc(1300, 690, 440, 250, 0, 6.283, 40)), '#FFFFFF', { c: GRY, w: 6 })], { dur: .4 });
    ob(on + .7, A.houseP({ lit: 1 }), 1140, 870, .72, { dur: .5 }); ob(on + 1.1, A.cashP(6), 1480, 860, 1.1, { dur: .25 });
    txt(th, '"They have it all', 1300, 530, 54, { col: INK, dur: .5 }); txt(W('all figured out') - .1, 'figured out!"', 1390, 600, 54, { col: GRN, dur: .3 }); }

  pan(W('if you could', -.35));
  { const ba = W('banking app'), ch = W('would change fast'), dy = W('three days'), bl = W('to pay for'), ti = W('blown tire');
    ob(W('driver\'s') - .5, A.phoneP({ w: 440, h: 860 }), 960, 1010, 1, { dur: .5 });
    txt(ba - .1, 'MY BANK', 960, 276, 46, { col: BLU, dur: .2 }); T(ba + .1, 'balance', 960, 350, 34, { wt: 700, col: GRY, dur: .15 });
    O(ba + .2, [P(R(790, 380, 340, 90, 16), '#FFFFFF', { w: 5 })], { dur: .15 });
    O(ba + .3, t => [N(R(796, 386, Math.max(14, 328 * (1 - .93 * k01(t, ch - .3, 2.2))), 78, 12), t > ch + 1.3 ? RED : t > ch + .6 ? '#F2B32E' : '#57B977')], { dur: .1, free: true });
    [['rent', 555], ['car payment', 650], ['credit card', 745], ['insurance', 840]].forEach(([l, y], i) => { const at = ch - .3 + i * .42; O(at, [P(R(790, y - 38, 340, 72, 14), LRED, { c: RED, w: 4 })], { dur: .14, free: true, anim: pop(960, y) }); T(at + .05, '– ' + l, 812, y + 13, 38, { wt: 800, col: RED, al: 'l', dur: .15, free: true, anim: pop(960, y) }); });
    alarm(ch + 1.2, 1.4, 2);
    man(ba - .3, 380, 1010, 1.55, { K: [[ch + .4, { mood: 'shock', arms: [30, 150, 30, 150] }], [dy, { mood: 'worried', arms: [10, 4, 10, 4] }], [ti, { mood: 'sad' }]], pose: { mood: 'happy', look: 1 } }, { dur: .7 });
    ob(dy - .3, A.calP(), 1540, 330, .95, { dur: .4 }); txt(dy, 'PAYDAY +3', 1540, 218, 46, { col: '#FFFFFF', dur: .2 });
    [0, 1, 2].forEach(i => S(dy + .25 + i * .3, cross(1540 - 137 + i * 68.4, 272, .62), { col: RED, w: 8, dur: .15 }));
    ob(bl, t => A.tireP(k01(t, ti, .5)), 1540, 960, 1.35, { dur: .4 }); shake(ti + .2, .5, 12);
    stamp(W('on its own') - .2, 'NOT ENOUGH', 1540, 700, RED, LRED, 460, 62); }

  pan(W("and they're not", -.35));
  { const p = W('roughly 66'), ho = W('households are'), st = W('struggling to stay');
    title(W("they're not an") + .1, "THEY'RE NOT AN EXCEPTION", INK, 66);
    const cells = [...Array(50)].map((_, i) => [150 + (i % 10) * 116, 330 + Math.floor(i / 10) * 140]);
    O(p - .9, t => cells.flatMap(([x, y], i) => { const on = i < 33 && t > p + .1 + i * .045, u = on ? clamp((t - p - .1 - i * .045) / .25) : 1; return xf(A.houseS(on ? '#F7B9B0' : '#EAF0F6', on ? RED : '#A9B7C8'), x, y, .98 * (on ? 1 + .25 * Math.sin(Math.PI * u) : 1)); }), { dur: .8 });
    T(p, '66%', 1580, 480, 230, { wt: 800, col: RED, dur: .35, count: { from: 0, to: 66, t0: p + .1, d: 1.5, fmt: v => Math.round(v) + '%' } });
    txt(ho, 'of U.S. households', 1580, 570, 52, { dur: .35 }); txt(W('living paycheck'), 'live paycheck', 1580, 670, 62, { col: RED, dur: .3 }); txt(W('to paycheck') - .1, 'to paycheck', 1580, 740, 62, { col: RED, dur: .3 });
    man(st - .8, 1580, 1040, .72, { seed: 6, pose: { mood: 'worried', arms: [40, 160, 40, 160] } }, { dur: .4 });
    src(p + 2, 'Source: PYMNTS Intelligence, Paycheck-to-Paycheck Report 2026', 680, 1010); }

  dolly(W('in this video', -.35));
  { const w1 = W("actually inside"), w2 = W('how debt snowballs'), w3 = W('and how fragile');
    title(W('in this video') + .2, "WHAT'S REALLY GOING ON?", BLU, 76);
    const card = (at, x, n, l, c, fc) => { O(at, [N(R(x - 250, 226, 520, 640, 30), '#4A5060', { a: .12 }), P(R(x - 260, 210, 520, 640, 30), fc, { c, w: 6 })], { dur: .3, anim: pop(x, 530) }); txt(at + .5, l, x, 800, 50, { col: c, dur: .3, maxW: 480 }); O(at + .15, [P(C(x - 206, 266, 34), c)], { free: true, dur: .1 }); T(at + .2, n, x - 206, 282, 46, { wt: 800, col: '#FFFFFF', free: true, dur: .1 }); };
    card(w1 - .7, 360, '1', 'THE WALLET', GLD, '#FFF6DE'); ob(w1, t => A.walletP(t), 360, 540, 1.6, { dur: .5 });
    card(w2 - .3, 960, '2', 'THE DEBT', RED, '#FFEDEA'); ob(w2, t => { const u = clamp((t - w2) / 2.5), r = 60 + 80 * u; return [L([[-210, -120], [220, 120]], '#8FB6D4', 8), ...xf(ball(r, t * 2.4), lerp(-120, 60, u), lerp(-70, 30, u) - r, 1)]; }, 960, 560, 1, { dur: .4 });
    card(w3 - .1, 1560, '3', 'THE CRACKS', BLU, '#EAF3FC'); ob(w3 + .2, A.houseP(), 1560, 690, .9, { dur: .5 }); const cr = W('beneath that rich');
    S(cr, [[[1560, 380], [1530, 450], [1580, 500], [1540, 570], [1590, 620], [1560, 690]], [[1580, 500], [1640, 520]], [[1540, 570], [1480, 590]]], { col: INK, w: 7, dur: .3 }); shake(cr + .2, .5, 10); }

  // ================= 1 · THE PAYCHECK =================
  chapter(W('when people talk'), 1, 'THE PAYCHECK', 'what the salary really means', GLD, at => ob(at, A.checkP(420, 200), 1560, 430, .9, { dur: .4, r: .06 }));
  pan(W('when people talk', -.15));
  { const mi = W('first mistake'), bn = W('big numbers'), rp = W('real prosperity');
    title(W('about the economy') - .1, 'THE FIRST MISTAKE', RED, 72);
    [[250, 130], [370, 220], [490, 330], [610, 470]].forEach(([x, h], i) => O(mi - .3 + i * .16, t => [P(R(x - 46, 880 - h * k01(t, mi - .3 + i * .16, .6), 92, h * k01(t, mi - .3 + i * .16, .6) + 1, 6), '#7FB5E6')], { dur: .2, free: true }));
    S(mi - .2, [[[170, 880], [710, 880]]], { col: INK, w: 7, dur: .2 }); txt(bn, 'BIG NUMBERS', 440, 980, 62, { col: BLU, dur: .35 }); pin(bn + .2, '$$$', 610, 380, 70, { col: BLU });
    S(W('with real'), [[[880, 540], [1040, 540]], [[880, 610], [1040, 610]]], { col: INK, w: 14, dur: .2 }); S(W('with real') + .2, [[[1000, 460], [920, 690]]], { col: RED, w: 14, dur: .15 });
    family(rp - .9, 1470, 880, 1.05, ['worried', 'flat', 'sad']); txt(rp, 'REAL PROSPERITY', 1470, 980, 62, { col: GRN, dur: .4 }); }

  pan(W('according to us census', -.35));
  { const a = W('87460'), y = W('in 2025'), b = W('and after taxes'), c = W('76060'), H = v => v / 87460 * 520;
    title(W('real median') - .2, 'REAL MEDIAN HOUSEHOLD INCOME', INK, 64);
    S(a - 1.4, [[[330, 860], [1500, 860]]], { col: INK, w: 7, dur: .25 });
    const bar = (at, x, v, col, d) => O(at, t => { const h = Math.max(2, H(v) * k01(t, at, d)); return [N(R(x - 128, 860 - h + 12, 280, h - 12, 4), '#4A5060', { a: .13 }), P(R(x - 140, 860 - h, 280, h, 8), col)]; }, { dur: .15 });
    bar(a - .5, 580, 87460, '#57B977', 1.3); T(a - .4, '$87,460', 580, 300, 96, { wt: 800, col: GRN, dur: .25, count: { from: 0, to: 87460, t0: a - .4, d: 1.3, fmt: money } }); txt(y, 'before taxes (2025)', 580, 930, 44, { dur: .3 });
    O(b - .1, t => { const h = Math.max(2, H(lerp(87460, 76060, clamp((t - b - .88) / .03))) * k01(t, b - .1, .6)); return [N(R(1112, 860 - h + 12, 280, h - 12, 4), '#4A5060', { a: .13 }), P(R(1100, 860 - h, 280, h, 8), '#F2C45A')]; }, { dur: .15 }); O(b + .7, t => { const k = k01(t, b + .9, 1.1); return xf([P(R(-140, 0, 280, H(11400), 6), '#F08E80')], 1240 + 330 * k, 340 + 240 * k * k, 1, .5 * k); }, { dur: .15, free: true });
    label(b + 1.5, 'taxes', 1570, 760, 220, RED, LRED, 46);
    T(c - .5, '$76,060', 1240, 300, 96, { wt: 800, col: GLD, dur: .25, count: { from: 87460, to: 76060, t0: c - .4, d: 1, fmt: money } }); txt(c + .5, 'after taxes', 1240, 930, 44, { dur: .25 });
    src(a + 1, 'Source: U.S. Census Bureau, Income in the United States: 2025', 920, 1020); }

  pan(W('on paper it looks', -.35));
  { const s = W('strong figure'), y = W('yet things'), d = W('even though the dollar'), g = W('enormous weight'), r = W('average american');
    ob(W('on paper it') - .1, A.checkP(700, 300), 560, 420, 1, { dur: .5 }); txt(s - .4, '$87,460', 540, 440, 120, { col: GRN, dur: .35 }); V(s + .1, 840, 250, 1.6);
    const cr = W('what they seem'); S(cr - .5, [[[500, 270], [540, 340], [490, 400], [560, 470], [510, 530], [550, 572]], [[490, 400], [420, 420]], [[560, 470], [640, 490]]], { col: INK, w: 7, dur: .35 }); shake(cr - .2, .5, 11); pin(cr, 'not so fast…', 560, 670, 56, { col: RED });
    ob(d - .2, A.globeP, 1450, 520, 1.6, { dur: .5 }); ob(d + .5, A.crownP(), 1450, 300, 1.5, { dur: .25 }); ob(d + .9, A.coinP(62), 1450, 520, 1.7, { dur: .4, pop: 1 }); txt(g, 'the mighty dollar', 1450, 860, 58, { col: GLD, dur: .4 });
    man(r - .4, 330, 1050, 1.05, { pose: { mood: 'tired', look: 1, lookY: -1, arms: [10, 4, 34, 150] } }, { dur: .4 }); pin(W("isn't really"), 'I just need to pay the bills', 780, 930, 48, { col: GRY }); }

  pan(W("they're just trying", -.35));
  { const a = W("they're just trying"), e = W('from paycheck'), y0 = 560;
    title(a + .9, 'PAYCHECK TO PAYCHECK', RED, 84);
    O(a + .1, [P(Z([[-40, 1100], [-40, y0], [330, y0], [330, 1100]]), '#D9C7A8'), P(Z([[1590, 1100], [1590, y0], [1980, y0], [1980, 1100]]), '#D9C7A8')], { free: true, dur: .4 });
    ob(a + .3, A.checkP(260, 130), 150, 480, 1, { free: true, dur: .25 }); txt(a + .35, 'PAYDAY', 150, 490, 40, { col: GRN, dur: .2, free: true }); ob(a + .5, A.checkP(260, 130), 1760, 480, 1, { free: true, dur: .25 }); txt(a + .55, 'PAYDAY', 1760, 490, 40, { col: GRN, dur: .2, free: true });
    O(a + .1, t => [L(qb([330, y0], [960, y0 + 60 + 6 * Math.sin(t * 5)], [1590, y0], 30), INK, 8)], { dur: .25 });
    O(a + .45, t => { const u = clamp((t - a - .5) / 4.2), x = lerp(400, 1420, u), yy = y0 + 4 * 30 * u * (1 - u) * 1; return xf(person(t, { noShadow: true, walk: { t0: a + .5, t1: a + 6, d: .001, f: 5, arms: 1 }, pose: { mood: 'worried', arms: [96, 92, 96, 92], look: .6 } }), x, yy, .95, Math.sin(t * 3.1) * .09); }, { dur: .4 });
    [560, 800, 1040, 1280].forEach((x, i) => O(e + i * .1, t => { const j = Math.sin(t * 4 + i) * 8; return [P(Z([[x - 60, 1100], [x, 850 + j], [x + 60, 1100]]), '#F08E80')]; }, { free: true, dur: .15 })); ['rent', 'loans', 'food', 'bills'].forEach((l, i) => pin(e + .1 + i * .1, l, 560 + i * 240, 1005, 38, { col: '#7A2A22' })); }

  pan(W('looking at it', -.35));
  { const th = W('third person'), ex = W('household doesn\'t'), x = W('really exist');
    title(th - .2, 'THE "AVERAGE" HOUSEHOLD', INK, 76);
    const gone = (_, t) => t > ex ? { alpha: lerp(1, .13, k01(t, ex + .2, 1.2)) } : null;
    man(th, 700, 880, 1.4, { who: 'wife', seed: 2, pose: { arms: [10, 4, 30, 60] } }, { anim: gone, dur: .45 }); man(th + .4, 1160, 880, 1.4, { seed: 1, pose: { arms: [30, 60, 10, 4] } }, { anim: gone, dur: .45 }); man(th + .8, 930, 880, .85, { who: 'kid', seed: 3 }, { anim: gone, dur: .3 });
    S(ex - .3, [rect(430, 220, 1000, 720, 30)], { col: GRY, w: 7, dash: [26, 20], dur: .5 }); stamp(x, "DOESN'T EXIST", 930, 590, RED, LRED, 760, 96); }

  pan(W('the gap between', -.35));
  { const tp = W('top 10'), bt = W('bottom 10'), wd = W('widened dramatically'), sw = W('though switzerland'), nd = W('nordic countries');
    title(W('the gap between') + .1, 'THE GAP KEEPS GROWING', RED, 76);
    S(tp - .6, [[[240, 250], [240, 880], [1240, 880]]], { col: INK, w: 7, dur: .3 });
    const up = qb([250, 700], [800, 640], [1180, 300], 30), dn = qb([250, 800], [760, 790], [1180, 770], 30);
    O(wd - .1, t => { const k = k01(t, wd - .1, 1.9), n = Math.max(2, Math.round(30 * k)); return [N(Z([...up.slice(0, n + 1), ...dn.slice(0, n + 1).reverse()]), '#F8CEC8', { a: .8 })]; }, { free: true, dur: .1, layer: 0 });
    S(tp, [up], { col: BLU, w: 12, dur: 1.5, amp: .3 }); S(bt + .1, [dn], { col: RED, w: 12, dur: 1.2, amp: .3 });
    pin(tp + 1.3, 'TOP 10%', 1190, 270, 56, { col: BLU, al: 'l' }); pin(bt + 1.2, 'BOTTOM 10%', 1190, 840, 56, { col: RED, al: 'l' }); txt(W('the decades'), 'decades →', 700, 950, 44, { col: GRY, dur: .25 });
    S(wd + 1.4, [[[1140, 350], [1140, 740]], [[1116, 384], [1140, 350], [1164, 384]], [[1116, 706], [1140, 740], [1164, 706]]], { col: INK, w: 7, dur: .25 });
    txt(sw - .8, 'exceptions:', 1640, 400, 46, { col: GRY, dur: .25 });
    ob(sw + .1, [P(R(-90, -90, 180, 180, 10), '#DA291C'), N(R(-58, -18, 116, 36, 0), '#FFFFFF'), N(R(-18, -58, 36, 116, 0), '#FFFFFF')], 1540, 550, .9, { dur: .25, pop: 1 }); txt(sw + .4, 'Switzerland', 1540, 690, 36, { dur: .2 });
    ob(nd - .1, [P(R(-120, -80, 240, 160, 8), '#2B67B0'), N(R(-120, -18, 240, 36, 0), '#F7C948'), N(R(-60, -80, 36, 160, 0), '#F7C948')], 1770, 550, .75, { dur: .25, pop: 1 }); txt(nd + .3, 'Nordics', 1770, 690, 36, { dur: .2 }); }

  pan(W('on top of that', -.35));
  { const ch = W('chip away'), pc = W('at a paycheck'), bk = W('bank account'); const cut = [[W('taxes health'), 'taxes', '#F08E80', RED], [W('health insurance'), 'insurance', '#F6BE5C', '#A86A00'], [W('retirement deductions'), 'retirement', '#A98AD8', PUR]];
    title(W('on top of that') + .1, 'BEFORE IT HITS YOUR ACCOUNT', INK, 66);
    O(W('on top of that') + .5, [P(R(260, 300, 560, 200, 14), '#BFE5C4', { c: '#1B6B3C', w: 7 })], { dur: .3 });
    txt(W('on top of that') + .8, 'YOUR PAYCHECK', 540, 420, 60, { col: '#1B6B3C', dur: .25 });
    cut.forEach(([at, l, c, dk], i) => { const x = 840 + i * 240; const an = (_, t) => t > at + .5 ? { dx: 0, dy: 330 * Math.pow(clamp((t - at - .5) / .7), 2), rot: .25 * (i % 2 ? 1 : -1) * k01(t, at + .5, .7), ox: x + 110, oy: 400 } : null;
      O(W('on top of that') + .6 + i * .05, [P(R(x - 20, 300, 240, 200, 14), c, { w: 7 })], { free: true, dur: .2, anim: an }); T(at, l, x + 100, 415, 44, { wt: 800, col: INK, maxW: 215, dur: .2, free: true, anim: an }); S(at + .35, [[[x - 20, 270], [x - 20, 530]]], { col: RED, w: 7, dash: [18, 14], dur: .15 }); });
    ob(bk - .8, [ground0(), P(R(-190, -210, 380, 210, 4), '#E4ECF4'), P(Z([[-220, -206], [0, -320], [220, -206]]), '#BFD0E2'), ...[-130, -45, 45, 130].map(x => P(R(x - 17, -190, 34, 180, 3), '#FFFFFF', { w: 4 }))], 400, 1000, .95, { dur: .4 }); txt(bk - .3, 'BANK', 400, 772, 46, { dur: .15 });
    S(bk, arrow(560, 540, 440, 670, .1, 30), { col: GRN, w: 10, dur: .2 }); man(ch - .4, 760, 1040, .85, { K: [[pc, { mood: 'shock' }]], pose: { mood: 'worried', look: 1, lookY: -1, arms: [40, 150, 40, 150] } }, { dur: .4 }); }

  pan(W("when what's left", -.35));
  { const ab = W('visible abundance'), pe = W('perception of'), al = W('way ahead of');
    title(W("when what's left") + .2, 'EVERYTHING LOOKS AFFORDABLE', INK, 66);
    [[1080, 3], [1560, 8]].forEach(([x, sd], i) => ob(ab - .9 + i * .35, A.shelfP(460, 400, sd, 3), x, 640, 1, { dur: .5 }));
    man(W("what's left") + .1, 420, 640, 1.15, { K: [[ab, { mood: 'grin', look: 1 }]], pose: { mood: 'flat', arms: [10, 4, 40, 120] }, prop: { hand: 'R', parts: A.billP(), s: .62, y: -14 } }, { dur: .5 });
    S(pe - .4, [[[120, 850], [1800, 850]], [[120, 1000], [1800, 1000]]], { col: LGRY, w: 8, dur: .25 });
    const run = (at, y, l, c, fc, d) => { const an = (_, t) => ({ dx: d * k01(t, at + .4, 2.6) }); O(at, [P(R(130, y - 48, 480, 80, 40), fc, { c, w: 6 })], { dur: .2, anim: an }); T(at + .1, l, 370, y + 8, 46, { wt: 800, col: c, dur: .25, maxW: 440, anim: an }); };
    run(pe - .1, 850, 'WHAT YOU THINK', BLU, LBLU, 1080); run(pe + .5, 1000, 'WHAT YOU HAVE', RED, LRED, 200); pin(al + .2, 'way ahead!', 900, 865, 48, { col: BLU }); }

  // ================= 2 · THE DEBT =================
  HUD0 = W("the average american's financial", -.2); hud(HUD0, 400, battery);
  chapter(W("the average american's financial"), 2, 'THE DEBT', 'the snowball that keeps growing', RED, at => ob(at, t => ball(120, t * 1.6), 1580, 470, 1, { dur: .3 }));
  pan(W("the average american's financial", -.1));
  { const ps = W('payment schedules'), sv = W('than savings');
    ob(ps - 1.9, A.calP(), 640, 560, 1.75, { dur: .5 }); txt(ps - 1.3, 'THIS MONTH', 640, 354, 60, { col: '#FFFFFF', dur: .25 });
    [[0, 0, 'rent'], [2, 0, 'card'], [4, 1, 'car'], [1, 1, 'phone'], [3, 2, 'loan'], [0, 2, 'insur.'], [2, 3, 'power'], [4, 3, 'card']].forEach(([c, r, l], i) => { const x = 640 - 315 + c * 126 + 63 - 8, y = 560 - 172 + r * 115 + 58; O(ps - 1.0 + i * .17, [P(R(x - 50, y - 38, 100, 74, 8), LRED, { c: RED, w: 4 })], { free: true, dur: .1, anim: pop(x, y) }); T(ps - .97 + i * .17, l, x, y + 10, 32, { wt: 800, col: RED, free: true, dur: .08, maxW: 90, anim: pop(x, y) }); });
    pin(ps + .2, 'payments: 8', 640, 960, 56, { col: RED }); ob(sv - .3, A.pigP(0), 1450, 760, 1.0, { dur: .4 }); txt(sv + .1, 'savings: …', 1450, 880, 56, { col: GRY, dur: .25 });
    const u = sv + .3; S(u, [...marks.q(1640, 520, 1.3)], { col: GRY, w: 8, dur: .2 }); }

  pan(W('consumer debt data', -.35));
  { const a = W('total household debt'), n = W('105000'), m = W('naturally mortgages'), hv = W('heaviest part');
    title(W('2025 to') - .3, 'TOTAL HOUSEHOLD DEBT', RED, 76);
    const W2 = W('2025 to') + .4, p0 = [160, 420], p1 = [900, 769], tr = u => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u)];
    O(W('consumer debt data') + .1, [N(Z([[-100, 300], [1240, 928], [2100, 928], [2100, 1200], [-100, 1200]]), '#E4F1FA'), L([[-100, 300], [1240, 928], [2100, 928]], '#8FB6D4', 9)], { dur: .4 });
    O(W('2025 to'), t => { const u = Math.pow(clamp((t - W2) / (n + .9 - W2)), 1.15), r = 60 + 150 * u, q = tr(u + Math.max(0, t - n - .9) * .006), nx = -.42, ny = .9; return xf(ball(r, u * 11 + Math.max(0, t - n - .9) * .06), q[0] + r * .42, q[1] - r * ny, 1); }, { dur: .3 });
    T(a - .3, 'past $105,000', 1560, 420, 104, { wt: 800, col: RED, dur: .35, maxW: 700, count: { from: 20000, to: 105000, t0: a, d: n + .5 - a, fmt: money } }); txt(n + .3, 'average, and still climbing', 1560, 490, 40, { dur: .3 }); shake(n + .7, .5, 10);
    O(m - .2, t => { const k = k01(t, m + .2, 1.2), x = 1610, y = 750, r = 150; return [P(C(x, y, r), '#F6D9A8'), P(Z([[x, y], ...arc(x, y, r, r, -Math.PI / 2, -Math.PI / 2 + 6.283 * .7 * Math.max(.01, k), 40)]), '#E46A5C')]; }, { dur: .3 });
    txt(m + .5, 'MORTGAGE', 1620, 770, 42, { col: '#FFFFFF', dur: .25 }); pin(hv, 'about 70% of all debt', 1610, 985, 44, { col: RED }); src(hv + .6, 'Sources: Experian 2025 · New York Fed', 420, 1040); drain(hv + .2, 'mortgage'); }

  pan(W('most people are', -.35));
  { const re = W('real estate'), ru = W('buyers are rushing'), st = W('steep mortgages'), cl = W('climb even higher');
    title(W('most people are') + .2, 'BUY NOW… OR NEVER?', INK, 74);
    O(W('most people are') + .1, [P(Z([[-60, 990], [420, 960], [900, 800], [1300, 560], [1400, 540], [1980, 540], [1980, 1140], [-60, 1140]]), '#A9D8A6')], { dur: .4 });
    ob(W('home loans') - .3, A.houseP(), 1600, 548, 1.0, { dur: .7 });
    const pr = (_, t) => ({ dy: -8 * Math.sin(t * 2) - 40 * k01(t, cl - .3, .8) }); O(re - .1, xf([L([[0, -70], [0, -40]], INK, 5), P(R(-150, -40, 300, 96, 14), '#FFE27A')], 1240, 330, 1), { dur: .2, anim: pr }); T(re, 'PRICE ↑', 1240, 360, 62, { wt: 800, col: RED, dur: .2, anim: pr });
    S(re + .6, arrow(1010, 480, 1010, 240, 0, 40), { col: RED, w: 14, dur: .3 });
    [['hero', 0, 0], ['wife', .35, 1], ['dark', .7, 2], ['suit', 1.05, 3]].forEach(([who, d, i]) => O(ru - .3 + d * .4, t => { const u = clamp((t - ru - d) / 4.4) * (1 - i * .17), xs = [-60, 420, 900, 1300], ys = [990, 960, 800, 560], x = lerp(60 + 0 * i, 1200, u) - i * 20; let k = 0; while (k < 2 && x > xs[k + 1]) k++; const y = lerp(ys[k], ys[k + 1], (x - xs[k]) / (xs[k + 1] - xs[k])); return xf(person(t, { who, seed: i + 1, noShadow: true, walk: { t0: ru + d, t1: ru + d + 4.4, d: .001, f: 11 }, pose: { mood: i % 2 ? 'worried' : 'shock', look: 1 } }), x, y + 6, .72); }, { dur: .3 }));
    pin(st, 'steep!', 560, 620, 80, { col: RED, rot: -.35 }); }

  pan(W('of course short term', -.35));
  { const tb = W('too big to ignore'), t1 = W('12 trillion'), av = W('average consumer'), n = W('6600');
    title(W('short term debt') - .1, 'CREDIT CARDS', RED, 84);
    const cols = ['#2B67B0', '#8D63C4', '#1E9650', '#E46A5C', '#3A4963', '#E09A12'];
    [...Array(11)].forEach((_, i) => { const y = 940 - i * 56, x = 470 + Math.sin(i * 2.1) * 26; O(W('short term debt') + .2 + i * .24, xf(A.cardP(cols[i % 6]), x, y, 1.15, 0, .5), { free: i > 2, dur: .16, anim: (u, t) => { const k = clamp((u + .2) / .3); return { dy: -70 * (1 - ease(k)), dx: t > tb ? Math.sin(t * 2.2) * i * 1.6 : 0 }; } }); });
    T(t1 - .8, '$1.2 TRILLION', 1330, 420, 122, { wt: 800, col: RED, dur: .5, maxW: 940, count: { from: 0, to: 1.2, t0: t1 - .8, d: 1.1, fmt: v => '$' + v.toFixed(1) + ' TRILLION' } }); txt(t1 + .5, 'total U.S. card debt', 1330, 495, 46, { dur: .3 }); shake(t1 + .2, .5, 11);
    man(av - .4, 1100, 1010, 1.05, { K: [[n, { mood: 'shock' }]], pose: { mood: 'flat', arms: [10, 4, 45, 140] }, prop: { hand: 'R', parts: A.cardP(BLU), s: .42, y: -26 } }, { dur: .5 });
    T(n - .4, '$6,600', 1550, 800, 130, { wt: 800, col: INK, dur: .3, count: { from: 0, to: 6600, t0: n - .3, d: .9, fmt: money } }); txt(n + .5, 'average balance', 1550, 870, 46, { dur: .25 }); src(n + 1, 'New York Fed / TransUnion, Q2 2026', 1550, 1040); }

  pan(W('combined with high', -.35));
  { const mp = W('minimum payment'), pd = W('pay down the debt'), fe = W('mostly just feeds');
    title(W('high interest rates'), 'THE MINIMUM-PAYMENT TRAP', RED, 70);
    ob(W('combined with high') + .2, t => A.beastP(t, { v: t > mp ? 5 : 2 }), 960, 780, 1.25, { dur: .8 }); O(W('high interest rates') + .4, [P(R(800, 800, 320, 84, 14), '#FFFFFF', { w: 5 })], { dur: .15 }); txt(W('high interest rates') + .5, 'INTEREST', 960, 860, 60, { col: PUR, dur: .25 });
    man(mp - 1, 270, 960, 1.2, { K: [[mp, { arms: [10, 4, 70, 110], mood: 'worried' }]], pose: { mood: 'flat', look: 1 } }, { dur: .4 });
    [0, 1, 2, 3].forEach(i => O(mp + .2 + i * .1, t => { const u = ((t - mp) * .55 + i * .25) % 1, x = lerp(440, 940, u), y = lerp(620, 610, u) - 260 * u * (1 - u) * 2; return u > .96 ? [] : xf(A.coinP(34), x, y, 1); }, { free: true, dur: .05 })); T(mp + .3, 'minimum payment', 300, 1035, 44, { wt: 800, dur: .3 });
    O(pd - .9, [P(R(1370, 330, 400, 560, 14), '#FFFFFF', { w: 7 })], { dur: .25 }); O(pd - .7, t => { const h = 545 - 14 * k01(t, pd, 1.5); return [N(R(1378, 883 - h, 384, h, 8), '#F08E80')]; }, { dur: .15 }); txt(pd - .6, 'DEBT', 1570, 620, 88, { col: '#7A2A22', dur: .25 }); pin(pd + .5, 'barely moves', 1570, 960, 52, { col: RED }); drain(fe + .5, 'credit cards'); }

  // ================= 3 · COST OF LIVING =================
  chapter(W('then there are'), 3, 'COST OF LIVING', 'car, home, health', BLU, at => ob(at, A.houseP(), 1590, 640, .75, { dur: .5 }));
  pan(W('then there are', -.1));
  { const pt = W('public transit'), lu = W("isn't a luxury"), ne = W("it's a necessity");
    title(W('auto loans') - .1, 'AUTO LOANS', BLU, 84);
    O(W('auto loans'), road(-300, 2300, 900), { dur: .3 }); ob(pt - .5, [...A.signP(), ...xf(A.busP(), 0, -280, .95)], 360, 880, 1.25, { dur: .4 }); X(pt + .7, 360, 530, 1.6); txt(pt + .3, 'no bus here', 360, 1030, 46, { col: GRY, dur: .3 });
    man(pt, 600, 880, 1.0, { who: 'wife', seed: 5, K: [[lu, { look: 1 }]], pose: { mood: 'flat', look: -1, arms: [10, 4, 40, 160] } }, { dur: .4 });
    ob(lu - .8, t => xf(A.suv(t, { bounce: 1, ang: -k01(t, lu - .6, 1) * 6, driver: { who: 'dark', seed: 4, pose: { mood: 'happy' } } }), -500 * (1 - k01(t, lu - .8, 1.2)), 0, 1), 1330, 915, 1.15, { dur: .3 });
    label(lu, 'LUXURY', 1130, 460, 320, GRY, LGRY, 58, 104); S(lu + .5, [[[980, 490], [1290, 430]]], { col: RED, w: 12, dur: .2 }); label(ne - .1, 'NECESSITY', 1530, 460, 380, GRN, LGRN, 58, 104); }

  pan(W('the average auto', -.35));
  { const b = W('25000'), nw = W('770 for'), us = W('530 for');
    title(W('the average auto') + .1, 'THE AVERAGE AUTO LOAN', BLU, 72);
    ob(W('auto loan') + .1, t => A.suv(t, { driver: { pose: { mood: 'worried', look: 1 } } }), 470, 760, 1.35, { dur: .7 }); T(b - .5, '$25,000+', 1330, 380, 150, { wt: 800, col: RED, dur: .35, count: { from: 0, to: 25000, t0: b - .4, d: 1, fmt: v => money(v) + (v > 24990 ? '+' : '') } }); txt(b + .6, 'average balance', 1330, 460, 48, { dur: .25 });
    const tag = (at, x, l, n, c, fc) => { const an = (u, t) => ({ rot: Math.sin(t * 2.2 + x) * .03, ox: x, oy: 560 }); O(at, [L([[x, 540], [x, 600]], INK, 5), P(Z([[x - 190, 650], [x, 590], [x + 190, 650], [x + 190, 930], [x - 190, 930]]), fc, { c, w: 7 }), P(C(x, 630, 13), '#FFFFFF')], { dur: .3, anim: an }); T(at + .2, l, x, 720, 46, { wt: 800, col: INK, dur: .15, anim: an }); T(at + .3, n, x, 830, 112, { wt: 800, col: c, dur: .2, anim: an }); T(at + .5, '/month', x, 895, 44, { wt: 700, col: INK, dur: .15, anim: an }); };
    tag(nw - .4, 1110, 'NEW', '$770', RED, LRED); tag(us - .3, 1560, 'USED', '$530', '#A86A00', LGLD); src(us + .8, 'Average monthly payments, 2026 (Experian)', 1330, 1020); drain(us + .6, 'car payment'); }

  pan(W("housing isn't any", -.35));
  { const r = W('average monthly rent'), n = W('1950'), h = W('average home prices'), m = W('493000');
    title(W("housing isn't any") + .1, 'HOUSING', BLU, 88);
    ob(r - .5, [ground0(), P(R(-190, -520, 380, 520, 6), '#F2D3B3'), P(R(-206, -544, 412, 30, 4), '#B9573F'), ...[0, 1, 2, 3].flatMap(i => [-128, -32, 64].map(x => P(R(x, -490 + i * 104, 64, 62, 3), i === 2 && x === -32 ? '#FFE27A' : A.SKY, { w: 4 }))), P(R(-36, -84, 72, 84, 3), '#5E3A24')], 440, 830, 1, { dur: .8 });
    T(n - .4, '$1,950', 440, 960, 120, { wt: 800, col: RED, dur: .3, count: { from: 0, to: 1950, t0: n - .3, d: .9, fmt: money } }); txt(n + .5, 'average rent / month', 440, 1025, 42, { dur: .3 });
    S(h - .4, [[[900, 260], [900, 1000]]], { col: LGRY, w: 6, dur: .2 }); ob(h - .2, A.houseP({ wall: '#DDE9F5', roof: '#4F6E94' }), 1370, 830, 1.45, { dur: .8 });
    T(m - .4, '$493,000', 1400, 960, 120, { wt: 800, col: RED, dur: .3, count: { from: 0, to: 493000, t0: m - .3, d: 1, fmt: money } }); txt(m + .7, 'average home price', 1400, 1025, 42, { dur: .3 }); }

  pan(W('and the gap between states', -.35));
  { const hw = W('hawaii or'), ca = W('california housing'), sv = W('several times');
    title(W('and the gap between') + .2, 'WHERE YOU LIVE CHANGES EVERYTHING', INK, 60);
    S(hw - .8, [[[200, 880], [1720, 880]]], { col: INK, w: 7, dur: .25 });
    const bar = (at, x, h, col, l, d = 1) => { O(at, t => { const q = Math.max(2, h * k01(t, at, d)); return [P(R(x - 115, 880 - q, 230, q, 8), col)]; }, { dur: .15 }); txt(at + .2, l, x, 950, 48, { dur: .25, maxW: 380 }); };
    bar(hw - .9, 430, 200, '#BFD0E2', 'U.S. average', .6); bar(hw, 960, 500, '#5BB7B0', 'Hawaii'); bar(ca, 1450, 440, '#F2A541', 'California');
    ob(hw + .7, t => [L(bez([0, 0], [10, -60], [-6, -120], [18, -170]), '#8A5733', 14), ...[-1, -.5, .1, .6, 1].map((k, i) => L(qb([18, -170], [18 + k * 60, -215 + Math.abs(k) * 20], [18 + k * 112 + Math.sin(t * 2 + i) * 5, -150 + Math.abs(k) * 26], 10), '#3E9C55', 13))], 960, 380, .85, { dur: .3 });
    ob(ca + .8, A.sunP, 1450, 370, .75, { dur: .3 }); S(sv - .1, [[[320, 680], [1640, 680]]], { col: RED, w: 7, dash: [24, 18], dur: .4 }); pin(sv + .3, 'national average', 430, 650, 38, { col: RED }); src(sv + .6, 'Illustration, not to scale', 960, 1030); drain(W('national average') + .4, 'housing'); }

  pan(W('health care adds', -.35));
  { const pr = W('monthly health insurance'), n = W('600 and'), po = W('having a policy'), sb = W('surprise bills'), de = W('deductibles and'), wr = W("wreck a family's");
    title(W('health care adds') + .1, 'HEALTH CARE', BLU, 88);
    ob(W('adds another layer') - .1, A.hospP(), 330, 560, 1.1, { dur: .7 }); T(n - .6, '$600+', 340, 715, 122, { wt: 800, col: RED, dur: .3, count: { from: 0, to: 600, t0: n - .5, d: .8, fmt: v => money(v) + (v > 599 ? '+' : '') } }); txt(n + .3, 'insurance / month', 330, 790, 46, { dur: .3 });
    ob(po - .2, A.shieldP(), 1010, 500, 1.55, { dur: .5 }); txt(po + .3, 'INSURED', 1010, 618, 38, { col: '#1D4E79', dur: .2 });
    [[W('zero surprise') + .1, 700, 340, .2], [sb + .2, 1010, 260, 0], [sb + .55, 1300, 360, -.2]].forEach(([at, x, y, r], i) => O(at, t => { const u = k01(t, at, .7), xx = lerp(1010 + (x - 1010) * 2.4, x, u), yy = lerp(60, y + 60, u); return xf(A.envP(), xx, yy + (u >= 1 ? jolt(at + .7, 6)(t) : 0), .85, r); }, { free: true, dur: .15 })); pin(sb + .7, 'SURPRISE!', 1010, 850, 66, { col: RED });
    S(de, [[[1010, 270], [980, 360], [1040, 430], [990, 520], [1040, 600], [1010, 700]]], { col: INK, w: 9, dur: .3 }); shake(de + .2, .5, 11);
    ob(wr - 1.3, t => A.pigP(t > wr + .25 ? 1 : 0), 1540, 760, 1.05, { dur: .5 }); txt(wr - .6, 'family budget', 1540, 880, 50, { dur: .3 }); shake(wr + .25, .6, 14); drain(wr + .5, 'health care'); }

  // ================= 4 · THE $400 TEST =================
  chapter(W('the harshest way'), 4, 'THE $400 TEST', 'one small emergency', RED, at => ob(at, A.boltP(), 1580, 480, .95, { dur: .3 }));
  pan(W('the harshest way', -.1));
  { const pb = W('planned budget'), ts = W('testing an'), sh = W('unexpected shock');
    title(W('measure financial health') - .1, 'HOW TO MEASURE FINANCIAL HEALTH', INK, 62);
    ob(pb - 1.3, A.clipP(420, 520), 480, 560, 1, { dur: .5 }); [0, 1, 2, 3].forEach(i => { S(pb - .7 + i * .12, [[[400, 470 + i * 84], [640, 470 + i * 84]]], { col: GRY, w: 8, dur: .1 }); S(pb - .64 + i * .12, check(350, 470 + i * 84, .7), { col: GRN, w: 9, dur: .1 }); }); txt(pb + .2, 'planned budget', 480, 910, 52, { dur: .3 }); X(pb + .9, 480, 580, 4.2);
    man(ts - .9, 1300, 960, 1.35, { K: [[sh - .05, { mood: 'shock', arms: [70, 140, 70, 140], dy: 0 }]], pose: { mood: 'happy' } }, { dur: .5 }); ob(sh, A.boltP(), 1300, 330, 1.25, { free: true, dur: .1 }); shake(sh, .8, 20); alarm(sh, .9, 1, '255,211,77'); S(sh + .1, marks.burst(1300, 660, 230, 12), { col: GLD, w: 9, dur: .3 }); txt(sh + .5, 'an unexpected shock', 1300, 1045, 56, { col: RED, dur: .3 }); }

  pan(W('according to federal', -.35));
  { const s = W('significant share'), n = W('about 37'), c = W("couldn't cover"), f = W('400 emergency'), e = W('with cash or');
    title(W('federal reserve') + .1, 'ASK 100 AMERICAN ADULTS', INK, 72);
    const cs = ['#7FB5E6', '#8CCB9B', '#F2C36B', '#B9A3DE', '#8FC9C6'], sk = ['#F6CFAE', '#D9A57C', '#9A6240', '#F2C6A0'];
    O(W('federal reserve') + .3, t => [...Array(100)].flatMap((_, i) => { const col = i % 20, r = Math.floor(i / 20), on = i < 37 && t > n + .1 + i * .035, u = on ? clamp((t - n - .1 - i * .035) / .25) : 1; return xf(A.mini(i < 37 ? (on ? RED : cs[i * 7 % 5]) : t > n + 1.4 ? '#DDE2E8' : cs[i * 7 % 5], sk[i * 3 % 4]), 128 + col * 56.5, 360 + r * 135, .92 * (on ? 1 + .3 * Math.sin(Math.PI * u) : 1)); }), { dur: 1.1 });
    T(n, '37%', 1570, 500, 240, { wt: 800, col: RED, dur: .3, count: { from: 0, to: 37, t0: n + .1, d: 1.4, fmt: v => Math.round(v) + '%' } }); txt(c, "couldn't cover", 1570, 600, 58, { dur: .3 }); O(f - .4, [P(R(1370, 640, 400, 150, 22), '#FFE27A', { w: 7 })], { dur: .2 }); txt(f - .2, '$400', 1570, 752, 124, { col: RED, dur: .25 }); txt(e, 'with cash or its equivalent', 1560, 860, 44, { dur: .4, maxW: 540 });
    src(n + 2.4, 'Source: Federal Reserve, Economic Well-Being of U.S. Households in 2025', 680, 1010); }

  pan(W("that's honestly", -.35));
  { const t0 = W("that's honestly"), a = W('the average american'), n = W('400 on'), no = W("isn't normal");
    man(t0 + .1, 470, 1090, 2.25, { noShadow: true, K: [[a, { mood: 'shock', look: 1 }], [no, { mood: 'sad' }]], pose: { mood: 'worried', look: .6, lookY: .6, arms: [-14, 42, 24, -62] } }, { dur: .9 });
    ob(t0 + 1.0, t => A.walletP(t, { moth: a - .5 }), 640, 800, 1.45, { dur: .5 });
    T(a - .3, 'NOT EVEN', 1370, 370, 158, { wt: 800, col: GLD, dur: .5 }); T(n - .7, '$400', 1370, 610, 250, { wt: 800, col: RED, dur: .4 }); shake(n, .6, 14);
    ob(n - .2, A.pigP(1), 1370, 960, 1.05, { dur: .6 }); stamp(no, 'NOT NORMAL', 1370, 860, RED, LRED, 700, 92, -.07, 2); }

  // ================= WRAP-UP =================
  dolly(W('at the end of', -.35));
  { const ch = W('the character you'), tv = W('tv commercials');
    ob(W('at the end of') + .3, A.tvP(980, 640), 700, 960, 1, { dur: .6 }); ob(ch - .8, A.houseP({ lit: 0 }), 480, 850, .8, { dur: .5 }); ob(ch - .4, A.sunP, 960, 420, .6, { dur: .2 }); man(ch, 870, 850, .95, { K: [], pose: { mood: 'grin', arms: [40, 160, 40, 160] }, style: { coat: '#6CB2E2' } }, { dur: .4 });
    txt(tv - .1, 'THE COMMERCIAL', 700, 230, 62, { col: BLU, dur: .35 }); man(ch + .6, 1560, 960, 1.35, { seed: 5, pose: { mood: 'tired', look: -1 } }, { dur: .4 }); txt(tv + .5, 'REAL LIFE', 1560, 460, 62, { col: RED, dur: .3 }); S(tv + .4, [[[1240, 560], [1360, 560]], [[1240, 620], [1360, 620]]], { col: INK, w: 12, dur: .12 }); S(tv + .55, [[[1330, 500], [1270, 680]]], { col: RED, w: 12, dur: .1 }); }

  pan(W("they're living under", -.35));
  { const s = W('high gross salary'), af = W('staying afloat'), cc = W('credit card limits'), jl = W('one medical bill'), jb = W('or job loss'), th = W('thrown off'), Yw = 760;
    const wv = (t, y, a, c, ph) => { const p = [[-60, 1140]]; for (let x = -60; x <= 1980; x += 40) p.push([x, y + Math.sin(x * .011 + t * 1.8 + ph) * a]); p.push([1980, 1140]); return P(Z(p), c, { c: '#3E76A0', w: 5, a: .92 }); };
    const tip = t => Math.sin(t * 1.7) * .05 + .2 * k01(t, jl + .2, .4) * Math.sin((t - jl) * 5) * Math.exp(-(t - jl) * .35 > 0 ? 0 : -(t - jl) * .5) + .32 * k01(t, th, .6);
    O(W("they're living under"), t => [wv(t, Yw, 16, '#9FD3F0', 0)], { dur: .3 });
    O(W('under the shadow') - .2, xf(A.checkP(760, 260), 960, 230, 1), { dur: .4 }); txt(s - .4, 'BIG GROSS SALARY', 960, 250, 66, { col: '#1B6B3C', dur: .4 }); O(s, [N(Z([[600, 362], [1320, 362], [1470, 740], [450, 740]]), '#3A4560', { a: .16 })], { free: true, dur: .2, layer: 0 });
    O(af - .6, t => { const r = tip(t); return xf([...xf(person(t, { noShadow: true, K: [[jl, { mood: 'shock', arms: [100, 110, 100, 110] }]], pose: { mood: 'worried', arms: [70, 80, 70, 80] } }), 0, -30, 1.05), ...xf(A.cardP(BLU), 0, 0, 1.7, 0, .42)], 960, Yw + 4 + Math.sin(t * 1.8) * 9, 1, r); }, { dur: .6 });
    O(af - .5, t => [wv(t, Yw + 56, 18, '#6FB4DC', 1.6)], { free: true, dur: .3 }); pin(cc, 'afloat on credit', 960, 960, 62, { col: '#FFFFFF' });
    const drop = (at, x, l, c, fc) => { const y = t => lerp(-80, 560, Math.pow(clamp((t - at + .3) / .55), 2)) + Math.sin(t * 1.8 + x) * 5; O(at - .3, t => xf([P(R(-196, -56, 392, 112, 16), fc, { c, w: 7 })], x, y(t), 1, x < 900 ? -.07 : .07), { free: true, dur: .05 }); T(at + .3, l, x, 578, 54, { wt: 800, col: c, free: true, dur: .15, rot: x < 900 ? -.07 : .07 }); shake(at + .25, .5, 13); };
    drop(jl + .3, 380, 'medical bill', RED, LRED); drop(jb, 1540, 'job loss', RED, LRED); }

  pan(W('as hard as it', -.35));
  { const nt = W('the numbers tell'), si = W('a system that'), ri = W('looks rich'), tp = W('true prosperity'), wc = W('without a cash');
    title(nt - .1, 'THE NUMBERS TELL THE STORY', INK, 66);
    O(si - .2, [P(Z([[440, 640], [1480, 640], [1480, 690], [440, 690]]), '#8CC98F')], { dur: .2 }); const fall = t => Math.sin(t * 9) * .006 * k01(t, tp, .4) + .05 * k01(t, wc, .5);
    O(si, t => xf(A.houseP({ lit: 1 }), 960, 640 + 0, 1.15, fall(t)), { dur: .7 }); ob(ri, A.cashP(7), 560, 640, 1, { dur: .25 }); ob(ri + .3, A.cashP(9), 1370, 640, 1, { dur: .25 }); pin(ri + .6, 'looks rich', 1560, 420, 58, { col: GRN });
    [560, 960, 1360].forEach((x, i) => O(si + .5 + i * .1, t => { const j = Math.sin(t * 9 + i) * 3 * k01(t, tp, .4); return [P(Z([[x - 26, 690], [x + 26, 690], [x + 20 + j, 960], [x - 20 + j, 960]]), '#D9B98E')]; }, { dur: .15 }));
    S(tp + .3, [[[560, 710], [548, 770], [574, 820], [552, 880]], [[960, 720], [974, 790], [948, 850], [966, 930]], [[1360, 710], [1346, 780], [1376, 840]]], { col: INK, w: 7, dur: .4 }); pin(tp + .8, 'fragile', 280, 830, 62, { col: RED }); shake(wc, .6, 12);
    S(wc - .1, [A.cushP()[0].p.map(([a, b]) => [760 + a * .95, 1010 + b * .6])], { col: GRY, w: 7, dash: [20, 16], dur: .4 }); S(wc + .1, [A.cushP()[0].p.map(([a, b]) => [1160 + a * .95, 1010 + b * .6])], { col: GRY, w: 7, dash: [20, 16], dur: .3 }); txt(wc + .3, 'no cash cushion', 1640, 1005, 54, { col: RED, dur: .3, maxW: 460 }); drain0(); }

  pan(W('outsiders might', -.35));
  { const lc = W('live comfortably'), bs = W('beneath the surface'), vd = W('very different'), pp = W('from paycheck to'), b = A.bergP(), bob = t => Math.sin(t * 1.4) * 7, Yw = 420;
    const wv = (t, y, a) => { const p = []; for (let x = -60; x <= 1980; x += 40) p.push([x, y + Math.sin(x * .012 + t * 1.6) * a]); return p; };
    O(W('outsiders might'), t => xf(b.top, 960, Yw + 8 + bob(t), 1.15), { dur: .5 }); txt(lc - .3, '"comfortable life"', 1530, 290, 62, { col: GRN, dur: .4 });
    man(W('outsiders might') + .3, 330, 424, .72, { who: 'suit', seed: 7, noShadow: true, K: [[bs, { mood: 'shock', lookY: 1 }]], pose: { mood: 'happy', look: 1, arms: [10, 4, 40, 150] } }, { dur: .4 }); O(W('outsiders might') + .2, [P(Z([[160, 412], [500, 412], [450, 470], [210, 470]]), WOODC)], { dur: .2 });
    O(W('outsiders might') + .7, t => [N(Z([[-60, 1140], ...wv(t, Yw, 9), [1980, 1140]]), '#7DBDE0', { a: .5 }), L(wv(t, Yw, 9), '#3E76A0', 7)], { dur: .3 });
    O(W('once you look') - .2, t => xf(b.bot, 960, Yw + 8 + bob(t), 1.15), { dur: .7 });
    ['mortgage', 'credit cards', 'car loan', 'rent', 'health bills', 'no savings'].forEach((l, i) => { const x = [790, 1130, 790, 1130, 960, 960][i], y = [560, 560, 740, 740, 650, 850][i]; pin(bs - .2 + i * .24, l, x, y, i === 5 ? 60 : 46, { col: i === 5 ? RED : '#143A57' }); });
    pin(pp, 'paycheck to paycheck', 960, 1030, 62, { col: '#FFFFFF' }); }

  // ================= END CARD =================
  HUD1 = W("that's all for", -.6);
  pan(W("that's all for", -.55));
  { const at = W("that's all for", -.1);
    man(at, 430, 1000, 1.7, { pose: { mood: 'happy', arms: [10, 4, 150, 165] }, K: [...Array(12)].map((_, i) => [at + .7 + i * .28, { arms: [10, 4, 150, i % 2 ? 140 : 185], mood: 'grin' }, .25]) }, { dur: .7 });
    txt(at + .3, 'Could you cover $400 today?', 1230, 300, 68, { col: RED, dur: .4, maxW: 1150, free: true }); pin(at + .9, 'tell us in the comments', 1230, 380, 46, { col: GRY });
    O(at + .8, [N(R(972, 466, 540, 150, 75), '#4A5060', { a: .2 }), P(R(960, 450, 540, 150, 75), RED)], { free: true, dur: .25, anim: pop(1230, 525) }); T(at + .95, 'SUBSCRIBE', 1230, 548, 68, { wt: 800, col: '#FFFFFF', free: true, dur: .15, anim: pop(1230, 525) });
    pin(W('see you in') + .2, 'see you in the next one!', 1230, 740, 56, { col: INK }); src(at + 1.6, 'Educational content, not financial advice', 1230, 1040); }
}
const WOODC = '#C98E56', ground0 = () => A.ground(0, 4, 230, 14);
const drain0 = () => {};
// snowball (rolls with angle a)
function ball(r, a) { const o = [P(C(0, 0, r), '#EAF5FC', { c: '#5F93B8', w: 6 })]; for (const [b, q, l] of [[.3, .62, .5], [2.2, .5, .7], [4, .7, .45], [5.2, .35, .6]]) o.push(L(arc(0, 0, r * q, r * q, a + b, a + b + l, 8), '#9CC4DE', 5)); o.push(L([[Math.cos(a) * r * .1 - r * .12, -r * .1], [r * .12, r * .1]], '#EAF5FC', 1)); return o; }
export const END = 313;
