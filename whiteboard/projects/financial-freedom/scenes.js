import { board, S, F, T, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, strike, marks, guy, runFrames, I } from '../../lib.js';

const O = 111.7; const B = t => t + O; // second recording starts here
let px = 0;
const pan = t => board([px += 2100, 0], 'pan', t);
const erase = (t, chapter) => board([px, 0], 'erase', t, { chapter });
const ic = (at, name, x, y, s = 1, o = {}, ...args) => S(at, tf(I[name](...args), x, y, s, o.r || 0), o);
function man(at, x, y, s, o = {}) {
  const g = guy(x, y, s, o);
  S(at, g.ink, { speed: 2200, name: 'guy', ...o.so });
  F(at, g.shirt, o.shirt || LBLU, { dur: .3 });
  F(at, g.tie, RED, { g: 12, dur: .15 });
  return g;
}
function strip(at, n) { // progress trail across the top of chapter boards
  const xs = [690, 825, 960, 1095, 1230], y = 92;
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  const grey = [...xs.slice(1).map((x, i) => [[xs[i] + 30, y], [x - 30, y]]), ...todo.map(x => circ(x, y, 26))];
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, grey, { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col: RED, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), LRED, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col: RED, dur: .12, gap: .01 });
}
function chapter(t, n, title, sub) {
  erase(t - 1.95, true);
  strip(t - 1.0, n);
  T(t, 'STEP ' + n, 960, 250, 64, { wt: 800, col: RED, dur: .4 });
  T(t + .4, title, 960, 372, 96, { wt: 800 });
  if (sub) T(t + .8, sub, 960, 450, 44, { wt: 500, col: GRY });
}

