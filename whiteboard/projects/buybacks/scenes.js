// "Why Giant Companies Buy Back Their Own Stock" storyboard. Every anchor is a spoken phrase, resolved from words.json (built by prep.py).
import { board, S, F, T, focus, along, pop, fadeAt, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, walkFrames, walkAnim, qb } from '../../lib.js';
import { I } from '../../icons4.js';

let WD = [], CUR = 0;
function W(phrase, off = 0) {
  const p = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/);
  for (let i = 0; i < WD.length; i++) {
    if (WD[i][0] < CUR - 2) continue;
    if (p.every((x, k) => WD[i + k] && WD[i + k][2] === x)) { CUR = WD[i][0]; return WD[i][0] + off; }
  }
  throw new Error('phrase not found: ' + phrase);
}
let px = 0;
const pan = t => board([px += 2100, 0], 'pan', t);
const erase = (t, chapter) => board([px, 0], 'erase', t, { chapter });
const ic = (at, name, x, y, s = 1, o = {}, ...args) => S(at, tf(I[name](...args), x, y, s, o.r || 0), o);
const fill = (at, name, x, y, s, col, o = {}, ...args) => F(at, tf([I[name](...args)], x, y, s, o.r || 0)[0], col, o);
const SUIT = '#C9CED6', PINK = '#F6D3E1', PUR = '#7B4FB8';
// characters: o.who = 'ceo' (glasses, side parting, grey suit) | 'woman' (bob, no tie) | default (blue shirt, red tie)
function man(at, x, y, s, o = {}) {
  const who = o.who === 'ceo' ? { glasses: true, hair: 'side' } : o.who === 'woman' ? { hair: 'bob', tie: false } : {};
  const g = guy(x, y, s, { ...who, ...o });
  S(at, g.ink, { speed: 2400, name: 'guy', frames: o.frames, anim: o.anim, col: o.col, ...o.so });
  F(at, g.shirt, o.shirt || (o.who === 'ceo' ? SUIT : o.who === 'woman' ? PINK : LBLU), { dur: .25, anim: o.anim });
  if (o.who !== 'woman' && o.tie !== false) F(at, g.tie, o.who === 'ceo' ? BLU : RED, { g: 12, dur: .12, anim: o.anim });
  return g;
}
function tile(at, x, y, w, h, label, col, fc, size = 48, o = {}) {
  S(at, [rect(x - w / 2, y - h / 2, w, h, 18)], { col, w: 6, gap: o.gap ?? .02, dur: o.dur ?? .3, anim: o.anim });
  F(at + .05, shapeRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 16), fc, { dur: .15, gap: 0, anim: o.anim });
  if (label) T(at + .1, label, x, y + size * .35, size, { wt: 800, col: o.tcol || INK, gap: .01, maxW: w - 30, anim: o.anim });
}
// stamp that springs in (new in this video)
function stamp(at, x, y, label, col, fc, w = 520, h = 130, size = 60, r = -.06) {
  const an = pop(x, y);
  S(at, tf(I.stamp(w, h), x, y, 1, r), { col, w: 6, dur: .2, anim: an });
  F(at + .02, tf([shapeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 10)], x, y, 1, r)[0], fc, { dur: .1, gap: 0, anim: an });
  T(at + .05, label, x, y + size * .35, size, { wt: 800, col, rot: r, maxW: w - 60, dur: .2, gap: 0, anim: an });
}
// a grid of share certificates (small squares): returns centres
function grid(x0, y0, cols, rows, c, g) { const o = []; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) o.push([x0 + k * (c + g), y0 + r * (c + g)]); return o; }
const sq = (pts, c) => pts.map(([x, y]) => rect(x, y, c, c, 5));
function pieAt(at, x, y, r, n, col, fc, k = 0, o = {}) {
  F(at, tf([I.slice(r - 4, n, k)], x, y)[0], fc, { dur: .2, anim: o.anim, g: 24 });
  S(at, tf(I.pie(r, n), x, y), { col, w: 6, dur: o.dur ?? .6, anim: o.anim });
}
const N = 4;
function strip(at, n, col = RED) {
  const xs = [...Array(N)].map((_, i) => 960 + (i - (N - 1) / 2) * 150), y = 92;
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, [...xs.slice(1).map((x, i) => [[xs[i] + 32, y], [x - 32, y]]), ...todo.map(x => circ(x, y, 26))], { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), LRED, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col, dur: .12, gap: .01 });
}
function chapter(t, n, title, sub, kick, col = RED) {
  erase(t - 1.95, true);
  if (n) strip(t - 1.0, n);
  T(t, kick || 'REASON #' + n, 960, 250, 64, { wt: 800, col, dur: .4 });
  T(t + .4, title, 960, 372, 92, { wt: 800, maxW: 1700 });
  if (sub) T(t + .8, sub, 960, 450, 44, { wt: 500, col: GRY });
}
const usd2 = v => '$' + v.toFixed(2);

