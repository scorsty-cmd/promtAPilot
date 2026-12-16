// "3 ETFs That Can Make You a Millionaire" storyboard (16 Dec 2026). Every anchor is a spoken phrase, resolved from words.json (built by prep.py).
import { board, S, F, T, focus, follow, along, ride, polyAt, pop, fadeAt, sfx, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease, lerp } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, walkFrames, walkAnim, qb } from '../../lib.js';
import { I } from '../../icons5.js';

let WD = [], CUR = 0;
function W(phrase, off = 0) {
  const p = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/);
  for (let i = 0; i < WD.length; i++) {
    if (WD[i][0] < CUR - 12) continue; // v7: 12 s look-back so anchors needn't be written in strict spoken order
    if (p.every((x, k) => WD[i + k] && WD[i + k][2] === x)) { CUR = WD[i][0]; return WD[i][0] + off; }
  }
  throw new Error('phrase not found: ' + phrase);
}
let px = 0;
const pan = t => board([px += 2100, 0], 'pan', t);
const erase = (t, chapter) => board([px, 0], 'erase', t, { chapter });
const ic = (at, name, x, y, s = 1, o = {}, ...args) => S(at, tf(I[name](...args), x, y, s, o.r || 0), o);
const fill = (at, name, x, y, s, col, o = {}, ...args) => F(at, tf([I[name](...args)], x, y, s, o.r || 0)[0], col, o);
const PINK = '#F6D3E1', PUR = '#7B4FB8', HL = '#FFE45C', SUIT = '#C9CED6';
const money = v => '$' + Math.round(v).toLocaleString('en-US');
const kfmt = v => '$' + Math.round(v / 1000).toLocaleString('en-US') + 'K';
// characters: who = 'dennis' (side parting, green hoodie, no tie) | 'melissa' (bob, pink) | default (blue shirt, red tie)
function man(at, x, y, s, o = {}) {
  const who = o.who === 'dennis' ? { hair: 'side', tie: false } : o.who === 'melissa' ? { hair: 'bob', tie: false } : {};
  const g = guy(x, y, s, { ...who, ...o });
  S(at, g.ink, { speed: 2400, name: 'guy', frames: o.frames, anim: o.anim, col: o.col, ...o.so });
  F(at, g.shirt, o.shirt || (o.who === 'dennis' ? LGRN : o.who === 'melissa' ? PINK : LBLU), { dur: .25, anim: o.anim });
  if (!o.who && o.tie !== false) F(at, g.tie, RED, { g: 12, dur: .12, anim: o.anim });
  return g;
}
function tile(at, x, y, w, h, label, col, fc, size = 48, o = {}) {
  S(at, [rect(x - w / 2, y - h / 2, w, h, 18)], { col, w: 6, gap: o.gap ?? .02, dur: o.dur ?? .3, anim: o.anim });
  F(at + .05, shapeRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 16), fc, { dur: .15, gap: 0, anim: o.anim });
  if (label) T(at + .1, label, x, y + size * .35, size, { wt: 800, col: o.tcol || INK, gap: .01, maxW: w - 30, anim: o.anim });
}
function stamp(at, x, y, label, col, fc, w = 520, h = 130, size = 60, r = -.06) {
  const an = pop(x, y);
  S(at, tf(I.stamp(w, h), x, y, 1, r), { col, w: 6, dur: .2, anim: an });
  F(at + .02, tf([shapeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 10)], x, y, 1, r)[0], fc, { dur: .1, gap: 0, anim: an });
  T(at + .05, label, x, y + size * .35, size, { wt: 800, col, rot: r, maxW: w - 60, dur: .2, gap: 0, anim: an });
}
// NEW: yellow highlighter swipe behind a word (drawn on the paper layer, under the ink)
const hl = (at, x, y, w, col = HL) => S(at, [[[x, y + 4], [x + w * .5, y - 2], [x + w, y + 3]]], { col, w: 54, alpha: .55, layer: 0, amp: .6, dur: .3, gap: .01 });
// NEW: a coin that drops along `path` n times (one item, looping), with a soft clink at each landing
function drops(at, path, T0, per, n, o = {}) {
  const P = polyAt(path), p0 = path[0], r = o.r || 26, col = o.col || GLD;
  const an = (_, t) => { if (t < T0) return null; const i = Math.floor((t - T0) / per); if (i >= n) return { alpha: 0 };
    const k = ((t - T0) / per) % 1, q = P(ease(Math.min(1, k / .8))); return { dx: q[0] - p0[0], dy: q[1] - p0[1], alpha: k < .08 ? k / .08 : k > .86 ? Math.max(0, (1 - k) / .14) : 1 }; };
  S(at, [circ(p0[0], p0[1], r)], { col, w: 5, dur: .1, anim: an, gap: .01 });
  F(at + .02, circ(p0[0], p0[1], r - 3), o.fc || LGLD, { g: 14, dur: .05, gap: 0, anim: an });
  T(at + .03, o.lab || '$', p0[0], p0[1] + r * .52, r * 1.35, { wt: 800, col, dur: .05, gap: 0, anim: an });
  for (let i = 0; i < n; i++) sfx.push({ k: 'coin', t: T0 + i * per + per * .8 });
}
// NEW: growth chart whose value counter + dot ride the tip of the curve while the camera follows it
function growth(at, o) {
  const { x0, y0, w, h, n = 64, k = 2.6, wig = .035, col = GRN, dur = 4, max = 1e6, size = 54, foll = 1.25, ph = 0, fc = LGRN, fillAt = at + .45 } = o;
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; let v = (Math.exp(k * u) - 1) / (Math.exp(k) - 1);
    if (i > 0 && i < n) v += Math.sin(u * 34 + ph) * wig * Math.min(1, u * 4) + Math.sin(u * 13 + ph * 2) * wig * .6 * Math.min(1, u * 4); pts.push([x0 + u * w, y0 - Math.max(0, v) * h]); }
  S(at, [[[x0, y0 - h - 60], [x0, y0], [x0 + w + 50, y0]]], { col: INK, w: 5, dur: .4 });
  let cv; const H = { get t0() { return cv.t0; }, get t1() { return cv.t1; }, get dur() { return cv.dur; } };
  const P = polyAt(pts), val = p => Math.max(0, max * (y0 - P(p)[1]) / h);
  T(at + .3, money(0), pts[0][0], pts[0][1] - 40, size, { wt: 800, col, dur: .12, count: { ref: H, val, fmt: money }, anim: ride(H, pts) });
  S(at + .35, [circ(pts[0][0], pts[0][1], 13)], { col, w: 8, dur: .08, gap: .01, anim: ride(H, pts) });
  cv = S(at + .4, [pts], { col, w: 8, dur, amp: .35, gap: .01 });
  F(fillAt, [...pts, [x0 + w, y0], [x0, y0]], fc, { dur: .5, g: 34 });
  if (foll) follow(H, pts, foll, 1.4);
  return { pts, H };
}
const N = 3;
function strip(at, n, col) {
  const xs = [...Array(N)].map((_, i) => 960 + (i - (N - 1) / 2) * 170), y = 92, L = ['QQQ', 'VTI', 'SCHD'];
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, [...xs.slice(1).map((x, i) => [[xs[i] + 32, y], [x - 32, y]]), ...todo.map(x => circ(x, y, 26))], { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), col === GLD ? LGLD : col === GRN ? LGRN : LBLU, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col, dur: .12, gap: .01 });
  xs.forEach((xx, i) => T(at + .1, L[i], xx, y + 70, 26, { wt: 800, col: i === n - 1 ? col : GRY, dur: .1, gap: .005 }));
}
// chapter board: eraser wipe, progress strip, kicker, big ticker title + a hero doodle on each side (new: "next time" note from buybacks)
function chapter(t, n, title, sub, kick, col, heroL, heroR) {
  erase(t - 1.95, true);
  strip(t - 1.0, n, col);
  T(t, kick, 960, 225, 58, { wt: 800, col: GRY, dur: .35 });
  T(t + .3, title, 960, 345, 130, { wt: 800, col, dur: .45 });
  S(t + .7, under(960 - 230, 380, 460, 6), { col, w: 7, dur: .3 });
  if (sub) T(t + .9, sub, 960, 450, 44, { wt: 600, col: INK, maxW: 1100 });
  if (heroL) heroL(t + .5); if (heroR) heroR(t + .6);
}
const spin = (cx, cy, sp = .9, from = 0) => (u, t) => t > from && u > 0 ? { rot: (t - Math.max(from, t - u)) * sp, ox: cx, oy: cy } : null;
function rain(at, cx, cy, T0, w = 260) {
  for (const ph of [0, .5]) {
    const ps = [...Array(7)].map((_, i) => { const x = cx - w / 2 + i * w / 6 + (i % 2 ? 10 : -6), y = cy + (i % 3) * 22; return [[x, y], [x - 8, y + 36]]; });
    S(at + ph * .2, ps, { col: BLU, w: 4, dur: .15, gap: .01, anim: (_, t) => { if (t < T0) return null; const k = ((t - T0) * 1.5 + ph) % 1; return { dy: k * 110, dx: -k * 20, alpha: Math.sin(Math.PI * k) }; } });
  }
}

