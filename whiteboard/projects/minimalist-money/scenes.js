// "5 Minimalist Money Rules to Keep Cash in Your Pocket" storyboard (23 Dec 2026). Every anchor is a spoken phrase, resolved from words.json (built by prep.py).
import { board, S, F, T, focus, follow, along, ride, polyAt, pop, fadeAt, sfx, shake, alarm, hud, every, INK, RED, GRN, BLU, GLD, GRY, LRED, LGRN, LBLU, LGLD, LGRY, clamp, ease, lerp } from '../../engine.js';
import { tf, arc, circ, ell, rect, shapeRect, arrow, check, cross, under, loop, marks, guy, walkFrames, walkAnim, qb, bez } from '../../lib.js';
import { I } from '../../icons7.js';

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
const title = (at, str, col = INK, size = 66, y = 140) => T(at, str, 960, y, size, { wt: 800, col, maxW: 1240 }); // v9: keeps clear of the HUD corner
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

const N = 5, PARTS = ['ONE ACCOUNT', '48 HOURS', 'FIXED BILLS', 'CUSHION', 'WEEKLY'];
function strip(at, n, col) {
  const xs = [...Array(N)].map((_, i) => 960 + (i - (N - 1) / 2) * 260), y = 86;
  const done = xs.slice(0, n - 1), todo = xs.slice(n);
  if (done.length) S(at, done.flatMap(x => [circ(x, y, 26), ...check(x, y + 2, .55)]), { col: GRN, w: 5, dur: .35 });
  S(at, [...xs.slice(1).map((x, i) => [[xs[i] + 34, y], [x - 34, y]]), ...todo.map(x => circ(x, y, 26))], { col: GRY, w: 4, dur: .3, gap: .01 });
  const x = xs[n - 1];
  S(at, [circ(x, y, 30), circ(x, y, 38, 1)], { col, w: 5, dur: .2, gap: .01 }); F(at, circ(x, y, 30), col === RED ? LRED : col === GLD ? LGLD : col === GRN ? LGRN : LBLU, { g: 16, dur: .1, gap: 0 });
  T(at, String(n), x, y + 13, 36, { wt: 800, col, dur: .12, gap: .01 });
  xs.forEach((xx, i) => T(at + .15 + i * .06, PARTS[i], xx, y + 66, 24, { wt: 800, col: i === n - 1 ? col : GRY, dur: .2, free: true })); // v9: labels pop in on their own, so the chapter title is never late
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

// ---- v9 HUD: "CASH KEPT" wallet meter in the screen corner, one segment per rule ----
let HUD0 = 1e9; const FILLS = [];
function walletHud(g, t) {
  if (globalThis.NOHUD) return;
  const k = ease(clamp((t - HUD0) / .5)), x = 1618, y = 22, w = 278, h = 96;
  g.globalAlpha = k; g.translate(0, (1 - k) * -40);
  g.fillStyle = 'rgba(255,255,255,.94)'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill(); g.stroke();
  // wallet glyph
  g.fillStyle = LGLD; g.strokeStyle = GLD; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 18, y + 24, 70, 50, 10); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(x + 58, y + 38, 34, 22, 6); g.stroke(); g.fillStyle = GLD; g.beginPath(); g.arc(x + 70, y + 49, 4, 0, 7); g.fill();
  g.font = '800 22px "Shantell Sans"'; g.fillStyle = GRY; g.textAlign = 'left'; g.fillText('CASH KEPT', x + 108, y + 36);
  for (let i = 0; i < 5; i++) { const sx = x + 108 + i * 32, sy = y + 50, f = clamp((t - FILLS[i]) / .35);
    g.strokeStyle = f > 0 ? GRN : LGRY; g.lineWidth = 3; g.beginPath(); g.roundRect(sx, sy, 26, 28, 6); g.stroke();
    if (f > 0) { const s = 1 + .35 * Math.sin(Math.PI * Math.min(1, f)) * (f < 1 ? 1 : 0); g.save(); g.translate(sx + 13, sy + 14); g.scale(s, s); g.fillStyle = GRN; g.beginPath(); g.roundRect(-11, -12, 22, 24 * Math.min(1, f * 1.4), 4); g.fill(); g.restore(); }
    const pu = (t - FILLS[i]) / 1.1; if (pu > 0 && pu < 1) { g.globalAlpha = k * (1 - pu); g.fillStyle = GRN; g.font = '800 30px "Shantell Sans"'; g.textAlign = 'center'; g.fillText('+1', sx + 13, sy - 6 - pu * 40); g.globalAlpha = k; g.textAlign = 'left'; } }
}
const hh = v => { const s = Math.max(0, Math.round(v)); return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const face2 = (at, mood, x, y, s, col, o = {}) => S(at, tf(I.face2(mood), x, y, s), { col, w: 5, dur: .25, ...o });
const coinAt = (at, x, y, s = 1, o = {}) => { S(at, tf(I.coinF(), x, y, s), { col: GLD, w: 5, dur: .12, gap: .01, ...o }); F(at + .02, tf([I.coinFShape()], x, y, s)[0], LGLD, { dur: .04, gap: 0, ...o }); };
const blurFrom = tb => (_, t) => t > tb ? { blur: 7 * ease(clamp((t - tb) / .9)) } : null;

export function build(words) {
  WD = words; CUR = 0; FILLS.length = 0;
  // ================= HOOK =================
  board([0, 0], 'start', 0);
  { const mo = W('card max out');
    ic(0, 'page', 430, 470, 1.6, { col: INK, w: 6 }); F(.2, tf([I.pageShape()], 430, 470, 1.6)[0], '#FFFFFF', { dur: .05 }); F(.3, tf([shapeRect(-98, -108, 196, 56, 12)], 430, 470, 1.6)[0], LRED, { dur: .15 });
    T(.4, 'DEC', 430, 345, 50, { wt: 800, col: RED });
    T(.45, 'day', 430, 470, 40, { wt: 700, col: GRY }); T(.5, '1', 430, 610, 150, { wt: 800, count: { from: 1, to: 20, t0: .9, d: W('20th of the') - .7, fmt: v => String(Math.round(v)), ease: x => x, colf: v => v > 17 ? RED : INK } });
    ic(mo - .4, 'creditCard', 1350, 420, 1.6, { col: BLU, w: 6 }); F(mo - .2, tf([shapeRect(-120, -76, 240, 152, 18)], 1350, 420, 1.6)[0], LBLU, { dur: .15 });
    S(mo - .1, [rect(1080, 660, 540, 50, 14)], { col: INK, w: 5, dur: .2 });
    const twe = W('20th of the');
    F(mo + .05, shapeRect(1084, 664, 532, 42, 12), LRED, { dur: twe - mo + .2, gap: 0 });
    T(mo, 'limit', 1350, 760, 40, { wt: 700, col: GRY }); shake(twe + .3, .6, 12);
    stamp(twe + .3, 1350, 420, 'MAXED OUT', RED, LRED, 460, 120, 64, -.08);
    const ov = W('what they overspent');
    man(ov - 1.2, 900, 1010, .7, { mood: 'flat', arms: [40, 150, 12, 8], shirt: LGRN });
    S(ov, [...marks.q(830, 690, 1), ...marks.q(980, 660, .8)], { col: RED, w: 5, dur: .3 }); }

  pan(W('a coffee', -.3));
  title(W('a coffee'), 'WHERE DID IT GO?');
  { const co = W('a coffee');
    ic(co, 'cup', 380, 470, 1.6, { col: INK, w: 6 }); F(co + .2, tf([I.cupShape()], 380, 470, 1.6)[0], '#E9D3BC', { dur: .1 }); T(co + .3, '$5', 380, 690, 60, { wt: 800, col: RED });
    const su = W('a subscription');
    S(su - .1, [rect(800, 330, 320, 220, 20), [[900, 580], [1020, 580]]], { col: INK, w: 6, dur: .3 }); S(su + .1, [[[930, 390], [930, 490], [1015, 440], [930, 390]]], { col: RED, w: 6, dur: .2 }); F(su + .2, [[930, 390], [930, 490], [1015, 440]], LRED, { dur: .05 }); T(su + .3, '$15/mo', 960, 690, 60, { wt: 800, col: RED });
    const po = W('pay it off');
    ic(po - .4, 'bubble', 1530, 430, 1.25, { col: BLU, w: 6 }, 320, 160);
    T(po - .2, '"I\'ll pay it off…', 1530, 420, 42, { wt: 800, col: BLU, maxW: 360 }); T(W('somehow mindset') - .1, '…somehow"', 1530, 480, 42, { wt: 800, col: BLU, maxW: 360 });
    T(W('somehow mindset') + .2, 'mindset', 1530, 690, 50, { wt: 800, col: GRY }); }

  pan(W('and when their wallet', -.3));
  { const we = W('wallet is empty');
    ic(we - .5, 'wallet', 400, 470, 1.6, { col: GLD, w: 6 }); F(we - .3, tf([I.walletShape()], 400, 470, 1.6)[0], LGLD, { dur: .15 });
    S(we + .2, [...I.puff().map(p => p.map(([a, b]) => [a * .8 + 560, b * .8 + 330]))], { col: GRY, w: 4, dur: .3 });
    T(we + .3, 'empty', 400, 680, 56, { wt: 800, col: RED });
    const tl = W('too little money');
    ic(tl - .6, 'bag', 960, 450, 1.1, { col: GRN, w: 6 }); T(tl - .4, '$', 960, 490, 70, { wt: 800, col: GRN });
    T(tl, 'income too low?', 960, 680, 46, { wt: 800 }); S(tl + .5, cross(960, 470, 2.1), { col: RED, w: 10 });
    const ms = W('a mess');
    S(W('the system is'), tf(I.tangle(140, 6), 1520, 450, 1), { col: INK, w: 4, dur: 1.2, amp: .4 });
    T(ms, 'the system is a MESS', 1520, 680, 50, { wt: 800, col: RED, maxW: 520 });
    title(W('the problem usually') - .2, 'THE REAL PROBLEM', INK, 66); }

  pan(W("they're so used", -.3));
  title(W('impulse spending'), 'IMPULSE SPENDING', RED);
  { const is = W('impulse spending');
    man(is - .2, 520, 1000, .9, { mood: 'happy', arms: [12, 8, 70, 100], shirt: LGRN });
    ic(is + .3, 'shopCart', 860, 820, 1.1, { col: INK, w: 6 });
    const bt = W('burned through');
    [[1320, 520], [1520, 470], [1420, 640]].forEach(([x, y], i) => { ic(bt - .5 + i * .12, 'money', x, y, .9, { col: GRN, w: 5, dur: .15, gap: .01 });
      ic(bt + i * .12, 'flame', x + 20, y - 70, .55, { col: RED, w: 5, dur: .12, gap: .01, anim: (u, t) => u > 0 ? { sc: 1 + .08 * Math.sin(t * 12 + i), ox: x + 20, oy: y - 26 } : null }); });
    T(W('month was over') - .2, 'gone before the month ends', 1420, 820, 46, { wt: 800, col: RED, maxW: 620 });
    T(W("don't realize"), "they don't even notice", 520, 380, 42, { wt: 700, col: GRY }); }

  // promise board → HUD appears
  dolly(W('in this video', -.3));
  { const fm = W('five minimalist');
    T(fm - .4, '5 MINIMALIST MONEY RULES', 880, 260, 100, { wt: 800, col: GRN, maxW: 1360 });
    S(fm + .3, under(880 - 520, 300, 1040, 8), { col: GRN, w: 7, dur: .35 });
    [0, 1, 2, 3, 4].forEach(i => { const x = 560 + i * 200; S(fm + .6 + i * .15, [circ(x, 470, 58)], { col: GRN, w: 6, dur: .12, gap: .01, anim: pop(x, 470) }); T(fm + .65 + i * .15, String(i + 1), x, 497, 70, { wt: 800, col: GRN, dur: .08, gap: .005, anim: pop(x, 470) }); });
    const ip = W('in your pocket');
    ic(ip - .9, 'pants', 760, 800, 1, { col: BLU, w: 6 }); F(ip - .7, tf([I.pants()[0]], 760, 800, 1)[0], LBLU, { dur: .15 });
    ic(ip - .3, 'money', 760, 700, .75, { col: GRN, w: 5, anim: (_, t) => t > ip ? { dy: 50 * ease(clamp((t - ip) / .6)), ox: 0, oy: 0 } : null });
    T(ip, 'keep cash in your pocket', 1250, 790, 50, { wt: 800, maxW: 640 });
    HUD0 = ip + .3; hud(HUD0, 229.5, walletHud);
    S(ip + .5, arrow(1720, 620, 1790, 150, -.15, 26), { col: GLD, w: 6 }); T(ip + .7, 'we track it here', 1760, 680, 34, { wt: 800, col: GLD, al: 'r' });
    man(W('buckle up') - .2, 1650, 1010, .62, { mood: 'grin', arms: [12, 8, 150, 160] }); }

  // ================= RULE 1 =================
  chapter(W('the first rule'), 1, 'ONE SPENDING ACCOUNT', null, 'RULE 1', BLU,
    at => { ic(at, 'wallet', 200, 330, .8, { col: GLD, w: 6 }); F(at + .2, tf([I.walletShape()], 200, 330, .8)[0], LGLD, { dur: .1 }); },
    at => ic(at, 'creditCard', 1720, 330, .8, { col: BLU, w: 6 }));
  { T(W('in one spot') - .3, 'all daily spending in one spot', 960, 452, 44, { wt: 600, maxW: 1100 }); }

  pan(W("when someone's money", -.3));
  title(W('different accounts') - .3, 'MONEY EVERYWHERE…', RED);
  { const da = W('different accounts');
    [[330, 420, 'A'], [640, 560, 'B'], [380, 760, 'C']].forEach(([x, y, l], i) => { tile(da + i * .2, x, y, 200, 120, 'Acct ' + l, BLU, LBLU, 40); });
    const wc = W('wallets and cards');
    ic(wc - .2, 'wallet', 1080, 430, 1, { col: GLD, w: 6 }); ic(wc + .3, 'creditCard', 1400, 600, .9, { col: BLU, w: 6, r: .2 }); ic(wc + .5, 'creditCard', 1120, 760, .9, { col: RED, w: 6, r: -.15 });
    const kt = W('keep track');
    man(kt - .6, 1680, 1010, .75, { mood: 'flat', arms: [40, 150, 40, 150], shirt: LGRN });
    S(kt, [...marks.q(1620, 680, 1), ...marks.q(1760, 650, .8)], { col: RED, w: 5, dur: .3 });
    T(W('actually have left'), 'how much is left??', 1680, 1050, 40, { wt: 800, col: RED }); }

  pan(W('bills get paid', -.3));
  title(W('bills get paid') + .1, 'BY MID-MONTH: BLURRY', GRY);
  { const tb = W('gets blurry') - .2, bl = blurFrom(tb);
    const row = (at, y, lab, ic1, acct, col) => { T(at, lab, 360, y + 18, 52, { wt: 800, col, anim: bl }); S(at + .3, arrow(560, y, 1180, y, 0, 26), { col: GRY, w: 6, anim: bl }); tile(at + .5, 1380, y, 260, 110, acct, col, col === RED ? LRED : col === GRN ? LGRN : LGLD, 40, { anim: bl }); };
    row(W('bills get paid'), 380, 'bills', 'bill', 'Account 1', RED);
    row(W('groceries from another'), 580, 'groceries', 'cart', 'Account 2', GRN);
    row(W('random little expenses'), 780, 'random stuff', 'coin', 'Account 3', GLD);
    T(tb + .5, '??', 960, 980, 80, { wt: 800, col: RED }); }

  pan(W('with a minimalist', -.3));
  title(W('with a minimalist') + .1, 'THE MINIMALIST WAY', BLU);
  { const ev = W('everyday living budget');
    tile(ev - .2, 520, 460, 520, 230, '', BLU, LBLU); T(ev, 'EVERYDAY', 520, 440, 64, { wt: 800, col: BLU }); T(ev + .2, 'one spending account', 520, 510, 36, { wt: 700, col: INK });
    const sv = W("whatever you're saving");
    S(sv - .3, [[[960, 300], [960, 640]]], { col: INK, w: 8, dur: .2 });
    tile(sv, 1400, 460, 520, 230, '', GRN, LGRN); T(sv + .1, 'SAVINGS', 1400, 440, 64, { wt: 800, col: GRN }); T(W('a separate one'), 'kept separate', 1400, 510, 36, { wt: 700 });
    ic(W('a separate one') + .3, 'padlock', 1620, 380, .5, { col: GRN, w: 5 });
    const bd = W('balance starts dropping');
    S(bd - .8, [rect(320, 760, 800, 70, 18)], { col: INK, w: 5, dur: .2 });
    F(bd - .6, shapeRect(324, 764, 792, 62, 16), LBLU, { dur: .1, gap: 0, anim: (_, t) => ({ sx: lerp(1, .32, ease(clamp((t - bd + .2) / 1.6))), ox: 324, oy: 0 }) });
    T(bd - .5, '$1,200', 1230, 812, 50, { wt: 800, al: 'l', count: { from: 1200, to: 380, t0: bd - .2, d: 1.6, fmt: money, colf: v => v < 600 ? RED : INK } });
    const cd = W('catching that dip');
    ic(cd, 'magnifier', 600, 900, .8, { col: INK, w: 6 }); S(cd + .4, check(700, 905, 1.2), { col: GRN, w: 8 });
    T(W('month crunch') - .2, 'no end-of-month crunch', 1150, 935, 46, { wt: 800, col: GRN });
    FILLS.push(W('even starts') + .4); }

  // ================= RULE 2 =================
  chapter(W('rule two'), 2, '48-HOUR WAITING PERIOD', null, 'RULE 2', GLD,
    at => ic(at, 'hourglass', 200, 330, .95, { col: GLD, w: 6, anim: u => u > .5 ? { rot: Math.min(Math.PI, (u - .5) * 3), ox: 200, oy: 330 } : null }),
    at => ic(at, 'shopCart', 1720, 360, .9, { col: INK, w: 6 }));
  { T(W('the 48 hour') + .3, 'wait before you buy', 960, 452, 44, { wt: 600, maxW: 1100 }); }

  pan(W('putting a 48', -.3));
  title(W('impulse buys') - .3, 'WANT IT? START THE CLOCK', GLD);
  { const ib = W('impulse buys');
    ic(ib - .6, 'shopCart', 420, 560, 1.4, { col: INK, w: 6 }); ic(ib - .2, 'tag', 470, 420, .8, { col: RED, w: 5 }); T(ib, '"BUY NOW"', 420, 780, 46, { wt: 800, col: RED });
    const fs = W('force someone');
    S(fs - .5, [rect(760, 380, 600, 200, 30)], { col: INK, w: 7, dur: .3 }); F(fs - .3, shapeRect(764, 384, 592, 192, 28), '#FFF8E6', { dur: .1 });
    T(fs - .2, '48:00:00', 1060, 510, 110, { wt: 800, col: GLD, count: { from: 172800, to: 0, t0: fs + .1, d: 1.5, fmt: hh, ease: x => x, colf: v => v < 3600 ? GRN : GLD } });
    const st = W('stop and think');
    ic(st - .3, 'stopSign', 1600, 470, .9, { col: RED, w: 6 }); F(st - .1, tf([I.stopShape()], 1600, 470, .9)[0], LRED, { dur: .1 }); T(st, 'STOP', 1600, 488, 50, { wt: 800, col: RED });
    man(st + .3, 1060, 1010, .65, { mood: 'flat', arms: [12, 8, 40, 150] }); S(st + .6, I.thought().map(p => p.map(([a, b]) => [a * .5 + 1240, b * .5 + 700])), { col: GRY, w: 4, dur: .3 }); }

  pan(W('the line between', -.3));
  { const ln = W('the line between');
    S(ln, [[[960, 180], [960, 560]]], { col: INK, w: 6, dash: [16, 12], dur: .3 });
    T(W('a need'), 'NEED', 620, 300, 84, { wt: 800, col: GRN }); T(W('a need') + .2, 'rent · food · bills', 620, 400, 40, { wt: 700, col: GRY }); T(W('a want'), 'WANT', 1300, 300, 84, { wt: 800, col: RED });
    const md = W('a mood that');
    ic(md - .2, 'cloud', 1300, 470, .9, { col: PUR, w: 6 }); T(md + .1, 'mood', 1300, 485, 44, { wt: 800, col: PUR });
    T(W('few minutes'), 'lasts minutes', 1300, 600, 38, { wt: 800, col: GRY });
    const tr = W('being tired'), bo = W('bored'), sa = W('sale alert');
    face2(tr, 'tired', 380, 800, 1.1, INK); T(tr + .3, 'tired', 380, 920, 44, { wt: 800 });
    face2(bo, 'bored', 760, 800, 1.1, INK); T(bo + .3, 'bored', 760, 920, 44, { wt: 800 });
    ic(sa - .1, 'phone', 1140, 800, .9, { col: INK, w: 6 }); T(sa + .1, '−50%', 1140, 812, 26, { wt: 800, col: RED }); ic(sa + .3, 'bell', 1215, 700, .5, { col: GLD, w: 5, anim: (u, t) => u > 0 ? { rot: Math.sin(t * 14) * .25, ox: 1215, oy: 660 } : null }); T(sa + .4, 'sale alert', 1140, 920, 44, { wt: 800 });
    const ps = W('push someone toward');
    S(ps, arrow(1260, 800, 1500, 800, -.1, 26), { col: RED, w: 7 }); ic(ps + .3, 'shopCart', 1650, 830, .9, { col: RED, w: 6 }); }

  pan(W('someone following this', -.3));
  title(W('someone following this') + .2, 'WAIT 2 DAYS, THEN DECIDE', GLD, 62);
  { const td = W('over two days');
    man(td - 1.5, 330, 1000, .82, { mood: 'flat', arms: [12, 8, 40, 150] });
    ['DAY 1', 'DAY 2'].forEach((l, i) => { const x = 660 + i * 260; ic(td - .3 + i * .3, 'page', x, 430, .9, { col: INK, w: 5 }); T(td - .2 + i * .3, l, x, 470, 46, { wt: 800, col: GLD }); });
    const an = W('actually need it');
    T(an - .2, 'need it?', 790, 640, 50, { wt: 800 });
    const by = W('buying it if'); S(by, arrow(860, 680, 1120, 560, -.1, 24), { col: GRN, w: 6 }); tile(by + .2, 1280, 540, 260, 100, 'YES → BUY', GRN, LGRN, 38);
    const sk = W('skipping it'); S(sk, arrow(860, 700, 1120, 780, .1, 24), { col: RED, w: 6 }); tile(sk + .2, 1280, 800, 260, 100, 'NO → SKIP', RED, LRED, 38);
    const ef = W('initial excitement fades'), defl = (_, t) => t > ef ? { sc: lerp(1, .35, ease(clamp((t - ef) / 1.4))), ox: 1640, oy: 520 } : null;
    S(W('most of the time'), [circ(1640, 460, 80), [[1640, 540], [1630, 620]]], { col: PUR, w: 6, dur: .25, anim: defl }); T(W('most of the time') + .2, 'WOW!', 1640, 478, 40, { wt: 800, col: PUR, anim: defl });
    const sp = W('stays in their');
    ic(sp - .3, 'pants', 1640, 860, .65, { col: BLU, w: 5 }); coinAt(sp, 1640, 820, .8, { anim: (_, t) => t > sp ? { dy: 30 * ease(clamp((t - sp) / .5)) } : null });
    T(W('small passes') - .2, 'small habits, not huge sacrifices', 960, 1040, 42, { wt: 800, col: GRN, maxW: 1100 });
    FILLS.push(W('huge sacrifices') + .6); }

  // ================= RULE 3 =================
  chapter(W('rule 3'), 3, 'CUT FIXED EXPENSES', null, 'RULE 3', RED,
    at => { ic(at, 'scissors', 200, 330, 1, { col: RED, w: 6 }); },
    at => ic(at, 'receipt', 1720, 330, 1.1, { col: INK, w: 6 }));
  { T(W('cut down on fixed') + .9, 'the bills that come every month', 960, 452, 44, { wt: 600, maxW: 1100 }); }

  pan(W('instead of relying', -.3));
  title(W('instead of relying') + .1, 'ONE-OFF SAVINGS VS FIXED BILLS', INK, 60);
  { const oo = W('one off savings');
    coinAt(oo - .2, 420, 430, 1.4); T(oo + .2, 'one-off saving', 420, 560, 46, { wt: 800, col: GRY });
    const sc = W('skipping coffee once');
    ic(sc - .2, 'cup', 300, 760, .9, { col: INK, w: 5 }); S(sc + .2, cross(300, 760, 1.3), { col: RED, w: 7 }); T(W('save the day'), '+$5 once', 520, 775, 46, { wt: 800, col: GRN, al: 'l' });
    S(W('but high fixed'), [[[960, 240], [960, 960]]], { col: LGRY, w: 5, dur: .3 });
    const hf = W('high fixed bills');
    ic(hf - .2, 'calendar', 1300, 420, 1, { col: INK, w: 6 });
    S(W('pulled automatically'), [...I.cycle(130).map(p => p.map(([a, b]) => [a * .6 + 1560, b * .6 + 420]))], { col: RED, w: 6, dur: .4, anim: spinAnim(1560, 420, 2) });
    T(W('every month') + .1, 'auto-paid every month', 1420, 580, 44, { wt: 800, col: RED });
    const iw = W('invisible wait');
    man(iw - .6, 1420, 1010, .7, { mood: 'tired', arms: [12, 8, 12, 8] });
    ic(iw, 'weight', 1420, 720, .55, { col: RED, w: 5, dash: [12, 10] }); T(iw + .2, '12×', 1420, 760, 40, { wt: 800, col: RED });
    T(W('all year long'), 'a weight all year', 1700, 860, 40, { wt: 800, col: RED, maxW: 340 }); }

  pan(W('unused memberships', -1.0));
  title(W('quietly wear down') - .6, 'LEAKS IN YOUR BUDGET', RED);
  { const um = W('unused memberships');
    ic(um - .8, 'bucket', 960, 560, 1.7, { col: INK, w: 7 }); F(um - .6, tf([I.bucketShape()], 960, 560, 1.7)[0], LBLU, { dur: .15 });
    T(um - .5, 'BUDGET', 960, 600, 60, { wt: 800, col: BLU });
    const holes = [[810, 700, um, 'unused memberships', 520], [960, 760, W('overly pricey plans'), 'pricey plans', 960], [1110, 700, W('out of habit'), 'habit payments', 1400]];
    holes.forEach(([x, y, at, lab, lx], i) => {
      S(at, [circ(x, y, 10)], { col: RED, w: 6, dur: .08 });
      for (let k = 0; k < 2; k++) { const per = 1.4, off = k * .7;
        S(at + .2, tf(I.coinF(), x, y + 30, .45), { col: GLD, w: 4, dur: .01, free: true, anim: every(at + .2 + off, per, (u) => u < 0 ? { alpha: 0 } : { dy: u * 200, alpha: u < .8 ? 1 : (1 - u) * 5 }) }); }
      T(at + .1, lab, lx, 960, 40, { wt: 800, col: RED, maxW: 380 }); S(at + .2, [[[x, y + 20], [lx, 920]]], { col: LRED, w: 3, dash: [8, 8], dur: .2 }); });
    const bb = W('bank balance');
    T(bb, '$2,400', 1600, 330, 64, { wt: 800, count: { from: 2400, to: 1180, t0: W('chipped away') - .3, d: 2.2, fmt: money, ease: x => x, colf: v => v < 1600 ? RED : INK } });
    T(bb + .2, 'bit by bit…', 1600, 400, 38, { wt: 700, col: GRY });
    FILLS.push(W('bit by bit') + .7); }

  // ================= RULE 4 =================
  chapter(W('rule 4'), 4, 'EMERGENCY FUND', null, 'RULE 4', GRN,
    at => { ic(at, 'cushion', 200, 340, .55, { col: GRN, w: 6 }); F(at + .2, tf([I.cushionShape()], 200, 340, .55)[0], LGRN, { dur: .1 }); },
    at => ic(at, 'shield', 1720, 330, .8, { col: GRN, w: 6 }));
  { T(W('emergency fund') + .6, 'a small cash cushion', 960, 452, 44, { wt: 600, maxW: 1100 }); }

  pan(W("it's about setting", -.3));
  title(W('small cash buffer') - .2, 'A SEPARATE, LOCKED BUFFER', GRN, 62);
  { const dsp = W('daily spending');
    ic(dsp - .3, 'wallet', 520, 520, 1.5, { col: GLD, w: 6 }); F(dsp - .1, tf([I.walletShape()], 520, 520, 1.5)[0], LGLD, { dur: .1 }); T(dsp, 'daily spending', 520, 720, 48, { wt: 800 });
    S(W('completely separate'), [[[960, 300], [960, 820]]], { col: INK, w: 8, dur: .25 });
    const cb = W('small cash buffer');
    ic(cb + .2, 'safe', 1400, 520, 1.1, { col: GRN, w: 6 }); F(cb + .4, tf([I.safeShape ? I.safeShape() : shapeRect(-110, -110, 220, 240, 14)], 1400, 520, 1.1)[0], LGRN, { dur: .1 }); T(cb + .6, 'buffer', 1400, 760, 48, { wt: 800, col: GRN });
    const ol = W('off limits');
    ic(ol - .2, 'padlock', 1560, 380, .7, { col: RED, w: 6 }); F(ol, tf([I.padlockShape()], 1560, 380, .7)[0], LRED, { dur: .08 });
    stamp(ol - .3, 1400, 900, 'OFF LIMITS', RED, LRED, 400, 100, 52, -.05); }

  pan(W('when an unexpected', -.3));
  { const ue = W('unexpected expense');
    T(ue - .3, 'WITHOUT A CUSHION', 480, 180, 56, { wt: 800, col: RED });
    ic(ue, 'bill', 300, 400, 1.2, { col: RED, w: 6, anim: pop(300, 400) }); T(ue + .2, '!', 300, 420, 80, { wt: 800, col: RED });
    const rd = W('reaches for debt');
    man(rd - .4, 250, 1000, .75, { mood: 'shock', arms: [12, 8, 70, 110], shirt: LGRN });
    ic(W('credit card their') - .1, 'creditCard', 470, 700, .75, { col: RED, w: 6, r: -.2 });
    const cf = W('cash flow'), hit = W('take a hit');
    T(cf - .1, 'cash flow', 560, 330, 40, { wt: 800, col: GRY, al: 'l' });
    S(cf, [[[560, 400], [660, 390], [720, 410], [790, 640], [900, 660]]], { col: RED, w: 8, dur: hit - cf + .2 }); shake(hit + .1, .6, 12);
    S(W('on the other hand'), [[[960, 220], [960, 1000]]], { col: LGRY, w: 5, dur: .3 });
    const cu = W('cushion tucked');
    T(W('small but steady'), 'WITH A CUSHION', 1440, 180, 56, { wt: 800, col: GRN });
    ic(cu - .3, 'cushion', 1440, 760, 1.05, { col: GRN, w: 6 }); F(cu - .1, tf([I.cushionShape()], 1440, 760, 1.05)[0], LGRN, { dur: .12 });
    const fall = along([[1440, 330], [1440, 520], [1440, 680]], cu + .3, 1.1, { ease: x => x * x });
    ic(cu + .1, 'bill', 1440, 330, .8, { col: RED, w: 5, anim: (u, t) => { const a = fall(u, t); return t > cu + 1.4 ? { ...a, dy: (a.dy || 0) - 30 * Math.abs(Math.sin((t - cu - 1.4) * 8)) * Math.exp(-(t - cu - 1.4) * 4) } : a; } });
    const fd = W('first line of defense'); ic(fd, 'shield', 1730, 700, .7, { col: GRN, w: 6 }); T(fd + .2, 'first line of defense', 1440, 950, 44, { wt: 800, col: GRN }); }

  pan(W('having this emergency', -.3));
  title(W('super important'), "DON'T GET HOOKED ON CREDIT", RED, 62);
  { const hs = W('hooked on swiping');
    ic(hs - .6, 'hook', 760, 560, 1.4, { col: GRY, w: 7 }); S(hs - .6, [[[760, 200], [760, 344]]], { col: GRY, w: 3, dur: .2 });
    const dangle = (u, t) => u > 0 ? { rot: Math.sin(t * 2.2) * .08, ox: 760, oy: 200 } : null;
    ic(hs, 'creditCard', 700, 660, 1, { col: RED, w: 6, r: .15, anim: dangle }); F(hs + .2, tf([shapeRect(-120, -76, 240, 152, 18)], 700, 660, 1, .15)[0], LRED, { dur: .1, anim: dangle });
    T(hs + .4, 'swipe… swipe…', 700, 900, 44, { wt: 800, col: RED });
    const hk = W("habit you can't");
    S(hk - .3, tf(I.chain(6, 44, 0), 1180, 600, 2.4), { col: INK, w: 6, dur: .6 });
    T(hk, "a habit you can't kick", 1420, 760, 46, { wt: 800, col: RED, maxW: 600 });
    FILLS.push(W("can't kick") + .6); }

  // ================= RULE 5 =================
  chapter(W('rule 5'), 5, 'WEEKLY CHECK-IN', null, 'RULE 5', PUR,
    at => ic(at, 'calendar', 200, 330, .85, { col: PUR, w: 6 }),
    at => ic(at, 'magnifier', 1720, 330, .8, { col: INK, w: 6 }));
  { T(W('weekly budget check') + 1.1, 'look at your budget once a week', 960, 452, 44, { wt: 600, maxW: 1100 }); }

  pan(W('instead of checking', -.3));
  title(W('instead of checking') + .1, 'HOW OFTEN SHOULD YOU CHECK?', PUR, 62);
  { const days = 'MTWTFSS'.split(''), col3 = [[360, 'EVERY DAY', RED, W('every day')], [960, 'ONCE A WEEK', GRN, W('once a week')], [1560, 'NEVER', GRY, W('never looking')]];
    col3.forEach(([x, l, c, at], j) => { T(at, l, x, 300, 50, { wt: 800, col: c });
      days.forEach((d, i) => { const dx = x - 210 + i * 70; S(at + .2 + i * .03, [rect(dx - 28, 360, 56, 56, 8)], { col: INK, w: 3, dur: .04, gap: .005 });
        const mark = j === 0 || (j === 1 && i === 6); if (mark) S(at + .5 + i * .04, check(dx, 390, .5), { col: c, w: 5, dur: .05, gap: .005 }); }); });
    const so = W('stress you out'); face2(so - .3, 'stress', 360, 620, 1.4, RED); S(so, marks.sweat(440, 560, 1), { col: BLU, w: 5, dur: .2 }); T(so + .1, 'stressful', 360, 780, 46, { wt: 800, col: RED });
    const lc = W('losing control'); ic(lc - .3, 'balloon', 1560, 600, .9, { col: GRY, w: 5, anim: (_, t) => t > lc ? { dy: -260 * ease(clamp((t - lc) / 2.2)), dx: 60 * Math.sin((t - lc) * 2), alpha: 1 - clamp((t - lc - 1) / 1.5) } : null });
    T(lc + .1, 'losing control', 1560, 780, 46, { wt: 800, col: GRY });
    const ok = W("you don't want to lose") - 3.2; face2(ok, 'happy', 960, 620, 1.4, GRN); T(ok + .3, 'just right', 960, 780, 50, { wt: 800, col: GRN });
    S(ok + .6, [loop(960, 620, 260, 220)[0]], { col: GRN, w: 6, dur: .35 });
    FILLS.push(W('lose control') + .4); }

  // ================= wrap-up =================
  pan(W('at the end of the day', -.3));
  { const sh = W('simple habits');
    T(sh - .3, 'SIMPLE HABITS', 560, 420, 92, { wt: 800, col: GRN }); S(sh + .4, check(560, 560, 2), { col: GRN, w: 12 });
    const cf = W('complicated formulas');
    T(cf - .3, 'x² + √(Δ$·r)/∑…', 1380, 420, 66, { wt: 800, col: GRY }); S(cf + .3, cross(1380, 400, 3), { col: RED, w: 12 });
    T(cf + .5, 'complicated formulas', 1380, 560, 44, { wt: 800, col: GRY }); title(W('at the end of the day') + .3, 'WHAT REALLY KEEPS CASH IN YOUR POCKET', INK, 58); }

  pan(W('one main spending', -.75));
  title(W('one main spending') - .2, 'YOUR 5 RULES', GRN, 72);
  { const items = [['one main spending', '1', 'ONE ACCOUNT', BLU, LBLU, 'wallet'], ['48 hour waiting', '2', '48 HOURS', GLD, LGLD, 'hourglass'], ['trimmed down', '3', 'FIXED BILLS', RED, LRED, 'scissors'], ['separate cushion', '4', 'CUSHION', GRN, LGRN, 'shield'], ['weekly check in', '5', 'WEEKLY', PUR, LPUR, 'calendar']];
    items.forEach(([ph, n, l, c, fc, icn], i) => { const at = W(ph), x = 240 + i * 360;
      tile(at, x, 640, 310, 110, n + ' · ' + l, c, fc, 38, { anim: pop(x, 640) }); ic(at + .2, icn, x, 430, .8, { col: c, w: 6, free: true, dur: .3, anim: pop(x, 430) }); });
    const ft = W('five steps together');
    S(ft, [[[240, 740], [240, 800], [1680, 800], [1680, 740]]], { col: GRN, w: 6, dur: .6 }); S(ft + .5, arrow(960, 800, 960, 900, 0, 24), { col: GRN, w: 7 });
    T(W('way easier') - .4, 'money feels way easier', 960, 980, 56, { wt: 800, col: GRN }); }

  // ================= END CARD (starts in the pause before the outro: last time's note) =================
  pan(W('trust me', .9));
  { const fr = [[12, 8, 160, 140], [12, 8, 150, 175]].map(a => guy(400, 1000, 1, { mood: 'grin', arms: a }).ink);
    man(W('trust me', 1.3), 400, 1000, 1, { mood: 'grin', arms: [12, 8, 160, 140], frames: [fr[0], fr[0], fr[1]], anim: u => u > 0 ? { frame: 1 + Math.floor(u * 3) % 2 } : null, so: { speed: 9000 } });
    const at = W("that's all from");
    T(at - .3, 'keep cash in your pocket', 1150, 330, 56, { wt: 800, col: GRN, maxW: 1000, free: true, anim: pop(1150, 310) });
    S(at + .2, [rect(880, 440, 540, 150, 70)], { col: RED, w: 7, dur: .3 }); F(at + .3, shapeRect(880, 440, 540, 150, 70), RED, { dur: .3 });
    T(at + .5, 'SUBSCRIBE', 1150, 538, 64, { wt: 800, col: '#FFFFFF', dur: .3 });
    ic(at + .8, 'bell', 1560, 510, 1.2, { col: GLD, anim: u => u > 0 && u < 2.5 ? { rot: Math.sin(u * 14) * .25 * (1 - u / 2.5), ox: 1560, oy: 440 } : null });
    T(W('see you in'), 'see you in the next video!', 1150, 720, 50, { wt: 700 });
    T(W('see you in') + .4, 'not financial advice — general tips for everyday budgeting', 1150, 1030, 28, { wt: 600, col: GRY, dur: .3, free: true }); }
  FILLS.forEach(t => sfx.push({ k: 'coin', t })); // a soft coin each time the CASH KEPT meter fills
}
const smoothK = p => p * p * (3 - 2 * p);
export const END = 234;
