// Doodle library: every function returns paths (arrays of [x,y]) in board coordinates.
const TAU = Math.PI * 2;
export const tf = (paths, x, y, s = 1, r = 0) => paths.map(p => p.map(([a, b]) => { const c = Math.cos(r), d = Math.sin(r); return [x + (a * c - b * d) * s, y + (a * d + b * c) * s]; }));
export const arc = (cx, cy, rx, ry, a0, a1, n = 0) => { n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 8)); const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
export const circ = (cx, cy, r, a0 = -2.2) => arc(cx, cy, r, r, a0, a0 + TAU + .22);
export const ell = (cx, cy, rx, ry, a0 = -2.2) => arc(cx, cy, rx, ry, a0, a0 + TAU + .2);
export const dot = (x, y) => arc(x, y, 3, 3, 0, TAU, 8);
export const bez = (p0, p1, p2, p3, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };
export const qb = (p0, p1, p2, n = 20) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; };
export const rect = (x, y, w, h, r = 10) => { r = Math.min(r, w / 2, h / 2); return [[x + r, y], [x + w - r, y], ...arc(x + w - r, y + r, r, r, -Math.PI / 2, 0, 5).slice(1), [x + w, y + h - r], ...arc(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 5).slice(1), [x + r, y + h], ...arc(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 5).slice(1), [x, y + r], ...arc(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 5).slice(1), [x + r + 6, y - 1]]; };
export const shapeRect = (x, y, w, h, r = 10) => rect(x, y, w, h, r).slice(0, -1);
export const ln = (...p) => p;
export function arrow(x1, y1, x2, y2, bend = 0, head = 28) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const sh = qb([x1, y1], [mx, my], [x2, y2]);
  const a = Math.atan2(y2 - my, x2 - mx);
  return [sh, [[x2 + Math.cos(a + 2.6) * head, y2 + Math.sin(a + 2.6) * head], [x2, y2], [x2 + Math.cos(a - 2.6) * head, y2 + Math.sin(a - 2.6) * head]]];
}
export const check = (x, y, s = 1) => [[[x - 30 * s, y], [x - 8 * s, y + 24 * s], [x + 36 * s, y - 30 * s]]];
export const cross = (x, y, s = 1) => [[[x - 34 * s, y - 34 * s], [x + 34 * s, y + 34 * s]], [[x + 34 * s, y - 34 * s], [x - 34 * s, y + 34 * s]]];
export const under = (x, y, w, amp = 5) => { const o = []; for (let i = 0; i <= 30; i++) o.push([x + w * i / 30, y + Math.sin(i * .9) * amp * (i / 30)]); return [o]; };
export const loop = (cx, cy, rx, ry) => [arc(cx, cy, rx, ry, -2.6, -2.6 + TAU + .5)];
export const strike = (x, y, w, h) => [[[x, y + h], [x + w, y]]];
export const marks = {
  sweat: (x, y, s = 1) => [[[x, y], [x - 9 * s, y + 18 * s], ...arc(x, y + 22 * s, 9 * s, 9 * s, Math.PI, -.1, 8).slice(1), [x, y]]],
  bang: (x, y, s = 1) => [[[x, y], [x + 4 * s, y + 46 * s]], [[x + 6 * s, y + 62 * s], [x + 7 * s, y + 64 * s]], [[x + 26 * s, y + 6 * s], [x + 22 * s, y + 46 * s]], [[x + 20 * s, y + 62 * s], [x + 19 * s, y + 64 * s]]],
  q: (x, y, s = 1) => [[...arc(x, y, 18 * s, 18 * s, Math.PI * 1.1, TAU * 1.05, 10), [x, y + 30 * s]], [[x, y + 46 * s], [x + 1, y + 48 * s]]],
  shake: (x, y, r) => [arc(x, y, r, r, -2.5, -2.0, 6), arc(x, y, r + 18, r + 18, -2.55, -1.95, 6), arc(x, y, r, r, -1.15, -.65, 6), arc(x, y, r + 18, r + 18, -1.2, -.6, 6)],
  zz: (x, y, s = 1) => [[[x, y], [x + 22 * s, y], [x, y + 22 * s], [x + 22 * s, y + 22 * s]], [[x + 30 * s, y - 34 * s], [x + 46 * s, y - 34 * s], [x + 30 * s, y - 18 * s], [x + 46 * s, y - 18 * s]]],
  burst: (x, y, r, n = 8) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU - .3; o.push([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + 26), y + Math.sin(a) * (r + 26)]]); } return o; },
};