export function build(words) {
  WD = words; CUR = 0;
  // ================= HOOK =================
  board([0, 0], 'start', 0);
  { const at = W('picture a company');
    ic(at, 'factory', 560, 600, 1.75, { col: INK, w: 7 }); fill(at + .5, 'factoryShape', 560, 600, 1.75, LGRY, { dur: .35 });
    T(W('billions of dollars'), 'BILLIONS', 1440, 300, 100, { wt: 800, col: GRN, anim: pop(1440, 270) });
    const cash = W('in cash'); T(cash, 'IN CASH', 1440, 390, 56, { wt: 800, col: GRN });
    [[1300, 0], [1440, 0], [1580, 0], [1370, 1], [1510, 1]].forEach(([x, row], i) => S(cash + .3 + i * .16, [0, 1, 2].flatMap(k => tf(I.bill(), x, 760 - row * 130 - k * 26, .6)), { col: GRN, w: 4, dur: .14, gap: .005 }));
    // smoke keeps puffing from the chimney (looping drift + fade)
    const run = W('factories are running'), T0 = run + .4;
    [0, 1, 2].forEach(i => { const ph = i / 3; S(run + i * .12, tf(I.puff(30), 727, 330, 1), { col: GRY, w: 4, dur: .12, gap: .01,
      anim: (_, t) => { if (t < T0) return null; const k = ((t - T0) / 2.4 + ph) % 1; return { dx: 30 * k, dy: -170 * k, sc: .7 + .8 * k, alpha: 1 - k, ox: 727, oy: 330 }; } }); });
    const eng = W('engineers are building'); S(eng, tf(I.gear(70), 260, 220, 1), { col: BLU, w: 5, anim: (_, t) => t > eng + .6 ? { rot: (t - eng - .6) * 1.1, ox: 260, oy: 220 } : null });
    const np = W('new products'); ic(np, 'box', 470, 210, 1, { col: GLD }); S(np + .3, tf(I.sparkle(20), 540, 140), { col: GLD, w: 4 });
    const st = W('sales teams');
    { const wf = walkFrames(130, 1040, .62, { mood: 'happy' }); const g = guy(130, 1040, .62, { mood: 'happy' }); const an = walkAnim(820, 4.5, st + .6);
      S(st, wf[0], { speed: 3200, frames: wf, anim: an, name: 'walker' }); F(st, g.shirt, LBLU, { dur: .1, anim: an }); F(st, g.tie, RED, { g: 12, dur: .08, anim: an });
      S(st + .3, tf(I.briefcase(), 170, 960, .32), { col: INK, w: 4, dur: .15, anim: an }); }
    T(W('in the field'), 'sales in the field', 1440, 1010, 40, { wt: 700, col: GRY });
  }
  // the boardroom: three different characters behind one table (new: CEO + woman designs)
  pan(W('then one day', -.3));
  man(W('the board gets'), 960, 700 + 100 * .95, .95, { who: 'ceo', mood: 'grin', arms: [12, 8, 150, 150], noLegs: true });
  man(W('the board gets') + .3, 600, 700 + 100 * .85, .85, { who: 'woman', mood: 'happy', arms: [12, 8, 12, 8], noLegs: true });
  man(W('gets together'), 1320, 700 + 100 * .85, .85, { mood: 'flat', arms: [12, 8, 12, 8], noLegs: true, look: -8 });
  ic(W('gets together') + .2, 'table', 960, 700, 1, { col: INK, w: 6 }, 1180); fill(W('gets together') + .5, 'tableShape', 960, 700, 1, LGLD, { dur: .25 }, 1180);
  T(W('and decides'), 'THE BOARD', 960, 860, 50, { wt: 800, col: GRY });
  ic(W('let\'s buy back'), 'bubble', 960, 260, 1, { col: BLU, w: 6 }, 900, 150);
  T(W('let\'s buy back') + .1, 'Let\'s buy back our own shares!', 960, 278, 52, { wt: 800, col: BLU, maxW: 820 });
  S(W('why do you think'), [...marks.q(280, 420, 2.2), ...marks.q(1650, 400, 2.4)], { col: RED, w: 7 });
  T(W('not doing it for'), '…there\'s always a reason', 960, 1020, 44, { wt: 700, col: GRY });

  pan(W('at first glance'));
  T(W('at first glance'), 'BACKWARDS?', 520, 170, 92, { wt: 800, col: RED, rot: -.04 });
  ic(W('who owns the company'), 'tower', 520, 560, .62, { col: GRY, w: 5 });
  F(W('who owns the company') + .4, shapeRect(520 - 50, 560 - 161, 100, 322, 4), LGRY, { dur: .2 });
  T(W('owns the company') + .2, 'who owns it?', 520, 330, 40, { wt: 700, col: GRY });
  ic(W('it\'s shareholders'), 'crowd', 520, 880, 1.1, { col: BLU, w: 5 }, 5, 72);
  T(W('it\'s shareholders') + .3, 'SHAREHOLDERS', 520, 1010, 52, { wt: 800, col: BLU });
  ic(W('buying back your own'), 'pants', 1350, 640, 1.75, { col: INK, w: 6 }); fill(W('buying back your own') + .5, 'pantsShape', 1350, 640, 1.75, LBLU, { dur: .35 });
  T(W('with your own money'), 'your own money', 1350, 260, 52, { wt: 800 });
  { const L = [1240, 520], R = [1462, 520]; const route = qb(L, [1351, 300], R, 30);
    const T0 = W('moving cash from') + .7; const an = along(route, T0, 1.8, { rot: 0 });
    S(W('moving cash from'), [circ(L[0], L[1], 34)], { col: GLD, w: 6, dur: .15, anim: an }); F(W('moving cash from') + .05, circ(L[0], L[1], 32), LGLD, { g: 16, dur: .08, gap: 0, anim: an });
    T(W('moving cash from') + .1, '$', L[0], L[1] + 16, 44, { wt: 800, col: GLD, dur: .08, gap: 0, anim: an });
    S(W('left pocket') + .2, [qb([1250, 470], [1351, 330], [1450, 470], 24)], { col: GRY, w: 4, dash: [12, 12] });
    T(W('left pocket'), 'LEFT', 1100, 470, 42, { wt: 800, col: GRY }); T(W('right pocket'), 'RIGHT', 1610, 470, 42, { wt: 800, col: GRY }); }

  pan(W('some of the biggest'));
  T(W('biggest companies'), 'THE BIGGEST COMPANIES…', 900, 150, 64, { wt: 800 });
  [[420, 640, .5], [680, 600, .62], [940, 660, .46]].forEach(([x, y, s], i) => { const at = W('in the world') + i * .25;
    ic(at, 'tower', x, y, s, { col: GRY, w: 4, gap: .01, dur: .3 }); F(at + .2, shapeRect(x - 80 * s + 4, y - 260 * s + 4, 160 * s - 8, 520 * s - 8, 4), LGRY, { dur: .1, gap: 0 }); });
  [[420, 640, .5], [680, 600, .62], [940, 660, .46]].forEach(([x, y, s], i) => { const at = W('all the time') + i * .2, r = 260 * s + 40;
    S(at, [arc(x, y, r * .55, r, -Math.PI * .85, Math.PI * .7, 30), ...arrow(x + r * .55 * Math.cos(Math.PI * .7) + 2, y + r * Math.sin(Math.PI * .7) - 6, x + r * .55 * Math.cos(Math.PI * .72), y + r * Math.sin(Math.PI * .72), 0, 22).slice(1)], { col: GRN, w: 5, gap: .01, dur: .25 }); });
  T(W('their own stock all'), '…buy back their own stock', 680, 1010, 48, { wt: 800, col: GRN });
  man(W('are they just'), 1560, 1000, 1.05, { mood: 'shock', arms: [130, 40, 130, 40] });
  T(W('just idiots'), 'are they idiots?!', 1560, 520, 60, { wt: 800, col: RED, anim: pop(1560, 500) });
  S(W('just idiots') + .3, [...marks.bang(1700, 560, 1.1)], { col: RED, w: 6 });

  pan(W('in this video'));
  T(W('break down'), 'WHY GIANT COMPANIES', 960, 340, 100, { wt: 800 });
  T(W('why giant companies'), 'BUY BACK THEIR OWN STOCK', 960, 470, 100, { wt: 800, col: RED, maxW: 1700 });
  S(W('buy back their own stock'), under(320, 510, 1280, 7), { col: RED, w: 7 });
  T(W('plain english'), 'in plain English', 960, 600, 54, { wt: 600, col: GRY });
  ic(W('if you\'re ready'), 'factory', 760, 850, .85, { col: INK, w: 5 }); fill(W('if you\'re ready') + .3, 'factoryShape', 760, 850, .85, LGRY, { dur: .2 });
  S(W('let\'s dive in', -.3), [...arrow(1000, 760, 1260, 760, -.25, 26), ...arrow(1260, 940, 1000, 940, -.25, 26)], { col: GRN, w: 6 });
  ic(W('let\'s dive in'), 'crowd', 1420, 880, .9, { col: BLU, w: 5 }, 3, 72);
  T(W('let\'s dive in') + .2, '$ → ← shares', 1130, 860, 36, { wt: 800, col: GRN });

  // ================= THE BASICS =================
  chapter(W('a share buyback'), 0, 'WHAT IS A BUYBACK?', 'a.k.a. a "stock buyback"', 'THE BASICS', BLU);
  { const pcu = W('public company uses'), uc = W('uses cash'), tb = W('to buy its own'), pts = W('publicly traded shares'), sb = W('shares back from'), bm = W('back from the market'), sf = W('straight from shareholders');
  ic(pcu, 'factory', 380, 820, 1.1, { col: INK, w: 6 }); fill(pcu + .4, 'factoryShape', 380, 820, 1.1, LGRY, { dur: .25 });
  T(pcu + .3, 'THE COMPANY', 380, 1000, 44, { wt: 800 });
  S(uc, arrow(600, 640, 1360, 640, -.12, 30), { col: GRN, w: 6 }); T(uc + .2, 'CASH', 980, 580, 44, { wt: 800, col: GRN });
  { const route = qb([660, 660], [980, 560], [1320, 660], 30);
    [0, 1, 2].forEach(i => { const an = along(route, tb + i * .45, 1.4, { fade: .3 });
      T(uc + .4 + i * .05, '$', 660, 676, 52, { wt: 800, col: GRN, dur: .06, gap: 0, anim: an }); }); }
  ic(pts, 'crowd', 1560, 830, 1.2, { col: BLU, w: 5 }, 4, 80);
  T(pts + .3, 'THE MARKET', 1560, 1000, 44, { wt: 800, col: BLU });
  S(sb, arrow(1360, 900, 640, 900, -.12, 30), { col: BLU, w: 6 }); T(sb + .2, 'SHARES', 1000, 990, 44, { wt: 800, col: BLU });
  { const route = qb([1300, 880], [980, 990], [700, 880], 30);
    [0, 1, 2].forEach(i => { const an = along(route, bm + .3 + i * .45, 1.4, { fade: .3 });
      S(bm + i * .05, tf(I.doc(), 1300, 880, .28), { col: BLU, w: 4, dur: .06, gap: 0, anim: an }); }); }
  S(sf, [loop(1560, 830, 210, 120)[0]], { col: GLD, w: 5 });
  T(sf + .3, 'or straight from shareholders', 1560, 640, 34, { wt: 700, col: GLD }); }

  pan(W('usually they either'));
  T(W('usually they either'), 'THEN THE SHARES ARE…', 960, 140, 60, { wt: 800, col: GRY });
  ic(W('hold on to'), 'safe', 520, 520, 1.35, { col: INK, w: 6 }); fill(W('hold on to') + .4, 'safeShape', 520, 520, 1.35, LGLD, { dur: .3 });
  T(W('treasury stock'), 'TREASURY STOCK', 520, 800, 60, { wt: 800, col: GLD });
  T(W('treasury stock') + .5, 'kept by the company', 520, 870, 40, { wt: 600, col: GRY });
  T(W('or retire them'), 'OR', 960, 540, 64, { wt: 800, col: GRY });
  ic(W('retire them completely'), 'doc', 1400, 520, 1.4, { col: INK, w: 6 }); S(W('completely'), cross(1400, 520, 2.4), { col: RED, w: 9 });
  T(W('completely') + .2, 'RETIRED', 1400, 800, 60, { wt: 800, col: RED });
  T(W('out of circulation'), 'gone for good', 1400, 870, 40, { wt: 600, col: GRY });
  S(W('out of circulation') + .4, [...marks.burst(1400, 520, 230, 10)], { col: RED, w: 4 });

  // ================= REASON 1: EPS =================
  chapter(W('say a company has'), 1, 'MORE PROFIT PER SHARE', 'the EPS math');
  { const G = grid(250, 540, 10, 10, 28, 8);
    S(W('100 shares total'), sq(G, 28), { col: BLU, w: 3, dur: .9 });
    T(W('100 shares total') + .6, '100 SHARES', 410, 960, 50, { wt: 800, col: BLU });
    T(W('and makes'), '÷', 690, 740, 90, { wt: 800, col: GRY });
    ic(W('net profit'), 'bag2', 960, 720, 1.3, { col: GRN, w: 6 }); T(W('net profit') + .3, '$', 960, 760, 80, { wt: 800, col: GRN });
    T(W('for the year'), '$100 PROFIT', 960, 960, 50, { wt: 800, col: GRN });
    T(W('that works out'), '=', 1220, 740, 90, { wt: 800, col: GRY });
    T(W('1 per share'), '$1.00', 1520, 760, 120, { wt: 800, col: INK, anim: pop(1520, 720) });
    T(W('1 per share') + .5, 'per share', 1520, 840, 44, { wt: 700, col: GRY });
    stamp(W('or eps'), 1520, 960, 'EPS', RED, LRED, 300, 100, 56); }

  pan(W('now suppose the'));
  { const G = grid(170, 260, 10, 10, 40, 8), keep = G.slice(0, 80), gone = G.slice(80);
    const ns = W('now suppose the'), tc = W('takes its own cash'), bb = W('buys back 20'), rt = W('and retires them'), nt = W('now there are'), es = W('exact same'),
      s80 = W('split 80 ways'), io = W('instead of 100'), ej = W('earnings per share jumps'), jf = W('jumps from');
    T(ns + .1, 'SHARES', 410, 190, 52, { wt: 800, col: BLU });
    S(tc, sq(keep, 40), { col: BLU, w: 4, dur: .7 });
    const fade = fadeAt(rt + .2, 0, .9, 90);
    S(tc + .5, sq(gone, 40), { col: BLU, w: 4, dur: .25, anim: fade });
    S(bb, [rect(152, 646, 516, 130, 14)], { col: RED, w: 6, dash: [16, 12], anim: fade });
    T(bb + .3, '−20', 740, 730, 64, { wt: 800, col: RED, anim: fade });
    T(nt, '100', 610, 190, 52, { wt: 800, col: RED, count: { from: 100, to: 80, fmt: v => String(Math.round(v)), d: 1 } });
    // profit pie: 5 slices (each = 20 shares) fade out, 4 bigger slices come in
    T(es, 'SAME $100 PROFIT', 1360, 190, 56, { wt: 800, col: GRN });
    const pf = fadeAt(s80, 0, .5);
    pieAt(es + .4, 1360, 500, 220, 5, GRN, LGRN, 0, { anim: pf });
    T(es + 1.2, 'shared 100 ways', 1360, 790, 40, { wt: 700, col: GRY, anim: pf });
    pieAt(s80 + .3, 1360, 500, 220, 4, GRN, LGLD, 0, {});
    T(io, 'shared 80 ways', 1360, 790, 40, { wt: 800, col: GRN });
    T(ej, 'EPS', 700, 960, 72, { wt: 800, col: GRY });
    T(jf, '$1.00', 1000, 970, 120, { wt: 800, col: GRN, count: { from: 1, to: 1.25, fmt: usd2, d: 1.3 } });
    T(jf + 1.9, '+25%', 1360, 960, 80, { wt: 800, col: RED, anim: pop(1360, 930) });
    focus(jf, 1000, 860, 1.2, 3.4); }

  pan(W('without selling a single'));
  ic(W('extra product'), 'box', 300, 360, 1.3, { col: GLD }); S(W('extra product') + .35, cross(300, 360, 1.7), { col: RED, w: 8 });
  T(W('extra product') + .5, 'no new products', 300, 560, 40, { wt: 800, col: GRY });
  man(W('single customer'), 720, 520, .62, { mood: 'happy' }); S(W('single customer') + .5, cross(720, 400, 1.7), { col: RED, w: 8 });
  T(W('single customer') + .6, 'no new customers', 720, 600, 40, { wt: 800, col: GRY });
  T(W('shrinks the share'), 'SHARE COUNT ↓', 520, 800, 72, { wt: 800, col: BLU });
  S(W('shrinks the share') + .5, under(250, 836, 540, 6), { col: BLU, w: 6 });
  pieAt(W('each remaining share'), 1180, 470, 170, 5, GRY, LGRY, 0, { dur: .4 });
  T(W('each remaining share') + .4, 'before', 1180, 700, 40, { wt: 700, col: GRY });
  S(W('worth a bigger'), arrow(1380, 470, 1480, 470, 0, 24), { w: 6 });
  pieAt(W('worth a bigger') + .2, 1680, 470, 170, 4, GRN, LGLD, 0, { dur: .4 });
  T(W('worth a bigger') + .6, 'after', 1680, 700, 40, { wt: 700, col: GRN });
  T(W('slice of the pie'), 'A BIGGER SLICE', 1430, 860, 80, { wt: 800, col: GRN, anim: pop(1430, 830) });

  pan(W('investors usually value'));
  tile(W('how much profit'), 400, 400, 380, 150, 'EPS ↑', BLU, LBLU, 72);
  S(W('so when eps'), arrow(620, 400, 820, 400, 0, 28), { w: 7 });
  tile(W('share price is'), 1040, 400, 380, 150, 'PRICE ↑', GRN, LGRN, 72);
  ic(W('climb too'), 'chartUp', 1560, 400, 1.2, { col: GRN, w: 6 });
  man(W('though in real life'), 380, 1010, .9, { mood: 'flat', arms: [12, 8, 40, 150] }); S(W('in real life') + .4, [...marks.q(470, 650, 1.1)], { col: RED, w: 5 });
  stamp(W('always as clean'), 1150, 820, 'NOT ALWAYS THIS CLEAN', RED, LRED, 900, 140, 66);

  // ================= REASON 2: BUY CHEAP =================
  chapter(W('market psychology'), 2, 'BUYING ON SALE', 'when the stock is undervalued');
  { const tr = []; for (let i = 0; i <= 90; i++) { const x = 140 + i * 18.4, k = i / 90; tr.push([x, 830 - 230 * Math.max(0, Math.sin(k * 9.4 - .6)) * (1 - .3 * k) + 70 * Math.max(0, -Math.sin(k * 9.4 - .6))]); }
    const mp = W('market psychology'); S(mp + .6, [tr], { col: INK, w: 7, dur: .9 });
    S(mp + 1.3, tr.filter((_, i) => i % 9 === 4).map(([x, y]) => [[x, y + 8], [x, 1030]]), { col: GRY, w: 4, dur: .5 });
    const rc = W('roller coaster'), T0 = rc + .5; const an = along(tr, T0, 2.6, { rot: 1, ease: p => p * p * (3 - 2 * p) * .3 + p * .7, fade: .4 });
    const cart = tf(I.cart(), tr[0][0], tr[0][1] - 26, .8);
    S(rc + .2, cart, { col: RED, w: 5, dur: .2, anim: an }); F(rc + .3, tf([I.cartShape()], tr[0][0], tr[0][1] - 26, .8)[0], LRED, { dur: .08, gap: 0, anim: an }); }

  pan(W('broad market panic', -.5));
  ic(W('broad market panic'), 'alarm', 380, 300, 1.1, { col: RED, w: 6, anim: (u) => u > 0 && u < 2.5 ? { rot: Math.sin(u * 30) * .08, ox: 380, oy: 300 } : null });
  T(W('market panic') + .2, 'market panic', 380, 500, 46, { wt: 800, col: RED });
  ic(W('sector wide scare'), 'factory', 960, 320, .75, { col: GRY, w: 5 }); ic(W('sector wide scare') + .3, 'bolt', 1060, 200, 1.1, { col: GLD, w: 6 });
  T(W('sector wide scare') + .4, 'sector scare', 960, 500, 46, { wt: 800, col: GLD });
  ic(W('news headlines'), 'news', 1540, 310, 1.1, { col: INK, w: 5 }); fill(W('news headlines') + .3, 'newsShape', 1540, 310, 1.1, '#FFFFFF', { dur: .01 });
  T(W('news headlines') + .3, 'scary headlines', 1540, 500, 46, { wt: 800, col: GRY });
  { const vy = 800; S(W('a solid company'), [[[180, vy], [1740, vy]]], { col: GLD, w: 6, dash: [20, 14] }); T(W('a solid company') + .3, 'REAL VALUE', 1640, vy - 24, 36, { wt: 800, col: GLD });
    const pr = []; for (let i = 0; i <= 60; i++) { const x = 180 + i * 24, k = i / 60; pr.push([x, vy + Math.sin(k * 12) * 130 * (1 - .2 * k) + Math.sin(k * 31) * 18]); }
    S(W('can trade way'), [pr], { col: BLU, w: 6, dur: 1 }); T(W('can trade way') + .4, 'price', 230, 650, 36, { wt: 800, col: BLU });
    S(W('way below'), [circ(pr[8][0], pr[8][1] + 6, 46)], { col: GRN, w: 6 }); T(W('way below') + .2, 'BELOW = CHEAP', pr[8][0] + 60, 1040, 44, { wt: 800, col: GRN });
    S(W('or above'), [circ(pr[24][0], pr[24][1] - 6, 46)], { col: RED, w: 6 }); T(W('or above') + .2, 'ABOVE = PRICEY', pr[24][0], 600, 44, { wt: 800, col: RED }); }

  pan(W('if the board of directors'));
  man(W('board of directors'), 300, 1010, 1, { who: 'ceo', mood: 'happy', arms: [12, 8, 100, 80] });
  S(W('trading below its'), [[[620, 860], [1260, 860]]], { w: 5 });
  { const bar = (at, x, h, col, fc, l) => { S(at, [[[x - 80, 860], [x - 80, 860 - h], [x + 80, 860 - h], [x + 80, 860]]], { col, w: 6, dur: .3 }); F(at + .1, [[x - 76, 856], [x - 76, 864 - h], [x + 76, 864 - h], [x + 76, 856]], fc, { dur: .2, gap: 0 }); T(at + .2, l, x, 930, 40, { wt: 800, col }); };
    bar(W('trading below its'), 780, 240, RED, LRED, 'PRICE'); bar(W('intrinsic value'), 1100, 480, GRN, LGRN, 'REAL VALUE');
    S(W('intrinsic value') + .5, [[[700, 620], [1180, 380]]], { col: GRY, w: 4, dash: [12, 10] }); T(W('intrinsic value') + .6, 'gap', 900, 460, 40, { wt: 800, col: GRY }); }
  stamp(W('turns into an'), 1560, 300, 'ON SALE!', GRN, LGRN, 440, 130, 70, .06);
  T(W('investment move'), 'a smart investment', 1560, 470, 44, { wt: 800, col: GRN });
  S(W('push the share price'), arrow(780, 600, 780, 400, 0, 30), { col: GRN, w: 8 });
  T(W('share price up') + .1, 'price ↑', 640, 330, 46, { wt: 800, col: GRN });

  pan(W('that said there\'s'));
  T(W('a big catch'), 'THE BIG CATCH', 960, 140, 80, { wt: 800, col: RED, anim: pop(960, 110) });
  S(W('a big catch') + .5, [[[960, 220], [960, 840]]], { col: GRY, w: 4, dash: [16, 14] });
  tile(W('create value'), 480, 320, 440, 120, 'BUY CHEAP', GRN, LGRN, 60);
  ic(W('for shareholders'), 'chartUp', 480, 580, 1.1, { col: GRN, w: 6 });
  T(W('on the cheap'), 'value created ✓', 480, 790, 50, { wt: 800, col: GRN });
  tile(W('it\'s overpriced'), 1440, 320, 440, 120, 'BUY PRICEY', RED, LRED, 60);
  ic(W('burns through'), 'flame', 1440, 580, 1.25, { col: RED, w: 6, anim: u => u > 0 ? { sc: 1 + Math.sin(u * 9) * .03, ox: 1440, oy: 680 } : null });
  fill(W('burns through') + .3, 'flameShape', 1440, 580, 1.25, LGLD, { dur: .2, anim: u => u > 0 ? { sc: 1 + Math.sin(u * 9) * .03, ox: 1440, oy: 680 } : null });
  ic(W('burns through') + .4, 'bill', 1440, 650, .7, { col: GRN, w: 5, r: -.2 });
  T(W('through cash'), 'cash burned ✗', 1440, 790, 50, { wt: 800, col: RED });
  T(W('it\'s the price they'), 'THE PRICE PAID IS WHAT MATTERS', 960, 980, 68, { wt: 800, col: INK, maxW: 1700 });
  S(W('price they pay') + .3, under(330, 1015, 1260, 7), { col: GLD, w: 7 });
  focus(W('it\'s the price they'), 960, 900, 1.15, 2.4);

  // ================= REASON 3: TAX =================
  chapter(W('when a company wants'), 3, 'A TAX-SMART PAYOUT', 'dividend vs. buyback');
  ic(W('extra cash sitting'), 'doc', 300, 770, 1.3, { col: INK, w: 5 });
  T(W('balance sheet'), 'BALANCE SHEET', 300, 1000, 40, { wt: 800 });
  [0, 1, 2].forEach(i => ic(W('balance sheet') + .3 + i * .12, 'bill', 330 + i * 16, 700 + i * 40, .55, { col: GRN, w: 4, dur: .1, gap: .005 }));
  ic(W('to shareholders'), 'crowd', 1650, 790, 1, { col: BLU, w: 5 }, 3, 80); T(W('to shareholders') + .3, 'shareholders', 1650, 930, 40, { wt: 800, col: BLU });
  S(W('two main options'), [...arrow(470, 760, 830, 620, -.1, 26), ...arrow(470, 780, 830, 900, .1, 26)], { col: GRY, w: 6 });
  tile(W('pay a dividend'), 1040, 620, 340, 110, 'DIVIDEND', GRN, LGRN, 54);
  tile(W('do a buyback'), 1040, 900, 340, 110, 'BUYBACK', BLU, LBLU, 54);
  S(W('do a buyback') + .5, [...arrow(1220, 620, 1490, 740, .1, 22), ...arrow(1220, 900, 1490, 820, -.1, 22)], { col: GRY, w: 5 });

  pan(W('the catch is that'));
  S(W('the catch is that'), [[[960, 100], [960, 1020]]], { col: GRY, w: 4, dash: [16, 14] });
  T(W('pays out a dividend'), 'DIVIDEND', 480, 150, 72, { wt: 800, col: GRN });
  ic(W('pays out a dividend') + .4, 'bill', 480, 340, 1.4, { col: GRN, w: 6 }); fill(W('pays out a dividend') + .7, 'billShape', 480, 340, 1.4, LGRN, { dur: .2 });
  ic(W('get hit with'), 'scissors', 700, 330, .9, { col: RED, w: 6, anim: u => u > 0 && u < 1.6 ? { rot: Math.sin(u * 16) * .12, ox: 640, oy: 330 } : null });
  stamp(W('heavy taxes'), 520, 560, 'TAXED!', RED, LRED, 380, 120, 70, -.08);
  man(W('nobody likes that'), 480, 1020, .9, { mood: 'sad', arms: [12, 8, 12, 8] }); S(W('nobody likes that') + .4, [...marks.sweat(600, 740, 1.4)], { col: BLU, w: 4 });
  T(W('with a buyback'), 'BUYBACK', 1440, 150, 72, { wt: 800, col: BLU });
  T(W('no tax hit'), 'no tax hit right away', 1440, 270, 48, { wt: 800, col: GRN });
  [0, 1, 2].forEach(i => ic(W('isn\'t actually selling') + i * .12, 'doc', 1220 + i * 30, 440 - i * 22, .6, { col: BLU, w: 4, dur: .12, gap: .01 }));
  T(W('selling their shares') + .2, 'still holding', 1250, 600, 40, { wt: 700, col: BLU });
  { const pk = [[1460, 560], [1540, 500], [1600, 520], [1680, 400], [1740, 420], [1800, 330]];
    S(W('the price peaks'), [[[1440, 580], [1440, 300], [1440, 580], [1840, 580]], pk], { col: GRN, w: 6, dur: .6 });
    S(W('price peaks') + .5, [circ(1800, 330, 26)], { col: GLD, w: 5 }); }
  man(W('decide to sell'), 1440, 1020, .9, { who: 'woman', mood: 'grin', arms: [12, 8, 150, 150] });
  T(W('capital gain'), 'CAPITAL GAIN', 1700, 760, 52, { wt: 800, col: GRN, anim: pop(1700, 740) });
  ic(W('capital gain') + .3, 'bag2', 1700, 900, .6, { col: GRN, w: 5 });

  // ================= REASON 4: SIGNAL =================
  chapter(W('a buyback also sends'), 4, 'A CONFIDENCE SIGNAL', 'what the company is telling the market');
  man(W('strong message'), 360, 1030, 1, { who: 'ceo', mood: 'grin', arms: [12, 8, 70, 60] });
  ic(W('strong message') + .3, 'megaphone', 560, 760, .9, { col: RED, w: 6, r: -.15 });
  S(W('to the market'), [arc(600, 720, 150, 160, -.5, .3, 8), arc(600, 720, 200, 210, -.5, .3, 8)], { col: RED, w: 4 });
  ic(W('company is saying'), 'bubble', 1250, 680, 1, { col: BLU, w: 6 }, 820, 170);
  T(W('we believe'), '"We believe in our future!"', 1250, 700, 54, { wt: 800, col: BLU, maxW: 760 });
  S(W('company\'s future'), [...tf(I.sparkle(24), 1700, 540), ...tf(I.sparkle(18), 1760, 620)], { col: GLD, w: 4 });

  pan(W('our cash flow'));
  tile(W('cash flow is strong'), 480, 230, 560, 120, 'STRONG CASH FLOW ✓', GRN, LGRN, 52);
  { const pr = [[260, 420], [330, 470], [400, 450], [470, 560], [540, 530], [620, 680], [700, 660]];
    S(W('this stock doesn\'t'), [[[230, 380], [230, 740], [740, 740]], pr], { col: BLU, w: 6, dur: .5 });
    S(W('trading down here'), [circ(690, 664, 40)], { col: RED, w: 6 }); T(W('down here') + .1, 'too low!', 560, 820, 50, { wt: 800, col: RED }); }
  ic(W('market\'s on edge'), 'crowd', 1450, 300, 1.1, { col: BLU, w: 5 }, 4, 80);
  S(W('on edge') + .2, [...marks.sweat(1300, 180, 1), ...marks.sweat(1600, 170, 1.1)], { col: BLU, w: 4 });
  T(W('on edge') + .3, 'nervous market', 1450, 440, 44, { wt: 800, col: GRY });
  { const ts = W('that signal'), fd = fadeAt(W('ease selling'), .12, .8, 20);
    [0, 1, 2].forEach(i => ic(ts + i * .15, 'downArrow', 1290 + i * 160, 600, 1 - i * .15, { col: RED, w: 7, dur: .12, gap: .01, anim: fd }));
    T(ts + .5, 'SELL', 1290 + 160 * 3, 620, 44, { wt: 800, col: RED, anim: fd }); }
  { const cx = 1450, cy = 980;
    S(W('selling pressure'), tf(I.gauge(), cx, cy, 1.05), { col: INK, w: 6, dur: .5 });
    const T0 = W('boost investor'); const rot = (_, t) => ({ rot: -1.25 + 2.3 * ease(clamp((t - T0) / 1.4)), ox: cx, oy: cy });
    S(W('selling pressure') + .5, tf(I.needle(118), cx, cy), { col: RED, w: 7, dur: .15, anim: rot });
    T(W('investor confidence'), 'CONFIDENCE ↑', cx - 520, 990, 60, { wt: 800, col: GRN }); }

  // ================= THE DARK SIDE =================
  chapter(W('now let\'s look'), 0, 'THE DARK SIDE', 'when buybacks serve the bosses', 'BUT…', INK);
  man(W('executive bonuses'), 400, 1030, .95, { who: 'ceo', mood: 'grin', arms: [12, 8, 60, 120] });
  ic(W('executive bonuses') + .3, 'bag2', 760, 840, 1, { col: GRN, w: 6 }); T(W('executive bonuses') + .6, 'BONUS', 760, 880, 40, { wt: 800, col: GRN });
  S(W('are tied to'), tf(I.chain(9, 46, -12), 880, 800), { col: GRY, w: 5, dur: .6 });
  ic(W('the stock price'), 'chartUp', 1480, 760, 1.1, { col: BLU, w: 6 }); T(W('stock price') + .3, 'STOCK PRICE', 1480, 1000, 44, { wt: 800, col: BLU });

  pan(W('so a company might'));
  tile(W('buy back its own shares'), 330, 250, 380, 110, 'BUYBACK', BLU, LBLU, 54);
  S(W('just to help'), arrow(540, 250, 700, 250, 0, 26), { w: 6 });
  tile(W('just to help'), 920, 250, 380, 110, 'PRICE ↑', GRN, LGRN, 54);
  S(W('top executives'), arrow(1130, 260, 1300, 380, -.1, 26), { w: 6 });
  ic(W('cash in on'), 'bag2', 1500, 520, 2.1, { col: GRN, w: 8, anim: pop(1500, 560) });
  T(W('cash in on') + .3, '$$$', 1500, 600, 90, { wt: 800, col: GRN });
  T(W('massive payout'), 'MASSIVE PAYOUT', 1500, 820, 64, { wt: 800, col: GRN });
  man(W('massive payout') + .3, 1820, 1040, .7, { who: 'ceo', mood: 'grin', arms: [150, 150, 150, 150] });
  ic(W('in some cases'), 'target', 470, 640, 1.2, { col: RED, w: 6 });
  T(W('short term'), 'short-term targets', 470, 900, 52, { wt: 800, col: RED });
  T(W('targets') + .3, 'easier to hit', 470, 970, 40, { wt: 600, col: GRY });

  // ================= BOTTOM LINE =================
  chapter(W('bottom line a company'), 0, 'NOT GOOD, NOT BAD — IT DEPENDS', null, 'THE BOTTOM LINE', GLD);
  ic(W('magic cure all'), 'wand', 520, 760, 1.4, { col: PUR, w: 6 }); S(W('cure all') + .3, cross(520, 740, 2.4), { col: RED, w: 9 });
  T(W('on its own'), 'not a magic cure-all', 520, 990, 46, { wt: 800, col: RED });
  ic(W('isn\'t automatically'), 'scales', 1400, 760, 1.4, { col: INK, w: 6 });
  T(W('a bad move'), 'not automatically bad', 1400, 990, 46, { wt: 800, col: GRN });

  pan(W('by shrinking the'));
  T(W('by shrinking the'), 'A BUYBACK CAN…', 960, 140, 64, { wt: 800, col: GRY });
  { const it = [['boost earnings', 'boost EPS', BLU, LBLU], ['tax and flexibility', 'tax perks', GRN, LGRN], ['signal confidence', 'signal confidence', GLD, LGLD], ['serve management\'s', 'serve the bosses', RED, LRED]];
    it.forEach(([ph, l, c, fc], i) => { const x = 330 + i * 420, at = W(ph);
      S(at, [circ(x, 480, 150)], { col: c, w: 6, dur: .3 }); F(at + .1, circ(x, 480, 146), fc, { dur: .2, gap: 0 });
      if (i === 0) pieAt(at + .2, x, 480, 90, 4, c, '#FFFFFF', 0, { dur: .3 });
      if (i === 1) ic(at + .2, 'bill', x, 480, 1, { col: c, w: 5, dur: .3 });
      if (i === 2) ic(at + .2, 'megaphone', x, 480, .9, { col: c, w: 5, dur: .3 });
      if (i === 3) ic(at + .2, 'bag2', x, 480, .9, { col: c, w: 5, dur: .3 });
      T(at + .4, l, x, 720, 50, { wt: 800, col: c, maxW: 390 }); });
    S(W('management\'s goals') + .3, [...check(330, 870, 1), ...check(750, 870, 1), ...check(1170, 870, 1)], { col: GRN, w: 8 });
    S(W('management\'s goals') + .6, cross(1590, 870, .8), { col: RED, w: 8 }); }

  pan(W('that\'s why you'));
  man(W('do your homework'), 420, 1020, 1, { who: 'woman', mood: 'flat', arms: [12, 8, 90, 100] });
  ic(W('do your homework') + .3, 'doc', 1100, 520, 2, { col: INK, w: 6, dur: .6 });
  S(W('analyze any company'), [[[990, 520], [1040, 470], [1090, 500], [1150, 420], [1210, 380]]], { col: GRN, w: 6 });
  { const T0 = W('analyze any company') + .4; const route = [[760, 640], [960, 560], [1180, 470], [1000, 420], [760, 640]];
    ic(W('analyze any') - .2, 'magnifier', 760, 640, 1.1, { col: BLU, w: 7, anim: along(route, T0, 3, { hold: true }) }); }
  T(W('before buying'), 'DO YOUR HOMEWORK', 1250, 900, 76, { wt: 800, col: RED, anim: pop(1250, 870) });
  T(W('its stock'), 'before you buy', 1250, 980, 46, { wt: 600, col: GRY });

  // ================= END CARD (character drawn first so nothing lags) =================
  pan(W('that\'s all for now', -.3));
  { const fr = [[12, 8, 160, 140], [12, 8, 150, 175]].map(a => guy(330, 1000, 1, { mood: 'grin', arms: a }).ink);
    man(W('that\'s all for now', -.1), 330, 1000, 1, { mood: 'grin', arms: [12, 8, 160, 140], frames: [fr[0], fr[0], fr[1]], anim: u => u > 0 ? { frame: 1 + Math.floor(u * 3) % 2 } : null, so: { speed: 5200 } }); }
  T(W('catch you in'), 'WHY COMPANIES BUY BACK STOCK', 1060, 230, 64, { wt: 800, maxW: 1300 });
  T(W('next video'), 'see you in the next video!', 1000, 820, 50, { wt: 700 });
  S(W('next video') + .1, [rect(740, 520, 520, 150, 70)], { col: RED, w: 7, dur: .3 }); F(W('next video') + .2, shapeRect(740, 520, 520, 150, 70), RED, { dur: .3 });
  T(W('next video') + .4, 'SUBSCRIBE', 1000, 618, 64, { wt: 800, col: '#FFFFFF', dur: .3 });
  ic(W('next video') + .8, 'bell', 1430, 590, 1.2, { col: GLD, anim: u => u > 0 && u < 2 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2), ox: 1430, oy: 520 } : null });
  T(W('next video') + 1.6, 'not financial advice — always do your own research', 1000, 1030, 30, { wt: 600, col: GRY });
}
export const END = 281;
