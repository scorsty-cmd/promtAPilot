import json, subprocess, numpy as np, pyloudnorm as pyln, soundfile as sf
SR = 48000
d = json.load(open('/home/claude/studio/rd/sched.json')); END = d['END']; N = int(END * SR)
rng = np.random.default_rng(5)
def load(f):
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).astype(np.float64)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def put(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(len(buf), i + len(sig))
    if i < len(buf) and j > i: buf[i:j] += sig[:j - i] * g

# ---- voice: the user's two recordings, untouched except a gentle 70 Hz high-pass and level ----
v1 = load('/mnt/user-data/uploads/26d78df5-WhatsApp_Audio_2026-12-10_at_20.55.06.mpeg'); v2 = load('/mnt/user-data/uploads/a1716323-WhatsApp_Audio_2026-12-10_at_20.55.16.mpeg')
voice = np.zeros(N); put(voice, 0, v1); put(voice, 137.8, v2)
X = np.fft.rfft(voice); f = np.fft.rfftfreq(N, 1 / SR); X *= 1 / np.sqrt(1 + (70 / np.maximum(f, 1)) ** 4); voice = np.fft.irfft(X, N)
meter = pyln.Meter(SR); voice *= 10 ** ((-16.5 - meter.integrated_loudness(voice)) / 20)

# ---- pen: soft felt-marker scribble following every stroke ----
pen = np.zeros(N); base = bp(rng.standard_normal(SR * 4), 1800, 7000)
for it in d['items']:
    for (a, b) in it['segs']:
        L = b - a
        if L < .03: continue
        n = int(L * SR); off = rng.integers(0, len(base) - n - 1) if n < len(base) - 1 else 0
        s = base[off:off + n] if n < len(base) - 1 else np.resize(base, n)
        tt = np.arange(n) / SR
        wob = .65 + .35 * np.abs(np.sin(2 * np.pi * (5 + rng.random() * 4) * tt + rng.random() * 6))
        env = np.minimum(1, tt / .015) * np.minimum(1, (L - tt) / .03)
        g = .5 if it['k'] == 'f' else (.32 if it['k'] == 't' else .42)
        put(pen, a, s * wob * env, g)
# ---- eraser rub, whoosh on pans, soft chime on chapters ----
fx = np.zeros(N)
for e in d['sfx']:
    if e['k'] == 'erase':
        n = int(e['d'] * SR); tt = np.arange(n) / SR; s = bp(rng.standard_normal(n), 300, 2600)
        put(fx, e['t'], s * (.6 + .4 * np.sin(2 * np.pi * 3.2 * tt) ** 2) * np.sin(np.pi * tt / e['d']) ** .5, .55)
    if e['k'] == 'whoosh':
        n = int(.9 * SR); tt = np.arange(n) / SR; s = rng.standard_normal(n)
        out = np.zeros(n); seg = 2048
        for k in range(0, n, seg):
            c = 400 + 2600 * np.sin(np.pi * k / n); out[k:k + seg] = bp(s[k:k + seg], c * .6, c * 1.5)[:len(out[k:k + seg])]
        put(fx, e['t'], out * np.sin(np.pi * tt / .9) ** 2, .35)
def tone(fr, dur, dec):
    tt = np.arange(int(dur * SR)) / SR
    return sum(a * np.sin(2 * np.pi * fr * m * tt) for m, a in [(1, 1), (2.76, .35), (5.4, .12)]) * np.exp(-tt / dec) * np.minimum(1, tt / .004)
for b in d['boards']:
    if b['chapter']: t = b['t'] + 1.95; put(fx, t, tone(784, 1.6, .5), .16); put(fx, t + .09, tone(1175, 1.4, .45), .12)

# ---- music: Karplus-Strong fingerpicked guitar, 84 BPM, I-V-vi-IV in C ----
def ks(freq, dur, bright=.5):
    n = int(dur * SR); p = int(SR / freq); buf = rng.uniform(-1, 1, p) * (1 - bright) + bright * np.sign(rng.uniform(-1, 1, p)) * .5
    out = np.zeros(n); b = buf.copy()
    for i in range(n): v = b[i % p]; out[i] = v; b[i % p] = .4985 * (v + b[(i + 1) % p])
    return out
notes = {'C3': 130.81, 'E3': 164.81, 'G3': 196.0, 'A2': 110.0, 'B2': 123.47, 'F2': 87.31, 'G2': 98.0, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F3': 174.61, 'A3': 220.0, 'B3': 246.94, 'G4': 392.0}
chords = [['C3', 'G3', 'C4', 'E4'], ['G2', 'D4', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C4'], ['F2', 'C4', 'F3', 'A3']]
cache = {}
beat = 60 / 84; music = np.zeros(N)
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
bar = 0; t = 0.0
while t < END:
    ch = chords[bar % 4]
    for k, idx in enumerate(pattern):
        nm = ch[idx] if k else ch[0]
        key = nm
        if key not in cache: cache[key] = ks(notes[nm], 2.4)
        put(music, t + k * beat / 2 + rng.normal(0, .006), cache[key], (.9 if k == 0 else .55) * (1 + rng.normal(0, .06)))
    t += 4 * beat; bar += 1
music = bp(music, 60, 5000)
# fades, ducking under voice (envelope follower)
env = np.abs(voice); k = int(.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); env = env / (env.max() + 1e-9)
duck = 1 - .55 * np.clip(env * 6, 0, 1)
tt = np.arange(N) / SR; music *= np.minimum(1, tt / 2) * np.minimum(1, (END - tt) / 3)
def lufs(x): return meter.integrated_loudness(x)
music *= 10 ** ((-28 - lufs(music)) / 20) * duck
pen *= 10 ** ((-35 - lufs(pen)) / 20)
fx *= 10 ** ((-33 - lufs(fx)) / 20)
mix = voice + music + pen + fx
mix *= 10 ** ((-14 - lufs(mix)) / 20)
lim = 10 ** (-1.5 / 20)
for _ in range(3):
    mix = np.tanh(mix / lim) * lim
    mix *= 10 ** ((-14 - lufs(mix)) / 20)
mix = np.tanh(mix / lim) * lim
print('LUFS', round(lufs(mix), 2), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
bed = music + pen + fx
for a, b in [(5, 15), (60, 70), (150, 160), (200, 210)]:
    i, j = int(a * SR), int(b * SR); print(a, b, 'voice-bed dB', round(20 * np.log10(np.sqrt(np.mean(voice[i:j] ** 2)) / np.sqrt(np.mean(bed[i:j] ** 2))), 1))
sf.write('/home/claude/studio/rd/out/mix.wav', mix.astype(np.float32), SR)
g = 10 ** ((-14 - (-14)) / 20)
np.savez('/home/claude/studio/rd/out/stems.npz', voice=voice.astype(np.float32), music=music.astype(np.float32), pf=(pen + fx).astype(np.float32))
