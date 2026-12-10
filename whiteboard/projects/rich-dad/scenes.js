// "Rich Dad Poor Dad — 4 lessons" storyboard. Every anchor is a spoken phrase, resolved from word timings.
import { board, S, F, T, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, runFrames, qb } from '../../lib.js';
import { I } from '../../icons2.js';

let WD = [], CUR = 0;
// time of the first word of `phrase`, searching forward from the last anchor (2 s slack)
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
const fill = (at, name, x, y, s, col, o = {}) => F(at, tf([I[name]()], x, y, s)[0], col, o);
function man(at, x, y, s, o = {}) {
  const g = guy(x, y, s, o);
  S(at, g.ink, { speed: 2400, name: 'guy', ...o.so });
  F(at, g.shirt, o.shirt || LBLU, { dur: .25 });
  if (o.tie !== false) F(at, g.tie, RED, { g: 12, dur: .12 });
  if (o.cap) { S(at, tf(I.grad(), g.headC[0], g.headC[1] - 48 * s, s), { w: 5 }); F(at, tf([I.gradShape()], g.headC[0], g.headC[1] - 48 * s, s)[0], INK, { g: 10, dur: .12 }); }
  return g;
}
const N = 4;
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
  T(t, 'LESSON ' + n, 960, 250, 64, { wt: 800, col: RED, dur: .4 });
  T(t + .4, title, 960, 372, 92, { wt: 800 });
  if (sub) T(t + .8, sub, 960, 450, 44, { wt: 500, col: GRY });
}
const O = 137.8;

