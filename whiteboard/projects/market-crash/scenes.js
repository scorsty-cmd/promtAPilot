// "Why Markets Crash So Fast — and How Long Recovery Takes" storyboard (19 Dec 2026). Every anchor is a spoken phrase, resolved from words.json (built by prep.py).
import { board, S, F, T, focus, follow, along, ride, polyAt, pop, fadeAt, sfx, shake, alarm, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease, lerp } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, walkFrames, walkAnim, qb, bez } from '../../lib.js';
import { I } from '../../icons6.js';

let WD = [], CUR = 0;
function W(phrase, off = 0) {
  const p = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/);
  for (let i = 0; i < WD.length; i++) {
    if (WD[i][0] < CUR - 12) continue;
    if (p.every((x, k) => WD[i + k] && WD[i + k][2] === x)) { CUR = WD[i][0]; return WD[i][0] + off; }
  }
  throw new Error('phrase not found: ' + phrase);
}
let px = 0;
const pan = (t, o = {}) => board([px += 2100, 0], 'pan', t, o);
const dolly = t => pan(t, { dip: .42, panDur: 1.6 });          // v8: deep pull-back between boards (the "3D dolly" note)
const erase = (t, chapter) => board([px, 0], 'erase', t, { chapter });
const ic = (at, name, x, y, s = 1, o = {}, ...args) => S(at, tf(I[name](...args), x, y, s, o.r || 0), o);
const fill = (at, name, x, y, s, col, o = {}, ...args) => F(at, tf([I[name](...args)], x, y, s, o.r || 0)[0], col, o);
const PUR = '#7B4FB8', LPUR = '#E7DCF6', HL = '#FFE45C', ICE = '#D9EEF9', ROCK = '#DDD5CA', SCREEN = '#FFF1EE';
const pct = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
const money = v => '$' + Math.round(v).toLocaleString('en-US');
function man(at, x, y, s, o = {}) {
  const g = guy(x, y, s, o);
  S(at, g.ink, { speed: 2400, name: 'guy', frames: o.frames, anim: o.anim, col: o.col, ...o.so });
  F(at, g.shirt, o.shirt || LBLU, { dur: .25, anim: o.anim });
  if (o.tie !== false) F(at, g.tie, RED, { g: 12, dur: .12, anim: o.anim });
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
const hl = (at, x, y, w, col = HL) => S(at, [[[x, y + 4], [x + w * .5, y - 2], [x + w, y + 3]]], { col, w: 54, alpha: .55, layer: 0, amp: .6, dur: .3, gap: .01 });
const title = (at, str, col = INK, size = 66, y = 140) => T(at, str, 960, y, size, { wt: 800, col, maxW: 1720 });
// jagged polyline a→b: n points, y follows shape(u), wiggle amp (seeded, same every render)
function jag(a, b, n, amp, seed = 1, shape = u => u) {
  const pts = []; let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - .5; };
  for (let i = 0; i <= n; i++) { const u = i / n, e = i === 0 || i === n ? 0 : 1;
    pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], shape(u)) + e * (r() * amp + Math.sin(u * 23 + seed) * amp * .45)]); }
  return pts;
}
// v8 rider: a dot + live counter ride the tip of the line while it is drawn (value from the line itself), camera follows
function rider(at, pts, o) {
  const { col = RED, size = 54, dur = 3, foll = 1.22, fmt, val, dy = -42, dx = 0, colf, w = 8 } = o;
  let cv; const H = { get t0() { return cv.t0; }, get t1() { return cv.t1; }, get dur() { return cv.dur; } };
  T(at, fmt(val(0)), pts[0][0] + dx, pts[0][1] + dy, size, { wt: 800, col, dur: .12, count: { ref: H, val, fmt, colf }, anim: ride(H, pts) });
  S(at + .05, [circ(pts[0][0], pts[0][1], 13)], { col, w: 8, dur: .08, gap: .01, anim: ride(H, pts) });
  cv = S(at + .1, [pts], { col, w, dur, amp: .35, gap: .01 });
  if (foll) follow(H, pts, foll, 1.2);
  return H;
}
const axes = (at, x0, y0, w, h) => S(at, [[[x0, y0 - h], [x0, y0], [x0 + w, y0]]], { col: INK, w: 5, dur: .4 });
// little walking people (frames from lib.walkFrames) heading for x + dist
function walker(at, x, y, s, dist, secs, T0, shirt = LBLU, mood = 'shock') {
  const fr = walkFrames(x, y, s, { mood, tie: false }), an = walkAnim(dist, secs, T0), g = guy(x, y, s, { mood, tie: false });
  S(at, fr[0], { frames: fr, anim: an, w: 4, dur: .22, gap: .01, speed: 4000 }); F(at + .05, g.shirt, shirt, { dur: .06, gap: 0, anim: an });
}
// balance scale whose beam (and everything on it) tilts with rotAt(t)
function balance(at, x, y, s, rotAt) {
  const py = y - 170 * s, an = (_, t) => ({ rot: rotAt(t), ox: x, oy: py });
  S(at, [[[x, py], [x, y + 140 * s]], [[x - 90 * s, y + 140 * s], [x + 90 * s, y + 140 * s]]], { col: INK, w: 6, dur: .3 });
  S(at + .2, [[[x - 230 * s, py], [x + 230 * s, py]], [[x - 230 * s, py], [x - 290 * s, py + 130 * s]], [[x - 230 * s, py], [x - 170 * s, py + 130 * s]], arc(x - 230 * s, py + 130 * s, 70 * s, 30 * s, 0, Math.PI),
    [[x + 230 * s, py], [x + 170 * s, py + 130 * s]], [[x + 230 * s, py], [x + 290 * s, py + 130 * s]], arc(x + 230 * s, py + 130 * s, 70 * s, 30 * s, 0, Math.PI), circ(x, py, 12 * s)], { col: INK, w: 6, dur: .5, anim: an });
  return { an, L: [x - 230 * s, py + 100 * s], R: [x + 230 * s, py + 100 * s] };
}
const spinAnim = (cx, cy, sp) => (u, t) => u > 0 ? { rot: u * sp, ox: cx, oy: cy } : null;

const N = 3, PARTS = ['WHY IT FALLS', 'CRASH TYPES', 'RECOVERY'];
function strip(at, n, col) {
  const xs = [...Array(N)].map((_, i) => 960 + (i - (N - 1) / 2) * 260), y = 86;
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, [...xs.slice(1).map((x, i) => [[xs[i] + 34, y], [x - 34, y]]), ...todo.map(x => circ(x, y, 26))], { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), col === RED ? LRED : col === GLD ? LGLD : col === GRN ? LGRN : LBLU, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col, dur: .12, gap: .01 });
  xs.forEach((xx, i) => T(at + .1, PARTS[i], xx, y + 66, 24, { wt: 800, col: i === n - 1 ? col : GRY, dur: .1, gap: .005 }));
}
// chapter board: strip + title start earlier than before (last time's note: chapter title ~1.5 s late)
function chapter(t, n, ttl, sub, kick, col, heroL, heroR) {
  erase(t - 1.95, true);
  strip(t - 1.0, n, col);
  T(t - .55, kick, 960, 225, 58, { wt: 800, col: GRY, dur: .3 });
  T(t - .25, ttl, 960, 345, 120, { wt: 800, col, dur: .45, maxW: 1200 });
  S(t + .3, under(960 - 260, 382, 520, 6), { col, w: 7, dur: .3 });
  if (sub) T(t + .6, sub, 960, 452, 44, { wt: 600, col: INK, maxW: 1100 });
  if (heroL) heroL(t + .5); if (heroR) heroR(t + .6);
}

