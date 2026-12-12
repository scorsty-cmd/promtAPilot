// "4 Investments to Make in 2027" storyboard. Every anchor is a spoken phrase, resolved from words.json (built by prep.py).
import { board, S, F, T, focus, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, walkFrames, walkAnim, qb } from '../../lib.js';
import { I } from '../../icons3.js';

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
const fill = (at, name, x, y, s, col, o = {}, ...args) => F(at, tf([I[name](...args)], x, y, s)[0], col, o);
const money = v => '$' + Math.round(v).toLocaleString('en-US');
function man(at, x, y, s, o = {}) {
  const g = guy(x, y, s, o);
  S(at, g.ink, { speed: 2400, name: 'guy', frames: o.frames, anim: o.anim, ...o.so });
  F(at, g.shirt, o.shirt || LBLU, { dur: .25, anim: o.anim });
  if (o.tie !== false) F(at, g.tie, RED, { g: 12, dur: .12, anim: o.anim });
  return g;
}
function coin(at, x, y, r, col = GLD, fc = LGLD, o = {}) { S(at, tf(I.btc(r), x, y, 1), { col, w: o.w || 6, gap: o.gap, anim: o.anim, dur: o.dur }); F(at + .05, tf([I.coinShape(r)], x, y, 1)[0], fc, { dur: o.fdur ?? .3, gap: 0, anim: o.anim }); }
function tile(at, x, y, w, h, label, col, fc, size = 48, o = {}) {
  S(at, [rect(x - w / 2, y - h / 2, w, h, 18)], { col, w: 6, gap: o.gap ?? .02, dur: o.dur ?? .3 });
  F(at + .05, shapeRect(x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 16), fc, { dur: .15, gap: 0 });
  if (label) T(at + .1, label, x, y + size * .35, size, { wt: 800, col: o.tcol || INK, gap: .01, maxW: w - 30 });
}
const N = 4, MINI = ['chartUp', 'house', 'btc', 'basket'];
function strip(at, n) {
  const xs = [...Array(N)].map((_, i) => 960 + (i - (N - 1) / 2) * 150), y = 92;
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, [...xs.slice(1).map((x, i) => [[xs[i] + 32, y], [x - 32, y]]), ...todo.map(x => circ(x, y, 26))], { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col: RED, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), LRED, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col: RED, dur: .12, gap: .01 });
}
function chapter(t, n, title, sub) {
  erase(t - 1.95, true);
  strip(t - 1.0, n);
  T(t, 'INVESTMENT #' + n, 960, 250, 64, { wt: 800, col: RED, dur: .4 });
  T(t + .4, title, 960, 372, 92, { wt: 800, maxW: 1700 });
  if (sub) T(t + .8, sub, 960, 450, 44, { wt: 500, col: GRY });
}