export function build(words) {
  WD = words; CUR = 0;
  // ================= HOOK: two men =================
  board([0, 0], 'start', 0);
  S(.2, [[[960, 170], [960, 1010]]], { col: GRY, w: 4, dash: [16, 14] });
  man(W('picture two guys'), 480, 860, 1.25, { mood: 'flat', cap: true, shirt: LGRY });
  man(W('both of them') + .3, 1440, 860, 1.25, { mood: 'happy', shirt: LGLD, arms: [12, 8, 40, 130] });
  T(W('phd'), 'PhD', 480, 240, 84, { wt: 800, col: BLU });
  ic(W('government job'), 'diploma', 240, 560, 1);
  ic(W('steady paycheck'), 'envelope', 730, 560, .8); T(W('steady paycheck') + .5, '$ / month', 730, 680, 40, { wt: 700, col: GRN });
  T(W('barely finished'), 'barely finished', 1440, 220, 48, { wt: 700, col: GRY });
  T(W('high school'), 'high school', 1440, 280, 48, { wt: 700, col: GRY });
  ic(W('makes his money') + .2, 'money', 1700, 520, .75); F(W('makes his money') + .2, tf([I.billShape()], 1700, 520, .75)[0], LGRN, { dur: .2 });
  S(W('work for him'), [...arrow(1600, 520, 1560, 640, .3), ...arrow(1760, 590, 1800, 700, -.2)], { col: GRN, w: 5 });
  T(W('work for him') + .4, '$$$', 1800, 770, 52, { wt: 800, col: GRN });
  T(W('logically'), 'who should be richer?', 960, 130, 66, { wt: 800 });
  S(W('most people would say'), [loop(480, 600, 250, 330)[0]], { col: GRN, w: 6 });
  T(W('government worker'), 'most people', 480, 1040, 44, { wt: 700, col: GRN });

  // ================= the book =================
  S(W('but life doesn\'t'), cross(480, 600, 3.5), { col: RED, w: 9, dur: .5 });
  T(W('really work like that'), 'not so fast', 480, 160, 44, { wt: 800, col: RED, rot: -.06 });
  pan(W('rich dad poor dad', -.9));
  ic(W('rich dad poor dad'), 'book', 960, 560, 1.5); fill(W('rich dad poor dad'), 'bookShape', 960, 560, 1.5, LGLD, { dur: .35 });
  T(W('rich dad poor dad') + .4, 'RICH DAD', 960, 500, 50, { wt: 800, col: INK });
  T(W('rich dad poor dad') + .7, 'POOR DAD', 960, 580, 50, { wt: 800, col: RED });
  T(W('most praised'), 'most praised', 420, 330, 52, { wt: 800, col: GRN });
  S(W('most praised') + .4, marks.burst(420, 320, 150, 9), { col: GLD, w: 5 });
  T(W('most misunderstood'), 'most misunderstood', 1500, 330, 52, { wt: 800, col: RED });
  S(W('most misunderstood') + .5, [...marks.q(1380, 400, 1.3), ...marks.q(1620, 410, 1.3)], { col: RED, w: 6 });
  ic(W('ultimate blueprint'), 'scroll', 420, 780, 1.3); F(W('ultimate blueprint') + .3, shapeRect(420 - 143, 780 - 91, 286, 195, 4), LBLU, { dur: .3 });
  T(W('getting rich'), 'blueprint to rich', 420, 970, 42, { wt: 700, col: BLU });
  ic(W('tear it apart'), 'torn', 1500, 790, 1.2);
  T(W('false hope'), 'false hope?', 1500, 980, 42, { wt: 700, col: RED });

  // ================= 4 lessons teaser =================
  pan(W('in this video'));
  T(W('break down'), '4 LESSONS', 960, 330, 130, { wt: 800 });
  [0, 1, 2, 3].forEach(i => { const x = 735 + i * 150; S(W('four famous lessons') + i * .15, [circ(x, 560, 50)], { col: i % 2 ? BLU : RED, w: 6, gap: .01, dur: .2 }); T(W('four famous lessons') + i * .15, String(i + 1), x, 578, 52, { wt: 800, col: i % 2 ? BLU : RED, dur: .1, gap: .01 }); });

  // ================= LESSON 1 =================
  chapter(W('step one'), 1, 'ASSET OR LIABILITY?');
  pan(W('you buy a car', -.5));
  ic(W('you buy a car'), 'car', 960, 560, 1.6); fill(W('you buy a car') + .3, 'carShape', 960, 560, 1.6, LRED, { dur: .35 });
  ic(W('the loan'), 'doc', 300, 300, .75); T(W('the loan') + .2, 'LOAN', 300, 420, 36, { wt: 800, col: RED, dur: .15 });
  ic(W('gas'), 'pump', 300, 800, .8);
  ic(W('insurance'), 'shield', 1620, 300, .9);
  ic(W('maintenance'), 'wrench', 1620, 800, .9);
  S(W('people say'), [...arrow(420, 330, 650, 450, .1), ...arrow(420, 780, 650, 650, -.1), ...arrow(1500, 330, 1270, 450, -.1), ...arrow(1500, 780, 1270, 650, .1)], { col: GRY, w: 5 });
  ic(W('this is my property'), 'bubble', 960, 200, 1, {}, 520, 120); T(W('my property') + .2, 'MY ASSET!', 960, 220, 60, { wt: 800, col: GRN });
  S(W('no that car'), [[[700, 150], [1220, 250]]], { col: RED, w: 9 });
  S(W('pulls money out'), [...arrow(960, 760, 960, 1000, 0, 30)], { col: RED, w: 7 });
  T(W('every month'), '−$ every month', 1240, 960, 48, { wt: 800, col: RED });
  ic(W('that\'s a liability'), 'stamp', 960, 560, 1, { col: RED, w: 7 }, 560, 130); T(W('that\'s a liability') + .3, 'LIABILITY', 960, 584, 82, { wt: 800, col: RED, rot: -.04 });

  pan(W('what about a house'));
  ic(W('what about a house'), 'house', 760, 600, 2.1); fill(W('what about a house') + .4, 'houseShape', 760, 600, 2.1, LGLD, { dur: .4 });
  ic(W('biggest investment'), 'bubble', 760, 200, 1, {}, 620, 120); T(W('biggest investment') + .1, '"my biggest investment"', 760, 216, 46, { wt: 700 });
  S(W('doesn\'t bring you rent'), arrow(110, 640, 470, 640, 0), { col: GRN, w: 7 }); T(W('bring you rent'), 'RENT', 290, 600, 52, { wt: 800, col: GRN });
  S(W('bring you rent') + .9, cross(290, 630, 1.6), { col: RED, w: 8 });
  const outs = [['TAXES', 'property taxes'], ['HOA FEES', 'hoa fees'], ['REPAIRS', 'repairs'], ['INTEREST', 'and interest']];
  outs.forEach(([l, ph], i) => { const y = 330 + i * 170; S(W(ph), arrow(1060, 560 + (i - 1.5) * 40, 1420, y, (i - 1.5) * .06, 24), { col: RED, w: 5, gap: .02 }); T(W(ph) + .2, '−$ ' + l, 1450, y + 16, 44, { wt: 800, col: RED, al: 'l', gap: .02 }); });

  pan(W('here\'s the real trap'));
  T(W('the real trap'), 'THE REAL TRAP', 960, 140, 76, { wt: 800, col: RED });
  S(W('as people make more money'), [[[260, 920], [260, 260]], [[260, 920], [1000, 920]]], { w: 6 });
  S(W('as their income'), [[[280, 880], [460, 780], [640, 640], [820, 480], [980, 320]]], { col: GRN, w: 8 }); T(W('income goes up') + .3, 'income', 1010, 310, 40, { wt: 800, col: GRN, al: 'l' });
  S(W('expenses go up'), [[[280, 900], [460, 805], [640, 670], [820, 520], [980, 370]]], { col: RED, w: 8 }); T(W('expenses go up') + .3, 'expenses', 1010, 400, 40, { wt: 800, col: RED, al: 'l' });
  ic(W('a bigger house'), 'house', 1440, 330, .9);
  ic(W('a newer phone'), 'phone', 1720, 330, .9);
  ic(W('expensive vacations'), 'plane', 1580, 700, 1);

  pan(W('that\'s called the rat race'));
  T(W('rat race'), 'THE RAT RACE', 1560, 200, 66, { wt: 800, col: RED });
  ic(W('rat race'), 'wheel', 900, 520, 1, { anim: u => ({ rot: Math.max(0, u) * 1.9, ox: 900, oy: 520 }) }, 330);
  ic(W('rat race') + .3, 'wheelStand', 900, 520, 1, {}, 330);
  { const g = guy(900, 838, 1.25, { mood: 'tired', arms: [-40, -70, 50, 80] }); S(W('you\'re running'), g.ink.slice(0, -4), { speed: 2800 }); F(W('you\'re running'), g.shirt, LBLU, { dur: .2 });
    S(W('you\'re running') + .1, [], { frames: runFrames(900, 838, 1.25), anim: u => ({ frame: Math.floor(Math.max(0, u) * 8) }) }); }
  S(W('and sweating'), [...marks.sweat(990, 460, 1.5), ...marks.sweat(1030, 520, 1.2)], { col: BLU, w: 4 });
  S(W('spinning in the same spot'), [arc(1560, 620, 170, 170, -2.6, 2.2)], { col: GRY, w: 6 });
  S(W('on the wheel'), arrow(1560 + 170 * Math.cos(2.0), 620 + 170 * Math.sin(2.0), 1560 + 170 * Math.cos(2.2), 620 + 170 * Math.sin(2.2), 0, 30), { col: GRY, w: 6, gap: 0 });
  T(W('same spot'), 'same spot', 1560, 640, 46, { wt: 700, col: GRY, dur: .3 });

  // ================= LESSON 2 =================
  chapter(W('step two'), 2, 'MIND YOUR OWN BUSINESS');
  ic(W('he doesn\'t mean'), 'letter', 960, 760, 1.1); T(W('quit your job'), 'I QUIT', 960, 700, 44, { wt: 800 });
  S(W('right away'), cross(960, 760, 2.4), { col: RED, w: 8 });
  T(W('let\'s be clear'), 'not this!', 1240, 640, 56, { wt: 800, col: RED, rot: -.1 });
  pan(W('don\'t confuse your profession'));
  S(W('confuse your profession'), [rect(120, 170, 800, 780, 24)], { col: GRY, w: 5 }); T(W('your profession') + .3, 'PROFESSION', 520, 250, 62, { wt: 800, col: GRY });
  S(W('with your business'), [rect(1000, 170, 800, 780, 24)], { col: GRN, w: 6 }); T(W('with your business') + .2, 'YOUR BUSINESS', 1400, 250, 62, { wt: 800, col: GRN });
  ic(W('an accountant'), 'calc', 300, 420, .8); ic(W('a lawyer'), 'gavel', 500, 420, .7); ic(W('a software developer'), 'laptop', 720, 420, .65); ic(W('store manager'), 'bag2', 420, 610, .7);
  ic(W('you\'re growing'), 'tower', 700, 700, .5); T(W('someone else\'s'), 'BOSS INC.', 700, 900, 34, { wt: 800, col: GRY });
  S(W('someone else\'s') + .4, arrow(460, 700, 620, 700, 0, 22), { col: GRY, w: 5 });
  T(W('builds up'), 'ASSET COLUMN', 1400, 360, 54, { wt: 800, col: GRN });
  { const B = []; for (let i = 0; i < 4; i++) for (let j = 0; j < (4 - i); j++) { const x = 1400 + (j - (3 - i) / 2) * 150, y = 860 - i * 70; B.push(...I.brick().map(p => p.map(([a, b]) => [a + x, b + y]))); }
    F(W('builds up') + .5, [[1100, 890], [1700, 890], [1700, 830], [1625, 830], [1625, 760], [1550, 760], [1550, 690], [1475, 690], [1475, 620], [1325, 620], [1325, 690], [1250, 690], [1250, 760], [1175, 760], [1175, 830], [1100, 830]], LGRN, { dur: .4 });
    S(W('builds up') + .5, B, { col: GRN, w: 5, dur: 1.0 }); }

  pan(W('stocks dividends', -.9));

  const bricks = [['STOCKS', 'stocks'], ['DIVIDENDS', 'dividends'], ['RENTALS', 'rental income'], ['IP / ROYALTIES', 'intellectual property'], ['SYSTEMS', 'a system that runs']];
  bricks.forEach(([l, ph], i) => { const x = 960 + ((i % 3) - 1) * 340 + (i >= 3 ? 170 : 0), y = i >= 3 ? 640 : 790;
    S(W(ph), I.brick(300, 110).map(p => p.map(([a, b]) => [a + x, b + y])), { col: GRN, w: 6, gap: .02, dur: .3 }); F(W(ph) + .05, shapeRect(x - 146, y - 52, 292, 104, 6), LGRN, { dur: .12, gap: 0 });
    T(W(ph) + .1, l, x, y + 13, 34, { wt: 800, col: INK, gap: .01 }); });
  T(W('the logic here'), 'BRICK BY BRICK', 960, 140, 64, { wt: 800, col: GRN });
  ic(W('live off your paycheck'), 'envelope', 300, 380, .9); T(W('your paycheck') + .3, 'PAYCHECK', 300, 480, 36, { wt: 800 });
  S(W('put a brick'), arrow(380, 420, 820, 520, -.15), { col: GRN, w: 6 });
  S(W('every month'), I.brick(300, 110).map(p => p.map(([a, b]) => [a + 960, b + 490])), { col: GLD, w: 6, dur: .4 }); F(W('every month') + .1, shapeRect(960 - 146, 490 - 52, 292, 104, 6), LGLD, { dur: .15 }); T(W('every month') + .2, '+1 / month', 960, 504, 40, { wt: 800, col: GLD });

  pan(W('one day those bricks'));
  { const xs = [-1, 0, 1]; xs.forEach((c, i) => { S(W('one day those bricks') + i * .2, I.brick(260, 90).map(p => p.map(([a, b]) => [a + 520 + c * 270, b + 880])), { col: GRN, w: 5, dur: .2, gap: .01 }); });
    S(W('one day those bricks') + .7, I.brick(260, 90).map(p => p.map(([a, b]) => [a + 385, b + 785])).concat(I.brick(260, 90).map(p => p.map(([a, b]) => [a + 655, b + 785]))), { col: GRN, w: 5, dur: .3, gap: .01 }); }
  S(W('generate enough cash flow'), [...arrow(520, 720, 760, 420, -.2), ...arrow(600, 720, 1000, 520, -.1)], { col: GRN, w: 7 });
  T(W('cash flow'), '$ $ $', 880, 380, 70, { wt: 800, col: GRN });
  ic(W('you won\'t have to work'), 'hammock', 1420, 720, 1);
  { const g = guy(1420, 760, .9, { mood: 'happy', arms: [150, 170, 150, 170] }); S(W('work anymore'), g.ink, { speed: 3200 }); F(W('work anymore'), g.shirt, LBLU, { dur: .15 }); }
  T(W('working becomes a choice'), 'WORK = A CHOICE', 1420, 300, 66, { wt: 800, col: GRN });

  // ================= LESSON 3 =================
  chapter(W('step three'), 3, 'BUILD YOUR FINANCIAL IQ', 'making money isn\'t enough');
  pan(W('have you ever wondered'));
  ic(W('lottery winners'), 'ticket', 380, 420, 1.1); T(W('lottery winners') + .3, 'LOTTO', 360, 434, 40, { wt: 800, col: GLD });
  ic(W('pro athletes'), 'trophy', 380, 760, 1.1); 
  T(W('making millions'), '$ MILLIONS', 760, 600, 62, { wt: 800, col: GRN });
  S(W('end up broke'), arrow(1020, 590, 1320, 590, 0), { w: 7 });
  T(W('end up broke') + .3, 'BROKE', 1560, 610, 96, { wt: 800, col: RED });
  T(W('in a few years'), 'in a few years', 1560, 700, 40, { wt: 700, col: GRY });
  T(W('how much money you make'), 'make', 600, 930, 50, { wt: 700, col: GRY });
  T(W('how much you keep'), 'KEEP', 1060, 940, 72, { wt: 800, col: GRN });
  T(W('how you manage it'), '+ MANAGE', 1400, 940, 72, { wt: 800, col: GRN });

  pan(W('in school'));
  ic(W('in school'), 'board', 960, 520, 1.5); fill(W('in school') + .3, 'boardShape', 960, 520, 1.5, '#2E4B3F', { dur: .6 });
  T(W('math history'), 'MATH ✓', 640, 360, 56, { wt: 800, col: '#FFFFFF' });
  T(W('history and physics'), 'HISTORY ✓', 640, 460, 56, { wt: 800, col: '#FFFFFF' });
  T(W('and physics'), 'PHYSICS ✓', 640, 560, 56, { wt: 800, col: '#FFFFFF' });
  T(W('read an income statement'), 'income statement?', 1250, 360, 46, { wt: 700, col: '#FFD9A0' });
  T(W('inflation quietly'), 'inflation?', 1250, 460, 46, { wt: 700, col: '#FFD9A0' });
  T(W('how taxes actually work'), 'taxes?', 1250, 560, 46, { wt: 700, col: '#FFD9A0' });
  T(W('taxes actually work') + 1, 'nobody taught us money', 960, 1000, 54, { wt: 800, col: RED });

  pan(W('kiyosaki points out'));
  T(W('harsh reality'), 'WHO PAYS TAX FIRST?', 960, 120, 66, { wt: 800 });
  const row = (y, labels, cols, phs) => labels.forEach((l, i) => { const x = 520 + i * 470; S(W(phs[i]), [rect(x - 170, y - 70, 340, 140, 22)], { col: cols[i], w: 6, gap: .02 }); F(W(phs[i]) + .1, shapeRect(x - 166, y - 66, 332, 132, 20), cols[i] === RED ? LRED : cols[i] === GRN ? LGRN : LBLU, { dur: .15, gap: 0 });
    T(W(phs[i]) + .15, l, x, y + 14, l.length > 8 ? 34 : 46, { wt: 800, gap: .01 }); if (i) S(W(phs[i]) - .2, arrow(x - 300, y, x - 180, y, 0, 22), { w: 6, gap: .01 }); });
  T(W('an average employee'), 'EMPLOYEE', 200, 300, 40, { wt: 800, col: GRY });
  row(380, ['EARN', 'TAX', 'SPEND'], [BLU, RED, GRY], ['gets paid first', 'government takes its cut', 'tries to get by']);
  T(W('financially literate people'), 'BUSINESS OWNER', 230, 680, 40, { wt: 800, col: GRY });
  row(760, ['EARN', 'SPEND + INVEST', 'TAX'], [BLU, GRN, RED], ['earn first', 'spend and invest', 'pay taxes last']);
  ic(W('the system rewards'), 'rulebook', 1760, 560, .7); T(W('know the rules'), 'RULES', 1760, 560, 30, { wt: 800, col: BLU });

  pan(W('obviously we\'re not'));
  ic(W('breaking the law'), 'gavel', 380, 420, 1.1); S(W('breaking the law') + .6, cross(380, 420, 2.2), { col: RED, w: 8 });
  ic(W('how the game is played'), 'pawn', 380, 820, 1.2); T(W('game is played') + .2, 'learn the game', 380, 980, 44, { wt: 700, col: GRN });
  const four = [['calc', 'ACCOUNTING', 'accounting'], ['chartUp', 'INVESTING', 'investing'], ['brain', 'MARKET PSYCHOLOGY', 'market psychology'], ['scales', 'BASIC LAW', 'and basic law']];
  four.forEach(([n, l, ph], i) => { const x = 900 + (i % 2) * 560, y = 360 + Math.floor(i / 2) * 400; ic(W(ph), n, x, y, n === 'chartUp' ? .8 : .9, { gap: .02 }); T(W(ph) + .2, l, x, y + 160, 42, { wt: 800, col: BLU, gap: .01 }); });

  pan(W('if you don\'t build your skills'));
  T(W('salary triples'), 'SALARY ×3', 520, 220, 72, { wt: 800, col: GRN });
  ic(W('salary triples') + .4, 'bucket', 520, 600, 1.6); fill(W('salary triples') + .7, 'bucketShape', 520, 600, 1.6, LGLD, { dur: .3 });
  S(W('exact same financial squeeze'), [circ(420, 740, 14), circ(620, 720, 14), circ(520, 790, 14)], { col: RED, w: 6 });
  S(W('a few years down the road'), [...marks.sweat(416, 776, 2), ...marks.sweat(616, 756, 2), ...marks.sweat(516, 826, 2)], { col: GRN, w: 5 });
  T(W('without financial intelligence'), 'no financial IQ =', 1340, 380, 58, { wt: 800 });
  S(W('comes in fast'), arrow(1060, 520, 1300, 640, 0), { col: GRN, w: 7 }); T(W('comes in fast') + .2, 'IN fast', 1150, 690, 48, { wt: 800, col: GRN });
  S(W('goes out just as fast'), arrow(1400, 640, 1680, 520, 0), { col: RED, w: 7 }); T(W('goes out') + .2, 'OUT fast', 1620, 690, 48, { wt: 800, col: RED });

  // ================= LESSON 4 =================
  chapter(W('step four'), 4, 'WORK TO LEARN', 'not for money');
  pan(W('most people spend their lives'));
  T(W('two big emotions'), 'TWO STRINGS', 960, 110, 66, { wt: 800 });
  ic(W('the fear of running out'), 'ghost', 460, 400, 1.2); fill(W('fear of running out') + .3, 'ghostShape', 460, 400, 1.2, LGRY, { dur: .3 }); T(W('running out of money'), 'FEAR', 460, 610, 60, { wt: 800, col: BLU });
  T(W('urge to want more'), '$  $', 1460, 400, 120, { wt: 800, col: GLD }); S(W('want more') + .2, [circ(1460, 360, 150)], { col: GLD, w: 6 }); T(W('basically greed'), 'GREED', 1460, 610, 60, { wt: 800, col: GLD });
  man(W('the reason you drag'), 960, 960, 1.05, { mood: 'tired', arms: [70, 120, 70, 120] });
  S(W('drag yourself out of bed'), [[[460, 520], [880, 760]], [[1460, 520], [1040, 760]]], { col: GRY, w: 3 });
  ic(W('when the alarm goes off'), 'alarm', 220, 800, .8, { anim: u => u > 0 && u < 1.4 ? { dx: Math.sin(u * 70) * 5 * (1 - u / 1.4), ox: 220, oy: 800 } : null });
  T(W('fear of being broke'), 'fear of being broke', 420, 1010, 38, { wt: 700, col: BLU });
  ic(W('wanting to buy something new'), 'bag', 1700, 800, .8); fill(W('something new') + .4, 'bagShape', 1700, 800, .8, LGLD, { dur: .2 });
  T(W('little extra cash'), 'new stuff now!', 1550, 1010, 38, { wt: 700, col: GLD });
  S(W('tied to a paycheck'), I.chain(5, 34, 0).map(p => p.map(([x, y]) => [x + 1050, y + 920])), { w: 4 }); ic(W('for life'), 'envelope', 1300, 920, .6);

  pan(W('rich dad\'s advice'));
  T(W('goes against the grain'), 'don\'t work for money', 960, 300, 72, { wt: 700, col: GRY });
  S(W('don\'t work for money') + .6, [[[580, 278], [1340, 290]]], { col: RED, w: 8 });
  T(W('work to learn'), 'WORK TO LEARN', 960, 470, 110, { wt: 800, col: GRN });
  S(W('work to learn') + .9, under(590, 500, 740, 7), { col: GRN, w: 7 });
  S(W('when picking a job'), [rect(260, 620, 560, 330, 20)], { w: 6 }); T(W('how much do they pay'), '"How much do they pay?"', 540, 800, 40, { wt: 700, col: GRY });
  S(W('how much do they pay') + 1.2, cross(540, 790, 2.2), { col: RED, w: 7 });
  S(W('ask what skills'), [rect(1100, 620, 560, 330, 20)], { col: GRN, w: 7 }); T(W('what skills am i'), '"What skills will I gain?"', 1380, 800, 40, { wt: 800, col: GRN });
  S(W('pick up here'), check(1640, 660, 1.2), { col: GRN, w: 8 });

  pan(W('there are millions'));
  [0, 1, 2].forEach(i => { const x = 560 + i * 400; const g = guy(x, 900, 1, { mood: 'sad', arms: [40, 60, 40, 60] }); S(W('super talented') + i * .25, g.ink, { speed: 4200, gap: .02 }); F(W('super talented'), g.shirt, LGRY, { dur: .08, gap: 0 }); });
  S(W('smart people'), [...[560, 960, 1360].flatMap(x => tf(I.bulb(), x, 420, .55))], { col: GLD, w: 5 });
  T(W('still broke'), 'STILL BROKE', 960, 180, 80, { wt: 800, col: RED });
  T(W('just one thing'), 'one skill', 960, 1010, 46, { wt: 700, col: GRY });
  ic(W('how to sell'), 'megaphone', 1700, 560, 1); S(W('market the value') + .5, cross(1700, 560, 1.8), { col: RED, w: 7 });
  T(W('the value they create'), 'can\'t sell it', 1700, 740, 40, { wt: 700, col: RED });

  pan(W('according to kiyosaki skills'));
  T(W('according to kiyosaki skills'), 'SKILLS THAT OPEN DOORS', 960, 180, 64, { wt: 800, col: GRN });
  const sk = [['SALES', 'sales'], ['COMMUNICATION', 'communication'], ['PERSUASION', 'persuasion'], ['PEOPLE MGMT', 'people management']];
  sk.forEach(([l, ph], i) => { const x = 300 + i * 340; ic(W(ph), 'doorOpen', x, 560, 1.1, { gap: .02 }); F(W(ph) + .1, shapeRect(x - 77, 560 - 143, 154, 286, 4), LGLD, { dur: .12, gap: 0 }); T(W(ph) + .15, l, x, 780, 38, { wt: 800, col: GRN, gap: .01 }); });
  ic(W('than a college degree'), 'diploma', 1680, 560, 1.1); T(W('college degree') + .3, 'degree', 1680, 700, 40, { wt: 700, col: GRY });

  pan(W('if you work today'));
  man(W('learn the skills'), 420, 900, 1.1, { mood: 'grin', arms: [12, 8, 70, 120], shirt: LGLD });
  ic(W('build your own system'), 'gear', 760, 600, 1, { anim: u => ({ rot: Math.max(0, u) * .9, ox: 760, oy: 600 }) });
  ic(W('own system tomorrow'), 'gear', 900, 480, .65, { anim: u => ({ rot: -Math.max(0, u) * 1.4, ox: 900, oy: 480 }) });
  [0, 1, 2].forEach(i => { const x0 = 1300 + i * 200, y0 = 640 + (i % 2) * 70; const run = u => u > 0 ? { dx: -Math.min(u, 3) * 60, dy: Math.abs(Math.sin(u * 9)) * -12, ox: x0, oy: y0 } : null;
    S(W('money will eventually') + i * .2, tf(I.money(), x0, y0, .7), { col: GRN, w: 5, gap: .01, anim: run }); S(W('start chasing you') + i * .1, tf(I.legs(), x0, y0, .7), { w: 5, gap: .01, anim: run }); });
  T(W('start chasing you'), 'money chases YOU', 1450, 300, 62, { wt: 800, col: GRN });

  // ================= OUTRO =================
  erase(W('let\'s go back', -.6), true);
  T(W('question we asked'), 'SO… WHAT IS IT?', 960, 150, 72, { wt: 800 });
  ic(W('rich dad poor dad really'), 'book', 960, 560, 1.1); F(W('rich dad poor dad really') + .3, tf([I.bookShape()], 960, 560, 1.1)[0], LGLD, { dur: .3 });
  ic(W('ultimate blueprint'), 'scroll', 440, 560, 1.4); T(W('for getting rich'), 'BLUEPRINT', 440, 760, 54, { wt: 800, col: BLU });
  ic(W('well packaged pipe dream'), 'cloud', 1480, 560, 1.2); T(W('pipe dream'), 'PIPE DREAM', 1480, 760, 54, { wt: 800, col: RED });
  T(W('you be the judge'), 'YOU BE THE JUDGE', 960, 920, 76, { wt: 800, col: GRN });
  ic(W('the judge') + .3, 'gavel', 1530, 940, .7);
  // ================= END CARD =================
  pan(W('judge', 1.0));
  T(W('judge', 1.4), 'blueprint or pipe dream?', 960, 220, 62, { wt: 700 });
  T(W('judge', 2.1), 'tell me in the comments ↓', 960, 300, 46, { wt: 600, col: GRY });
  S(W('judge', 2.6), [rect(700, 470, 520, 160, 70)], { col: RED, w: 7 }); F(W('judge', 2.8), shapeRect(700, 470, 520, 160, 70), RED, { dur: .4 });
  T(W('judge', 3.1), 'SUBSCRIBE', 960, 572, 66, { wt: 800, col: '#FFFFFF', dur: .35 });
  man(W('judge', 1.2), 420, 900, 1.1, { mood: 'grin', arms: [12, 8, 160, 140] });
  ic(W('judge', 3.6), 'bell', 1360, 560, 1.2, { anim: u => u > 0 && u < 2 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2), ox: 1360, oy: 490 } : null });
}
export const END = O + 169.6 + 5.2;