// ---------------- the character ----------------
// feet at (x,y); s scale (s=1 -> ~300px tall). mood: happy|sad|shock|flat|tired|grin. arms: [lShoulder,lElbow,rShoulder,rElbow] angles in deg (0 = straight down, + = outward)
const A = d => d * Math.PI / 180;
function limb(sx, sy, a1, a2, l1, l2, side) { const e = [sx + Math.sin(A(a1)) * l1 * side, sy + Math.cos(A(a1)) * l1]; const h = [e[0] + Math.sin(A(a2)) * l2 * side, e[1] + Math.cos(A(a2)) * l2]; return [[sx, sy], e, h]; }
export function guy(x, y, s = 1, o = {}) {
  const mood = o.mood || 'happy', ar = o.arms || [12, 8, 12, 8], lg = o.legs || [6, 0, 6, 0];
  const hx = o.look || 0;
  const head = circ(hx, -252, 44);
  let hair = [[[-30 + hx, -286], [-18 + hx, -306], [-6 + hx, -290], [6 + hx, -310], [18 + hx, -291], [32 + hx, -302], [36 + hx, -280]]];
  if (o.hair === 'side') hair = [[[-44 + hx, -262], [-40 + hx, -290], [-14 + hx, -304], [20 + hx, -302], [42 + hx, -284], [46 + hx, -258]], [[-16 + hx, -303], [6 + hx, -284], [40 + hx, -280]]];
  if (o.hair === 'bob') hair = [[[-50 + hx, -212], ...arc(hx, -256, 56, 58, Math.PI * .95, Math.PI * 2.05, 20), [50 + hx, -212]], [[-38 + hx, -280], [-6 + hx, -294], [26 + hx, -286]]];
  const ey = -258, ex = hx + (o.eyeDx || 0);
  let face = [];
  if (mood === 'shock') face = [circ(ex - 15, ey, 7), circ(ex + 15, ey, 7), ell(ex, -228, 9, 12)];
  else face = [dot(ex - 15, ey), dot(ex + 15, ey)];
  if (o.glasses) face.push(circ(ex - 16, ey, 13, 0), circ(ex + 16, ey, 13, 0), [[ex - 3, ey - 2], [ex + 3, ey - 2]]);
  if (mood === 'happy') face.push(arc(ex, -240, 20, 14, .25, Math.PI - .25));
  if (mood === 'grin') face.push(arc(ex, -240, 22, 18, .1, Math.PI - .1), [[ex - 21, -237], [ex + 21, -237]]);
  if (mood === 'sad') face.push(arc(ex, -220, 17, 11, Math.PI + .3, TAU - .3), [[ex - 26, -276], [ex - 8, -272]], [[ex + 8, -272], [ex + 26, -276]]);
  if (mood === 'tired') face.push([[ex - 14, -230], [ex + 14, -232]], [[ex - 26, -270], [ex - 6, -266]], [[ex + 6, -266], [ex + 26, -270]]);
  if (mood === 'flat') face.push([[ex - 14, -232], [ex + 14, -232]]);
  if (mood === 'shock') face.push([[ex - 26, -282], [ex - 8, -286]], [[ex + 8, -286], [ex + 26, -282]]);
  const torso = [[-34, -196], [34, -196], ...arc(26, -186, 10, 10, -1.2, 0, 4), [30, -100], [-30, -100], [-36, -186], [-34, -196]];
  const torsoShape = [[-34, -196], [34, -196], [38, -186], [30, -100], [-30, -100], [-38, -186]];
  const tie = [[[0, -194], [-8, -176], [0, -132], [8, -176], [0, -194]]];
  const arms = [limb(-36, -186, ar[0], ar[1], 56, 52, -1), limb(36, -186, ar[2], ar[3], 56, 52, 1)];
  let legs;
  if (o.sit) legs = [[[-16, -100], [-24, -40], [-70, -38], [-74, 10]], [[16, -100], [12, -40], [-34, -40], [-36, 10]]].map(l => l.map(([a, b]) => [a, b - 10]));
  else legs = [limb(-16, -100, lg[0], lg[1], 52, 50, -1), limb(16, -100, lg[2], lg[3], 52, 50, 1)];
  const feet = o.sit ? [] : legs.map(l => { const f = l[2]; const sd = f[0] < 0 ? -1 : 1; return [f, [f[0] + 16 * sd, f[1] + 1]]; });
  const ink = [head, ...hair, ...face, torso, ...(o.tie === false ? [] : tie), ...arms, ...(o.noLegs ? [] : [...legs, ...feet])];
  const flip = o.flip ? -1 : 1;
  const T2 = ps => ps.map(p => p.map(([a, b]) => [x + a * s * flip, y + b * s]));
  return { ink: T2(ink), shirt: T2([torsoShape])[0], tie: T2(tie)[0], hand: [x + arms[1][2][0] * s * flip, y + arms[1][2][1] * s], handL: [x + arms[0][2][0] * s * flip, y + arms[0][2][1] * s], headC: [x + hx * s * flip, y - 252 * s] };
}
// walk cycle: frame 0 = standing pose (what gets drawn), frames 1-4 = stride; feed to S({frames}) and animate with walkAnim
export function walkFrames(x, y, s, o = {}) {
  const st = [[6, 0, 6, 0, 12, 8, 12, 8], [-24, 18, 22, -4, 26, 30, -20, -10], [-6, 6, 4, 0, 10, 12, 4, 6], [22, -4, -24, 18, -20, -10, 26, 30], [4, 0, -6, 6, 4, 6, 10, 12]];
  return st.map(([a, b, c, d, e, f, g2, h], i) => guy(x, y, s, { ...o, legs: i ? [a, b, c, d] : (o.legs || [6, 0, 6, 0]), arms: i ? [e, f, g2, h] : (o.arms || [12, 8, 12, 8]) }).ink);
}
// t0 = absolute start time, so the outline, shirt and tie (separate items) move as one
export const walkAnim = (dist, secs, t0) => (_, t) => { const u = t - t0; if (u < 0) return null; const k = clamp01(u / secs); return { dx: dist * k, dy: k < 1 ? -Math.abs(Math.sin(u * 7.5)) * 6 : 0, frame: k < 1 ? 1 + Math.floor(u * 7.5) % 4 : 0 }; };
const clamp01 = v => Math.min(1, Math.max(0, v));
export function runFrames(x, y, s) { // just the legs, two running poses
  const L = (a, b, c, d) => [limb(-16, -100, a, b, 52, 50, -1), limb(16, -100, c, d, 52, 50, 1)].map(l => l.map(([u, v]) => [x + u * s, y + v * s]));
  return [L(-38, 40, 30, -12), L(30, -12, -38, 40)];
}

