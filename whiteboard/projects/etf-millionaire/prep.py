# Voice track with breathing room before each chapter title (cuts sit in the recordings' silences) + words.json on that timeline.
import json, re, subprocess, numpy as np, soundfile as sf
SR = 48000
U = '/mnt/user-data/uploads/'
V1, V2 = U + '307b7460-WhatsApp_Audio_2026-12-16_at_14.10.23.mpeg', U + 'a47eb4f6-WhatsApp_Audio_2026-12-16_at_14.10.29.mpeg'
TRK = {V1: 'a1.wav', V2: 'a2.wav'}
# (file, cut points, pause inserted BEFORE each segment)  hook | QQQ ‖ VTI | SCHD | outro
PLAN = [(V1, [0, 23.75, 127.95], [0, 2.0]), (V2, [0, 104.2, 193.75, 196.6], [2.0, 2.0, .9])]
SEG = []; d = 0
for f, C, PS in PLAN:
    for i in range(len(C) - 1):
        d += PS[i]; SEG.append((f, C[i], C[i + 1], round(d, 2))); d += C[i + 1] - C[i]
def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def words_on_timeline():
    tr = json.load(open('tr.json')); out = []
    for f in (V1, V2):
        raw = [(w[0], w[1], w[2].strip()) for s in tr[TRK[f]] for w in s['w']]
        m = []
        for s, e, w in raw:
            if m and re.match(r'^[,.]\d', w): m[-1] = (m[-1][0], e, m[-1][2] + w)
            else: m.append((s, e, w))
        for s, e, w in m:
            seg = [g for g in SEG if g[0] == f and g[1] <= s + .15][-1]; off = seg[3] - seg[1]
            out.append([round(s + off, 2), round(e + off, 2), w])
    return out
if __name__ == '__main__':
    end = SEG[-1][3] + SEG[-1][2] - SEG[-1][1]
    voice = np.zeros(int((end + 1) * SR), np.float32); src = {V1: load(V1), V2: load(V2)}
    for f, a, b, dd in SEG:
        x = src[f][int(a * SR):int(b * SR)].copy(); n = int(.01 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        i = int(dd * SR); voice[i:i + len(x)] += x
    sf.write('voice.wav', voice, SR)
    norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
    W = [[s, e, norm(w)] for s, e, w in words_on_timeline() if norm(w)]
    json.dump(W, open('words.json', 'w'))
    print('SEG', [(round(s[3], 2)) for s in SEG]); print('end', round(end, 2), len(W), W[-1])
