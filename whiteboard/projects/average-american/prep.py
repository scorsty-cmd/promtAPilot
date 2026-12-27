# Voice track with breathing room for the chapter cards + words.json on that timeline. Usage: V1=... V2=... python3 prep.py
import json, os, re, subprocess, numpy as np, soundfile as sf
SR = 48000
V = [os.environ.get('V1', '/mnt/user-data/uploads/9c081403-AUD-20261227-WA0000.mp3'), os.environ.get('V2', '/mnt/user-data/uploads/9f3955c9-AUD-20261227-WA0001.mp3')]
# cuts (s) and the pause inserted before each segment
PLAN = [(0, [0, 58.62, 128.55], [.35, 2.6]), (1, [0, 48.45, 101.05, 128.5, 169.6], [2.6, 2.6, 2.6, .7])]
SEG = []; d = 0
for f, C, PS in PLAN:
    for i in range(len(C) - 1):
        d += PS[i]; SEG.append((f, C[i], C[i + 1], round(d, 2))); d += C[i + 1] - C[i]
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', V[f], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def words_on_timeline():
    out = []
    for f in (0, 1):
        m = []
        for w, s, e in json.load(open(f'tr{f}.json')):
            if m and re.match(r'^[,.%]\d*', w): m[-1] = (m[-1][0], e, m[-1][2] + w)
            else: m.append((s, e, w))
        for s, e, w in m:
            g = [g for g in SEG if g[0] == f and g[1] <= s + .15][-1]; off = g[3] - g[1]
            out.append([round(s + off, 2), round(e + off, 2), w])
    return out
if __name__ == '__main__':
    end = SEG[-1][3] + SEG[-1][2] - SEG[-1][1]; voice = np.zeros(int((end + 1) * SR), np.float32); src = [load(0), load(1)]
    for f, a, b, dd in SEG:
        x = src[f][int(a * SR):int(b * SR)].copy(); n = int(.01 * SR)
        print('cut level', round(float(np.abs(x[:n*4]).max()), 4), round(float(np.abs(x[-n*4:]).max()), 4))
        x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); i = int(dd * SR); voice[i:i + len(x)] += x
    sf.write('voice.wav', voice, SR)
    norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
    W = [[s, e, norm(w)] for s, e, w in words_on_timeline() if norm(w)]
    json.dump(W, open('words.json', 'w')); print('SEG', [s[3] for s in SEG], 'end', round(end, 2), len(W)); print(' '.join(f"{w[2]}" for w in W))