export function build(words) {
  WD = words; CUR = 0;
  // ================= HOOK: the screen turns red =================
  board([0, 0], 'start', 0);
  S(0, [rect(300, 100, 1320, 590, 28)], { col: INK, w: 7, dur: .45 }); F(.1, shapeRect(304, 104, 1312, 582, 26), '#F4F6F9', { dur: .2 });
  { const rows = [['TECH', 2.4, -3.8, W('figure shifts', -.1)], ['BANKS', 1.6, -4.6, W('then another')], ['ENERGY', 0.9, -6.2, W('until the greens')]];
    rows.forEach(([lab, a, b, at], i) => { const y = 250 + i * 160, red = W('to red');
      T(at - .1, lab, 420, y + 22, 58, { wt: 800, al: 'l', dur: .15 });
      S(at, [jag([780, y + 10], [1180, y - 30], 10, 16, 3 + i)], { col: GRN, w: 6, dur: .3 });
      T(at + .1, pct(a), 1470, y + 22, 64, { wt: 800, dur: .15, count: { from: a, to: b, t0: i < 2 ? at + .5 : red - .6, d: i < 2 ? .9 : .7, fmt: pct, colf: v => v >= 0 ? GRN : RED } });
      S((i < 2 ? at + .5 : red - .5), [jag([1180, y - 30], [1290, y + 40], 3, 6, 9 + i)], { col: RED, w: 6, dur: .25 }); });
    const red = W('to red');
    alarm(red, 2.2, 2); shake(red, .7, 12);
    S(red + .1, arrow(1760, 230, 1760, 600, 0, 34), { col: RED, w: 12, dur: .3 });
    const vf = W('vast fortune');
    ic(vf - .2, 'bag', 520, 890, .95, { col: GLD, w: 6 }); fill(vf, 'bagShape', 520, 890, .95, LGLD, { dur: .2 }); T(vf + .1, '$', 520, 920, 70, { wt: 800, col: GLD, dur: .1 });
    S(W('nothing more than'), arrow(680, 880, 880, 880, -.08, 26), { w: 7 });
    T(W('nothing more than') + .2, '$4,820,000', 1240, 905, 84, { wt: 800, col: INK, count: { from: 4820000, to: 1310000, t0: W('than digits'), d: 1.4, fmt: money, colf: (v, k) => k > .05 ? RED : INK } });
    T(W('than digits') + .3, 'just digits on a screen', 1240, 990, 42, { wt: 700, col: GRY }); }

  pan(W('an impression most', -.3));
  title(W('an impression') + .1, 'LOOKS SOLID, RIGHT?');
  { const tc = W('towering corporations');
    [[300, 150, 470], [470, 170, 560], [640, 140, 420]].forEach(([x, w, h], i) => { ic(tc + i * .2, 'building', x, 820, 1, { col: INK, w: 5, dur: .3, gap: .01 }, w, h, 2); F(tc + i * .2 + .1, shapeRect(x - w / 2 + 3, 820 - h + 3, w - 6, h - 6, 3), LGRY, { dur: .1, gap: 0 }); });
    T(tc + .6, 'corporations', 470, 900, 42, { wt: 800, col: GRY });
    const mb = W('monumental buildings'); ic(mb, 'bank2', 1020, 640, 1.15, { col: INK, w: 6 }); T(mb + .3, 'monuments', 1020, 900, 42, { wt: 800, col: GRY });
    const bt = W('boardroom tables'); const cx = 1560;
    [-210, -70, 70, 210].forEach((dx, i) => S(bt - .3 + i * .06, [circ(cx + dx, 560, 34), arc(cx + dx, 650, 52, 50, Math.PI * 1.05, Math.PI * 1.95, 12)], { col: INK, w: 5, dur: .12, gap: .01 }));
    ic(bt, 'table', cx, 660, .55, { col: INK, w: 6 }, 700); fill(bt + .2, 'tableShape', cx, 660, .55, '#E8D9C4', { dur: .15 }, 700);
    T(bt + .3, 'boardrooms', cx, 900, 42, { wt: 800, col: GRY }); }

  pan(W('yet when crises', -.3));
  title(W('when crises strike'), 'WHEN CRISIS STRIKES…', RED);
  shake(W('crises strike') + .4, .5, 7);
  { const fb = W('factory burning');
    ic(fb - .6, 'factory', 540, 560, 1.4, { col: INK, w: 6 }); fill(fb - .3, 'factoryShape', 540, 560, 1.4, LGRY, { dur: .2 });
    const fl = (u, t) => u > 0 ? { sc: 1 + .07 * Math.sin(t * 13), ox: 0, oy: 0 } : null;
    [[430, 400, .7], [600, 410, .9], [700, 330, .6]].forEach(([x, y, s], i) => { ic(fb + .1 + i * .1, 'flame', x, y, s, { col: RED, w: 5, dur: .15, gap: .01, anim: (u, t) => u > 0 ? { sc: 1 + .08 * Math.sin(t * 12 + i), ox: x, oy: y + 80 * s } : null }); fill(fb + .15 + i * .1, 'flameShape', x, y, s, LGLD, { dur: .08, gap: 0, anim: (u, t) => u > 0 ? { sc: 1 + .08 * Math.sin(t * 12 + i), ox: x, oy: y + 80 * s } : null }); });
    T(fb + .4, 'a factory fire', 540, 820, 46, { wt: 800 });
    const mg = W('machinery grinding'), halt = W('a halt');
    const gr = (cx, cy, dir) => (u, t) => { const k = clamp((t - (mg - .4)) / (halt - mg + .6)); return u > -1 ? { rot: dir * 4.5 * (1 - (1 - k) * (1 - k)), ox: cx, oy: cy } : null; };
    ic(mg - .5, 'gear', 1300, 520, 1.25, { col: INK, w: 6, anim: gr(1300, 520, 1) }, 80);
    ic(mg - .3, 'gear', 1490, 650, .9, { col: GRY, w: 6, anim: gr(1490, 650, -1.4) }, 70);
    T(mg + .3, 'machines stopping', 1390, 820, 46, { wt: 800 });
    const ra = W('a halt') - .3; S(ra, cross(540, 560, 2.4), { col: RED, w: 10, dur: .2 }); S(ra + .1, cross(1390, 570, 2.4), { col: RED, w: 10, dur: .2 });
    stamp(ra + .3, 960, 960, 'RARELY THE CAUSE', RED, LRED, 560, 110, 54, -.03); }

  pan(W('more often than not', .25));
  title(W('more often than') + .1, 'MORE OFTEN, IT IS…');
  { const ss = W('a single sentence');
    ic(ss - .2, 'bubble', 360, 440, 1.2, { col: BLU, w: 6 }, 300, 150); T(ss + .2, '"…"', 360, 470, 90, { wt: 800, col: BLU });
    T(ss + .4, 'one sentence', 360, 700, 46, { wt: 800 });
    const cf = W('covert fracture');
    ic(cf - .3, 'brickWall', 960, 440, 1, { col: INK, w: 4, dur: .5 }, 320, 240, 80, 40); F(cf - .1, shapeRect(803, 323, 314, 234, 3), '#F3E2D4', { dur: .15 });
    S(cf + .2, tf(I.crack(180, 7, 3), 960, 330, 1, Math.PI / 2), { col: INK, w: 5, dur: 1.6, amp: .5 });
    T(cf + .4, 'a hidden crack', 960, 700, 46, { wt: 800 }); T(W('over years') + .1, 'growing for years', 960, 755, 36, { wt: 700, col: GRY });
    const gl = W('glancing at one');
    man(gl - .5, 1470, 620, .62, { mood: 'flat', eyeDx: 6, tie: false, shirt: LGRN });
    man(gl - .3, 1660, 620, .62, { mood: 'flat', eyeDx: -6, flip: true, tie: false, shirt: LGLD });
    S(gl + .1, [...marks.q(1470, 360, .9), ...marks.q(1660, 360, .9)], { col: RED, w: 5, dur: .3 });
    T(W('first to bolt') - .2, 'who runs first?', 1565, 700, 46, { wt: 800, col: RED });
    S(W('to bolt'), [...I.speed(120, 3).map(p => p.map(([a, b]) => [a + 1810, b + 520]))], { col: GRY, w: 4, dur: .2 }); }

  // dolly into "the red screen"
  dolly(W('today i am', -.2));
  { const sp = W('speaking to you');
    S(sp - .5, [rect(160, 80, 1600, 700, 30)], { col: INK, w: 8, dur: .4 }); F(sp - .3, shapeRect(164, 84, 1592, 692, 28), SCREEN, { dur: .2 });
    ic(sp, 'candles', 960, 320, 1.45, { col: RED, w: 5, dur: 1.1 }, 15, 4, true, 250);
    man(W('very center'), 960, 760, .8, { mood: 'flat', arms: [12, 8, 60, 120] });
    const rs = W('red screen'); alarm(rs, 1.8, 2); T(rs, 'THE RED SCREEN', 1500, 160, 44, { wt: 800, col: RED });
    const wc = W('why the collapse');
    T(wc, 'WHY SO FAST?', 520, 930, 72, { wt: 800, col: RED });
    S(wc + .4, [...I.speed(140, 4).map(p => p.map(([a, b]) => [a + 150, b + 900]))], { col: RED, w: 5, dur: .25 });
    shake(W('such velocity'), .6, 12);
    T(W('take weeks'), 'WEEKS', 1250, 930, 64, { wt: 800, col: BLU }); T(W('take weeks') + .5, 'or', 1440, 930, 46, { wt: 700, col: GRY });
    T(W('times years'), 'YEARS?', 1610, 930, 64, { wt: 800, col: RED });
    T(W('regain their footing'), 'to recover:', 1430, 850, 36, { wt: 700, col: GRY }); }

  pan(W('people invariably', -.3));
  { const pi = W('people invariably');
    T(pi, 'WHAT PEOPLE SEE', 480, 170, 54, { wt: 800, col: GRY });
    ic(pi + .3, 'tomb', 480, 560, 1.35, { col: GRY, w: 6 }); fill(pi + .5, 'tombShape', 480, 560, 1.35, LGRY, { dur: .2 });
    T(W('as a finality'), 'THE END', 480, 540, 56, { wt: 800, col: INK });
    const yt = W('yet whenever');
    S(yt, [[[960, 220], [960, 880]]], { col: LGRY, w: 5, dur: .3 });
    T(W('something altogether'), 'WHAT I SEE', 1440, 170, 54, { wt: 800, col: RED });
    ic(W('something altogether') + .3, 'gauge', 1440, 600, 1.4, { col: INK, w: 6 });
    F(W('altogether different'), [[1440, 600], ...arc(1440, 600, 178, 178, Math.PI * 1.72, Math.PI * 2, 10)], LRED, { dur: .15 });
    const d0 = W('detonation of'), d1 = W('accumulated tension') + .6;
    ic(d0 - .2, 'needle', 1440, 600, 1.3, { col: RED, w: 7, dur: .2, anim: (u, t) => ({ rot: lerp(-1.45, 1.38, ease(clamp((t - d0) / (d1 - d0)))) + (t > d1 - .5 ? Math.sin(t * 40) * .04 : 0), ox: 1440, oy: 600 }) }, 120);
    T(W('prolonged preparation'), 'years of', 1440, 770, 40, { wt: 700, col: GRY }); T(W('accumulated tension'), 'built-up pressure', 1440, 830, 50, { wt: 800, col: RED });
    S(d1, marks.burst(1440, 540, 150, 12), { col: RED, w: 7, dur: .25 }); shake(d1, .6, 14);
    T(d1 + .1, 'RELEASE!', 1440, 970, 76, { wt: 800, col: RED, anim: pop(1440, 940) });
    T(pi + .6, 'what people think', 480, 860, 40, { wt: 700, col: GRY }); }

  pan(W('what is more', -.3));
  title(W('actual narrative'), 'THE REAL STORY STARTS AT THE BOTTOM', INK, 70);
  { const rm = W('recuperate within');
    axes(rm - .6, 180, 760, 640, 420);
    S(rm - .2, [[[190, 380], [340, 520], [430, 700], [520, 600], [660, 450], [810, 360]]], { col: GRN, w: 8, dur: .8 });
    T(W('within months'), 'MONTHS', 500, 860, 60, { wt: 800, col: GRN });
    const sy = W('stagnate for');
    axes(sy - .5, 1100, 760, 640, 420);
    S(sy - .1, [jag([1110, 380], [1740, 660], 20, 14, 5, u => u < .25 ? u * 3.2 : .8 + (u - .25) * .25)], { col: GRY, w: 8, dur: 1 });
    T(W('for years raising'), 'YEARS', 1420, 860, 60, { wt: 800, col: GRY });
    const dq = W('so vast a'); S(dq, marks.q(960, 420, 2.3), { col: RED, w: 9, dur: .35 });
    T(W('discrepancy'), 'why the gap?', 960, 980, 50, { wt: 800, col: RED }); }

  pan(W('in truth the', -.2));
  title(W('human beings'), 'THE ANSWER: PEOPLE');
  { const hb = W('human beings'); ic(hb + .2, 'crowd', 560, 470, 1.7, { col: INK, w: 6, dur: .6 }, 5, 70);
    const cp = W('collective psychology'); ic(cp - .2, 'brain', 1340, 420, 1.45, { col: PUR, w: 6 }); F(cp + .2, tf([I.brain()[0]], 1340, 420, 1.45)[0], LPUR, { dur: .2 });
    T(cp + .4, 'collective psychology', 1340, 640, 48, { wt: 800, col: PUR });
    S(W('into disarray'), arrow(900, 450, 1130, 430, -.15, 24), { col: GRY, w: 5 });
    const br = W('to bedrock');
    ic(br - .6, 'bedrock', 960, 860, 1, { col: INK, w: 5, dur: .4 }, 1500, 110); F(br - .4, shapeRect(213, 863, 1494, 104, 3), ROCK, { dur: .15 });
    S(W('drive valuations'), arrow(960, 680, 960, 840, 0, 30), { col: RED, w: 9 }); T(br + .1, 'down to bedrock', 1010, 780, 50, { wt: 800, col: INK, al: 'l' }); }

  pan(W('given that if', -.3));
  title(W('given that'), 'SIMPLE LOGIC');
  { const pu = W('if purchasing');
    tile(pu, 400, 430, 300, 120, 'BUY', GRN, LGRN, 70);
    man(pu - .4, 400, 990, .82, { mood: 'happy', arms: [12, 8, 40, 150] });
    const el = W('elevates their');
    S(el, arrow(700, 740, 700, 380, 0, 34), { col: GRN, w: 12 }); T(el + .2, 'price', 700, 800, 48, { wt: 800, col: GRN });
    S(W('then by'), [[[960, 240], [960, 900]]], { col: LGRY, w: 5, dur: .3 });
    const sl = W('selling those');
    tile(sl, 1520, 430, 300, 120, 'SELL', RED, LRED, 70);
    man(sl - .4, 1520, 990, .82, { mood: 'sad', arms: [12, 8, 40, 150], flip: true });
    const dp = W('depresses it');
    S(dp, arrow(1220, 380, 1220, 740, 0, 34), { col: RED, w: 12 }); T(dp + .2, 'price', 1220, 800, 48, { wt: 800, col: RED });
    T(W('so what rises'), 'bought → rises   ·   sold → falls', 960, 245, 48, { wt: 800, col: GRY }); }

  // ================= PART 1: WHY PRICES FALL =================
  chapter(W('now let us turn'), 1, 'WHY PRICES FALL', null, 'PART 1', RED,
    at => { ic(at, 'brain', 180, 330, .6, { col: PUR, w: 5 }); F(at + .3, tf([I.brain()[0]], 180, 330, .6)[0], LPUR, { dur: .2 }); },
    at => ic(at, 'chartDown', 1740, 320, .7, { col: RED, w: 6 }));
  { T(W('central question') + .3, 'what moves human psychology?', 960, 452, 44, { wt: 600, maxW: 1100 });
    const rb = W('rock bottom') - .2;
    [['1', 'BUBBLES', BLU, LBLU], ['2', 'SHOCKS', GLD, LGLD], ['3', 'PANIC', RED, LRED]].forEach(([n, l, c, fc], i) => tile(rb + i * .25, 560 + i * 400, 700, 320, 130, n + ' · ' + l, c, fc, 52, { anim: pop(560 + i * 400, 700) })); }

  pan(W('inflated expectations', -.3));
  title(W('inflated expectations'), '1 · INFLATED EXPECTATIONS & BUBBLES', BLU, 60);
  { const va = W('whenever valuations');
    S(va, [rect(300, 260, 130, 380, 8)], { col: RED, w: 6, dur: .3 }); F(va + .1, shapeRect(303, 263, 124, 374, 7), LRED, { dur: .2 }); T(va + .2, 'price', 365, 690, 42, { wt: 800, col: RED });
    const ae = W('actual earnings');
    S(ae, [rect(500, 500, 130, 140, 8)], { col: GRN, w: 6, dur: .2 }); F(ae + .1, shapeRect(503, 503, 124, 134, 7), LGRN, { dur: .15 }); T(ae + .2, 'earnings', 565, 690, 42, { wt: 800, col: GRN });
    S(W('wide margin'), [[[660, 270], [700, 270], [700, 490], [660, 490]]], { col: INK, w: 5, dur: .3 }); T(W('wide margin') + .2, 'huge gap', 820, 395, 44, { wt: 800, al: 'l', col: INK });
    // the bubble inflates the whole time, then pops on "fracture"
    const b0 = W('and bubbles'), fr = W('a fracture'), bx = 1440, by = 430;
    const inflate = (_, t) => t >= fr + .05 ? { alpha: 0 } : { sc: .42 + .68 * smoothK(clamp((t - b0) / (fr - b0))) + .015 * Math.sin(t * 7), ox: bx, oy: by };
    S(b0, [circ(bx, by, 190), arc(bx - 40, by - 40, 120, 120, 3.5, 4.5, 10)], { col: BLU, w: 6, dur: .35, anim: inflate });
    T(b0 + .2, 'PRICE', bx, by + 26, 76, { wt: 800, col: BLU, anim: inflate });
    S(fr + .05, marks.burst(bx, by, 150, 12), { col: BLU, w: 7, dur: .2 }); T(fr + .1, 'POP!', bx, by + 30, 110, { wt: 800, col: RED, anim: pop(bx, by) });
    const ti = W('thin ice');
    ic(ti - .5, 'ice', 960, 900, 1.05, { col: BLU, w: 5, dur: .4 }); fill(ti - .3, 'iceShape', 960, 900, 1.05, ICE, { dur: .2 });
    T(ti, 'thin ice', 470, 912, 44, { wt: 800, col: BLU });
    man(ti + .2, 1000, 862, .5, { mood: 'flat', shirt: LGRN, tie: false });
    const mt = W('minor tremor'); S(mt, marks.shake(1000, 730, 70), { col: GRY, w: 5, dur: .25 }); shake(mt, .5, 5);
    S(fr - .25, [...tf(I.crack(260, 11, 3), 1000, 885, 1, .05), ...tf(I.crack(260, 21, 3), 1000, 885, 1, Math.PI - .05)], { col: INK, w: 4, dur: .35, amp: .4 });
    shake(fr, .8, 18); S(fr + .3, [...marks.sweat(1050, 700, .9), ...marks.bang(920, 640, .8)], { col: RED, w: 5, dur: .2 }); }

  pan(W('macroeconomic and political', -.3));
  title(W('macroeconomic and political') + .1, '2 · ECONOMIC & POLITICAL SHOCKS', GLD, 60);
  { const ih = W('interest rate hikes');
    T(ih - .2, '%', 330, 420, 150, { wt: 800, col: BLU }); S(ih + .2, arrow(430, 440, 430, 300, 0, 22), { col: RED, w: 7 }); T(ih + .3, 'rate hikes', 330, 530, 42, { wt: 800 });
    const ip = W('inflationary pressures');
    ic(ip - .2, 'tag', 760, 380, 1.1, { col: GLD, w: 6 }); fill(ip, 'tagShape', 760, 380, 1.1, LGLD, { dur: .15 }); T(ip + .05, '$$', 730, 398, 44, { wt: 800, col: GLD, dur: .1 });
    S(ip + .2, arrow(880, 440, 880, 300, 0, 22), { col: RED, w: 7 }); T(ip + .3, 'inflation', 760, 530, 42, { wt: 800 });
    const gt = W('geopolitical tensions');
    ic(gt - .2, 'globe', 1180, 380, 1, { col: BLU, w: 6, dur: .4 }, 90); ic(gt + .2, 'bolt', 1250, 330, 1.2, { col: RED, w: 6 }); T(gt + .3, 'geopolitics', 1180, 530, 42, { wt: 800 });
    const cv = W('currency volatility');
    T(cv - .2, '$  €', 1600, 410, 96, { wt: 800, col: GRN }); S(cv + .1, [jag([1490, 300], [1710, 300], 8, 30, 4)], { col: RED, w: 5, dur: .3 }); T(cv + .3, 'currencies', 1600, 530, 42, { wt: 800 });
    // risk appetite balloon, cut "as cleanly as a blade"
    const ra = W('investor risk appetite'), cut = W('a blade');
    const g = man(ra - 1, 480, 1040, .68, { mood: 'happy', arms: [12, 8, 150, 160] });
    const hx = g.hand[0], hy = g.hand[1], kx = 980, ky = 800, mx = (hx + kx) / 2, my = (hy + ky) / 2;
    const fly = along([[kx, ky], [1250, 730], [1560, 650], [2000, 560]], cut + .05, 1.2, { fade: .3, ease: x => x * x });
    S(ra - .6, [qb([kx, ky], [kx - 20, my - 10], [mx, my])], { col: GRY, w: 3, dur: .2, anim: fly });
    S(ra - .5, [qb([mx, my], [mx - 30, my + 30], [hx, hy])], { col: GRY, w: 3, dur: .2, anim: fadeAt(cut + .1, 0, .6, 40) });
    ic(ra - .4, 'balloon', kx, ky - 90, 1.1, { col: GRN, w: 6, anim: fly }); fill(ra - .2, 'balloonShape', kx, ky - 90, 1.1, LGRN, { dur: .2, anim: fly });
    T(ra, 'risk appetite', kx + 220, ky - 80, 44, { wt: 800, col: GRN, anim: fly });
    const sn = (u, t) => t > cut + .9 ? { alpha: 0 } : { rot: Math.max(0, Math.sin((t - (cut - .7)) * 9)) * -.3, ox: mx + 40, oy: my };
    ic(W('appetite as'), 'scissors', mx + 40, my, .7, { col: INK, w: 6, anim: sn });
    shake(cut + .05, .4, 7); T(cut + .2, 'gone!', 1420, 900, 54, { wt: 800, col: RED }); }

  pan(W('heard psychology', .25));
  title(W('heard psychology') + .6, '3 · HERD PSYCHOLOGY & PANIC', RED, 60);
  { const fr = W('figures turn red');
    S(fr - .3, [rect(180, 250, 340, 170, 14)], { col: INK, w: 6, dur: .2 }); F(fr - .2, shapeRect(184, 254, 332, 162, 12), SCREEN, { dur: .1 });
    T(fr, '+0.0%', 350, 362, 70, { wt: 800, count: { from: .6, to: -8.4, t0: fr + .2, d: .9, fmt: pct, colf: v => v >= 0 ? GRN : RED } });
    const rs = W('reason steps'), aside = (_, t) => t < rs + .3 ? null : (k => ({ dx: -150 * k, alpha: 1 - .8 * k }))(ease(clamp((t - rs - .3) / .8)));
    ic(rs - .4, 'brain', 350, 640, .75, { col: PUR, w: 5, anim: aside }); F(rs - .2, tf([I.brain()[0]], 350, 640, .75)[0], LPUR, { dur: .1, anim: aside });
    T(rs - .1, 'reason', 350, 790, 44, { wt: 800, col: PUR, anim: aside });
    const fw = W('takes the wheel'), wob = (u, t) => u > 0 ? { rot: Math.sin(t * 5) * .35, ox: 760, oy: 620 } : null;
    ic(W('and fear') - .1, 'steering', 760, 620, 1.05, { col: INK, w: 7, anim: wob }, 110);
    T(W('and fear'), 'FEAR', 760, 455, 76, { wt: 800, col: RED });
    T(fw + .2, 'takes the wheel', 760, 800, 40, { wt: 700, col: GRY });
    // everyone rushes for the same (narrow) exit
    const ex = W('same exit');
    ic(ex - .8, 'door', 1700, 760, .95, { col: INK, w: 6 }); tile(ex - .6, 1700, 520, 180, 70, 'EXIT', GRN, LGRN, 40);
    const T0 = W('pressing toward') - .2;
    [[1000, LGRN], [1120, LGLD], [1240, LBLU], [940, LRED], [1060, LPUR], [1180, LGRY]].forEach(([x, sh], i) => {
      const y = 880 + (i % 3) * 22 + (i > 2 ? 40 : 0); walker(ex - 1.4 + i * .12, x, y, .42, 1560 - x - (i % 3) * 40 - (i > 2 ? 70 : 0), 3.6 + (i % 2) * .4, T0 + i * .1, sh); });
    const nw = W('is narrow');
    S(nw, tf(I.squeeze(), 1700, 760, 1.5), { col: RED, w: 7, dur: .25 }); T(nw + .2, 'narrow door!', 1700, 1020, 46, { wt: 800, col: RED }); }

  pan(W('forces of this kind', -.3));
  title(W('panicking mind'), 'INSIDE A PANICKING MIND', RED, 62);
  { const fo = W('forces of this kind'), mh = W('manipulate human');
    const g = man(fo + .4, 960, 1010, .92, { mood: 'shock', arms: [40, 150, 40, 150] });
    const bar = 300, sway = (u, t) => u > 0 ? { rot: Math.sin(t * 2.2) * .06, ox: 960, oy: bar } : null;
    S(mh - .3, [[[840, bar], [1080, bar]], [[960, bar - 60], [960, bar + 60]]], { col: '#8B5E3C', w: 9, dur: .3, anim: sway });
    S(mh, [[[840, bar], g.handL], [[1080, bar], g.hand], [[960, bar + 60], [g.headC[0], g.headC[1] - 50]]], { col: GRY, w: 3, dur: .5 });
    T(mh + .4, 'fear pulls the strings', 960, 250, 40, { wt: 800, col: RED });
    const pm = W('a panicking mind');
    S(pm + .2, [...marks.sweat(1040, 690, 1), ...marks.sweat(870, 700, .8)], { col: BLU, w: 5, dur: .2 });
    const et = W('either that'), flipX = ps => ps.map(p => p.map(([a, b]) => [-a, b]));
    S(et - .2, tf(flipX(I.thought()), 500, 440, 1.25), { col: INK, w: 6, dur: .5 }); F(et, tf([I.thoughtShape().map(([a, b]) => [-a, b])], 500, 440, 1.25)[0], '#FFFFFF', { dur: .05 });
    T(W('sufficient profit'), '"Enough profit…', 500, 420, 50, { wt: 800, maxW: 440 });
    T(W('the moment to sell'), '…time to sell!"', 500, 490, 50, { wt: 800, col: RED, maxW: 440 });
    stamp(W('has arrived') + .1, 500, 690, 'SELL', RED, LRED, 240, 100, 60, -.08);
    const ot = W('or that cutting');
    S(ot - .3, tf(I.thought(), 1420, 440, 1.25), { col: INK, w: 6, dur: .5 }); F(ot - .1, tf([I.thoughtShape()], 1420, 440, 1.25)[0], '#FFFFFF', { dur: .05 });
    T(W('cutting losses'), '"Cut my losses…', 1420, 420, 50, { wt: 800, maxW: 440 });
    T(W('counts as a gain'), '…that is a win!"', 1420, 490, 50, { wt: 800, col: RED, maxW: 440 });
    stamp(W('exiting the equity'), 1420, 690, 'SELL', RED, LRED, 240, 100, 60, .07); }

  // everyone does the same math → the chart falls even deeper
  dolly(W('and as multitudes', -.3));
  title(W('as multitudes') + .3, 'EVERYONE SELLS → PRICES FALL EVEN LOWER', RED, 58);
  { const x0 = 200, y0 = 980, top = 300, bot = 900;
    axes(W('see the chart') - .6, x0, y0, 1340, 720);
    T(W('see the chart') - .3, 'price', x0 - 20, 240, 36, { wt: 700, col: GRY, al: 'l' });
    const pts = jag([x0 + 20, top], [1500, bot], 36, 26, 17, u => Math.pow(u, 1.35));
    const sd = W('sliding downward'), end = W('deeper troughs');
    const P = polyAt(pts);
    rider(sd, pts, { col: RED, dur: end - sd - .1, fmt: money, val: p => 100 - 78 * clamp((P(p)[1] - top) / (bot - top)), dy: -46, dx: 40, foll: 1.18 });
    [.18, .32, .46, .6, .74, .88].forEach((k, i) => { const q = P(k), at = sd + .3 + k * (end - sd - .1);
      T(at, 'SELL', q[0] + 70, q[1] + 70 + (i % 2) * 24, 34, { wt: 800, col: RED, dur: .12, free: true, anim: pop(q[0] + 70, q[1] + 60) }); });
    const pl = W('plummets'); shake(pl, .9, 16); alarm(pl, 1.8, 2);
    ic(W('adopt that very') - .2, 'cycle', 1740, 420, .55, { col: RED, w: 7, anim: spinAnim(1740, 420, 1.3) }, 200);
    T(W('very calculus') + .1, 'the panic loop', 1740, 620, 42, { wt: 800, col: RED }); }

  // ================= part 2 opening: emotion beats reason =================
  pan(W('figures and balance', -.3));
  title(W('human psychology manifests') - .6, 'THE MARKET SHOWS HUMAN PSYCHOLOGY', INK, 62);
  { const bs = W('balance sheets');
    ic(bs - .3, 'doc', 420, 520, 1.6, { col: INK, w: 6 }); T(bs + .2, 'balance sheet', 420, 760, 44, { wt: 800 });
    T(W('merely one facet'), 'only one side', 420, 820, 40, { wt: 700, col: GRY });
    const es = W('emotions supersedes');
    const bal = balance(W('moments of collapse') - .8, 1350, 640, 1.15, t => -lerp(0, .2, ease(clamp((t - es) / 1.2))) - .06 * (t < es ? 0 : Math.sin(clamp((t - es - 1.2) / 2) * 9) * Math.exp(-(t - es - 1.2))));
    S(W('moments of collapse') - .2, tf(I.heart(1.6), bal.L[0], bal.L[1] - 40), { col: RED, w: 6, dur: .25, anim: bal.an }); F(W('moments of collapse'), tf(I.heart(1.6), bal.L[0], bal.L[1] - 40)[0], LRED, { dur: .1, anim: bal.an });
    T(es - .2, 'EMOTION', bal.L[0], bal.L[1] + 80, 40, { wt: 800, col: RED, anim: bal.an });
    ic(W('supersedes reason') - .1, 'brain', bal.R[0], bal.R[1] - 30, .55, { col: PUR, w: 5, anim: bal.an });
    T(W('supersedes reason') + .1, 'REASON', bal.R[0], bal.R[1] + 80, 40, { wt: 800, col: PUR, anim: bal.an }); }

  pan(W('during phases of', -.3));
  { const as = W('phases of ascent');
    S(as - .4, [[[960, 200], [960, 1000]]], { col: LGRY, w: 5, dur: .3 });
    T(as, 'PRICES RISING', 480, 160, 60, { wt: 800, col: GRN });
    ic(as + .2, 'chartUp', 480, 390, 1.2, { col: GRN, w: 6 });
    T(W('avarice'), 'GREED', 290, 660, 66, { wt: 800, col: GLD, anim: pop(290, 640) });
    T(W('missing out'), 'FOMO', 660, 660, 76, { wt: 800, col: PUR, anim: pop(660, 640) });
    ic(W('others profiting'), 'crowd', 380, 860, 1, { col: GRN, w: 5 }, 3, 70); T(W('others profiting') + .3, '$  $  $', 380, 770, 40, { wt: 800, col: GRN });
    const dr = W('downplay underlying'), shrink = (_, t) => t > dr ? { sc: lerp(1, .45, ease(clamp((t - dr) / 1.2))), ox: 760, oy: 880 } : null;
    ic(dr - .3, 'warn', 760, 880, .75, { col: GLD, w: 6, anim: shrink }); T(W('underlying risks') + .1, 'risks? meh…', 760, 1010, 38, { wt: 700, col: GRY });
    const dc = W('once a decline');
    T(dc, 'PRICES FALLING', 1440, 160, 60, { wt: 800, col: RED });
    ic(dc + .3, 'chartDown', 1440, 390, 1.2, { col: RED, w: 6 });
    S(W('dynamic reverses'), arrow(860, 330, 1060, 330, -.3, 24), { col: GRY, w: 6 });
    const fe = W('bringing fear');
    ic(fe, 'face', 1260, 720, 1.1, { col: RED, w: 6 }, 'shock'); T(fe + .3, 'FEAR', 1260, 870, 60, { wt: 800, col: RED });
    const la = W('loss aversion');
    ic(la - .1, 'wallet', 1640, 700, .9, { col: INK, w: 6, anim: (u, t) => u > 0 ? { sc: 1 - .05 * Math.abs(Math.sin(t * 6)), ox: 1640, oy: 700 } : null });
    T(la + .2, 'LOSS AVERSION', 1640, 870, 50, { wt: 800, col: RED, maxW: 460 }); }

  // ================= PART 2: CRASH TYPES =================
  chapter(W('not every market'), 2, 'SHAPES OF A CRASH', null, 'PART 2', GLD,
    at => ic(at, 'bolt', 190, 330, 1.4, { col: GLD, w: 6 }),
    at => ic(at, 'snail', 1730, 340, .75, { col: GRN, w: 6 }));
  { T(W('same trajectory'), 'not every crash looks the same', 960, 452, 44, { wt: 600, maxW: 1100 });
    [['velocity', 'SPEED', 560], ['severity', 'DEPTH', 960], ['structural character', 'SHAPE', 1360]].forEach(([ph, l, x]) => tile(W(ph), x, 680, 300, 120, l, GLD, LGLD, 54, { anim: pop(x, 680) })); }

  pan(W('certain downturns', -.3));
  title(W('abrupt shocks'), '1 · THE SUDDEN SHOCK', RED);
  { const x0 = 240, y0 = 940, pk = [600, 330], tr = [1300, 870];
    axes(W('retreats sharply') - .2, x0, y0, 1150, 680);
    T(W('weeks or months'), 'weeks, not years', 1620, 595, 36, { wt: 700, col: GRY });
    const pd = W('pandemic induced');
    ic(pd - .2, 'virus', 1620, 330, 1.1, { col: RED, w: 5 }); F(pd, circ(1620, 330, 62), LRED, { dur: .15 }); T(W('of 2020'), '2020', 1620, 520, 74, { wt: 800, col: RED });
    T(W('s p 500 index'), 'S&P 500', x0 + 20, 300, 38, { wt: 800, col: GRY, al: 'l' });
    S(W('s p 500 index') + .2, [jag([x0 + 10, 420], pk, 8, 14, 2, u => Math.sqrt(u))], { col: INK, w: 7, dur: .5 });
    const fall = W('fell roughly'), trough = W('march trough');
    const pts = jag(pk, tr, 22, 22, 9, u => u * u * (3 - 2 * u)), P = polyAt(pts);
    rider(fall, pts, { col: RED, dur: trough - fall, fmt: v => '−' + Math.round(v) + '%', val: p => 34 * clamp((P(p)[1] - pk[1]) / (tr[1] - pk[1])), dx: -95, foll: 1.2 });
    shake(fall + .4, .6, 9);
    T(W('mid february'), 'mid-Feb peak', pk[0], pk[1] - 60, 38, { wt: 800, col: INK, free: true, dur: .4 });
    T(W('late march') + .2, 'late-March low', tr[0], tr[1] + 60, 38, { wt: 800, col: RED, free: true, dur: .4 });
    const ts = W('just 23');
    T(ts, '0', 1620, 760, 150, { wt: 800, col: RED, count: { from: 0, to: 23, d: 1.1, fmt: v => String(Math.round(v)) } });
    T(ts + .3, 'trading days', 1620, 840, 46, { wt: 800, col: INK }); }

  pan(W('in other intervals', -.3));
  title(W('protracted attrition') - .4, '2 · THE SLOW GRIND', BLU);
  { const x0 = 200, y0 = 960, pk = [240, 330], tr = [1380, 900];
    T(W('single detonation'), 'not one blast…', 1620, 300, 44, { wt: 800, col: GRY });
    T(W('protracted attrition'), '…a long, slow bleed', 1620, 360, 44, { wt: 800, col: BLU });
    axes(W('global financial') - .4, x0, y0, 1240, 700);
    const gf = W('global financial crisis');
    ic(gf, 'bank2', 1620, 560, .8, { col: INK, w: 5 }); S(gf + .6, tf(I.crack(170, 5, 2), 1620, 470, 1, 1.35), { col: RED, w: 5, dur: .4 });
    T(gf + .7, '2007 – 2009', 1620, 700, 46, { wt: 800, col: INK });
    const st = W('stretching from'), en = W('568');
    const pts = jag(pk, tr, 48, 30, 23, u => u < .1 ? u * .5 : .05 + (u - .1) * 1.055), P = polyAt(pts);
    rider(st, pts, { col: BLU, dur: en - st - .2, fmt: v => '−' + v.toFixed(1) + '%', val: p => 56.8 * clamp((P(p)[1] - pk[1]) / (tr[1] - pk[1])), dx: -110, foll: 1.12 });
    T(W('october 2007'), 'Oct 2007', pk[0] + 10, pk[1] - 50, 38, { wt: 800, al: 'l', free: true, dur: .4 });
    T(W('march 2009') + .2, 'Mar 2009', tr[0] - 40, tr[1] + 50, 38, { wt: 800, col: BLU, free: true, dur: .4 });
    T(W('17 months'), '0 months', 1620, 830, 64, { wt: 800, col: BLU, free: true, dur: .3, count: { from: 0, to: 17, d: 1.2, fmt: v => Math.round(v) + ' months' } });
    T(en + .2, '−56.8%', 1620, 960, 84, { wt: 800, col: RED, anim: pop(1620, 930) }); }

  pan(W('while in the post', -.2));
  title(W('technology bubble'), '3 · THE DOT-COM HANGOVER', PUR);
  { const tb = W('the technology');
    ic(tb - .3, 'laptop', 380, 430, 1.4, { col: INK, w: 6 });
    S(W('technology bubble') + .1, [circ(400, 400, 60), ...marks.burst(400, 400, 70, 8)], { col: PUR, w: 5, dur: .25 });
    T(W('post 2000'), '2000', 380, 620, 70, { wt: 800, col: PUR });
    man(W('turbulent'), 380, 1010, .66, { mood: 'tired', arms: [12, 8, 12, 8] });
    S(W('exhausting') + .2, [...marks.sweat(440, 790, .8)], { col: BLU, w: 5, dur: .15 });
    const x0 = 720, y0 = 880, pk = [740, 340];
    axes(W('likewise traversed') - .3, x0, y0, 1080, 600);
    const pts = jag(pk, [1760, 760], 40, 46, 31, u => u + Math.sin(u * 9) * .12 * (1 - u)), tu = W('turbulent and');
    S(tu - .2, [pts], { col: PUR, w: 8, dur: W('year stretch') - tu + .4, amp: .4 });
    ['2000', '2001', '2002', '2003'].forEach((y, i) => T(W('multi year') + i * .15, y, x0 + 60 + i * 300, y0 + 50, 34, { wt: 700, col: GRY, dur: .1, gap: .005 }));
    T(W('year stretch') + .3, 'years of ups & downs', 1250, 250, 46, { wt: 800, col: PUR }); }

  // ================= PART 3: HOW LONG TO RECOVER =================
  chapter(W('to summarize'), 3, 'HOW LONG TO RECOVER?', null, 'PART 3', GRN,
    at => ic(at, 'hourglass', 190, 330, .95, { col: GLD, w: 6, anim: (u) => u > .5 ? { rot: Math.min(Math.PI, (u - .5) * 3), ox: 190, oy: 330 } : null }),
    at => ic(at, 'calendar', 1730, 330, .8, { col: INK, w: 6 }));
  { const nf = W('no single fixed'); T(nf, 'there is no single answer', 960, 452, 46, { wt: 700 });
    S(nf + .5, marks.q(960, 600, 2), { col: GRN, w: 8, dur: .3 }); }

  pan(W('the duration depends', -.3));
  title(W('depends on'), 'IT DEPENDS ON…');
  { const ca = W('cause of the');
    tile(ca - .1, 420, 760, 360, 110, 'THE CAUSE', BLU, LBLU, 50); ic(ca + .2, 'magnifier', 420, 470, 1.4, { col: BLU, w: 6 }); ic(ca + .4, 'bolt', 395, 450, .8, { col: RED, w: 5 });
    const de = W('depth of the');
    tile(de - .1, 960, 760, 360, 110, 'THE DEPTH', RED, LRED, 50); S(de + .2, [[[860, 340], [1060, 340]], [[880, 340], [920, 590], [1000, 590], [1040, 340]]], { col: INK, w: 6, dur: .4 }); ic(de + .4, 'downArrow', 960, 450, 1.4, { col: RED, w: 8 });
    const pc = W('pace of economic');
    tile(pc - .1, 1500, 760, 360, 110, 'RECOVERY PACE', GRN, LGRN, 46); ic(pc + .2, 'gauge', 1500, 520, 1, { col: INK, w: 6 });
    ic(pc + .4, 'needle', 1500, 520, 1, { col: GRN, w: 7, anim: (u, t) => ({ rot: -1.2 + 2.2 * (.5 + .5 * Math.sin((t - pc) * 1.6)), ox: 1500, oy: 520 }) }, 105); }

  pan(W('prices may ascend', -.3));
  title(W('prior peaks') - .3, 'BACK TO THE OLD PEAK IN…', INK, 62);
  { const lv = 400, op = W('prior peaks');
    S(op, [[[200, lv], [880, lv]], [[1040, lv], [1740, lv]]], { col: GLD, w: 4, dash: [16, 12], dur: .5 }); T(op + .3, 'old peak', 960, lv + 48, 34, { wt: 800, col: GLD });
    axes(op + .2, 200, 860, 680, 520); axes(op + .3, 1040, 860, 700, 520);
    const ab = W('within a brief'), fm = W('five months');
    const v = [[210, lv], [330, 600], [420, 760], [520, 640], [640, 520], [760, 430], [860, lv - 6]];
    rider(ab, v, { col: GRN, dur: fm - ab + .3, fmt: v => 'month ' + Math.round(v), val: p => 5 * p, dy: -44, foll: 0 });
    T(W('four to five'), '4–5 MONTHS', 540, 960, 62, { wt: 800, col: GRN, free: true, dur: .4, anim: pop(540, 940) });
    const xp = W('extended period'), th = W('those highs');
    const u = [[1050, lv], [1150, 640], [1240, 790], ...jag([1300, 800], [1560, 770], 8, 16, 41).slice(1), [1650, 620], [1730, lv - 6]];
    rider(xp, u, { col: RED, dur: th - xp + .2, fmt: v => 'year ' + Math.round(v), val: p => 7 * p, dy: -44, foll: 0 });
    T(W('six to seven'), '6–7 YEARS', 1390, 960, 62, { wt: 800, col: RED, free: true, dur: .4, anim: pop(1390, 940) }); }

  pan(W('at that juncture', -.3));
  title(W('agency rests'), 'YOU HAVE SOME CONTROL', GRN);
  { const rw = W('rests with you');
    man(rw - .4, 290, 1000, .9, { mood: 'happy', arms: [12, 8, 80, 95] });
    const se = W('the sector you');
    ic(se - .2, 'pie', 760, 560, 1, { col: INK, w: 6 }, 160, 5); F(se, [[760, 560], ...arc(760, 560, 160, 160, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 / 5, 16)], LGRN, { dur: .2 });
    T(se + .3, 'YOUR SECTOR', 760, 800, 50, { wt: 800, col: GRN }); T(W('matters as well'), 'matters', 760, 860, 40, { wt: 700, col: GRY });
    const ce = W('colossal enterprises');
    [[1270, 150, 430], [1440, 180, 540], [1610, 150, 400]].forEach(([x, w, h], i) => { ic(ce - .2 + i * .15, 'building', x, 780, 1, { col: BLU, w: 5, dur: .25, gap: .01 }, w, h, 2); F(ce + i * .15, shapeRect(x - w / 2 + 3, 780 - h + 3, w - 6, h - 6, 3), LBLU, { dur: .1, gap: 0 }); });
    ic(W('formidable to fail') - .2, 'shield', 1770, 440, .75, { col: GRN, w: 6 }); F(W('formidable to fail'), tf([[[0, -90], [70, -64], [64, 20], [0, 90], [-64, 20], [-70, -64]]], 1770, 440, .75)[0], LGRN, { dur: .1 });
    T(W('formidable to fail') + .2, 'too big to fail', 1440, 860, 50, { wt: 800, col: BLU });
    const pm = W('peace of mind');
    ic(pm, 'face', 1440, 960, .55, { col: GRN, w: 5 }, 'calm'); T(pm + .2, 'a bit calmer', 1560, 975, 40, { wt: 800, col: GRN, al: 'l' }); }

  // ================= wrap-up =================
  pan(W('crashes represent', -.6));
  title(W('crashes represent'), 'THE BIG PICTURE');
  { const mv = W('most visible');
    const wave = []; for (let i = 0; i <= 90; i++) { const u = i / 90, x = 180 + u * 1560; let y = 320 + Math.sin(u * 24) * 28 + Math.sin(u * 7) * 20; if (u > .6 && u < .7) y += Math.sin((u - .6) / .1 * Math.PI) * 170; wave.push([x, y]); }
    S(W('crashes represent') + .3, [wave], { col: INK, w: 6, dur: 1.8, amp: .3 });
    S(mv + .4, [loop(1200, 440, 110, 120)[0]], { col: RED, w: 6, dur: .3 }); T(mv + .6, 'crash', 1330, 560, 46, { wt: 800, col: RED, al: 'l' });
    const pe = W('permanent end');
    ic(pe - .6, 'tomb', 420, 760, .9, { col: GRY, w: 5 }); fill(pe - .4, 'tombShape', 420, 760, .9, LGRY, { dur: .15 }); T(pe - .1, 'THE END?', 420, 750, 38, { wt: 800 });
    const hi = W('yet history'); S(hi + .2, cross(420, 760, 1.8), { col: GRN, w: 9 }); T(hi + .4, 'history says: no', 420, 920, 44, { wt: 800, col: GRN });
    const ex = W('excessive exuberance'), pv = [1300, 640];
    ic(ex - 1.2, 'pendulum', pv[0], pv[1], 1, { col: INK, w: 6, anim: (_, t) => ({ rot: .55 * Math.sin((t - (ex - 1.2)) * 2.4), ox: pv[0], oy: pv[1] }) }, 220, 40);
    T(ex, 'EUPHORIA', 1030, 950, 52, { wt: 800, col: GRN }); T(W('excessive fear'), 'FEAR', 1570, 950, 58, { wt: 800, col: RED }); }

  pan(W('comprehending the causes', -.3));
  title(W('comprehending the causes') + .2, 'KNOW THE CAUSES → LESS PANIC', INK, 62);
  { const db = W('diminishes bewilderment');
    man(db - .8, 340, 1000, .86, { mood: 'happy', arms: [12, 8, 40, 150] });
    ic(db, 'bulb', 340, 630, 1, { col: GLD, w: 6 }); S(db + .3, marks.burst(340, 610, 80, 8), { col: GLD, w: 4, dur: .2 });
    const rv = W('recovery periods vary');
    ic(rv - .2, 'calendar', 850, 520, 1.1, { col: INK, w: 6 }); T(rv + .2, '?', 850, 590, 80, { wt: 800, col: BLU });
    T(W('realistic footing') - .3, 'realistic expectations', 850, 760, 44, { wt: 800, col: BLU, maxW: 520 });
    const wm = W('wounds mend');
    ic(wm, 'bandage', 1340, 520, .9, { col: GLD, w: 5, r: -.3 }); fill(wm + .2, 'bandageShape', 1340, 520, .9, LGLD, { r: -.3, dur: .1 });
    T(W('within months') + .1, 'months', 1340, 680, 48, { wt: 800, col: GRN });
    const ot = W('others take years');
    [0, 1, 2].forEach(i => { ic(ot - .2 + i * .15, 'bandage', 1640, 470 + i * 70, .85, { col: GLD, w: 5, r: .25 - i * .25, dur: .15, gap: .01 }); fill(ot + i * .15, 'bandageShape', 1640, 470 + i * 70, .85, LGLD, { r: .25 - i * .25, dur: .05, gap: 0 }); });
    T(ot + .6, 'years', 1640, 760, 48, { wt: 800, col: RED }); }

  pan(W('markets seek their', -.3));
  title(W('seek their equilibrium'), 'A NEW BALANCE, EVERY TIME', INK, 64);
  { const eq = W('equilibrium anew');
    const bal = balance(eq - .8, 960, 700, 1.05, t => .26 * (1 - ease(clamp((t - eq) / 2.2))) * Math.cos(clamp((t - eq) / 2.2) * 9));
    S(eq - .3, [rect(bal.L[0] - 50, bal.L[1] - 70, 100, 70, 6)], { col: GRN, w: 5, dur: .15, anim: bal.an }); F(eq - .2, shapeRect(bal.L[0] - 47, bal.L[1] - 67, 94, 64, 5), LGRN, { dur: .05, anim: bal.an });
    S(eq - .3, [rect(bal.R[0] - 50, bal.R[1] - 70, 100, 70, 6)], { col: RED, w: 5, dur: .15, anim: bal.an }); F(eq - .2, shapeRect(bal.R[0] - 47, bal.R[1] - 67, 94, 64, 5), LRED, { dur: .05, anim: bal.an });
    const ed = W('economic data'); ic(ed - .2, 'chartUp', 300, 430, .9, { col: BLU, w: 6 }); T(ed + .2, 'economic data', 300, 600, 42, { wt: 800, col: BLU });
    const cpr = W('corporate productivity'); ic(cpr - .2, 'factory', 1620, 440, .9, { col: INK, w: 6 }); T(cpr + .2, 'company productivity', 1620, 600, 42, { wt: 800, maxW: 480 });
    const ib = W('investor behavior'); ic(ib - .2, 'crowd', 300, 860, 1.1, { col: PUR, w: 6 }, 3, 70); T(ib + .2, 'investor behavior', 300, 980, 42, { wt: 800, col: PUR }); }

  pan(W('as noted earlier', -.3));
  title(W('which company you'), 'WHICH COMPANY YOU OWN MATTERS', INK, 62);
  { const wc = W('which sector and');
    ic(wc, 'building', 520, 840, 1, { col: GRN, w: 6 }, 280, 440, 3); F(wc + .2, shapeRect(383, 403, 274, 434, 3), LGRN, { dur: .15 });
    ic(wc + .4, 'shield', 700, 420, .6, { col: GRN, w: 6 }); S(wc + .6, check(520, 300, 1.4), { col: GRN, w: 9 });
    T(W('committed capital') + .2, 'strong company', 520, 930, 50, { wt: 800, col: GRN });
    const pr = W('is precarious'), wob = (u, t) => u > 0 ? { rot: .07 + Math.sin(t * 4) * .015, ox: 1400, oy: 840 } : { rot: .07, ox: 1400, oy: 840 };
    ic(W('invested in an') - .2, 'building', 1400, 840, 1, { col: RED, w: 6, anim: wob }, 260, 400, 3); F(W('invested in an'), shapeRect(1273, 443, 254, 394, 3), LRED, { dur: .15, anim: wob });
    S(pr, tf(I.crack(170, 13, 3), 1400, 470, 1, 1.57), { col: INK, w: 5, dur: .4, anim: wob });
    S(pr + .3, [...marks.shake(1400, 640, 230)], { col: RED, w: 5, dur: .25 });
    T(pr + .2, 'shaky finances', 1400, 930, 50, { wt: 800, col: RED }); }

  pan(W('then odds are', -.2));
  title(W('odds are prices'), 'MAY NEVER GET BACK', RED, 70);
  { const lv = 380, fl = W('former level');
    axes(W('odds are') + .2, 240, 940, 1460, 640);
    S(fl - 1.4, [[[240, lv], [1720, lv]]], { col: GLD, w: 5, dash: [18, 14], dur: .5 }); T(fl, 'former level', 1720, lv - 22, 40, { wt: 800, col: GLD, al: 'r', free: true, dur: .4 });
    const ed = W('exceedingly difficult'), nr = W('never return');
    const pts = [[260, lv + 10], [420, 620], [560, 820], ...jag([640, 800], [1640, 720], 18, 24, 51, u => u).slice(1)];
    rider(ed - .4, pts, { col: RED, dur: nr - ed + .8, fmt: money, val: p => { const P2 = polyAt(pts)(p); return 100 * (940 - P2[1]) / (940 - lv); }, dy: -46, foll: 0 });
    S(nr + .3, arrow(1640, 690, 1640, lv + 30, 0, 26), { col: GRY, w: 5, dash: [10, 10] }); S(nr + .5, marks.q(1700, 500, 1.1), { col: RED, w: 6 });
    stamp(nr + .2, 1000, 560, 'NEVER?', RED, LRED, 380, 120, 70, -.05); }

  // ================= END CARD =================
  pan(W('that is all from', -1.4));
  { const fr = [[12, 8, 160, 140], [12, 8, 150, 175]].map(a => guy(330, 1000, 1, { mood: 'grin', arms: a }).ink);
    man(W('that is all from', -.6), 330, 1000, 1, { mood: 'grin', arms: [12, 8, 160, 140], frames: [fr[0], fr[0], fr[1]], anim: u => u > 0 ? { frame: 1 + Math.floor(u * 3) % 2 } : null, so: { speed: 5200 } }); }
  { const at = W('that is all from') + .2;
    [['WHY IT FALLS', RED, LRED], ['CRASH TYPES', GLD, LGLD], ['RECOVERY', GRN, LGRN]].forEach(([l, c, fc], i) => tile(at + i * .2, 820 + i * 330, 240, 300, 110, l, c, fc, 40, { dur: .2 }));
    T(at + .7, 'crashes end — stay calm, think long-term', 1150, 400, 46, { wt: 800, col: BLU, maxW: 1000 });
    const sy = W('until we meet');
    S(sy, [rect(880, 500, 540, 150, 70)], { col: RED, w: 7, dur: .3 }); F(sy + .1, shapeRect(880, 500, 540, 150, 70), RED, { dur: .3 });
    T(sy + .3, 'SUBSCRIBE', 1150, 598, 64, { wt: 800, col: '#FFFFFF', dur: .3 });
    ic(sy + .6, 'bell', 1560, 570, 1.2, { col: GLD, anim: u => u > 0 && u < 2.5 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2.5), ox: 1560, oy: 500 } : null });
    T(sy + .8, 'see you in the next video!', 1150, 780, 50, { wt: 700 });
    T(sy + 1.2, 'not financial advice — past performance doesn’t guarantee future results', 1150, 1030, 28, { wt: 600, col: GRY, dur: .3 }); }
}
const smoothK = p => p * p * (3 - 2 * p);
export const END = 408;