// ---------------- icons (local units, centred at 0,0, ~200 wide) ----------------
export const I = {
  alarm: () => [circ(0, 14, 72), arc(-56, -58, 24, 24, Math.PI * .9, Math.PI * 1.95), arc(56, -58, 24, 24, Math.PI * 1.05, Math.PI * 2.1), [[-46, 74], [-62, 100]], [[46, 74], [62, 100]], [[0, 14], [0, -32]], [[0, 14], [30, 26]], [[-2, -58], [2, -86]], [[-14, -88], [14, -88]]],
  receipt: () => { const z = []; for (let i = 0; i <= 8; i++) z.push([60 - i * 15, 96 + (i % 2 ? -12 : 0)]); return [[[-60, -96], [60, -96], [60, 96], ...z.slice(1), [-60, -96]], [[-36, -56], [36, -56]], [[-36, -28], [20, -28]], [[-36, 0], [30, 0]], [[-36, 40], [36, 40]]]; },
  calendar: () => { const p = [rect(-92, -78, 184, 170, 12), [[-92, -38], [92, -38]], [[-50, -94], [-50, -64]], [[50, -94], [50, -64]]]; return p; },
  wheel: (R) => { const p = [circ(0, 0, R), circ(0, 0, R * .9, 0)]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.push([[Math.cos(a) * R * .12, Math.sin(a) * R * .12], [Math.cos(a) * R * .9, Math.sin(a) * R * .9]]); } p.push(circ(0, 0, R * .12)); return p; },
  wheelStand: (R) => [[[0, 0], [-R * .55, R * 1.12]], [[0, 0], [R * .55, R * 1.12]], [[-R * .8, R * 1.12], [R * .8, R * 1.12]]],
  globe: (r) => [circ(0, 0, r), ell(0, 0, r * .42, r, -1.6), [[-r, 0], [r, 0]], arc(0, -r * 1.25, r * .92, r * .7, .75, Math.PI - .75), arc(0, r * 1.25, r * .92, r * .7, Math.PI + .75, TAU - .75)],
  clap: () => [rect(-100, -30, 200, 130, 8), [[-100, -30], [-96, -80], [104, -96], [100, -42]], [[-60, -84], [-36, -34]], [[-10, -88], [14, -36]], [[40, -92], [64, -38]]],
  mountain: () => [[[-260, 120], [-130, -40], [-70, 20], [10, -140], [90, -30], [140, -80], [260, 120]], [[10, -140], [10, -250]], [[10, -250], [96, -224], [10, -196]], [[-14, -100], [10, -70], [36, -96]]],
  yacht: () => [[[-150, 10], [150, 10], [110, 66], [-120, 66], [-150, 10]], [[0, 10], [0, -170]], [[8, -160], [110, -10], [8, -10]], [[-8, -140], [-90, -10], [-8, -10]], [[-180, 96], ...[...Array(9)].map((_, i) => [-160 + i * 42, 96 + (i % 2 ? -12 : 0)])]],
  desk: () => [[[-200, 0], [200, 0]], [[-180, 0], [-180, 110]], [[180, 0], [180, 110]], [[-40, 0], [-30, -70], [80, -70], [70, 0]]],
  tree: () => [[[-18, 120], [-12, 10], [-50, -40]], [[18, 120], [12, 10], [44, -30]], [[-12, 30], [12, 30]], [...arc(-70, -70, 60, 54, 1.2, 4.4), ...arc(0, -130, 80, 66, 3.1, 6.1), ...arc(80, -64, 60, 54, 4.6, 7.9), ...arc(0, -16, 96, 40, .3, 2.9)]],
  treeShape: () => [...arc(-70, -70, 60, 54, 1.2, 4.4), ...arc(0, -130, 80, 66, 3.1, 6.1), ...arc(80, -64, 60, 54, 4.6, 7.9), ...arc(0, -16, 96, 40, .3, 2.9)],
  house: () => [[[-80, -10], [-80, 90], [80, 90], [80, -10]], [[-104, 4], [0, -86], [104, 4]], [[-22, 90], [-22, 30], [22, 30], [22, 90]], rect(36, 8, 30, 30, 4)],
  houseShape: () => [[-80, -10], [0, -78], [80, -10], [80, 90], [-80, 90]],
  plate: () => [ell(0, 0, 80, 40), ell(0, 0, 50, 24), [[-110, -40], [-110, 40]], [[-120, -40], [-120, -10], [-100, -10], [-100, -40]], [[110, -40], [110, 40]], [[110, -40], [124, -10], [110, -4]]],
  bulb: () => [[...arc(0, -30, 56, 56, Math.PI * .78, Math.PI * 2.22), [20, 46], [-20, 46], [-36, 12]], [[-22, 58], [22, 58]], [[-18, 70], [18, 70]], [[-10, 14], [-6, -30], [6, -10], [10, -40], [6, 14]]],
  camera: () => [rect(-110, -60, 220, 140, 18), [[-46, -60], [-30, -90], [30, -90], [46, -60]], circ(0, 10, 46), circ(0, 10, 22), rect(66, -40, 26, 16, 4)],
  pin: () => [[[0, 70], [-46, -6], ...arc(0, -30, 52, 52, Math.PI * .85, Math.PI * 2.15), [0, 70]], circ(0, -32, 18)],
  pinShape: () => [[0, 70], [-46, -6], ...arc(0, -30, 52, 52, Math.PI * .85, Math.PI * 2.15)],
  flag: () => [[[0, 60], [0, -110]], [[0, -110], [80, -86], [0, -60]]],
  notebook: () => { const p = [rect(-150, -170, 300, 340, 10), [[0, -170], [0, 170]], [[-150, -110], [150, -110]]]; for (let i = 0; i < 6; i++) p.push(circ(-150, -130 + i * 56, 9, 0)); return p; },
  bucket: () => [[[-110, -60], [-80, 120], [80, 120], [110, -60]], ell(0, -60, 110, 26), arc(0, -60, 110, 120, Math.PI, TAU)],
  bucketShape: () => [[-110, -60], [-80, 120], [80, 120], [110, -60]],
  phone: () => [rect(-50, -90, 100, 180, 16), rect(-38, -70, 76, 130, 4), [[-10, 76], [10, 76]]],
  cup: () => [[[-46, -50], [-34, 80], [34, 80], [46, -50]], [[-54, -50], [54, -50]], [[-46, -50], [-40, -72], [40, -72], [46, -50]], [[-42, 0], [42, 0]], [[-38, 36], [38, 36]]],
  cupShape: () => [[-42, 0], [-38, 36], [38, 36], [42, 0]],
  bag: () => [[[-70, -40], [-84, 100], [84, 100], [70, -40], [-70, -40]], arc(-24, -40, 22, 40, Math.PI, TAU), arc(24, -40, 22, 40, Math.PI, TAU)],
  bagShape: () => [[-70, -40], [-84, 100], [84, 100], [70, -40]],
  glass: () => [circ(-20, -20, 70), [[30, 30], [100, 100]], [[36, 44], [92, 100]]],
  card: () => [rect(-150, -95, 300, 190, 18), [[-150, -46], [150, -46]], [[-150, -22], [150, -22]], rect(-112, 12, 50, 38, 6), [[-112, 70], [-20, 70]]],
  cardShape: () => shapeRect(-150, -95, 300, 190, 18),
  doc: () => [[[-80, -110], [40, -110], [80, -70], [80, 110], [-80, 110], [-80, -110]], [[40, -110], [40, -70], [80, -70]], [[-50, -60], [20, -60]], [[-50, -24], [50, -24]], [[-50, 12], [50, 12]], [[-50, 48], [30, 48]]],
  ball: () => [circ(0, 0, 70), arc(-10, -10, 40, 40, 3.6, 4.6)],
  chain: (n, dx, dy) => { const p = []; for (let i = 0; i < n; i++) { const a = Math.atan2(dy, dx); p.push(arc(i * dx, i * dy, 18, 10, 0, TAU + .2).map(([x, y]) => [i * dx + (x - i * dx) * Math.cos(a) - (y - i * dy) * Math.sin(a) * (i % 2 ? .4 : 1), i * dy + (x - i * dx) * Math.sin(a) + (y - i * dy) * Math.cos(a) * (i % 2 ? .4 : 1)])); } return p; },
  envelope: () => [rect(-90, -56, 180, 112, 8), [[-90, -56], [0, 10], [90, -56]]],
  jar: () => [[[-50, -60], [-58, -40], [-58, 90], [58, 90], [58, -40], [50, -60]], rect(-54, -84, 108, 26, 6)],
  umbrella: () => [[...arc(0, 0, 200, 150, Math.PI, TAU)], arc(-133, 0, 67, 30, Math.PI, TAU, 12), arc(0, 0, 66, 30, Math.PI, TAU, 12), arc(133, 0, 67, 30, Math.PI, TAU, 12), [[0, -150], [0, 160], ...arc(-22, 160, 22, 22, 0, Math.PI, 10)]],
  umbShape: () => [...arc(0, 0, 200, 150, Math.PI, TAU)],
  cloud: () => [[...arc(-80, 10, 50, 46, 1.6, 4.4), ...arc(-20, -40, 66, 60, 3.4, 5.9), ...arc(70, -6, 56, 52, 4.4, 7.6), [-80, 56]]],
  cloudShape: () => [...arc(-80, 10, 50, 46, 1.6, 4.4), ...arc(-20, -40, 66, 60, 3.4, 5.9), ...arc(70, -6, 56, 52, 4.4, 7.6)],
  bolt: () => [[[10, -40], [-20, 20], [6, 20], [-12, 80], [34, 0], [8, 0], [24, -40]]],
  hospital: () => [rect(-110, -100, 220, 200, 6), [[-14, -60], [14, -60], [14, -32], [42, -32], [42, -4], [14, -4], [14, 24], [-14, 24], [-14, -4], [-42, -4], [-42, -32], [-14, -32], [-14, -60]], [[-30, 100], [-30, 56], [30, 56], [30, 100]]],
  bill: () => [rect(-90, -46, 180, 92, 6), circ(0, 0, 26), [[-74, -30], [-60, -30]], [[60, 30], [74, 30]]],
  billShape: () => shapeRect(-90, -46, 180, 92, 6),
  wings: () => [[[-90, -10], [-150, -60], [-130, -20], [-170, -10], [-120, 10], [-90, 10]], [[90, -10], [150, -60], [130, -20], [170, -10], [120, 10], [90, 10]]],
  scissors: () => [circ(-60, 34, 24), circ(-60, -34, 24), [[-40, 24], [90, -20], [-38, -20]], [[-40, -24], [90, 20], [-38, 18]]],
  gauge: () => { const p = [arc(0, 0, 130, 130, Math.PI, TAU, 30), [[-150, 0], [150, 0]]]; for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; p.push([[Math.cos(a) * 112, Math.sin(a) * 112], [Math.cos(a) * 130, Math.sin(a) * 130]]); } return p; },
  laptop: () => [rect(-90, -70, 180, 110, 8), rect(-74, -56, 148, 82, 2), [[-110, 40], [110, 40], [124, 60], [-124, 60], [-110, 40]]],
  box: () => [[[-60, -30], [0, -60], [60, -30], [60, 50], [0, 80], [-60, 50], [-60, -30]], [[-60, -30], [0, 0], [60, -30]], [[0, 0], [0, 80]]],
  coin: (y = 0, w = 80) => [ell(0, y, w, w * .3)],
  bank: () => [[[-130, -50], [0, -120], [130, -50], [-130, -50]], [[-120, 80], [120, 80]], [[-140, 104], [140, 104]], [[-90, -36], [-90, 80]], [[-60, -36], [-60, 80]], [[-15, -36], [-15, 80]], [[15, -36], [15, 80]], [[60, -36], [60, 80]], [[90, -36], [90, 80]]],
  chartUp: () => [[[-120, -100], [-120, 100], [130, 100]], [[-100, 70], [-50, 30], [-10, 50], [40, -10], [70, 0], [120, -80]], [[92, -80], [120, -80], [118, -52]]],
  briefcase: () => [rect(-100, -50, 200, 130, 12), [[-36, -50], [-32, -80], [32, -80], [36, -50]], [[-100, 0], [100, 0]], rect(-14, -10, 28, 22, 4)],
  gear: (r = 70) => { const o = []; const n = 10; for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU; const k = i % 4; const rr = k === 1 || k === 2 ? r + 18 : r; o.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return [o, circ(0, 0, r * .36)]; },
  brain: () => [[...arc(-40, -30, 50, 46, 2.2, 5.0), ...arc(20, -54, 46, 36, 3.6, 5.9), ...arc(70, -10, 44, 48, 4.6, 7.6), ...arc(30, 42, 52, 34, .1, 2.6), ...arc(-40, 30, 50, 34, 1.0, 3.8)], qb([-10, -70], [0, 0], [-20, 60]), qb([40, -40], [20, 0], [56, 30])],
  cart: () => [[[-140, -80], [-100, -80], [-70, 50], [100, 50], [120, -40], [-90, -40]], circ(-50, 84, 18), circ(80, 84, 18)],
  wand: () => [[[-80, 80], [40, -40]], [[60, -100], [72, -66], [108, -64], [80, -42], [90, -8], [60, -28], [30, -8], [40, -42], [12, -64], [48, -66], [60, -100]]],
  stairs: (n, sw, sh) => { const o = [[0, 0]]; for (let i = 0; i < n; i++) { o.push([i * sw, -i * sh - sh], [(i + 1) * sw, -i * sh - sh]); } return [o]; },
  sapling: () => [[[0, 60], [0, -40]], [[0, -10], [-40, -40], [-60, -30], [-30, -6], [0, -10]], [[0, -30], [36, -66], [60, -56], [30, -30], [0, -30]], [[-70, 60], [70, 60]]],
  battery: () => [rect(-90, -46, 170, 92, 10), rect(80, -18, 16, 36, 4), rect(-76, -32, 36, 64, 4)],
  play: () => [rect(-150, -60, 300, 120, 30)],
  bell: () => [[[-40, 40], [-36, -10], ...arc(0, -16, 38, 44, Math.PI, TAU), [36, -10], [40, 40], [-40, 40]], arc(0, 46, 14, 12, 0, Math.PI), [[0, -60], [0, -70]]],
};
