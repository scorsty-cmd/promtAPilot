# Mix for "The Average American Is Worse Off Than You Think". Per the user's standing request: NO pen sound, music barely audible.
# New: felt-piano bed (Am F C G, 80 BPM), stamp thump, battery-drain blip, passing car.
import json, numpy as np, pyloudnorm as pyln, soundfile as sf
SR = 48000
D = '/home/claude/promtapilot/whiteboard/projects/average-american/'
d = json.load(open(D + 'sched.json')); END = d['END']; N = int(END * SR)
rng = np.random.default_rng(11)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def put(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(len(buf), i + len(sig))
    if i < len(buf) and j > i: buf[i:j] += sig[:j - i] * g
meter = pyln.Meter(SR)
def lufs(x): return meter.integrated_loudness(x)

# ---- voice (prep.py output: the user's two recordings with breathing room before each chapter) ----
v, sr = sf.read(D + 'voice.wav'); assert sr == SR
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
X = np.fft.rfft(voice); f = np.fft.rfftfreq(N, 1 / SR); X *= 1 / np.sqrt(1 + (70 / np.maximum(f, 1)) ** 4); voice = np.fft.irfft(X, N)
voice *= 10 ** ((-16.5 - lufs(voice)) / 20)

# ---- fx: soft eraser rub + very soft whoosh on pans + gentle chapter chime (no pen) ----
fx = np.zeros(N)
for e in d['sfx']:
    if e['k'] == 'erase':
        n = int(e['d'] * SR); tt = np.arange(n) / SR; s = bp(rng.standard_normal(n), 300, 2200)
        put(fx, e['t'], s * (.6 + .4 * np.sin(2 * np.pi * 3.2 * tt) ** 2) * np.sin(np.pi * tt / e['d']) ** .5, .45)
    if e['k'] == 'whoosh':
        n = int(.9 * SR); tt = np.arange(n) / SR; s = rng.standard_normal(n); out = np.zeros(n); seg = 2048
        for k in range(0, n, seg):
            c = 400 + 2200 * np.sin(np.pi * k / n); out[k:k + seg] = bp(s[k:k + seg], c * .6, c * 1.5)[:len(out[k:k + seg])]
        put(fx, e['t'], out * np.sin(np.pi * tt / .9) ** 2, .25)
def tone(fr, dur, dec):
    tt = np.arange(int(dur * SR)) / SR
    return sum(a * np.sin(2 * np.pi * fr * m * tt) for m, a in [(1, 1), (2.76, .3), (5.4, .1)]) * np.exp(-tt / dec) * np.minimum(1, tt / .004)
def clink(seed):
    r = np.random.default_rng(seed); tt = np.arange(int(.35 * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * r.uniform(.98, 1.02) * tt) * np.exp(-tt / dk) for f, a, dk in [(2650, 1, .09), (4120, .5, .06), (5890, .3, .04)]) * np.minimum(1, tt / .002)
for e in d['sfx']:
    if e['k'] == 'thud':   # low "boom" under camera shakes
        tt = np.arange(int(1.2 * SR)) / SR; f0 = 62 * np.exp(-tt * 1.2)
        s = np.sin(2 * np.pi * np.cumsum(f0) / SR) * np.exp(-tt / .28) + bp(rng.standard_normal(len(tt)), 40, 400) * np.exp(-tt / .06) * .3
        put(fx, e['t'], s * np.minimum(1, tt / .005), .9 * min(1, e['a'] / 14))
    if e['k'] == 'coin':
        put(fx, e['t'], clink(int(e['t'] * 10)), .5); put(fx, e['t'] + .09, clink(int(e['t'] * 10) + 1), .3)
    if e['k'] == 'alarm':  # faint two-tone swell (not a siren), follows the red flash pulses
        n = int(e['d'] * SR); tt = np.arange(n) / SR; env = np.sin(np.pi * tt / e['d'] * e['n']) ** 2 * (1 - tt / e['d'] * .35)
        s = (np.sin(2 * np.pi * 440 * tt) + .6 * np.sin(2 * np.pi * 466.2 * tt)) * env
        put(fx, e['t'], bp(s, 200, 3000), .1)
for b in d['boards']:
    if b['chapter']: t = b['t'] + 1.05; put(fx, t, tone(523.3, 1.6, .5), .14); put(fx, t + .1, tone(784.0, 1.4, .45), .1)

for e in d['sfx']:
    if e['k'] == 'stamp':
        tt = np.arange(int(.4 * SR)) / SR; put(fx, e['t'], (np.sin(2 * np.pi * 110 * np.exp(-tt * 3) * tt) * np.exp(-tt / .07) + bp(rng.standard_normal(len(tt)), 200, 1800) * np.exp(-tt / .025) * .35) * np.minimum(1, tt / .002), .5)
    if e['k'] == 'drain':   # soft falling blip when the CASH LEFT battery loses a cell
        for m, fr in enumerate((659.3, 523.3, 392.0)):
            tt = np.arange(int(.5 * SR)) / SR; put(fx, e['t'] + m * .11, np.sin(2 * np.pi * fr * tt) * np.exp(-tt / .12) * np.minimum(1, tt / .004), .22)
    if e['k'] == 'car':
        n = int(2.2 * SR); tt = np.arange(n) / SR; s = bp(rng.standard_normal(n), 60, 420); put(fx, e['t'], s * np.sin(np.pi * np.minimum(1, tt / 2.2)) ** 1.5, .4)

# ---- music: new bed, felt-piano arpeggio, 80 BPM, Am F C G (thoughtful, a little uneasy) ----
def piano(fr, dur=3.2):
    tt = np.arange(int(dur * SR)) / SR; o = np.zeros(len(tt))
    for h, a in ((1, 1), (2, .42), (3, .16), (4, .07), (5, .03)): o += a * np.sin(2 * np.pi * fr * h * np.sqrt(1 + 4e-4 * h * h) * tt + h) * np.exp(-tt / (1.3 / h ** .6))
    return o * np.minimum(1, tt / .008)
mid = lambda n: 440 * 2 ** ((n - 69) / 12)
chords = [[45, 57, 60, 64, 71], [41, 53, 57, 60, 67], [48, 55, 60, 64, 67], [43, 55, 59, 62, 69]]
cache = {}; beat = 60 / 80; music = np.zeros(N); pattern = [0, 2, 3, 4, 3, 2, 1, 3]; bar = 0; t = 0.0
while t < END:
    ch = chords[bar % 4]
    for k, idx in enumerate(pattern):
        if bar % 8 == 7 and k > 4: continue
        nm = ch[idx]; cache.setdefault(nm, piano(mid(nm)))
        put(music, t + k * beat / 2 + rng.normal(0, .008), cache[nm], (.9 if k == 0 else .42) * (1 + rng.normal(0, .08)))
    t += 4 * beat; bar += 1
music = bp(music, 60, 3200)
env = np.abs(voice); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); env = env / (env.max() + 1e-9)
duck = 1 - .5 * np.clip(env * 6, 0, 1)
tt = np.arange(N) / SR; music *= np.minimum(1, tt / 2) * np.minimum(1, (END - tt) / 3)
music *= 10 ** ((-36 - lufs(music)) / 20) * duck      # barely audible (was -28 in earlier videos)
fx *= 10 ** ((-38 - lufs(fx)) / 20)
mix = voice + music + fx
mix *= 10 ** ((-14 - lufs(mix)) / 20)
lim = 10 ** (-1.5 / 20)
for _ in range(3):
    mix = np.tanh(mix / lim) * lim; mix *= 10 ** ((-14 - lufs(mix)) / 20)
mix = np.tanh(mix / lim) * lim
print('LUFS', round(lufs(mix), 2), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
sf.write(D + 'out/mix.wav', mix.astype(np.float32), SR)
sf.write(D + 'out/bed.wav', (music * 10 ** (2.2 / 20)).astype(np.float32), SR)  # music only, for the Reel's end card
