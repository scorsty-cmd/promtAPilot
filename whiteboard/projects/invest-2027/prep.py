# Builds the voice track with breathing room before each chapter title, and words.json on that timeline.
import json, re, subprocess, numpy as np, soundfile as sf
SR = 48000
U = '/mnt/user-data/uploads/'
V1, V2 = U + '226c0a8f-AUD-20261212-WA0002.mp3', U + 'f15c18b7-AUD-20261212-WA0003.mp3'
TR = {V1: '/home/claude/ws_audio/226c0a8f-AUD-20261212-WA0002.mp3.json', V2: '/home/claude/ws_audio/f15c18b7-AUD-20261212-WA0003.mp3.json'}
# (file, src_start, src_end, dst_start) — cuts sit in digital silence
SEG = [(V1, 0, 20.0, 0), (V1, 20.0, 61.45, 21.3), (V1, 61.45, 109.71, 64.35), (V2, 0, 97.1, 113.4), (V2, 97.1, 159.56, 211.4)]
def main():
    def load(f):
        a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        return np.frombuffer(a, np.float32)
    end = SEG[-1][3] + SEG[-1][2] - SEG[-1][1]
    voice = np.zeros(int((end + 1) * SR), np.float32); src = {V1: load(V1), V2: load(V2)}
    for f, a, b, d in SEG:
        x = src[f][int(a * SR):int(b * SR)]; i = int(d * SR); voice[i:i + len(x)] += x
    sf.write('voice.wav', voice, SR)
    def norm(w): return re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
    words = []
    for f in (V1, V2):
        raw = [(w['s'], w['e'], w['w'].strip()) for s in json.load(open(TR[f])) for w in s['words']]
        merged = []
        for s, e, w in raw:  # "$1" ",500" -> "1500"
            if merged and re.match(r'^[,.]\d', w): merged[-1] = (merged[-1][0], e, merged[-1][2] + w)
            else: merged.append((s, e, w))
        for s, e, w in merged:
            seg = [g for g in SEG if g[0] == f and g[1] <= s + 1e-6][-1]
            off = seg[3] - seg[1]; n = norm(w)
            if n: words.append([round(s + off, 2), round(e + off, 2), n])
    json.dump(words, open('words.json', 'w'))
    print('voice end', round(end, 2), 'words', len(words), 'last', words[-1])

if __name__ == "__main__": main()