export function build() {
  // ============ HOOK ============
  board([0, 0], 'start', 0);
  T(.25, '90,000', 960, 250, 190, { wt: 800, col: RED, dur: 1.2 });
  T(2.25, 'HOURS', 960, 350, 80, { wt: 700, dur: .5 });
  S(2.9, under(790, 375, 340, 6), { col: RED, w: 6 });
  // the worker at a desk he hates
  ic(3.3, 'desk', 420, 820, 1.1);
  S(3.5, [[[120, 990], [120, 830], [150, 830]], [[100, 900], [210, 900], [210, 990]]], {});
  man(3.6, 190, 940, 1.05, { mood: 'tired', arms: [40, 80, 60, 95], sit: true });
  ic(4.25, 'cloud', 200, 520, .85, {});
  S(4.6, tf(I.bolt(), 200, 570, .85), { col: GLD, w: 6 });
  T(4.9, 'job they hate', 470, 1010, 40, { wt: 700, col: GRY });
  // alarm, bills, weekend countdown
  ic(6.6, 'alarm', 860, 800, .9, { anim: u => u > 0 && u < 1.4 ? { dx: Math.sin(u * 70) * 5 * (1 - u / 1.4), ox: 860, oy: 800 } : null });
  S(7.4, marks.shake(860, 812, 92), { col: RED, w: 5 });
  ic(7.8, 'receipt', 1230, 790, 1);
  T(8.4, '$$$ − $$ = ?', 1230, 960, 44, { col: RED, wt: 700 });
  ic(9.4, 'calendar', 1620, 790, 1);
  S(9.75, [...cross(1572, 810, .3), ...cross(1620, 810, .3), ...cross(1668, 810, .3), ...cross(1572, 856, .3)], { w: 5, speed: 3000 });
  S(10.2, loop(1650, 856, 46, 30), { col: GRN, w: 6 });
  T(10.3, 'SAT', 1650, 866, 26, { col: GRN, wt: 800, dur: .2 });

  pan(10.9);
  ic(11.6, 'wheel', 820, 520, 1, { anim: u => ({ rot: Math.max(0, u) * 1.7, ox: 820, oy: 520 }) }, 310);
  ic(11.8, 'wheelStand', 820, 520, 1, {}, 310);
  { const g = guy(820, 822, 1.2, { mood: 'tired', arms: [-40, -70, 50, 80] }); S(12.5, g.ink.slice(0, -4), { speed: 2600 }); F(12.5, g.shirt, LBLU, { dur: .25 });
    S(12.6, [], { frames: runFrames(820, 822, 1.2), anim: u => ({ frame: Math.floor(Math.max(0, u) * 7) }) }); }
  S(12.8, marks.sweat(910, 470, 1.4), { col: BLU, w: 4 });
  T(13.6, 'MODERN LIFE', 820, 990, 60, { wt: 800 });
  ic(14.7, 'clap', 1520, 380, 1.15);
  T(15.15, 'HORROR', 1520, 425, 52, { wt: 800, col: RED });
  S(15.8, marks.bang(1700, 170, 1.4), { col: RED, w: 6 });

  // ============ 9 OUT OF 10 ============
  pan(16.4);
  for (let i = 0; i < 10; i++) {
    const x = 330 + i * 140, g = guy(x, 760, .62, { mood: i < 9 ? 'sad' : 'happy', arms: [10, 6, 10, 6] });
    S(17.2 + i * .1, g.ink, { speed: 6500, gap: .01 }); F(17.2, g.shirt, i < 9 ? LGRY : LGRN, { dur: .08, gap: 0 });
  }
  S(19.2, [[[285, 800], [285, 830], [1435, 830], [1435, 800]]], { col: RED, w: 6 });
  T(19.5, '9 out of 10', 860, 920, 86, { wt: 800, col: RED });
  ic(20.1, 'globe', 960, 260, 1, {}, 110);

  // ============ MANAGE > MAKE ============
  pan(21.0);
  T(21.3, 'FINANCIAL FREEDOM', 960, 150, 84, { wt: 800 });
  S(22.3, [[[960, 860], [960, 330]], [[820, 880], [960, 860], [1100, 880], [820, 880]], circ(960, 320, 14)], { w: 7 });
  S(22.7, [[[600, 430], [1320, 250]]], { w: 8 }); // tilted beam: left side heavy
  S(23.2, [[[600, 430], [500, 620]], [[600, 430], [700, 620]], arc(600, 620, 130, 50, 0, Math.PI)], { w: 5 });
  F(23.5, arc(600, 620, 130, 50, 0, Math.PI), LGRN, { dur: .3 });
  T(23.6, 'HOW YOU', 600, 760, 58, { wt: 800, col: GRN });
  T(23.9, 'MANAGE IT', 600, 826, 58, { wt: 800, col: GRN });
  S(24.4, [[[1320, 250], [1220, 440]], [[1320, 250], [1420, 440]], arc(1320, 440, 130, 50, 0, Math.PI)], { w: 5 });
  T(24.8, 'HOW MUCH', 1320, 580, 50, { wt: 700, col: GRY });
  T(25.1, 'YOU MAKE', 1320, 640, 50, { wt: 700, col: GRY });

  // ============ 10K vs 13K ============
  pan(25.8);
  S(26.4, [[[260, 900], [1060, 900]]], { w: 6 });
  S(27.1, [rect(330, 470, 240, 430, 6)], { col: GRN, w: 6 }); F(27.3, shapeRect(330, 470, 240, 430, 6), LGRN);
  T(27.5, '$10,000', 450, 440, 60, { wt: 800, col: GRN });
  T(28.0, 'INCOME', 450, 960, 40, { wt: 700 });
  S(29.0, [rect(720, 340, 240, 560, 6)], { col: RED, w: 6 }); F(29.2, shapeRect(720, 340, 240, 560, 6), LRED);
  T(29.9, '$13,000', 840, 310, 60, { wt: 800, col: RED });
  T(30.2, 'BILLS', 840, 960, 40, { wt: 700 });
  S(30.6, [[[600, 470], [600, 340]], [[580, 470], [620, 470]], [[580, 340], [620, 340]]], { col: RED, w: 5 });
  T(30.8, '−$3,000 / mo', 600, 200, 54, { wt: 800, col: RED });
  ic(32.2, 'mountain', 1520, 640, 1.05);
  F(32.9, tf([[[-260, 120], [-130, -40], [-70, 20], [10, -140], [90, -30], [140, -80], [260, 120]]], 1520, 640, 1.05)[0], LGRY, { dur: .3 });
  T(33.2, 'FREEDOM', 1610, 380, 36, { wt: 800, col: GRN, dur: .3 });
  { const g = guy(1240, 900, .32, { mood: 'sad' }); S(34.0, g.ink, { speed: 5000 }); }
  S(34.3, arrow(1290, 830, 1500, 470, -.15), { col: RED, w: 5, dash: [14, 12] });
  T(34.7, 'FAR', 1460, 700, 50, { wt: 800, col: RED });
  S(36.6, arrow(840, 250, 840, 470, 0, 34), { col: INK, w: 8 });
  T(36.9, 'REIN IT IN', 840, 560, 46, { wt: 800, col: INK, dur: .35 });

  // ============ WHAT FREEDOM IS NOT ============
  pan(37.6);
  T(38.1, 'FREEDOM DOESN\'T MEAN…', 960, 160, 70, { wt: 800 });
  ic(39.7, 'yacht', 560, 560, 1.15);
  T(40.2, 'endless luxury', 560, 760, 48, { wt: 600 });
  S(40.6, cross(560, 520, 3.2), { col: RED, w: 9 });
  man(41.0, 1360, 760, 1.05, { mood: 'happy', arms: [150, 160, 150, 160], shirt: LGLD });
  T(41.5, 'never working', 1360, 860, 48, { wt: 600 });
  S(41.9, cross(1360, 600, 3.2), { col: RED, w: 9 });

  // ============ WHAT IT IS ============
  pan(42.5);
  T(42.8, 'IT MEANS…', 960, 140, 64, { wt: 800, col: GRN });
  ic(43.2, 'tree', 460, 600, 1.45);
  F(43.8, tf([I.treeShape()], 460, 600, 1.45)[0], LGRN, { dur: .45 });
  T(44.3, '$', 400, 470, 60, { wt: 800, col: GRN, dur: .1 }); T(44.4, '$', 520, 430, 60, { wt: 800, col: GRN, dur: .1 }); T(44.5, '$', 470, 560, 60, { wt: 800, col: GRN, dur: .1 });
  T(44.7, 'your money works', 460, 860, 46, { wt: 700 });
  S(45.3, [...arrow(680, 520, 1120, 320, -.12), ...arrow(690, 600, 1120, 600, 0), ...arrow(680, 680, 1120, 880, .12)], { col: GRN, w: 6 });
  ic(46.3, 'house', 1300, 300, .95); F(46.5, tf([I.houseShape()], 1300, 300, .95)[0], LGLD, { dur: .3 });
  ic(46.6, 'plate', 1300, 600, .95);
  ic(47.0, 'receipt', 1300, 880, .7);
  T(47.3, 'COVERED', 1620, 620, 52, { wt: 800, col: GRN, rot: -.1 });
  S(47.7, loop(1620, 604, 150, 54), { col: GRN, w: 6 });

  // ============ STEP 1 ============
  chapter(48.9, 1, 'TAKE A SNAPSHOT');
  ic(50.6, 'camera', 960, 700, 1.4); F(51.3, tf([circ(0, 10, 46)], 960, 700, 1.4)[0], LBLU, { dur: .3 });
  S(51.6, marks.burst(1080, 560, 30, 5), { col: GLD, w: 6 });
  pan(52.0);
  ic(52.4, 'pin', 400, 640, 1.3); F(52.7, tf([I.pinShape()], 400, 640, 1.3)[0], LRED, { dur: .3 });
  T(53.0, 'YOU ARE HERE', 400, 800, 54, { wt: 800, col: RED });
  S(53.6, [[[480, 600], [700, 480], [900, 640], [1120, 460], [1340, 560], [1460, 420]]], { dash: [16, 16], w: 6 });
  ic(54.3, 'flag', 1520, 450, 1.3);
  T(54.6, 'WHERE YOU\'RE GOING', 1480, 610, 40, { wt: 700, col: GRN });
  T(55.2, 'see it first', 960, 220, 64, { wt: 700, col: BLU });
  pan(56.4);
  man(56.8, 360, 880, 1.15, { mood: 'happy', arms: [12, 8, 70, 120] });
  T(57.6, 'LIST EVERY DOLLAR', 960, 150, 70, { wt: 800 });
  ic(60.6, 'notebook', 980, 590, 1.45);
  T(61.4, 'IN', 870, 470, 52, { wt: 800, col: GRN }); T(62.0, 'OUT', 1090, 470, 52, { wt: 800, col: RED });
  S(62.4, [[[820, 540], [940, 540]], [[830, 610], [920, 610]], [[1010, 540], [1150, 540]], [[1020, 610], [1130, 610]], [[1010, 680], [1140, 680]], [[1020, 750], [1110, 750]]], { w: 5, speed: 3600 });
  ic(64.0, 'calendar', 1620, 560, 1.05);
  T(64.4, '3', 1620, 640, 110, { wt: 800, col: RED, dur: .3 });
  T(64.8, 'MONTHS', 1620, 720, 40, { wt: 800 });
  pan(65.3);
  ic(65.7, 'bucket', 960, 500, 1.6); F(66.1, tf([I.bucketShape()], 960, 500, 1.6)[0], LGLD, { dur: .4 });
  T(66.6, '$', 960, 520, 120, { wt: 800, col: GRN, dur: .2 });
  T(67.1, 'where does it go?', 960, 140, 56, { wt: 700 });
  ic(69.1, 'phone', 360, 520, 1); T(69.6, '$9.99/mo', 360, 690, 42, { wt: 700, col: RED });
  S(69.8, arrow(460, 540, 790, 600, -.1, 22), { col: RED, w: 5 });
  ic(70.3, 'cup', 1560, 420, 1); F(70.6, tf([I.cupShape()], 1560, 420, 1)[0], LRED, { g: 16, dur: .2 });
  S(70.9, arrow(1460, 440, 1150, 520, .1, 22), { col: RED, w: 5 });
  ic(71.3, 'bag', 1560, 800, 1); F(71.6, tf([I.bagShape()], 1560, 800, 1)[0], LBLU, { dur: .25 });
  S(71.8, arrow(1450, 790, 1150, 740, -.1, 22), { col: RED, w: 5 });
  S(72.2, [circ(820, 640, 14), circ(1100, 600, 14), circ(1000, 760, 14)], { col: RED, w: 6 });
  S(72.6, [...marks.sweat(816, 676, 2), ...marks.sweat(1104, 636, 2), ...marks.sweat(1000, 796, 2), ...marks.sweat(1000, 870, 1.6)], { col: GRN, w: 5 }); T(72.9, '$', 760, 760, 44, { wt: 800, col: GRN, dur: .1 }); T(73.0, '$', 1160, 720, 44, { wt: 800, col: GRN, dur: .1 });
  T(73.4, 'HUGE HOLES', 960, 980, 64, { wt: 800, col: RED });
  pan(74.2);
  T(76.4, 'NET WORTH', 520, 320, 78, { wt: 800, col: BLU });
  T(76.9, 'what you own − what you owe', 520, 410, 40, { wt: 600 });
  S(77.0, [rect(150, 220, 740, 240, 20)], { col: BLU, w: 5 });
  T(77.6, 'SAVINGS RATE', 1400, 320, 78, { wt: 800, col: GRN });
  T(78.2, 'saved ÷ income', 1400, 410, 40, { wt: 600 });
  S(78.5, [rect(1030, 220, 740, 240, 20)], { col: GRN, w: 5 });
  ic(78.9, 'glass', 960, 780, 1.4);
  T(79.4, 'plain sight', 1250, 800, 44, { wt: 700, col: GRY });

  // ============ STEP 2 ============
  chapter(80.3, 2, 'DITCH THE BAD DEBT');
  { const g = man(81.6, 760, 960, .95, { mood: 'sad', arms: [12, 8, 12, 8] });
    S(82.4, I.chain(6, 30, 6).map(p => p.map(([x, y]) => [x + 790, y + 950])), { w: 4 });
    S(82.6, tf(I.ball(), 1010, 930, .8), { w: 6 }); F(82.8, circ(1010, 930, 56), LGRY, { dur: .3 });
    T(83.0, 'DEBT', 1010, 945, 36, { wt: 800, col: RED, dur: .2 }); }
  pan(83.1);
  ic(83.4, 'doc', 330, 500, 1.1); T(83.9, 'LOAN', 330, 470, 40, { wt: 800, col: RED, dur: .2 });
  T(84.0, '24% APR', 330, 690, 40, { wt: 800, col: RED });
  ic(84.4, 'card', 330, 880, .85); F(84.7, tf([I.cardShape()], 330, 880, .85)[0], LRED, { dur: .3 });
  S(85.3, arrow(520, 700, 860, 600, -.15), { w: 7 });
  T(85.6, 'mortgaging your future', 700, 520, 38, { wt: 600, col: GRY });
  ['2027', '2028', '2029'].forEach((y, i) => { ic(86.5 + i * .3, 'envelope', 1070 + i * 270, 600, .95, { gap: .02 }); T(86.6 + i * .3, y, 1070 + i * 270, 710, 40, { wt: 700, dur: .2, gap: .02 }); });
  S(87.4, [[[960, 520], [1820, 690]]], { col: RED, w: 8 });
  T(87.7, 'ALREADY SPENT', 1340, 450, 56, { wt: 800, col: RED });
  pan(88.0);
  T(89.5, '1. kill the debt', 560, 220, 70, { wt: 800, col: RED });
  T(90.1, '2. then invest', 1380, 220, 70, { wt: 800, col: GRN });
  { const g = guy(820, 960, 1, { mood: 'grin', arms: [150, 170, 150, 170] }); S(91.0, g.ink, { speed: 2600 }); F(91.0, g.shirt, LBLU, { dur: .25 }); F(91, g.tie, RED, { g: 12, dur: .12 }); }
  S(91.5, [...I.chain(3, 30, 6).map(p => p.map(([x, y]) => [x + 850, y + 950])), ...I.chain(2, 30, 6).map(p => p.map(([x, y]) => [x + 1000, y + 974]))], { w: 4 });
  ic(91.9, 'scissors', 960, 940, .7, { col: RED });
  T(92.4, 'FREE!', 1160, 760, 70, { wt: 800, col: GRN, rot: -.08 });
  pan(93.2);
  T(93.6, 'EMERGENCY FUND', 960, 150, 74, { wt: 800, col: BLU });
  S(94.3, [0, 1, 2, 3, 4, 5].flatMap(i => tf(I.jar(), 460 + i * 200, 560, 1)), { dur: 1.1 });
  for (let i = 0; i < 6; i++) F(95.5 + i * .12, shapeRect(460 + i * 200 - 56, 530, 112, 118, 4), LGRN, { dur: .09, gap: .01 });
  T(96.7, '6 MONTHS', 960, 790, 90, { wt: 800 });
  T(97.6, 'of living expenses', 960, 860, 44, { wt: 600, col: GRY });
  S(99.2, under(760, 820, 400, 7), { col: RED, w: 7 });
  T(99.4, 'HUGE', 1450, 780, 56, { wt: 800, col: RED, rot: -.12 });
  pan(100.8);
  { const xs = [[280, 560], [460, 660], [620, 540]]; xs.forEach(([x, y], i) => { S(101.4 + i * .2, [ell(x, y, 95, 30)], { w: 6, gap: .02 }); F(101.4, ell(x, y, 95, 30), LGLD, { g: 14, dur: .1, gap: 0 }); }); }
  T(101.8, 'every dime?', 450, 440, 54, { wt: 700 });
  S(102.3, arrow(700, 580, 1100, 580, 0), { w: 7 });
  ic(102.8, 'chartUp', 1360, 560, 1.1);
  T(103.3, '100% invested', 1360, 780, 50, { wt: 800, col: RED });
  S(103.7, cross(1360, 560, 2.8), { col: RED, w: 8 });
  pan(104.0);
  ic(104.2, 'cloud', 1500, 230, 1.3); F(104.5, tf([I.cloudShape()], 1500, 230, 1.3)[0], LGRY, { dur: .3 });
  S(104.7, tf(I.bolt(), 1460, 320, 1.1), { col: GLD, w: 6 });
  ic(105.9, 'hospital', 330, 760, 1.15); S(106.3, tf([[[-14, -60], [14, -60], [14, -32], [42, -32], [42, -4], [14, -4], [14, 24], [-14, 24], [-14, -4], [-42, -4], [-42, -32], [-14, -32], [-14, -60]]], 330, 760, 1.15), { col: RED, w: 6 });
  ic(107.1, 'bill', 1600, 760, 1, { anim: u => u > 0 ? { dy: -Math.min(u, 2) * 60, dx: Math.sin(u * 3) * 14, ox: 1600, oy: 760 } : null });
  S(107.4, tf(I.wings(), 1600, 760, 1), { w: 5, anim: u => u > 0 ? { dy: -Math.min(u + .3, 2) * 60, dx: Math.sin((u + .3) * 3) * 14, ox: 1600, oy: 760 } : null });
  ic(108.1, 'umbrella', 960, 620, 1.05); F(108.6, tf([I.umbShape()], 960, 620, 1.05)[0], LRED, { dur: .35 });
  { const g = guy(960, 990, .95, { mood: 'happy', arms: [12, 8, 40, 150] }); S(108.9, g.ink, { speed: 3000 }); F(108.9, g.shirt, LBLU, { dur: .2 }); }
  T(109.4, 'EMERGENCY FUND', 960, 300, 54, { wt: 800, col: BLU, dur: .45 });
  S(110.0, [[[700, 360], [680, 410]], [[1220, 360], [1200, 410]], [[640, 470], [620, 520]], [[1290, 470], [1270, 520]]], { col: BLU, w: 4, speed: 3000 });

  // ============ STEP 3 ============
  chapter(B(0.1), 3, 'BOOST SAVINGS + INCOME');
  ic(B(4.6), 'gauge', 960, 830, 1.5);
  S(B(5.4), [[[960, 830], [960 - 120, 830 - 120]]], { col: RED, w: 9, anim: u => ({ rot: clamp(u / 1.6) * ease(clamp(u / 1.6)) * 2.2, ox: 960, oy: 830 }) });
  T(B(6.3), 'FASTER', 1300, 700, 54, { wt: 800, col: RED });
  pan(B(8.2));
  T(B(8.5), 'CUT', 480, 160, 70, { wt: 800, col: GRY });
  S(B(8.9), [rect(380, 460, 200, 460, 6)], { w: 6 }); F(B(9.1), shapeRect(380, 460, 200, 460, 6), LRED);
  ic(B(9.6), 'scissors', 480, 560, 1, { col: INK });
  S(B(11.0), [[[300, 380], [660, 380]]], { col: RED, w: 7, dash: [22, 14] });
  T(B(11.3), 'LIMIT', 480, 340, 52, { wt: 800, col: RED });
  T(B(13.7), 'EARN', 1440, 160, 70, { wt: 800, col: GRN });
  S(B(14.0), [rect(1340, 620, 200, 300, 6)], { col: GRN, w: 6 }); F(B(14.2), shapeRect(1340, 620, 200, 300, 6), LGRN);
  S(B(14.5), arrow(1440, 600, 1440, 220, 0, 36), { col: GRN, w: 9 });
  T(B(14.8), 'NO CAP', 1700, 420, 58, { wt: 800, col: GRN, rot: -.1 });
  pan(B(16.3));
  T(B(16.7), 'two directions', 960, 130, 62, { wt: 700 });
  S(B(17.5), [[[260, 920], [260, 260]], [[260, 920], [1100, 920]]], { w: 6 });
  S(B(19.6), [[[280, 860], [500, 780], [720, 660], [900, 520], [1080, 360]]], { col: GRN, w: 8 });
  T(B(20.3), 'income', 1150, 340, 40, { wt: 800, col: GRN, al: 'l' });
  S(B(21.2), [[[280, 900], [500, 835], [720, 735], [900, 610], [1080, 470]]], { col: RED, w: 8 });
  T(B(21.6), 'lifestyle', 1150, 490, 40, { wt: 800, col: RED, al: 'l' });
  T(B(23.4), 'LIFESTYLE', 1560, 640, 56, { wt: 800, col: RED, rot: -.08 });
  T(B(24.3), 'INFLATION', 1560, 710, 56, { wt: 800, col: RED, rot: -.08 });
  S(B(25.4), [rect(1340, 560, 450, 190, 14)], { col: RED, w: 6 });
  pan(B(26.2));
  { const g = man(B(26.6), 300, 860, 1.05, { mood: 'happy', arms: [12, 8, 150, 170] }); }
  ic(B(28.2), 'bulb', 300, 330, .9); F(B(28.6), tf([[...arc(0, -30, 56, 56, Math.PI * .78, Math.PI * 2.22), [20, 46], [-20, 46]]], 300, 330, .9)[0], LGLD, { dur: .25 });
  T(B(28.6), 'skills', 300, 230, 40, { wt: 700, col: GRY });
  S(B(29.4), [...arrow(420, 400, 760, 300, -.1), ...arrow(420, 470, 760, 520, 0), ...arrow(420, 540, 760, 760, .1)], { w: 6, col: BLU });
  ic(B(30.9), 'laptop', 880, 290, .75); T(B(31.3), 'freelance', 1060, 300, 40, { wt: 700, al: 'l' });
  ic(B(31.9), 'box', 880, 520, .8); T(B(32.3), 'digital products', 1010, 530, 40, { wt: 700, al: 'l' });
  ic(B(32.9), 'brain', 880, 770, .75); T(B(33.4), 'expertise', 1010, 780, 40, { wt: 700, al: 'l' });
  for (let i = 0; i < 6; i++) { S(B(34.6) + i * .12, [ell(1640, 880 - i * 44, 120, 34)], { col: GLD, w: 6, gap: .01, speed: 4000 }); F(B(34.6), ell(1640, 880 - i * 44, 120, 34), LGLD, { g: 16, dur: .06, gap: 0 }); }
  S(B(35.4), [[[1520, 880], [1520, 660]], [[1760, 880], [1760, 660]]], { col: GLD, w: 6 });
  T(B(35.9), 'INVESTMENT STACK', 1640, 560, 44, { wt: 800, col: GLD });

  // ============ STEP 4 ============
  chapter(B(37.7), 4, 'PUT YOUR MONEY TO WORK');
  ic(B(40.0), 'bill', 960, 720, 1.6); F(B(40.4), tf([I.billShape()], 960, 720, 1.6)[0], LGRN, { dur: .35 });
  S(B(40.8), [[[810, 720], [720, 640], [700, 600]], [[1110, 720], [1210, 650], [1230, 600]]], { w: 6 });
  ic(B(41.3), 'briefcase', 1250, 560, .55);
  T(B(42.0), 'new rules', 600, 560, 48, { wt: 700, col: BLU, rot: -.08 });
  pan(B(45.2));
  ic(B(45.5), 'bank', 430, 560, 1.4);
  T(B(46.3), 'BANK', 430, 450, 40, { wt: 800, dur: .2 });
  ic(B(46.7), 'bill', 1260, 560, 1.5, { anim: u => u > 0 ? { sc: 1 - .38 * ease(clamp(u / 4)), ox: 1260, oy: 560 } : null });
  T(B(47.0), '$', 1260, 590, 80, { wt: 800, col: GRN, dur: .15, anim: u => u > 0 ? { sc: 1 - .38 * ease(clamp((u + .1) / 4)), ox: 1260, oy: 560 } : null });
  T(B(47.8), 'INFLATION', 1260, 330, 66, { wt: 800, col: RED });
  S(B(48.4), arrow(1500, 420, 1500, 700, 0, 30), { col: RED, w: 7 });
  T(B(48.8), '−value every day', 1260, 820, 44, { wt: 700, col: RED });
  S(B(52.3), marks.zz(760, 380, 1.4), { w: 5, col: GRY });
  T(B(52.6), 'idle', 820, 300, 44, { wt: 600, col: GRY });
  pan(B(56.0));
  ic(B(57.6), 'chartUp', 330, 520, .9); T(B(58.2), 'index funds', 330, 730, 40, { wt: 700 });
  ic(B(59.0), 'coin', 750, 520, 1, {}, 0, 70); S(B(59.3), [ell(750, 480, 70, 21), ell(750, 440, 70, 21)], { w: 6 }); T(B(59.5), '%', 870, 420, 60, { wt: 800, col: GRN, dur: .15 }); T(B(59.6), 'dividends', 750, 730, 40, { wt: 700 });
  ic(B(60.1), 'house', 1170, 520, 1); F(B(60.4), tf([I.houseShape()], 1170, 520, 1)[0], LGLD, { dur: .25 }); T(B(60.6), 'real estate', 1170, 730, 40, { wt: 700 });
  ic(B(61.1), 'briefcase', 1590, 520, .9); T(B(61.6), 'business', 1590, 730, 40, { wt: 700 });
  pan(B(62.0));
  S(B(62.3), [[[260, 920], [260, 230]], [[260, 920], [1180, 920]]], { w: 6 });
  { const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40; pts.push([280 + x * 880, 900 - (Math.pow(1.09, x * 30) - 1) / (Math.pow(1.09, 30) - 1) * 640]); } S(B(62.8), [pts], { col: GRN, w: 8, dur: 1.6 }); }
  T(B(63.3), 'COMPOUND', 700, 280, 70, { wt: 800, col: GRN });
  T(B(64.2), 'over time', 1000, 960, 40, { wt: 600, col: GRY });
  ic(B(65.4), 'flag', 1710, 330, 1.1);
  S(B(65.9), [[[1380, 880], [1300, 760], [1500, 700], [1320, 600], [1560, 520], [1400, 440], [1680, 380]]], { dash: [14, 14], w: 5, col: GRY });
  S(B(66.6), arrow(1400, 880, 1690, 410, .12), { col: GRN, w: 8 });
  T(B(67.2), 'SHORTER PATH', 1610, 970, 50, { wt: 800, col: GRN });

  // ============ STEP 5 ============
  chapter(B(71.0), 5, 'MAKE IT STICK', 'sustainability');
  ic(B(73.7), 'battery', 640, 740, 1.4); F(B(74.0), shapeRect(640 - 76 * 1.4, 740 - 32 * 1.4, 36 * 1.4, 64 * 1.4, 4), LRED, { dur: .2 });
  T(B(74.2), 'willpower', 640, 880, 44, { wt: 700 });
  S(B(74.8), cross(640, 740, 2.4), { col: RED, w: 8 });
  ic(B(75.8), 'gear', 1260, 720, 1.1, { anim: u => ({ rot: Math.max(0, u) * .9, ox: 1260, oy: 720 }) });
  ic(B(76.2), 'gear', 1400, 610, .7, { anim: u => ({ rot: -Math.max(0, u + .4) * 1.4, ox: 1400, oy: 610 }) });
  T(B(76.6), 'AUTOMATE', 1300, 920, 60, { wt: 800, col: GRN });
  pan(B(77.3));
  ic(B(77.6), 'brain', 330, 500, 1.3); F(B(78.0), tf([[...arc(-40, -30, 50, 46, 2.2, 5.0), ...arc(20, -54, 46, 36, 3.6, 5.9), ...arc(70, -10, 44, 48, 4.6, 7.6), ...arc(30, 42, 52, 34, .1, 2.6), ...arc(-40, 30, 50, 34, 1.0, 3.8)]], 330, 500, 1.3)[0], LRED, { dur: .3 });
  T(B(78.6), 'wired to panic', 330, 720, 44, { wt: 700 });
  S(B(79.6), [[[700, 300], [700, 640], [1200, 640]], [[720, 420], [790, 360], [850, 460], [920, 330], [980, 560], [1050, 400], [1110, 600], [1180, 620]]], { col: RED, w: 6 });
  S(B(80.4), marks.bang(1200, 260, 1.2), { col: RED, w: 6 });
  T(B(80.6), 'market swings', 950, 720, 42, { wt: 700 });
  ic(B(81.7), 'cart', 1560, 500, 1.1);
  T(B(82.3), 'impulse buys', 1560, 720, 42, { wt: 700 });
  pan(B(82.8));
  ic(B(83.6), 'envelope', 330, 540, 1.3); T(B(84.0), 'PAYCHECK', 330, 680, 46, { wt: 800 });
  S(B(84.6), [...arrow(470, 500, 900, 330, -.1), ...arrow(470, 580, 900, 760, .1)], { w: 6, col: GRN });
  ic(B(84.9), 'gear', 690, 540, .45, { anim: u => ({ rot: Math.max(0, u) * 1.2, ox: 690, oy: 540 }) });
  S(B(86.0), [rect(920, 250, 380, 150, 16)], { col: GRN, w: 6 }); T(B(86.4), 'GROWTH', 1110, 345, 48, { wt: 800, col: GRN });
  S(B(87.2), [rect(920, 680, 380, 150, 16)], { col: BLU, w: 6 }); T(B(87.5), 'INVEST', 1110, 775, 48, { wt: 800, col: BLU });
  T(B(88.6), 'auto', 690, 640, 36, { wt: 700, col: GRY });
  T(B(90.2), 'PAY YOURSELF', 1620, 440, 54, { wt: 800, col: RED });
  T(B(90.7), 'FIRST', 1620, 510, 54, { wt: 800, col: RED });
  T(B(91.3), '1. you', 1580, 620, 46, { wt: 700, col: GRN, al: 'l' }); T(B(92.4), '2. bills', 1580, 690, 46, { wt: 700, al: 'l' });
  pan(B(93.8));
  ic(B(94.6), 'wand', 400, 400, 1.3);
  T(B(95.1), 'overnight', 400, 620, 50, { wt: 700 });
  S(B(95.5), cross(400, 440, 2.6), { col: RED, w: 8 });
  S(B(96.3), tf(I.stairs(7, 120, 80), 860, 920, 1), { w: 6 });
  ['Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7'].forEach((y, i) => T(B(97.1) + i * .12, y, 920 + i * 120, 900 - i * 80 - 12, 28, { wt: 700, col: GRY, dur: .08, gap: .01 }));
  { const g = guy(1640, 360, .7, { mood: 'happy', arms: [150, 170, 20, 10] }); S(B(98.1), g.ink, { speed: 3000 }); F(B(98.1), g.shirt, LBLU, { dur: .2 }); }
  T(B(98.6), 'boring', 600, 860, 46, { wt: 700, col: GRY });
  T(B(99.6), 'CONSISTENT', 1360, 1000, 58, { wt: 800, col: GRN });

  // ============ SUMMARY ROADMAP ============
  erase(B(100.4), true);
  T(B(101.2), 'THE ROAD TO FINANCIAL FREEDOM', 960, 110, 60, { wt: 800 });
  const road = [[160, 960], [420, 900], [660, 760], [520, 620], [760, 520], [1080, 560], [1300, 420], [1180, 300], [1460, 240]];
  S(B(101.6), [road], { w: 7, col: GRY, dur: .6, dash: [18, 14] });
  const ms = [[420, 900, 'snapshot'], [660, 760, 'kill debt + safety net'], [760, 520, 'grow income'], [1080, 560, 'invest'], [1300, 420, 'automate']];
  const mt = [102.2, 103.8, 106.2, 107.4, 109.2];
  ms.forEach(([x, y, l], i) => {
    S(B(mt[i]), [circ(x, y, 34)], { col: GRN, w: 6, gap: .02 }); F(B(mt[i]), circ(x, y, 34), LGRN, { g: 18, dur: .15, gap: 0 });
    T(B(mt[i]), String(i + 1), x, y + 14, 38, { wt: 800, col: GRN, dur: .12, gap: .01 });
    const lx = i % 2 ? x + 60 : x + 56; T(B(mt[i]) + .1, l, lx, y + 14 + (i === 2 ? -60 : 0), 48, { wt: 700, al: 'l', gap: .01 });
  });
  ic(B(111.0), 'flag', 1500, 250, 1.1);
  F(B(111.4), [[1500, 129], [1588, 155], [1500, 184]], LGLD, { g: 14, dur: .2 });
  T(B(111.8), 'FREEDOM', 1650, 330, 54, { wt: 800, col: GRN });
  // ============ BEST TIME ============
  pan(B(113.0));
  ic(B(114.4), 'tree', 520, 620, 1.7); F(B(115.0), tf([I.treeShape()], 520, 620, 1.7)[0], LGRN, { dur: .4 });
  T(B(115.9), '10 years ago', 520, 960, 58, { wt: 800, col: GRY });
  ic(B(117.2), 'sapling', 1340, 780, 1.4); F(B(117.5), tf([[[0, -10], [-40, -40], [-60, -30], [-30, -6]]], 1340, 780, 1.4)[0], LGRN, { g: 14, dur: .12 });
  { const g = guy(1560, 880, .9, { mood: 'grin', arms: [12, 8, 120, 150], flip: true }); S(B(117.6), g.ink, { speed: 3200 }); F(B(117.6), g.shirt, LBLU, { dur: .2 }); }
  T(B(118.3), 'TODAY', 1420, 960, 80, { wt: 800, col: GRN });
  // ============ END CARD ============
  pan(B(119.4));
  T(B(119.9), 'a new way of looking at money', 960, 220, 60, { wt: 700 });
  man(B(121.6), 560, 900, 1.2, { mood: 'grin', arms: [12, 8, 160, 140] });
  S(B(122.8), [rect(860, 470, 520, 160, 70)], { col: RED, w: 7 }); F(B(123.1), shapeRect(860, 470, 520, 160, 70), RED, { dur: .5 });
  T(B(123.6), 'SUBSCRIBE', 1120, 572, 66, { wt: 800, col: '#FFFFFF', dur: .4 });
  ic(B(124.3), 'bell', 1500, 560, 1.3, { anim: u => u > 0 && u < 2 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2), ox: 1500, oy: 480 } : null });
  T(B(124.8), 'see you in the next video!', 1120, 800, 56, { wt: 700, col: BLU });
}
export const END = O + 126.2 + 2.6;