export function build(words) {
  WD = words; CUR = 0;
  // ================= HOOK =================
  board([0, 0], 'start', 0);
  T(W('most people think') + .1, 'HOW DO PEOPLE GET RICH?', 960, 150, 70, { wt: 800 });
  { const lt = W('winning the lottery');
    ic(lt - .4, 'ticket', 360, 560, 1.15, { col: PUR, w: 6 });
    [[290, 420, '7', RED], [380, 395, '21', BLU], [470, 420, '3', GRN]].forEach(([x, y, n, c], i) => { ic(lt + .2 + i * .1, 'lottoBall', x, y, 1, { col: c, w: 5, dur: .15, gap: .005 }, 40); T(lt + .25 + i * .1, n, x, y + 12, 36, { wt: 800, col: c, dur: .08, gap: 0 }); });
    T(lt + .3, 'win the lottery', 360, 780, 46, { wt: 800, col: PUR }); }
  { const cs = W('catching a single'); const pr = [[780, 470], [830, 520], [870, 500], [910, 600], [950, 660], [990, 640], [1030, 520], [1070, 450], [1120, 380]];
    S(cs, [[[760, 400], [760, 700], [1150, 700]], pr], { col: INK, w: 6, dur: .6 });
    S(W('at the bottom'), [circ(950, 664, 38)], { col: GRN, w: 6 }); S(W('at the bottom') + .2, arrow(950, 760, 950, 712, 0, 18), { col: GRN, w: 5 });
    T(W('at the bottom') + .3, 'buy the exact bottom', 960, 780, 46, { wt: 800, col: GRN }); }
  { const sc = W('staring at charts');
    ic(sc, 'monitor', 1560, 540, 1, { col: INK, w: 5 }); ic(sc + .4, 'moon', 1770, 300, 1, { col: GLD, w: 5 }); ic(sc + .5, 'star', 1680, 250, 1, { col: GLD, w: 4 });
    S(W('all night'), marks.zz(1380, 360, 1.3), { col: BLU, w: 5 });
    T(W('all night') + .2, 'charts all night', 1560, 780, 46, { wt: 800, col: BLU }); }
  { const bw = W('but what if'); [360, 960, 1560].forEach((x, i) => S(bw + i * .15, cross(x, 560, 2.2), { col: RED, w: 9, dur: .18, gap: .01 })); }

  pan(W('the quietest', -.2));
  T(W('the quietest'), 'THE QUIETEST,', 960, 170, 66, { wt: 800, col: GRY });
  hl(W('strongest formula') - .1, 640, 268, 640);
  T(W('strongest formula'), 'STRONGEST FORMULA FOR WEALTH', 960, 290, 84, { wt: 800, maxW: 1700 });
  { const bi = W('buying into the growth'), cx = 640, cy = 720;
    ic(bi, 'globe', cx, cy, 1, { col: BLU, w: 6, dur: .6 }, 190);
    [[-150, 520, .34], [-50, 500, .42], [60, 505, .38], [160, 520, .3]].forEach(([dx, y, s], i) => { const at = W("world's biggest") + i * .18;
      ic(at, 'tower', cx + dx, y, s, { col: INK, w: 4, dur: .2, gap: .005, anim: pop(cx + dx, y + 100) }); F(at + .1, shapeRect(cx + dx - 80 * s + 3, y - 260 * s + 3, 160 * s - 6, 520 * s - 6, 4), LGRY, { dur: .08, gap: 0, anim: pop(cx + dx, y + 100) }); });
    S(W('growth of the') + .3, arrow(880, 760, 1020, 560, -.15, 26), { col: GRN, w: 7 });
    T(W("world's biggest") + .6, "the world's biggest companies", cx, 990, 46, { wt: 800, col: BLU }); }
  { const wr = W('without rushing');
    ic(wr, 'hourglass', 1450, 600, 1.2, { col: GLD, w: 6, anim: (u) => u > .5 ? { rot: Math.min(Math.PI, (u - .5) * 3) , ox: 1450, oy: 600 } : null });
    stamp(wr + .4, 1450, 880, 'NO RUSH', GRN, LGRN, 400, 120, 64, .05); }

  pan(W('in this video'));
  { const te = W('three etfs');
    [['QQQ', BLU, LBLU], ['VTI', GRN, LGRN], ['SCHD', GLD, LGLD]].forEach(([l, c, fc], i) => tile(te + i * .3, 560 + i * 400, 560, 320, 170, l, c, fc, 84, { anim: pop(560 + i * 400, 560) }));
    T(W('can make you'), '3 ETFs THAT CAN MAKE YOU', 960, 190, 66, { wt: 800 });
    T(W('a millionaire'), 'A MILLIONAIRE', 960, 335, 120, { wt: 800, col: GLD, anim: pop(960, 300) });
    S(W('a millionaire') + .5, [...tf(I.sparkle(26), 1450, 250), ...tf(I.sparkle(18), 1510, 330), ...tf(I.sparkle(20), 440, 260)], { col: GLD, w: 4 }); }
  { const gt = W('grab your tea');
    ic(gt, 'mug', 700, 880, .9, { col: RED, w: 6 }); fill(gt + .3, 'mugShape', 700, 880, .9, LRED, { dur: .2 });
    S(gt + .5, tf(I.steam(), 700, 800, 1), { col: GRY, w: 4, dur: .2, anim: (_, t) => t > gt + .8 ? { dy: -((t * 18) % 18), alpha: .55 + .45 * Math.sin(t * 3) } : null }); }
  { const dv = W("let's dive in"); S(dv - .2, arrow(880, 880, 1120, 880, -.1, 26), { col: GRN, w: 7 }); T(dv, "LET'S DIVE IN", 1390, 900, 64, { wt: 800, col: GRN }); }

  // ================= ETF #1: QQQ =================
  chapter(W('qqq invesco'), 1, 'QQQ', 'Invesco QQQ Trust ETF', 'ETF #1', BLU,
    at => { ic(at, 'chip', 560, 310, .9, { col: BLU, w: 5 }); fill(at + .3, 'chipShape', 560, 310, .9, LBLU, { dur: .2 }); },
    at => ic(at, 'rocket', 1360, 300, 1, { col: RED, w: 5, anim: (u) => u > 0 ? { dy: Math.sin(u * 2.4) * 8 } : null }));
  { const gs = W('guess the name');
    man(gs - .3, 300, 1030, .82, { mood: 'flat', arms: [12, 8, 40, 150] });
    [[560, 760], [680, 730], [800, 760]].forEach(([x, y], i) => { ic(gs + .2 + i * .15, 'tower', x, y + 120, .3, { col: GRY, w: 4, dur: .15, gap: .005 }); S(gs + .3 + i * .15, marks.q(x, y - 120, 1), { col: RED, w: 5, dur: .1, gap: .005 }); });
    T(W('single tech giant'), 'which one?', 680, 1000, 42, { wt: 800, col: RED });
    const ib = W('instead bought into');
    S(ib - .1, arrow(900, 820, 1060, 820, 0, 24), { w: 6 });
    ic(ib + .1, 'basket', 1340, 880, 1.15, { col: BLU, w: 6, dur: .5 }); fill(ib + .4, 'basketShape', 1340, 880, 1.15, LBLU, { dur: .2 });
    const g100 = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) g100.push(rect(1200 + c * 32, 770 - r * 32 - (Math.abs(c - 4) < 3 ? 10 : 0), 24, 24, 4));
    S(W('100 companies'), g100, { col: BLU, w: 3, dur: .7 });
    T(W('100 companies') + .2, '0', 1340, 620, 70, { wt: 800, col: BLU, count: { from: 0, to: 100, d: 1.1, fmt: v => Math.round(v) + ' COMPANIES' } });
    ic(W('heart of innovation'), 'bulb', 1700, 700, .9, { col: GLD, w: 5 }); ic(W('digital transformation'), 'chip', 1720, 920, .55, { col: BLU, w: 4 });
    T(W('all at once'), 'in ONE buy', 1700, 1040, 42, { wt: 800, col: GRN }); }

  pan(W('in this scenario', -.2));
  man(W("let's look at the story"), 360, 1010, 1.08, { who: 'dennis', mood: 'happy', arms: [12, 8, 40, 40] });
  T(W('27 year old'), 'DENNIS', 360, 520, 72, { wt: 800, col: GRN }); T(W('27 year old') + .3, '27 years old', 360, 580, 40, { wt: 700, col: GRY });
  { const cm = W('chasing market noise'); ic(cm, 'news', 820, 300, .8, { col: INK, w: 5 }); fill(cm + .3, 'newsShape', 820, 300, .8, '#FFFFFF', { dur: .01 });
    ic(cm + .4, 'megaphone', 1060, 300, .7, { col: RED, w: 5 }); T(cm + .6, 'market noise', 940, 460, 40, { wt: 700, col: GRY });
    S(W('dennis decides'), [rect(700, 180, 470, 310, 30), [[700, 490], [1170, 180]]], { col: RED, w: 7, dur: .4 }); }
  { const bo = W('buy only the');
    ic(bo, 'jar', 1560, 830, 1.9, { col: BLU, w: 6 }); fill(bo + .3, 'jarShape', 1560, 830, 1.9, LBLU, { dur: .25 });
    T(bo + .4, 'QQQ', 1560, 860, 64, { wt: 800, col: BLU });
    ic(W('every month dennis'), 'calendar', 940, 800, 1.1, { col: INK, w: 5 });
    const b12 = W('1200 worth'); T(b12, '$1,200', 940, 852, 58, { wt: 800, col: GRN });
    T(b12 + .4, 'every month', 940, 1010, 42, { wt: 700, col: GRY });
    const T0 = W('every single month', -.4), per = .9, n = 6;
    drops(b12 + .6, [[1010, 700], [1200, 520], [1400, 560], [1560, 700]], T0, per, n, { col: GLD });
    T(T0 - .2, 'month 1', 1330, 530, 40, { wt: 800, col: GLD, count: { from: 1, to: 6, t0: T0 + per * .8, d: per * (n - 1), ease: x => x, fmt: v => 'month ' + Math.round(v) } }); }

  pan(W('in the early years the', -.3));
  T(W('wild swings'), 'WILD SWINGS', 960, 140, 80, { wt: 800, col: RED, rot: -.02 });
  { const pr = [[200, 640], [300, 600], [380, 650], [470, 470], [560, 420], [640, 380], [720, 520], [800, 700], [880, 760], [960, 690], [1040, 720], [1140, 560], [1240, 520], [1330, 600], [1420, 480]];
    S(W('wild swings') + .3, [[[170, 300], [170, 900], [1480, 900]], pr], { col: INK, w: 6, dur: 1.4 });
    T(W('led by tech'), 'tech-heavy', 1640, 330, 40, { wt: 700, col: GRY });
    S(W('jump 15'), arrow(470, 470, 640, 380, -.1, 22), { col: GRN, w: 7 }); T(W('jump 15') + .1, '+15%', 560, 320, 72, { wt: 800, col: GRN, anim: pop(560, 290) });
    T(W('one quarter') + .1, 'one quarter', 560, 250, 34, { wt: 700, col: GRY });
    S(W('pull back 20'), arrow(640, 400, 880, 750, .1, 22), { col: RED, w: 7 }); T(W('pull back 20') + .1, '−20%', 820, 870, 72, { wt: 800, col: RED, anim: pop(820, 840) });
    T(W('the next') + .1, 'the next', 1010, 930, 34, { wt: 700, col: GRY }); }
  { const dp = W("doesn't panic sell");
    man(dp - .6, 1660, 1030, .78, { who: 'dennis', mood: 'flat', arms: [12, 8, 12, 8] });
    tile(dp, 1640, 520, 300, 100, 'PANIC SELL', RED, LRED, 46); S(dp + .5, cross(1640, 520, 1.6), { col: INK, w: 9 });
    T(dp + .6, 'stays calm', 1640, 640, 42, { wt: 800, col: GRN }); }

  pan(W('quite the opposite'));
  { const pu = W('when the market drops'), mo = W('picks up more');
    T(pu, 'WHEN PRICES DROP…', 560, 150, 58, { wt: 800, col: RED });
    ic(pu + .3, 'tag', 260, 330, .9, { col: GRY, w: 5 }); T(pu + .5, '$$$', 232, 346, 38, { wt: 800, col: GRY });
    T(pu + .6, '$1,200 buys', 560, 345, 44, { wt: 800 });
    [0, 1].forEach(i => { S(pu + .8 + i * .1, [rect(790 + i * 90, 290, 70, 70, 8)], { col: BLU, w: 5, dur: .12, gap: .01 }); });
    ic(mo, 'tag', 260, 560, .9, { col: GRN, w: 5 }); T(mo + .1, '$', 236, 576, 44, { wt: 800, col: GRN });
    T(mo + .2, '$1,200 buys', 560, 575, 44, { wt: 800 });
    [0, 1, 2, 3, 4].forEach(i => { const an = pop(825 + (i % 3) * 90, 545 + Math.floor(i / 3) * 90); S(mo + .4 + i * .1, [rect(790 + (i % 3) * 90, 510 + Math.floor(i / 3) * 90, 70, 70, 8)], { col: GRN, w: 5, dur: .12, gap: .01, anim: an }); F(mo + .45 + i * .1, shapeRect(793 + (i % 3) * 90, 513 + Math.floor(i / 3) * 90, 64, 64, 7), LGRN, { dur: .05, gap: 0, anim: an }); });
    T(W('that same'), 'MORE SHARES', 560, 860, 70, { wt: 800, col: GRN }); hl(W('that same') - .1, 340, 840, 440);
    T(W('that same') + .4, 'for the same money', 560, 930, 40, { wt: 700, col: GRY }); }
  { const st = W('sticking to his system'), sm = W('middle of the storm');
    man(st - .2, 1480, 990, .9, { who: 'dennis', mood: 'grin', arms: [12, 8, 150, 165] });
    ic(st + .3, 'umbrella', 1550, 656, .55, { col: BLU, w: 6 }); fill(st + .5, 'umbShape', 1550, 656, .55, LBLU, { dur: .2 });
    T(st + .5, 'STICKS TO THE PLAN', 1480, 1045, 40, { wt: 800, col: BLU });
    ic(sm - .4, 'cloudRain', 1460, 230, 1.35, { col: GRY, w: 6 }); fill(sm - .2, 'cloudRainShape', 1460, 230, 1.35, LGRY, { dur: .2 });
    ic(sm, 'bolt', 1640, 330, 1, { col: GLD, w: 6, anim: (u) => u > 0 ? { alpha: .35 + .65 * (Math.sin(u * 9) > -.2 ? 1 : 0) } : null });
    rain(sm + .1, 1430, 330, sm + .3, 300); }

  pan(W('as time goes on compounding', -.2));
  T(W('compounding picks up'), 'COMPOUNDING', 960, 150, 82, { wt: 800, col: GRN });
  { const x0 = 220, y0 = 960, w = 1080, h = 520;
    S(W('picks up steam'), [[[x0, y0 - h - 40], [x0, y0], [x0 + w + 40, y0]]], { col: INK, w: 5, dur: .4 });
    S(W('the cash dennis puts'), [[[x0, y0], [x0 + w, y0 - h * .38]]], { col: GRY, w: 6, dash: [16, 12], dur: .8 });
    T(W('from his pocket'), 'cash he put in', x0 + w * .75, y0 - h * .285 + 60, 40, { wt: 800, col: GRY });
    const cp = []; for (let i = 0; i <= 40; i++) { const u = i / 40; cp.push([x0 + u * w, y0 - h * (Math.exp(2.4 * u) - 1) / (Math.exp(2.4) - 1) - Math.sin(u * 20) * 14 * u]); }
    S(W('growth from big'), [cp], { col: GRN, w: 8, dur: 2.2, amp: .4 }); F(W('growth from big') + 2.3, [...cp, [x0 + w, y0], [x0, y0]], LGRN, { dur: .4, g: 34 });
    T(W('steadily builds'), 'portfolio', x0 + w - 40, y0 - h - 10, 46, { wt: 800, col: GRN, al: 'r' }); }
  { const L = [['big name tech', 'tower', 'big tech', .26, GRY], ['ai', 'brain', 'AI', .6, PUR], ['software', 'laptop', 'software', .62, BLU], ['semiconductor', 'chip', 'chips', .55, BLU], ['consumer platform', 'phone', 'platforms', .6, RED]];
    L.forEach(([ph, nm, lab, s, c], i) => { const y = 240 + i * 170, at = W(ph); ic(at, nm, 1560, y + (nm === 'tower' ? 40 : 0), s, { col: c, w: 4, dur: .25, gap: .01 }); T(at + .1, lab, 1720, y + 14, 40, { wt: 800, col: c, al: 'l', dur: .15 }); }); }

  pan(W('by his mid 40s', -.3));
  T(W('by his mid 40s') - .2, 'DENNIS, MID-40s', 960, 120, 58, { wt: 800, col: GRY });
  { const at = W('regular monthly buys') - .8, x0 = 260, y0 = 930, w = 1320, h = 620;
    T(at - .3, 'age 27', x0, y0 + 60, 38, { wt: 700, col: GRY }); T(at - .2, '45', x0 + w, y0 + 60, 38, { wt: 700, col: GRY });
    S(at - .2, [[[x0 - 20, y0 - h], [x0 + w + 40, y0 - h]]], { col: GLD, w: 4, dash: [14, 12], dur: .4 });
    T(at - .1, '$1M', x0 - 40, y0 - h + 14, 40, { wt: 800, col: GLD, al: 'r' });
    growth(at, { x0, y0, w, h, dur: W('1 million mark') - at - .2, k: 2.4, ph: 1.3, fillAt: W('1 million mark') + 1.5 });
    stamp(W('1 million mark') + .3, 1320, 260, 'MILLIONAIRE!', GLD, LGLD, 520, 130, 66, .06);
    man(W('1 million mark') + .8, 1760, 1040, .62, { who: 'dennis', mood: 'grin', arms: [150, 150, 150, 150] }); }

  pan(W("here's where the"));
  T(W('real twist'), 'THE REAL TWIST', 960, 150, 86, { wt: 800, col: RED, anim: pop(960, 120) });
  { const X = [270, 730, 1190, 1650], Y = 520;
    const hg = W('high growth potential'); ic(hg, 'rocket', X[0], Y, 1.2, { col: GRY, w: 5 }); T(hg + .3, 'not just growth', X[0], 760, 44, { wt: 800, col: GRY });
    const nb = W('not bailing early'); ic(nb, 'exit', X[1], Y, .95, { col: INK, w: 5 }); S(nb + .4, cross(X[1], Y, 1.9), { col: RED, w: 9 }); T(nb + .5, 'never bailed early', X[1], 760, 44, { wt: 800, col: RED, maxW: 430 });
    const kb = W('kept buying every month'); ic(kb - .3, 'calendar', X[2], Y, 1.05, { col: INK, w: 5 });
    S(kb, [...Array(12)].map((_, i) => check(X[2] - 66 + (i % 4) * 44, Y + 2 + Math.floor(i / 4) * 40, .4)[0]), { col: GRN, w: 5, dur: .9 });
    T(kb + .4, 'bought every month', X[2], 760, 44, { wt: 800, col: GRN, maxW: 430 });
    const fs = W('financial squeeze'); ic(fs, 'wallet', X[3], Y, 1, { col: INK, w: 5, anim: (u) => u > 0 && u < 2 ? { sc: 1 - .06 * Math.abs(Math.sin(u * 6)), ox: X[3], oy: Y } : null }); fill(fs + .3, 'walletShape', X[3], Y, 1, LGLD, { dur: .2 });
    S(fs + .3, tf(I.squeeze(), X[3], Y, 1.6), { col: RED, w: 6 }); S(fs + .5, marks.sweat(X[3] + 130, Y - 110, 1.2), { col: BLU, w: 4 });
    T(fs + .6, 'money was tight', X[3], 760, 40, { wt: 800, col: BLU, maxW: 440 });
    const sd = W('steep dips'); const dp = [[480, 880], [640, 900], [780, 1010], [900, 1030], [1040, 960], [1200, 900], [1440, 860]];
    S(sd - .3, [dp], { col: INK, w: 6, dur: .5 }); [[780, 1010], [900, 1030]].forEach(([x, y], i) => S(sd + .3 + i * .15, arrow(x, y + 40, x, y + 4, 0, 16), { col: GRN, w: 6, dur: .1, gap: .01 }));
    T(sd + .5, 'BUY THE DIP', 1180, 1030, 48, { wt: 800, col: GRN }); }

  pan(W("if he hadn't kept"));
  { const x0 = 280, y0 = 930, w = 1300, h = 620;
    S(W("if he hadn't kept"), [[[x0, y0 - h - 40], [x0, y0], [x0 + w + 40, y0]]], { col: INK, w: 5, dur: .4 }); S(W("if he hadn't kept") + .3, [[[x0 - 20, y0 - h], [x0 + w + 40, y0 - h]]], { col: GLD, w: 4, dash: [14, 12], dur: .3 });
    ic(W('kept buying like that'), 'flag', x0 + w + 10, y0 - h - 10, 1, { col: GLD, w: 6 }); T(W('kept buying like that') + .2, '$1,000,000', x0 + w - 150, y0 - h - 40, 46, { wt: 800, col: GLD });
    const ok = []; for (let i = 0; i <= 40; i++) { const u = i / 40; ok.push([x0 + u * w, y0 - h * (Math.exp(2.4 * u) - 1) / (Math.exp(2.4) - 1)]); }
    S(W('kept buying like that') + .3, [ok], { col: GRN, w: 8, dur: 1.4, amp: .4 }); T(W('his portfolio') - .2, 'kept buying', x0 + w - 300, y0 - h + 80, 42, { wt: 800, col: GRN });
    const qt = ok.slice(0, 18).concat([[x0 + w * .55, ok[17][1] + 30], [x0 + w * .8, ok[17][1] + 40], [x0 + w, ok[17][1] + 46]]);
    S(W('would never have'), [qt], { col: RED, w: 7, dash: [18, 12], dur: 1.2 });
    T(W('would never have') + .4, 'gave up early', x0 + w * .74, ok[17][1] - 24, 42, { wt: 800, col: RED });
    S(W('crossed 1 million'), cross(x0 + w, ok[17][1] + 46, .7), { col: RED, w: 8 }); }

  // ================= ETF #2: VTI =================
  chapter(W('vti vanguard'), 2, 'VTI', 'Vanguard Total Stock Market ETF', 'ETF #2', GRN,
    at => { ic(at, 'basket', 560, 320, .55, { col: GRN, w: 5 }); fill(at + .3, 'basketShape', 560, 320, .55, LGRN, { dur: .2 }); },
    at => ic(at, 'network', 1360, 300, .7, { col: GRN, w: 5 }));
  { const wb = W('when you buy 1200');
    T(wb, '$1,200 / month', 1640, 620, 50, { wt: 800, col: GRN });
    const bm = W('broad mix'), cx = 960, cy = 960;
    ic(bm, 'basket', cx, cy, 1.15, { col: GRN, w: 6, dur: .5 });
    const B = [['large', -130, 80, 300, BLU], ['mid', 10, 70, 200, GLD], ['small cap', 125, 60, 120, RED]];
    B.forEach(([ph, dx, w, h, c]) => { const at = W(ph); ic(at, 'building', cx + dx, cy - 30, 1, { col: c, w: 5, dur: .3, gap: .01 }, w, h, 2); });
    T(W('large') + .1, 'LARGE', 620, 760, 44, { wt: 800, col: BLU }); T(W('mid') + .1, 'MID', 960, 610, 44, { wt: 800, col: GLD }); T(W('small cap') + .2, 'SMALL', 1300, 760, 44, { wt: 800, col: RED });
    fill(W('small cap') + .4, 'basketShape', cx, cy, 1.15, LGRN, { dur: .2 });
    const us = W('entire us stock'); S(us, [loop(960, 860, 560, 230)[0]], { col: GRN, w: 5, dur: .5 });
    T(us + .4, 'THE WHOLE U.S. MARKET', 1640, 1010, 40, { wt: 800, col: GRN, maxW: 520 }); }

  pan(W('in the early years the market is', -.3));
  T(W('bounce around') - .4, 'THE EARLY YEARS', 960, 150, 70, { wt: 800, col: GRY });
  { const by = 600, xs = [...Array(12)].map((_, i) => 300 + i * 112), hs = [80, -60, 120, -110, 60, 140, -40, 90, -130, 70, 110, -50];
    S(W('bounce around'), [[[240, by], [1640, by]]], { col: INK, w: 5, dur: .4 });
    const path = [[300, by - 140]]; xs.forEach((x, i) => { path.push([x + 30, by - 20], [x + 86, by - 60 - Math.abs(hs[(i + 1) % 12]) * .8]); });
    { const T0 = W('bounce around') + .5; ic(W('bounce around') + .1, 'ball', 300, by - 140, .32, { col: RED, w: 5, anim: along(path, T0, 4.2, { ease: x => x, fade: .3 }) }); }
    xs.forEach((x, i) => { const h = hs[i], up = h > 0, at = (up ? W('go up') - 1.6 : W('lose value') - 1.2) + i * .08;
      const yy = up ? by - h : by, hh = Math.abs(h);
      S(at, [rect(x, yy, 70, hh, 6)], { col: up ? GRN : RED, w: 5, dur: .12, gap: .005 }); F(at + .02, shapeRect(x + 3, yy + 3, 64, hh - 6, 5), up ? LGRN : LRED, { dur: .05, gap: 0 }); });
    T(W('lose value') + .3, 'some months ↓', 560, 880, 50, { wt: 800, col: RED }); T(W('go up') + .2, 'others ↑', 1380, 880, 50, { wt: 800, col: GRN }); }

  pan(W('say you start'));
  { const s5 = W('5000');
    ic(s5 - .4, 'coinStack', 330, 640, 1, { col: GLD, w: 5 }, 6, 80); fill(s5 - .1, 'coinStackShape', 330, 640, 1, LGLD, { dur: .2 }, 6, 80);
    T(s5, '$5,000', 330, 770, 66, { wt: 800, col: GLD }); T(s5 + .3, 'to start', 330, 830, 40, { wt: 700, col: GRY });
    T(W('keep making') , '+', 560, 640, 90, { wt: 800, col: GRY });
    ic(W('regular 1200'), 'calendar', 790, 560, 1.05, { col: INK, w: 5 }); T(W('regular 1200') + .2, '$1,200', 790, 612, 48, { wt: 800, col: GRN });
    T(W('monthly contributions'), 'every month', 790, 770, 40, { wt: 700, col: GRY });
    const a5 = W('after five years'); S(a5 - .3, arrow(960, 600, 1120, 600, 0, 26), { w: 6 });
    S(a5, [[[1180, 900], [1700, 900]]], { col: INK, w: 5, dur: .3 });
    S(a5 + .3, [rect(1340, 560, 200, 340, 10)], { col: GRN, w: 6, dur: .5 }); F(a5 + .6, shapeRect(1344, 564, 192, 332, 8), LGRN, { dur: .3 });
    T(a5 + .4, '5 YEARS', 1440, 960, 48, { wt: 800, col: INK });
    T(W('97000') - .3, '$0', 1440, 520, 76, { wt: 800, col: GRN, count: { from: 0, to: 97000, d: 1.6, fmt: money } });
    focus(W('97000'), 1440, 560, 1.3, 3.2);
    T(W('annual return'), 'at ~10% a year', 1440, 1020, 40, { wt: 700, col: GRY }); }

  pan(W('as time goes on the return', -.2));
  { const cx = 600, cy = 570, R = 250, sp = W('self sustaining cycle');
    T(W('return share') - .2, 'THE SNOWBALL CYCLE', 960, 130, 64, { wt: 800, col: GRN });
    ic(W('dividends you earn') - .3, 'cycle', cx, cy, 1, { col: GRN, w: 7, dur: .8, anim: spin(cx, cy, .55, sp + .6) }, R);
    tile(W('return share'), cx, cy - R, 270, 90, 'SHARES', BLU, LBLU, 46);
    tile(W('dividends you earn'), cx + R * .87, cy + R * .5, 290, 90, 'DIVIDENDS', GLD, LGLD, 46);
    tile(W('get reinvested'), cx - R * .87, cy + R * .5, 290, 90, 'REINVEST', GRN, LGRN, 46);
    T(sp, 'self-sustaining', cx, cy + 16, 46, { wt: 800, col: GRN });
    const nd = W('new dollars'), am = W('already accumulated'), go = W('gains of its own');
    ic(nd, 'bill', 1450, 260, 1, { col: GRN, w: 5 }); T(nd + .2, 'not just new money…', 1450, 380, 42, { wt: 800, col: GRY });
    ic(am, 'coinStack', 1450, 800, 1.1, { col: GLD, w: 5 }, 6, 90); fill(am + .4, 'coinStackShape', 1450, 800, 1.1, LGLD, { dur: .2 }, 6, 90);
    [0, 1, 2].forEach(i => T(go + i * .1, '+$', 1340 + i * 110, 600, 46, { wt: 800, col: GRN, dur: .1, gap: .01, anim: (u, t) => { if (u < 0) return null; const k = ((t - go) * .7 + i / 3) % 1; return { dy: -k * 150, alpha: Math.sin(Math.PI * k) }; } }));
    T(go + .5, 'your money makes money', 1450, 1000, 46, { wt: 800, col: GRN });
    hl(go + .3, 1210, 990, 480); }

  pan(W('after 10 years', -.3));
  { const bx = [380, 700, 1020], base = 900, sc = 600 / 450000;
    S(W('after 10 years'), [[[240, base], [1680, base]]], { col: INK, w: 5, dur: .3 });
    const bar = (at, x, v, lab, fmtV) => { const hh = v * sc; S(at, [rect(x - 110, base - hh, 220, hh, 10)], { col: GRN, w: 6, dur: .35, gap: .01 }); F(at + .1, shapeRect(x - 106, base - hh + 4, 212, hh - 8, 8), LGRN, { dur: .25, gap: 0 });
      T(at + .1, lab, x, base + 60, 44, { wt: 800, gap: .01 }); T(at + .3, '$0', x, base - hh - 30, 58, { wt: 800, col: GRN, count: { from: 0, to: v, d: 1.4, fmt: fmtV || kfmt } }); };
    bar(W('after 10 years') + .1, bx[0], 97000, '5 YRS');
    bar(W('236000') - .5, bx[1], 236000, '10 YRS');
    T(W('by year 15'), 'things get crazy…', 1020, 180, 50, { wt: 800, col: RED, rot: -.03 });
    bar(W('450000') - .7, bx[2], 450000, '15 YRS');
    ic(W('450000') + .5, 'rocket', 1210, 330, .8, { col: RED, w: 5, r: .5 });
    focus(W('450000'), 1020, 400, 1.2, 2.6);
    const lg = W('the longer you stay');
    ic(W('with dividend investing'), 'hourglass', 1470, 620, 1.1, { col: GLD, w: 6 });
    T(lg, 'TIME IN', 1470, 830, 54, { wt: 800, col: GLD }); T(lg + .3, 'THE GAME', 1470, 895, 54, { wt: 800, col: GLD }); }

  pan(W('by the end of 25', -.2));
  { const base = 930, sc = 680 / 1200000;
    T(W('by the end of 25'), 'AFTER 25 YEARS', 960, 110, 70, { wt: 800 });
    S(W('while the total amount') - .3, [[[300, base], [1300, base]]], { col: INK, w: 5, dur: .3 });
    const pin = W('comes out to'), hp = 350000 * sc;
    S(W('total amount'), [rect(420, base - hp, 260, hp, 10)], { col: GRY, w: 6, dur: .4 }); F(W('total amount') + .2, shapeRect(424, base - hp + 4, 252, hp - 8, 8), LGRY, { dur: .2 });
    T(W('total amount') + .3, 'YOU PUT IN', 550, base + 60, 44, { wt: 800, col: GRY });
    T(pin, '$0', 550, base - hp - 30, 62, { wt: 800, col: GRY, count: { from: 0, to: 350000, d: 1.2, fmt: money } });
    const pv = W('your estimated portfolio value sits'), hv = 1200000 * sc;
    S(pv, [rect(920, base - hv, 260, hv, 10)], { col: GRN, w: 7, dur: .6 }); F(pv + .3, shapeRect(924, base - hv + 4, 252, hv - 8, 8), LGRN, { dur: .3 });
    T(pv + .2, 'YOU HAVE', 1050, base + 60, 44, { wt: 800, col: GRN });
    T(W('1200000') - .3, '$0', 1050, base - hv - 34, 70, { wt: 800, col: GRN, count: { from: 0, to: 1200000, d: 1.6, fmt: money } });
    focus(W('1200000'), 1000, 300, 1.22, 2.6);
    ic(W('1200000') + 1, 'trophy', 1560, 520, 1.4, { col: GLD, w: 6 }); S(W('1200000') + 1.4, [...tf(I.sparkle(24), 1680, 400), ...tf(I.sparkle(18), 1450, 380)], { col: GLD, w: 4 }); }

  pan(W('and the best part'));
  T(W('and the best part'), 'THE BEST PART', 960, 130, 76, { wt: 800, col: GRN, anim: pop(960, 100) });
  { const ao = W('all at once');
    ic(W("doesn't come out") - .2, 'bag2', 380, 470, 1.4, { col: GRY, w: 6 }); T(W("doesn't come out"), '$350,000', 380, 520, 36, { wt: 800, col: GRY, maxW: 170 });
    S(ao, cross(380, 470, 2), { col: RED, w: 9 }); T(ao + .3, 'NOT all at once', 380, 720, 46, { wt: 800, col: RED });
    const so = W('spread out slowly'), x0 = 760, x1 = 1700, y = 520;
    S(so - .2, [[[x0, y], [x1, y]], [[x0, y - 20], [x0, y + 20]], [[x1, y - 20], [x1, y + 20]]], { col: INK, w: 5, dur: .4 });
    T(so, 'year 0', x0, y + 70, 36, { wt: 700, col: GRY }); T(W('over 25 years'), 'year 25', x1, y + 70, 36, { wt: 700, col: GRY });
    const pts = [...Array(25)].map((_, i) => [x0 + 20 + i * (x1 - x0 - 40) / 24, y - 40]);
    S(so + .3, pts.map(([x, yy]) => circ(x, yy, 13)), { col: GLD, w: 4, dur: 1.4 });
    T(so + .6, '$1,200 a month — little by little', 1230, 420, 40, { wt: 800, col: GLD, maxW: 900 });
    const bf = W('barely even feel');
    man(bf - .5, 1240, 1050, .7, { mood: 'happy', arms: [150, 150, 150, 150] });
    T(bf, 'you barely feel it', 1240, 640, 52, { wt: 800, col: GRN }); S(bf + .4, check(1520, 620, 1), { col: GRN, w: 8 }); }

  // ================= ETF #3: SCHD =================
  chapter(W('schd schwab'), 3, 'SCHD', 'Schwab U.S. Dividend Equity ETF', 'ETF #3', GLD,
    at => { ic(at, 'moneyTree', 560, 330, .55, { col: GRN, w: 5 }); fill(at + .3, 'moneyTreeShape', 560, 330, .55, LGRN, { dur: .2 }); },
    at => { ic(at, 'bill', 1360, 300, .9, { col: GRN, w: 5 }); fill(at + .2, 'billShape', 1360, 300, .9, LGRN, { dur: .15 }); });
  { const bo = W('brush off dividend');
    man(bo - .2, 280, 1040, .8, { mood: 'tired', arms: [12, 8, 12, 8] }); S(bo + .4, marks.zz(370, 720, 1.1), { col: BLU, w: 5 });
    ic(W('slow and boring'), 'snail', 650, 960, .9, { col: GLD, w: 5, anim: (u) => u > 0 ? { dx: Math.min(40, u * 6) } : null });
    T(W('slow and boring') + .1, 'SLOW', 600, 790, 50, { wt: 800, col: GRY }); T(W('boring') + .1, 'BORING', 600, 850, 50, { wt: 800, col: GRY });
    const bw = W('but what if those'); S(bw, arrow(860, 820, 1060, 820, -.1, 26), { col: GRN, w: 7 });
    const ce = W('cash engine');
    ic(bw + .6, 'gear', 1260, 800, 1, { col: INK, w: 6, anim: spin(1260, 800, 1.2, ce) }, 80);
    ic(bw + .9, 'gear', 1400, 690, 1, { col: GRY, w: 5, anim: spin(1400, 690, -1.6, ce) }, 56);
    [0, 1, 2].forEach(i => drops(ce + .1 + i * .05, [[1420, 820], [1560, 700], [1700, 900]], ce + .5 + i * .45, 1.35, 6, { r: 22 }));
    T(ce + .3, 'CASH ENGINE', 1400, 1030, 56, { wt: 800, col: GLD }); }

  pan(W('in this scenario', -.2));
  man(W('29 year old melissa') - .3, 360, 1010, 1.08, { who: 'melissa', mood: 'happy', arms: [12, 8, 40, 40] });
  T(W('29 year old melissa'), 'MELISSA', 360, 520, 72, { wt: 800, col: RED }); T(W('29 year old melissa') + .3, '29 years old', 360, 580, 40, { wt: 700, col: GRY });
  { const b14 = W('1400 worth');
    ic(b14 - .6, 'calendar', 900, 760, 1.1, { col: INK, w: 5 }); T(b14, '$1,400', 900, 812, 58, { wt: 800, col: GRN }); T(b14 + .3, 'every month', 900, 960, 42, { wt: 700, col: GRY });
    ic(b14 + .3, 'jar', 1520, 800, 1.9, { col: GLD, w: 6 }); fill(b14 + .6, 'jarShape', 1520, 800, 1.9, LGLD, { dur: .25 }); T(b14 + .7, 'SCHD', 1520, 830, 56, { wt: 800, col: GLD });
    drops(b14 + .9, [[980, 660], [1160, 480], [1360, 520], [1520, 660]], b14 + 1.2, .9, 6, { col: GRN, fc: LGRN });
    const rv = W('reinvests every dividend');
    S(rv, [arc(1520, 600, 230, 260, -2.6, -.5, 20), ...arrow(1520 + Math.cos(-.5) * 230, 600 + Math.sin(-.5) * 260, 1640, 560, 0, 0).slice(0, 0)], { col: GLD, w: 6, dash: [14, 10] });
    S(rv + .1, arrow(1520 + Math.cos(-2.75) * 230, 600 + Math.sin(-2.75) * 260 + 40, 1520 + Math.cos(-2.6) * 230, 600 + Math.sin(-2.6) * 260, 0, 22).slice(1), { col: GLD, w: 6 });
    drops(rv + .3, [[1700, 760], [1760, 520], [1600, 340], [1400, 420], [1460, 620]], rv + .6, 1.3, 5, { r: 20, lab: 'd' });
    T(rv + .5, 'dividends go back in', 1560, 1060, 40, { wt: 800, col: GLD }); }

  pan(W('in the first year', -.2));
  { const fy = W('look pretty small');
    ic(fy - .6, 'coinStack', 380, 560, .45, { col: GLD, w: 4 }, 1, 50);
    ic(fy, 'magnifier', 380, 520, 1.2, { col: BLU, w: 6 }); T(fy + .3, 'small at first', 380, 760, 46, { wt: 800, col: GRY });
    const cr = W('cash rich giants');
    [[900, 650, .5], [1080, 620, .62], [1260, 660, .46]].forEach(([x, y, s], i) => { ic(cr - .6 + i * .15, 'tower', x, y, s, { col: INK, w: 4, dur: .25, gap: .01 }); F(cr - .4 + i * .15, shapeRect(x - 80 * s + 3, y - 260 * s + 3, 160 * s - 6, 520 * s - 6, 4), LGRY, { dur: .08, gap: 0 }); ic(cr + i * .15, 'bag2', x + 70, y + 230, .5, { col: GRN, w: 4, dur: .12, gap: .01 }); });
    T(cr + .4, 'CASH-RICH GIANTS', 1080, 1000, 56, { wt: 800, col: GRN });
    ic(W('strong and well established'), 'shield', 1080, 200, .8, { col: BLU, w: 6 });
    const pm = W('peace of mind');
    man(W('completely comfortable') - .3, 1650, 960, .8, { who: 'melissa', mood: 'happy', arms: [12, 8, 12, 8] });
    S(pm, tf(I.heart(1.2), 1760, 560), { col: RED, w: 5 }); T(pm + .2, 'peace of mind', 1650, 1040, 42, { wt: 800, col: RED }); }

  pan(W('the key move', -.2));
  T(W('the key move'), 'THE KEY MOVE', 960, 140, 82, { wt: 800, col: GLD, anim: pop(960, 110) });
  { const ds = W("doesn't spend the dividends");
    ic(ds, 'shopCart', 340, 450, 1.1, { col: GRY, w: 6 }); S(ds + .5, cross(340, 450, 2), { col: RED, w: 9 }); T(ds + .6, "don't spend them", 340, 650, 46, { wt: 800, col: RED });
    const bw = W('straight back to work');
    ic(bw - .4, 'jar', 900, 480, 1.4, { col: GLD, w: 6 }); fill(bw - .1, 'jarShape', 900, 480, 1.4, LGLD, { dur: .2 });
    S(bw, arrow(560, 330, 840, 360, -.25, 24), { col: GRN, w: 7 }); T(bw + .3, 'back to work', 900, 690, 46, { wt: 800, col: GRN });
    const eq = W('every single quarter'), Q = [[1220, 2], [1380, 3], [1540, 4], [1700, 6]];
    Q.forEach(([x, n], i) => { const at = eq + i * .35; ic(at, 'coinStack', x, 640, .9, { col: GLD, w: 4, dur: .25, gap: .01 }, n, 50); T(at + .1, 'Q' + (i + 1), x, 720, 42, { wt: 800, col: GRY, gap: .005 }); });
    S(eq + 1.6, arrow(1170, 470, 1720, 330, -.08, 26), { col: GRN, w: 6 });
    T(W('even more dividends'), 'more shares → more dividends', 1180, 900, 50, { wt: 800, col: GRN, maxW: 1000 });
    hl(W('even more dividends') + .4, 760, 890, 860); }

  pan(W('as melissa approaches', -.3));
  T(W('as melissa approaches') - .2, 'MELISSA, LATE 40s', 960, 120, 58, { wt: 800, col: GRY });
  { const at = W('as melissa approaches') + 1.2, x0 = 260, y0 = 930, w = 1320, h = 620;
    T(at - .7, 'age 29', x0, y0 + 60, 38, { wt: 700, col: GRY, dur: .15 }); T(at - .6, '48', x0 + w, y0 + 60, 38, { wt: 700, col: GRY, dur: .1 });
    S(at - .5, [[[x0 - 20, y0 - h], [x0 + w + 40, y0 - h]]], { col: GLD, w: 4, dash: [14, 12], dur: .25 }); T(at - .4, '$1M', x0 - 40, y0 - h + 14, 40, { wt: 800, col: GLD, al: 'r', dur: .15 });
    growth(at, { x0, y0, w, h, dur: W('1 million mark') - at - .3, k: 2.2, wig: .02, ph: .4, col: GLD, fc: LGLD, fillAt: W('1 million mark') + 1.4 });
    stamp(W('1 million mark') + .4, 1320, 260, 'MILLIONAIRE!', GRN, LGRN, 520, 130, 66, -.05); }

  pan(W('what makes this'));
  { const bn = W('big number on paper');
    ic(bn - .3, 'doc', 330, 470, 1.3, { col: INK, w: 5 }); T(bn, '$1,000,000', 330, 470, 32, { wt: 800, col: GRY, maxW: 170 });
    T(bn + .3, 'not just a number', 330, 690, 44, { wt: 800, col: GRY });
    const cf = W('steady cash flow'); T(cf, 'STEADY CASH FLOW', 1120, 150, 74, { wt: 800, col: GRN }); hl(cf + .5, 810, 130, 620);
    const gp = W('getting a paycheck');
    { const ch = W('schd pays regular'); S(ch, [[[1100, 880], [1310, 880]], [[1120, 880], [1110, 1010]], [[1290, 880], [1300, 1010]], [[1290, 880], [1330, 690]]], { col: GLD, w: 7, dur: .4 }); }
    man(W('feels like'), 1220, 968, .8, { who: 'melissa', mood: 'happy', arms: [150, 150, 40, 30], sit: true });
    const pc = [[760, 300], [940, 380], [1080, 560], [1150, 700]];
    [0, 1, 2].forEach(i => { const an = along(pc, gp + .2 + i * 1.6, 1.1, { fade: .4 }); ic(gp - .3 + i * .08, 'paycheck', 760, 300, .45, { col: GRN, w: 4, dur: .1, gap: .005, anim: an }); sfx.push({ k: 'coin', t: gp + 1.3 + i * 1.6 }); });
    T(gp + .2, 'a paycheck', 1600, 380, 52, { wt: 800, col: GRN }); T(W('lifting a finger'), 'without lifting a finger', 1600, 450, 38, { wt: 700, col: GRY, maxW: 560 });
    const sl = W('she loves it'); [[1300, 480, 1], [1360, 400, .7], [1250, 390, .6]].forEach(([x, y, s], i) => S(sl + i * .15, tf(I.heart(s), x, y), { col: RED, w: 5, dur: .15, gap: .01, anim: (u) => u > 0 ? { dy: -Math.min(40, u * 20), alpha: Math.max(.3, 1 - u * .2) } : null })); }

  pan(W("if she hadn't reinvested", -.2));
  { const x0 = 220, y0 = 760, w = 900, h = 520;
    S(W("if she hadn't reinvested"), [[[x0, y0 - h - 20], [x0, y0], [x0 + w + 40, y0]]], { col: INK, w: 5, dur: .4 });
    const re = [], sp = []; for (let i = 0; i <= 30; i++) { const u = i / 30; re.push([x0 + u * w, y0 - h * (Math.exp(2.4 * u) - 1) / (Math.exp(2.4) - 1)]); sp.push([x0 + u * w, y0 - h * .38 * u]); }
    S(W('those dividends into'), [re], { col: GLD, w: 8, dur: 1, amp: .4 }); T(W('those dividends into') + .5, 'reinvested', x0 + w - 70, y0 - h - 10, 44, { wt: 800, col: GLD, al: 'r' });
    S(W('way way slower') - .4, [sp], { col: GRY, w: 7, dash: [16, 12], dur: .8 }); T(W('way way slower'), 'spent — way slower', x0 + w + 40, y0 - h * .38 + 105, 42, { wt: 800, col: GRY, al: 'r' });
    const wr = W('wild risks'); ic(wr, 'dice', 1460, 330, 1.1, { col: RED, w: 6 }); S(wr + .3, cross(1460, 330, 1.6), { col: INK, w: 9 }); T(wr + .4, 'no wild risks', 1460, 470, 46, { wt: 800, col: RED });
    const pr = W('played the game'); ic(pr, 'rulebook', 1460, 720, 1, { col: BLU, w: 6 }); S(pr + .5, check(1590, 640, 1), { col: GRN, w: 9 });
    T(pr + .4, 'PLAYED BY THE RULES', 1300, 960, 62, { wt: 800, col: BLU, maxW: 1100 }); }

  // ================= END CARD (starts 1 s earlier, character first, fewer elements) =================
  pan(W("that's all for now", -1.1));
  { const fr = [[12, 8, 160, 140], [12, 8, 150, 175]].map(a => guy(330, 1000, 1, { mood: 'grin', arms: a }).ink);
    man(W("that's all for now", -.6), 330, 1000, 1, { mood: 'grin', arms: [12, 8, 160, 140], frames: [fr[0], fr[0], fr[1]], anim: u => u > 0 ? { frame: 1 + Math.floor(u * 3) % 2 } : null, so: { speed: 5200 } }); }
  { const at = W("that's all for now") + .2;
    [['QQQ', BLU, LBLU], ['VTI', GRN, LGRN], ['SCHD', GLD, LGLD]].forEach(([l, c, fc], i) => tile(at + i * .2, 820 + i * 330, 240, 280, 120, l, c, fc, 64, { dur: .2 }));
    T(at + .7, '3 ETFs → $1,000,000', 1150, 400, 54, { wt: 800, col: GRN });
    const sy = W('see you in');
    S(sy, [rect(880, 520, 540, 150, 70)], { col: RED, w: 7, dur: .3 }); F(sy + .1, shapeRect(880, 520, 540, 150, 70), RED, { dur: .3 });
    T(sy + .3, 'SUBSCRIBE', 1150, 618, 64, { wt: 800, col: '#FFFFFF', dur: .3 });
    ic(sy + .6, 'bell', 1560, 590, 1.2, { col: GLD, anim: u => u > 0 && u < 2.5 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2.5), ox: 1560, oy: 520 } : null });
    T(sy + .8, 'see you in the next video!', 1150, 800, 50, { wt: 700 });
    T(sy + 1.4, 'not financial advice — past returns don’t guarantee future results', 1150, 1030, 28, { wt: 600, col: GRY, dur: .3 }); }
}
export const END = 338;