export function build(words) {
  WD = words; CUR = 0;
  // ================= HOOK =================
  board([0, 0], 'start', 0);
  ic(W('2027 is right'), 'calendar', 520, 430, 2.1); F(W('2027 is right') + .2, shapeRect(520 - 190, 430 - 78, 380, 270, 10), LBLU, { dur: .3 });
  T(W('2027 is right') + .3, '2027', 520, 560, 130, { wt: 800, col: BLU });
  S(W('around the corner'), [...tf(I.sparkle(34), 250, 220), ...tf(I.sparkle(26), 800, 200), ...tf(I.sparkle(22), 840, 700)], { col: GLD, w: 5 });
  // confused guy: drawn, then looks left and right (head-turn frames)
  { const fr = [0, -14, 14].map(lk => guy(1380, 960, 1.15, { mood: 'flat', look: lk, arms: [12, 8, 40, 120] }).ink);
    man(W('are you still torn'), 1380, 960, 1.15, { mood: 'flat', arms: [12, 8, 40, 120], frames: fr, anim: u => u > .2 && u < 4.2 ? { frame: 1 + Math.floor(u * 1.6) % 2 } : null }); }
  S(W('still torn') + .6, [...marks.q(1300, 520, 1.3), ...marks.q(1470, 500, 1.5)], { col: RED, w: 6 });
  T(W('where to put'), 'where should my money go?', 520, 800, 54, { wt: 800, col: RED });
  S(W('stressing over'), [...marks.sweat(1300, 650, 1.6), ...marks.sweat(1470, 630, 1.3)], { col: BLU, w: 4 });
  [[1080, 450, -.2], [1700, 560, .2], [1720, 820, -.1]].forEach(([x, y, r], i) => { ic(W('invest your cash') + i * .2, 'money', x, y, .6, { col: GRN, w: 5, r, gap: .02 }); });
  T(W('made for you'), 'this one\'s for you', 520, 900, 44, { wt: 600, col: GRY });

  pan(W('today i\'m going'));
  T(W('walk through'), '4 INVESTMENTS', 960, 230, 120, { wt: 800 });
  T(W('walk through') + .6, 'for 2027', 960, 320, 52, { wt: 600, col: GRY });
  const lab = ['STOCKS', 'RENTALS', 'CRYPTO', 'DIVIDEND ETFs'], cols = [BLU, GRN, GLD, RED];
  lab.forEach((l, i) => { const x = 435 + i * 350, at = W('four investments') + i * .45, c = cols[i];
    S(at, [circ(x, 590, 125)], { col: c, w: 6, dur: .25, gap: .01 });
    if (i === 2) S(at + .1, tf(I.btc(70), x, 590, 1), { col: c, w: 5, gap: .01, dur: .35 }); else ic(at + .1, MINI[i], x, 590 + (i === 3 ? -30 : 0), i === 0 ? .6 : i === 1 ? .8 : .45, { col: c, w: 5, gap: .01, dur: .35 });
    T(at + .2, l, x, 790, 44, { wt: 800, col: c, gap: .01, maxW: 320 }); });
  T(W('money worries'), 'fewer money worries later', 880, 960, 52, { wt: 700, col: GRN });
  S(W('down the road'), check(1290, 945, 1.1), { col: GRN, w: 8 });

  // ================= 1 STOCKS =================
  chapter(W('international stocks'), 1, 'INTERNATIONAL STOCKS', 'big, proven companies');
  [0, 1, 2].forEach(i => { ic(W('accumulating shares') + i * .25, 'doc', 900 + i * 60, 760 - i * 30, .8, { col: BLU, w: 5, gap: .01 }); });
  pan(W('companies like apple', -.5));
  T(W('companies like apple', -.3), 'MEGA-CAP COMPANIES', 960, 150, 64, { wt: 800 });
  ['apple', 'amazon', 'microsoft', 'netflix'].forEach((ph, i) => tile(W(ph), 330 + i * 420, 360, 360, 170, ph.toUpperCase(), BLU, LBLU, 56));
  S(W('over the long run'), arrow(150, 1035, 1780, 1035, 0, 30), { w: 6, col: GRY });
  { const wf = walkFrames(260, 1010, .85, { mood: 'happy' }); const g = guy(260, 1010, .85, { mood: 'happy' }); const an = walkAnim(1100, 6.2, W('long run') + 1.6);
    S(W('long run') + .2, wf[0], { speed: 3000, frames: wf, anim: an, name: 'walker' }); F(W('long run') + .2, g.shirt, LBLU, { dur: .15, anim: an }); F(W('long run') + .2, g.tie, RED, { g: 12, dur: .1, anim: an }); }
  T(W('the long run') + .6, 'the long run →', 1560, 990, 40, { wt: 700, col: GRY });
  T(W('business models are proven'), 'proven business ✓', 560, 640, 48, { wt: 800, col: GRN });
  T(W('rock solid'), 'rock-solid position ✓', 1360, 640, 48, { wt: 800, col: GRN });

  pan(W('big established companies'));
  ic(W('big established companies'), 'tower', 760, 730, .8, { col: BLU }); F(W('big established companies') + .5, shapeRect(760 - 64, 730 - 208, 128, 416, 4), LBLU, { dur: .3 });
  ic(W('tend to weather'), 'umbrella', 760, 330, .85, { col: GRN }); fill(W('tend to weather') + .4, 'umbShape', 760, 330, .85, LGRN, { dur: .25 });
  ic(W('tend to weather') + .3, 'cloud', 1060, 170, 1.1, { col: GRY }); fill(W('tend to weather') + .6, 'cloudShape', 1060, 170, 1.1, LGRY, { dur: .2 });
  ic(W('economic swings'), 'bolt', 1080, 300, 1.1, { col: GLD });
  { const wild = [], calm = []; for (let i = 0; i <= 40; i++) { const x = 1200 + i * 14; wild.push([x, 720 + Math.sin(i * .55) * 110 * (1 - i / 80) - i * 2]); calm.push([x, 760 + Math.sin(i * .55) * 22 - i * 5]); }
    S(W('swings better', -.2), [[[1180, 920], [1180, 560]], [[1180, 920], [1790, 920]]], { w: 5 });
    S(W('swings better'), [wild], { col: RED, w: 6 }); T(W('swings better') + .3, 'economy', 1500, 530, 36, { wt: 800, col: RED });
    S(W('swings better') + .5, [calm], { col: BLU, w: 7 }); T(W('swings better') + .8, 'big companies', 1500, 975, 36, { wt: 800, col: BLU }); }
  T(W('swings better') + .9, 'WEATHERS THE STORM', 760, 1020, 56, { wt: 800, col: GRN });

  pan(W('one of the biggest perks'));
  T(W('biggest perks'), 'BIGGEST PERK:', 560, 140, 52, { wt: 700, col: GRY });
  S(W('biggest perks') + .2, [[[100, 280], [700, 485], [1300, 690], [1820, 867]]], { w: 6, col: GRY });
  { const T0 = W('biggest perks') + 1.2; const roll = (_, t) => t < T0 ? null : (k => ({ dx: 1150 * k, dy: 1150 * k * .341 - 6 * (3.6 * k), sc: 1 + 3.6 * k, rot: k * 9, ox: 250, oy: 331 }))(ease(clamp((t - T0) / 3.6)));
    S(W('biggest perks') + .7, [circ(250, 301, 30)], { col: BLU, w: 5, anim: roll, dur: .25 }); F(W('biggest perks') + .8, circ(250, 301, 28), LBLU, { g: 14, dur: .1, anim: roll });
    S(W('biggest perks') + .9, [arc(250, 301, 16, 16, .3, 3.6)], { col: BLU, w: 3, anim: roll, dur: .12 }); }
  T(W('compounding'), 'COMPOUNDING', 560, 240, 96, { wt: 800, col: BLU });
  T(W('long stretch'), 'small → BIG', 600, 900, 64, { wt: 800, col: GRN });

  pan(W('when a company reinvests', -.3));
  { const nd = [[520, 300, 'PROFITS', GRN, LGRN, 'its profits'], [770, 720, 'REINVEST', BLU, LBLU, 'reinvests'], [270, 720, 'GROW', GLD, LGLD, 'can grow']];
    const at = [W('reinvests its'), W('its profits'), W('can grow')];
    tile(at[0], 770, 720, 260, 100, 'REINVEST', BLU, LBLU, 44); tile(at[1], 520, 300, 260, 100, 'PROFITS', GRN, LGRN, 44);
    S(at[1] + .4, arrow(660, 360, 790, 650, -.2), { w: 5 }); S(at[2] - .3, arrow(630, 760, 410, 760, -.15), { w: 5 });
    tile(at[2], 270, 720, 260, 100, 'GROW', GLD, LGLD, 44); S(at[2] + .4, arrow(240, 650, 380, 360, -.2), { w: 5 }); }
  S(W('if it pays dividends'), arrow(920, 540, 1080, 540, 0, 24), { col: GRN, w: 6 }); T(W('pays dividends') + .2, 'dividends', 1000, 500, 36, { wt: 800, col: GRN });
  T(W('passive income'), 'passive income', 1430, 990, 44, { wt: 800, col: GRN }); S(W('passive income') + .3, [[[1110, 900], [1780, 900]]], { w: 5 });
  [80, 130, 190, 260, 340].forEach((h, i) => { const x = 1180 + i * 125, at = W('climb steadily') + i * .22;
    S(at, [[[x - 45, 900], [x - 45, 900 - h], [x + 45, 900 - h], [x + 45, 900]]], { col: GRN, w: 5, gap: .01, dur: .18 }); F(at + .05, [[x - 42, 898], [x - 42, 903 - h], [x + 42, 903 - h], [x + 42, 898]], LGRN, { dur: .1, gap: 0 }); });
  S(W('share count builds'), arrow(1160, 470, 1750, 470 - 140, -.1), { col: GRN, w: 6 });
  T(W('share count builds') + .5, '+ more shares', 1450, 340, 40, { wt: 800, col: BLU });

  pan(W('over time having both'));
  [0, 1, 2, 3].forEach(i => ic(W('more shares') + i * .15, 'doc', 330 + i * 34, 520 - i * 26, .9, { col: BLU, w: 5, gap: .01, dur: .2 }));
  T(W('more shares') + .5, 'MORE SHARES', 380, 760, 56, { wt: 800, col: BLU });
  T(W('higher share value'), '×', 690, 560, 110, { wt: 800, col: GRY });
  ic(W('higher share value') + .2, 'chartUp', 1000, 520, 1.1, { col: GRN }); T(W('share value') + .4, 'HIGHER VALUE', 1000, 760, 56, { wt: 800, col: GRN });
  T(W('backs up'), '=', 1320, 560, 110, { wt: 800, col: GRY });
  ic(W('backs up') + .2, 'mountain', 1620, 600, .85, { col: GLD }); T(W('wealth building'), 'WEALTH', 1620, 760, 64, { wt: 800, col: GLD });
  S(W('wealth building') + .5, under(1500, 790, 240, 6), { col: GLD, w: 6 });
  focus(W('wealth building'), 1620, 600, 1.15, 2.2);

  // ================= 2 RENTAL INCOME =================
  chapter(W('rental income'), 2, 'RENTAL INCOME', 'a steady monthly cash flow');
  ic(W('from real estate'), 'keys', 960, 720, 1.6, { col: GLD, w: 7 });
  pan(W('boosts predictability'));
  ic(W('boosts predictability'), 'house', 460, 560, 2.2, { col: INK }); fill(W('boosts predictability') + .4, 'houseShape', 460, 560, 2.2, LGLD, { dur: .4 });
  ic(W('financial security'), 'wallet', 1500, 500, 1.4, { col: GRN }); fill(W('financial security') + .3, 'walletShape', 1500, 500, 1.4, LGRN, { dur: .25 });
  S(W('monthly budget', -.6), arrow(760, 520, 1300, 520, -.06, 30), { col: GRN, w: 7 }); T(W('monthly budget', -.4), 'RENT', 1030, 470, 52, { wt: 800, col: GRN });
  ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].forEach((m, i) => { const x = 310 + i * 118, at = W('monthly budget') + i * .19;
    S(at, [rect(x - 48, 820, 96, 110, 10)], { col: GRY, w: 4, gap: .005, dur: .08 }); T(at, m, x, 860, 30, { wt: 700, col: GRY, gap: .005, dur: .05 }); T(at + .05, '$', x, 915, 44, { wt: 800, col: GRN, gap: .005, dur: .05 }); });
  T(W('steady cash flow'), 'steady cash flow, every month', 960, 1010, 50, { wt: 800, col: GRN });
  T(W('steady cash flow') + .5, 'predictable', 1500, 690, 40, { wt: 700, col: GRY });

  pan(W('this predictable stream'));
  T(W('strong buffer'), 'A BUFFER', 960, 140, 84, { wt: 800, col: BLU });
  ic(W('strong buffer') + .4, 'brickWall', 820, 700, 1, { col: RED, w: 5 }); F(W('strong buffer') + .8, shapeRect(660, 580, 320, 240, 4), LRED, { dur: .3 });
  T(W('in your budget against'), 'RENT', 820, 718, 60, { wt: 800, col: INK });
  man(W('in your budget against') + .3, 1180, 980, 1.0, { mood: 'happy', arms: [12, 8, 40, 120] });
  const hits = [['late paycheck', 'delays in your paycheck', 600], ['seasonal swings', 'seasonal swings', 700], ['surprise bills', 'unexpected expenses', 800]];
  hits.forEach(([l, ph, y]) => { const at = W(ph); S(at, arrow(140, y, 620, y, 0, 26), { col: GRY, w: 5 }); T(at + .1, l, 330, y - 22, 34, { wt: 700, col: GRY }); S(at + .5, [[[630, y - 30], [600, y - 50]], [[630, y + 30], [600, y + 50]]], { col: RED, w: 4, gap: .01 }); });
  ic(W('take on debt'), 'creditCard', 1560, 430, .9, { col: INK }); S(W('in emergencies'), cross(1560, 430, 1.7), { col: RED, w: 8 }); T(W('in emergencies') + .3, 'less debt', 1560, 600, 44, { wt: 800, col: GRN });

  pan(W('for someone starting'));
  T(W('1500 a month'), '$1,500 / month', 470, 260, 86, { wt: 800, col: GRN });
  T(W('five year'), '× 60 months (5 years)', 470, 360, 46, { wt: 700, col: GRY });
  T(W('come out to'), '$90,000', 470, 560, 140, { wt: 800, col: INK, count: { from: 0, to: 90000, fmt: v => money(Math.round(v / 100) * 100), d: 1.5 } });
  S(W('90000', 1.6), under(250, 600, 440, 6), { col: GRN, w: 7 });
  focus(W('come out to'), 470, 470, 1.18, 2.8);
  T(W('if the rent stays'), 'if rent stays flat', 470, 680, 44, { wt: 700, col: GRY });
  S(W('stays flat', -.3), [[[960, 880], [1840, 880]], [[960, 880], [960, 300]]], { w: 5 });
  [0, 1, 2, 3, 4].forEach(i => { const x = 1060 + i * 160, at = W('stays flat') + i * .12;
    S(at, [[[x - 55, 880], [x - 55, 680], [x - 5, 680], [x - 5, 880]]], { col: GRN, w: 4, gap: .01, dur: .1 }); F(at + .02, [[x - 53, 878], [x - 53, 683], [x - 7, 683], [x - 7, 878]], LGRN, { dur: .06, gap: 0 });
    T(at, 'Y' + (i + 1), x - 2, 930, 30, { wt: 700, col: GRY, gap: .005, dur: .05 }); });
  T(W('stays flat') + .3, 'flat rent', 1130, 350, 40, { wt: 800, col: GRN });
  [200, 236, 276, 320, 368].forEach((h, i) => { const x = 1060 + i * 160, at = W('rent increases annually') + i * .14;
    S(at, [[[x + 3, 880], [x + 3, 880 - h], [x + 53, 880 - h], [x + 53, 880]]], { col: GLD, w: 4, gap: .01, dur: .1 }); F(at + .02, [[x + 5, 878], [x + 5, 883 - h], [x + 51, 883 - h], [x + 51, 878]], LGLD, { dur: .06, gap: 0 }); });
  T(W('rent increases annually') + .4, '+ inflation', 1550, 350, 40, { wt: 800, col: GLD });
  S(W('climbs much higher'), arrow(1100, 640, 1720, 440, -.1, 28), { col: GLD, w: 7 });

  pan(W('biggest strengths'));
  ic(W('real estate investing'), 'doc', 560, 560, 2.3, { col: INK }); F(W('real estate investing') + .4, shapeRect(560 - 180, 560 - 250, 360, 500, 6), '#FFFFFF', { dur: .01 });
  T(W('lease agreements'), 'LEASE', 530, 380, 64, { wt: 800, col: INK });
  ic(W('adjusted each year'), 'calendar', 1300, 360, 1.2, { col: BLU }); T(W('adjusted each year') + .3, 'every year', 1300, 530, 40, { wt: 800, col: BLU });
  ic(W('based on inflation'), 'stamp', 560, 700, .8, { col: RED, w: 6, r: -.08 }, 400, 120); T(W('based on inflation') + .3, '+ INFLATION', 560, 718, 58, { wt: 800, col: RED, rot: -.08, maxW: 270 });
  S(W('based on inflation') + .2, arrow(1150, 450, 820, 640, .15), { col: BLU, w: 5 });
  ic(W('protecting the purchasing'), 'shield', 1420, 720, 2.0, { col: GRN, w: 7 }); T(W('purchasing power') + .1, '$', 1420, 760, 110, { wt: 800, col: GRN });
  T(W('purchasing power') + .4, 'buying power protected', 1420, 990, 46, { wt: 800, col: GRN });

  // ================= 3 BITCOIN =================
  chapter(W('bitcoin and major altcoins'), 3, 'BITCOIN & MAJOR ALTCOINS', 'digital assets');
  pan(W('investing in bitcoin', -.2));
  coin(W('investing in bitcoin') + .2, 960, 500, 210, GLD, LGLD, { w: 8, fdur: .5, anim: u => u > 0 ? { sc: 1 + Math.sin(u * 2.2) * .015, ox: 960, oy: 500 } : null });
  T(W('long term investors'), 'long-term', 960, 820, 52, { wt: 800, col: GLD });
  ic(W('digital transformation'), 'laptop', 330, 380, 1.3, { col: BLU }); T(W('digital transformation') + .4, 'digital', 330, 520, 44, { wt: 800, col: BLU });
  ic(W('decentralized technology'), 'network', 1600, 380, 1.15, { col: GRN }); T(W('decentralized technology') + .4, 'decentralized', 1600, 540, 44, { wt: 800, col: GRN });
  ic(W('outside the traditional'), 'bank', 330, 790, .8, { col: GRY }); S(W('financial system'), [loop(330, 790, 170, 140)[0]], { col: GRY, w: 4, dash: [14, 12] });
  S(W('financial system') + .4, arrow(510, 790, 760, 700, -.1), { col: GLD, w: 6 }); T(W('financial system') + .6, 'outside the old system', 1450, 790, 42, { wt: 700, col: GRY });

  pan(W('putting money into'));
  T(W('large high volume'), 'LARGE, HIGH-VOLUME COINS', 960, 130, 60, { wt: 800 });
  [['ethereum', 'ETH', BLU, LBLU], ['tether', 'USDT', GRN, LGRN], ['solana', 'SOL', '#7B4FB8', '#E4D8F3']].forEach(([ph, l, c, fc], i) => { const x = 480 + i * 480, at = W(ph);
    S(at, [circ(x, 380, 130), circ(x, 380, 108, 0)], { col: c, w: 6, dur: .35 }); F(at + .1, arc(x, 380, 128, 128, 0, 6.3, 40), fc, { dur: .2, gap: 0 }); T(at + .15, l, x, 400, 60, { wt: 800, col: c, maxW: 190 }); });
  S(W('growth potential'), [...tf(I.sparkle(26), 610, 240), ...tf(I.sparkle(22), 1100, 230), ...tf(I.sparkle(26), 1590, 250)], { col: GLD, w: 5 });
  [0, 1, 2].forEach(i => { const x = 480 + i * 480; ic(W('higher liquidity') + i * .15, 'drop', x - 30, 600, .7, { col: BLU, w: 5, gap: .01, dur: .15 }); fill(W('higher liquidity') + i * .15 + .05, 'dropShape', x - 30, 600, .7, LBLU, { dur: .08, gap: 0 }); });
  T(W('higher liquidity') + .5, 'liquid', 300, 620, 40, { wt: 800, col: BLU });
  [0, 1, 2].forEach(i => { const x = 480 + i * 480; ic(W('and resilience') + i * .15, 'shield', x + 50, 610, .5, { col: GRN, w: 5, gap: .01, dur: .15 }); });
  T(W('and resilience') + .5, 'resilient', 1700, 620, 40, { wt: 800, col: GRN });
  T(W('compared to smaller'), 'vs.', 520, 880, 50, { wt: 800, col: GRY });
  [0, 1, 2, 3, 4, 5].forEach(i => { const x = 760 + i * 120; S(W('speculative crypto') + i * .08, [circ(x, 870 + (i % 2) * 20, 34)], { col: RED, w: 4, gap: .005, dur: .08 }); });
  S(W('crypto projects'), [...marks.q(1500, 820, 1.2), ...marks.q(1580, 830, 1)], { col: RED, w: 5 }); T(W('crypto projects') + .3, 'small & risky', 1700, 980, 38, { wt: 700, col: RED });

  pan(W('fifteen years ago'));
  T(W('fifteen years ago'), '2011', 400, 160, 76, { wt: 800, col: GRY });
  coin(W('one bitcoin was'), 400, 340, 95, GLD, LGLD);
  T(W('around 3 to'), '= $3–4', 400, 520, 62, { wt: 800 });
  [0, 1, 2, 3, 4, 5, 6].forEach(i => coin(W('buying seven bitcoins') + i * .12, 130 + i * 90, 660, 36, GLD, LGLD, { w: 4, dur: .1, fdur: .05, gap: .005 }));
  T(W('21 to 28'), 'total: $21–28', 400, 790, 54, { wt: 800, col: GRN });
  S(W('given that bitcoin'), arrow(720, 420, 1180, 420, -.08, 30), { w: 6, col: GRY }); T(W('given that bitcoin') + .3, '15 years', 950, 380, 40, { wt: 700, col: GRY });
  T(W('trading in the'), '2026', 1500, 160, 76, { wt: 800, col: GRY });
  coin(W('trading in the') + .3, 1500, 340, 95, GLD, LGLD);
  T(W('90000 to'), '= $90K–100K+', 1500, 520, 62, { wt: 800 });
  [0, 1, 2, 3, 4, 5, 6].forEach(i => coin(W('those seven bitcoins') + i * .12, 1230 + i * 90, 660, 36, GLD, LGLD, { w: 4, dur: .1, fdur: .05, gap: .005 }));
  T(W('worth roughly'), '$700,000', 1500, 850, 120, { wt: 800, col: GRN, count: { from: 0, to: 1, fmt: v => money(v < .999 ? Math.round(25 * Math.pow(28000, v)) : 700000), d: 2.4 } });
  T(W('worth roughly', 2.8), 'roughly $630K – $700K+', 1500, 950, 40, { wt: 700, col: GRY });
  focus(W('worth roughly'), 1500, 760, 1.2, 3.2);

  pan(W('in its first 15'));
  S(W('in its first 15'), [[[200, 950], [200, 230]], [[200, 950], [1320, 950]]], { w: 5 });
  { const cv = []; for (let i = 0; i <= 50; i++) { const k = i / 50; cv.push([220 + k * 1040, 930 - 700 * (Math.exp(k * 5) - 1) / (Math.exp(5) - 1)]); }
    S(W('grew tens of thousands'), [cv], { col: GLD, w: 8, dur: 1.4 }); }
  ic(W('grew tens of thousands') + 1.4, 'rocket', 1290, 160, .8, { col: RED, w: 5, r: .35 });
  T(W('times over'), 'TENS OF THOUSANDS ×', 720, 140, 62, { wt: 800, col: GRN });
  T(W('times over') + .2, '15 years', 760, 1010, 38, { wt: 700, col: GRY });
  ic(W('small tech experiment'), 'bulb', 400, 560, .8, { col: GLD }); T(W('small tech experiment') + .3, 'small experiment', 400, 700, 38, { wt: 700, col: GRY });
  ic(W('trillion dollar'), 'globe', 1640, 460, 1, { col: BLU }, 120); T(W('trillion dollar') + .4, '$1 TRILLION+', 1640, 680, 56, { wt: 800, col: GLD });
  T(W('asset class'), 'global asset class', 1640, 750, 38, { wt: 700, col: GRY });

  pan(W('for an investor who'));
  T(W('for an investor who'), 'HOLDING 7 BTC SINCE 2011', 760, 130, 56, { wt: 800 });
  { const L = [[150, 640], [330, 520], [420, 360], [520, 660], [700, 600], [860, 320], [960, 600], [1100, 540], [1240, 260], [1360, 560], [1500, 330], [1620, 240]];
    man(W('for an investor who') + 1.2, 1700, 1030, .8, { mood: 'shock', arms: [100, 40, 100, 40] });
    S(W('still hold onto'), [L], { col: GLD, w: 7, dur: 1.8 });
    tile(W('resist panic selling'), 1700, 560, 220, 100, 'SELL', RED, LRED, 52);
    S(W('panic selling') + .6, cross(1700, 560, 2), { col: INK, w: 8 });
    const mk = [[520, 660, '2014: −80%', 'the 80 crash'], [960, 600, '2018: bear market', '2018 bear market'], [1360, 560, '2022: exchanges collapse', 'exchange collapses']];
    mk.forEach(([x, y, l, ph]) => { S(W(ph), [circ(x, y, 26)], { col: RED, w: 6, dur: .2 }); T(W(ph) + .2, l, x, y + 80, 34, { wt: 800, col: RED, maxW: 360 }); }); }
  S(W('exchange collapses') + .4, [...marks.sweat(1650, 760, 1.2), ...marks.sweat(1760, 760, 1)], { col: BLU, w: 4 });

  pan(W('in crypto investing'));
  T(W('the real payoff'), 'THE REAL PAYOFF', 960, 130, 56, { wt: 800, col: GRY });
  T(W('getting in early'), 'not just: getting in early', 560, 290, 50, { wt: 700, col: GRY });
  T(W('having the stomach'), 'THE STOMACH TO HOLD', 1380, 290, 64, { wt: 800, col: GRN });
  { const wv = []; for (let i = 0; i <= 60; i++) { const x = 120 + i * 28; wv.push([x, 720 + Math.sin(i * .32) * 120]); }
    S(W('extreme volatility'), [wv], { col: BLU, w: 8, dur: 1.2 }); }
  { const yC = 720 - 120; man(W('extreme volatility') + 1, 1083, yC + 4, .75, { mood: 'grin', arms: [110, 20, 110, 20] }); }
  S(W('long term strategy'), arrow(300, 1000, 1640, 1000, 0, 30), { col: GRN, w: 7 }); T(W('long term strategy') + .2, 'LONG-TERM PLAN', 960, 970, 52, { wt: 800, col: GRN });
  S(W('long term strategy') + .8, check(1730, 990, 1), { col: GRN, w: 8 });

  // ================= 4 DIVIDEND ETFs =================
  chapter(W('dividend etfs'), 4, 'DIVIDEND ETFs', 'passive income on autopilot');
  ic(W('strongest and most'), 'basket', 760, 760, 1, { col: GLD }); fill(W('strongest and most') + .4, 'basketShape', 760, 760, 1, LGLD, { dur: .3 });
  ic(W('steady passive income'), 'wallet', 1300, 800, 1, { col: GRN }); fill(W('steady passive income') + .3, 'walletShape', 1300, 800, 1, LGRN, { dur: .2 });
  S(W('steady passive income') + .4, arrow(950, 780, 1170, 790, -.1), { col: GRN, w: 6 }); T(W('passive income') + .6, '$', 1060, 740, 50, { wt: 800, col: GRN });
  T(W('through compounding'), '+ compounding', 1300, 950, 40, { wt: 800, col: BLU });

  pan(W('it lets you buy', -.4));
  ic(W('it lets you buy'), 'basket', 960, 650, 1.9, { col: GLD, w: 7, dur: .8 }); fill(W('it lets you buy') + .5, 'basketShape', 960, 650, 1.9, LGLD, { dur: .4 });
  { const T2 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 7 - r * 2; c++) T2.push([960 + (c - (6 - r * 2) / 2) * 82, 570 - r * 72]);
    T2.forEach(([x, y], i) => { const at = W('dozens of established') + i * .07; S(at, [rect(x - 32, y - 30, 64, 60, 8)], { col: [BLU, GRN, RED, GLD][i % 4], w: 4, gap: .005, dur: .06 }); }); }
  T(W('single fund'), 'ONE FUND', 960, 140, 76, { wt: 800, col: GLD });
  T(W('single fund') + .5, '= dozens of companies', 960, 220, 46, { wt: 700, col: GRY });
  man(W('taking the guesswork'), 260, 990, .95, { mood: 'flat', arms: [12, 8, 60, 140] });
  S(W('guesswork'), [...marks.q(200, 640, 1.1), ...marks.q(300, 620, 1)], { col: RED, w: 5 });
  tile(W('picking individual stocks'), 1620, 560, 180, 160, '?', GRY, LGRY, 80); S(W('individual stocks') + .5, cross(1620, 560, 1.8), { col: RED, w: 8 });
  T(W('individual stocks') + .8, 'no stock-picking', 1620, 740, 40, { wt: 800, col: GRN });

  pan(W('reinvesting the cash payouts', -.5));
  ic(W('reinvesting the cash'), 'basket', 440, 370, .75, { col: GLD }); fill(W('reinvesting the cash') + .3, 'basketShape', 440, 370, .75, LGLD, { dur: .2 });
  T(W('cash payouts'), '$ payouts', 960, 200, 56, { wt: 800, col: GRN });
  S(W('cash payouts') + .4, arrow(600, 290, 820, 210, -.15), { col: GRN, w: 6 });
  S(W('back into the fund'), arrow(1060, 250, 620, 400, -.35, 28), { col: BLU, w: 6 }); T(W('back into the fund') + .4, 'reinvest', 860, 470, 40, { wt: 800, col: BLU });
  ic(W('instead of spending'), 'bag', 1460, 330, .9, { col: GRY }); S(W('spending them'), cross(1460, 340, 1.6), { col: RED, w: 7 });
  S(W('snowballs'), [[[120, 600], [700, 734], [1300, 872], [1820, 990]]], { w: 6, col: GRY });
  { const T0 = W('snowballs') + .7; const roll = (_, t) => t < T0 ? null : (k => ({ dx: 1000 * k, dy: 1000 * k * .231 - 6 * (2.8 * k), sc: 1 + 2.8 * k, rot: k * 9, ox: 260, oy: 632 }))(ease(clamp((t - T0) / 3)));
    S(W('snowballs') + .3, [circ(260, 604, 28)], { col: BLU, w: 5, anim: roll, dur: .2 }); F(W('snowballs') + .4, circ(260, 604, 26), LBLU, { g: 14, dur: .1, anim: roll });
    S(W('snowballs') + .5, [arc(260, 604, 15, 15, .3, 3.6)], { col: BLU, w: 3, anim: roll, dur: .1 }); }
  T(W('your share count'), 'more shares', 520, 960, 44, { wt: 800, col: BLU });
  T(W('size of your future'), 'bigger payouts', 980, 1030, 44, { wt: 800, col: GRN });

  pan(W('payouts that look small', -.7));
  T(W('payouts that look small', -.2), 'YOUR YEARLY PAYOUTS', 760, 140, 58, { wt: 800 });
  S(W('payouts that look small') + .2, [[[220, 900], [1480, 900]], [[220, 900], [220, 260]]], { w: 5 });
  const bar = i => { const h = 30 * Math.pow(1.22, i), x = 280 + i * 80, at = i < 4 ? W('look small in') + i * .25 : W('can grow into') + (i - 4) * .16;
    S(at, [[[x - 28, 900], [x - 28, 900 - h], [x + 28, 900 - h], [x + 28, 900]]], { col: GRN, w: 4, gap: .005, dur: .08 }); F(at + .02, [[x - 26, 898], [x - 26, 903 - h], [x + 26, 903 - h], [x + 26, 898]], LGRN, { dur: .05, gap: 0 });
    if ([0, 4, 9, 14].includes(i)) T(at, 'Y' + (i + 1), x, 950, 30, { wt: 700, col: GRY, gap: .005, dur: .05 }); };
  [0, 1, 2, 3].forEach(bar); T(W('early years'), 'small at first', 450, 760, 40, { wt: 700, col: GRY }); [...Array(11)].forEach((_, k) => bar(k + 4));
  S(W('original principle'), [[[220, 520], [1500, 520]]], { col: RED, w: 5, dash: [18, 14] });
  T(W('original principle') + .3, 'your original', 1680, 500, 38, { wt: 800, col: RED }); T(W('original principle') + .6, 'investment', 1680, 548, 38, { wt: 800, col: RED });
  S(W('within 10 to'), [loop(1240, 480, 140, 110)[0]], { col: GLD, w: 6 }); T(W('within 10 to') + .3, 'year 10–15', 1240, 330, 46, { wt: 800, col: GLD });
  focus(W('within 10 to'), 1150, 560, 1.16, 2.4);

  pan(W('quality dividend etfs'));
  T(W('quality dividend etfs'), 'QUALITY DIVIDEND ETFs', 960, 140, 70, { wt: 800 });
  ic(W('hold strong companies'), 'tower', 960, 300, .28, { col: GRY, w: 4 }); ic(W('hold strong companies') + .2, 'tower', 860, 320, .2, { col: GRY, w: 4 }); ic(W('hold strong companies') + .4, 'tower', 1060, 320, .22, { col: GRY, w: 4 });
  ['schd', 'vym', 'vig'].forEach((ph, i) => tile(W(ph), 420 + i * 540, 470, 300, 130, ph.toUpperCase(), BLU, LBLU, 64));
  [0, 1, 2].forEach(i => { const x0 = 420 + i * 540 - 140, st = [[x0, 850]]; for (let k = 0; k < 6; k++) st.push([x0 + k * 47, 850 - k * 34 - 34], [x0 + (k + 1) * 47, 850 - k * 34 - 34]);
    S(W('consistently raise') + i * .3, [st], { col: GRN, w: 6, gap: .02, dur: .4 }); S(W('consistently raise') + i * .3 + .4, arrow(x0 + 230, 680, x0 + 290, 610, 0, 18), { col: GRN, w: 5, gap: .01 }); });
  T(W('year after year'), 'dividends raised year after year', 960, 980, 52, { wt: 800, col: GRN });

  pan(W('as those companies adjust'));
  ic(W('adjust their prices'), 'tag', 400, 420, 1.6, { col: RED }); fill(W('adjust their prices') + .3, 'tagShape', 400, 420, 1.6, LRED, { dur: .2 }); T(W('adjust their prices') + .4, 'PRICE ↑', 380, 440, 46, { wt: 800, col: RED });
  T(W('for inflation'), 'with inflation', 400, 590, 40, { wt: 700, col: GRY });
  S(W('their profits'), arrow(600, 420, 760, 420, 0, 24), { w: 6 }); T(W('their profits') + .1, 'PROFITS ↑', 960, 440, 58, { wt: 800, col: GRN });
  S(W('and payouts'), arrow(1160, 420, 1320, 420, 0, 24), { w: 6 }); T(W('and payouts') + .1, 'PAYOUTS ↑', 1530, 440, 58, { wt: 800, col: GRN });
  ic(W('helping protect'), 'shield', 960, 740, 1.6, { col: BLU, w: 7 }); T(W('helping protect') + .3, '$', 960, 772, 90, { wt: 800, col: BLU });
  T(W('purchasing power'), 'your future buying power', 960, 980, 52, { wt: 800, col: BLU });

  // ================= END CARD =================
  pan(W('that\'s all for now', -.2));
  { const fr = [[12, 8, 160, 140], [12, 8, 150, 175]].map(a => guy(330, 1000, 1, { mood: 'grin', arms: a }).ink);
    man(W('all for now'), 330, 1000, 1, { mood: 'grin', arms: [12, 8, 160, 140], frames: [fr[0], fr[0], fr[1]], anim: u => u > 0 ? { frame: 1 + Math.floor(u * 3) % 2 } : null, so: { speed: 3600 } }); }
  lab.forEach((l, i) => { const x = 635 + i * 330, at = W('all for now') + 1.1 + i * .45, c = cols[i];
    S(at, [circ(x, 210, 85)], { col: c, w: 5, dur: .1, gap: .01 });
    if (i === 2) S(at + .05, tf(I.btc(48), x, 210, 1), { col: c, w: 4, gap: .01, dur: .15 }); else ic(at + .05, MINI[i], x, 210 + (i === 3 ? -20 : 0), i === 0 ? .4 : i === 1 ? .55 : .3, { col: c, w: 4, gap: .01, dur: .15 });
    T(at + .1, l, x, 350, 34, { wt: 800, col: c, gap: .01, maxW: 300, dur: .15 }); });
  T(W('next videos') + .2, 'see you in the next video!', 1000, 820, 50, { wt: 700 });
  S(W('next videos') + .6, [rect(740, 520, 520, 150, 70)], { col: RED, w: 7 }); F(W('next videos') + .8, shapeRect(740, 520, 520, 150, 70), RED, { dur: .35 });
  T(W('next videos') + 1.1, 'SUBSCRIBE', 1000, 618, 64, { wt: 800, col: '#FFFFFF', dur: .35 });
  ic(W('next videos') + 1.6, 'bell', 1430, 590, 1.2, { col: GLD, anim: u => u > 0 && u < 2 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2), ox: 1430, oy: 520 } : null });
  T(W('next videos') + 2.2, 'not financial advice — always do your own research', 1000, 1030, 30, { wt: 600, col: GRY });
}
export const END = 281;
