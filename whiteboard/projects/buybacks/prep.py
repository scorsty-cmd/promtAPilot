# Voice track with ~2 s breathing room before each chapter title (cuts sit in the recordings' digital silence) + words.json on that timeline.
import json, re, subprocess, numpy as np, soundfile as sf
SR = 48000
U = '/mnt/user-data/uploads/'
V1, V2 = U + '06f70ca6-WhatsApp_Audio_2026-12-13_at_22.10.10.mpeg', U + 'aed616c4-WhatsApp_Audio_2026-12-13_at_22.10.22.mpeg'
TRK = {V1: 'a1.wav', V2: 'a2.wav'}
P = 2.0
CUTS1 = [0, 49.68, 67.12, 123.68, 168.83]; CUTS2 = [0, 29.28, 48.12, 66.12, 92.03]
SEG = []; d = 0
for f, C in ((V1, CUTS1), (V2, CUTS2)):
    for i in range(len(C) - 1):
        if SEG: d += P
        SEG.append((f, C[i], C[i + 1], round(d, 2))); d += C[i + 1] - C[i]
def load(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def words_on_timeline(keep_case=False):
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
        x = src[f][int(a * SR):int(b * SR)]; i = int(dd * SR); voice[i:i + len(x)] += x
    sf.write('voice.wav', voice, SR)
    norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
    W = [[s, e, norm(w)] for s, e, w in words_on_timeline() if norm(w)]
    json.dump(W, open('words.json', 'w'))
    print('SEG', [(round(s[3], 2)) for s in SEG]); print('end', round(end, 2), len(W), W[-1])
