# Mix for "3 ETFs That Can Make You a Millionaire". Per the user's standing request: NO pen sound at all, music barely audible.
import json, numpy as np, pyloudnorm as pyln, soundfile as sf
SR = 48000
D = '/home/claude/studio/whiteboard/projects/etf-millionaire/'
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
for i, e in enumerate(d['sfx']):
    if e['k'] == 'coin': put(fx, e['t'], clink(i), .12)
for b in d['boards']:
    if b['chapter']: t = b['t'] + 1.95; put(fx, t, tone(659.3, 1.6, .5), .14); put(fx, t + .1, tone(987.8, 1.4, .45), .1)

# ---- music: new bed for this video — soft Karplus-Strong guitar, 84 BPM, F C Dm Bb (I-V-vi-IV in F) ----
def ks(freq, dur, bright=.45):
    n = int(dur * SR); p = int(SR / freq); b = rng.uniform(-1, 1, p) * (1 - bright) + bright * np.sign(rng.uniform(-1, 1, p)) * .5
    out = np.zeros(n)
    for i in range(n): x = b[i % p]; out[i] = x; b[i % p] = .4982 * (x + b[(i + 1) % p])
    return out
notes = {'F2': 87.31, 'C3': 130.81, 'F3': 174.61, 'A3': 220.0, 'C4': 261.63, 'G3': 196.0, 'E4': 329.63, 'D3': 146.83, 'D4': 293.66, 'Bb2': 116.54, 'Bb3': 233.08, 'C2': 65.41, 'G2': 98.0, 'E3': 164.81, 'F4': 349.23}
chords = [['F2', 'C3', 'F3', 'A3', 'C4'], ['C3', 'G3', 'C4', 'E3', 'E4'], ['D3', 'A3', 'D4', 'F3', 'F4'], ['Bb2', 'F3', 'Bb3', 'D4', 'F4']]
cache = {}; beat = 60 / 84; music = np.zeros(N); pattern = [0, 2, 4, 3, 1, 3, 2, 4]
bar = 0; t = 0.0
while t < END:
    ch = chords[bar % 4]
    for k, idx in enumerate(pattern):
        nm = ch[idx]
        if nm not in cache: cache[nm] = ks(notes[nm], 2.6)
        put(music, t + k * beat / 2 + rng.normal(0, .007), cache[nm], (.85 if k == 0 else .5) * (1 + rng.normal(0, .06)))
    t += 4 * beat; bar += 1
music = bp(music, 60, 4500)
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
