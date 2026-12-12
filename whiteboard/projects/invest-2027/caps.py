# Caption chunks for the Reels, with the original casing/punctuation on the prep.py timeline
import json, re
from prep import SEG, TR, V1, V2
out = []
for f in (V1, V2):
    raw = [(w['s'], w['e'], w['w'].strip()) for s in json.load(open(TR[f])) for w in s['words']]
    m = []
    for s, e, w in raw:
        if m and re.match(r'^[,.]\d', w): m[-1] = (m[-1][0], e, m[-1][2] + w)
        else: m.append((s, e, w))
    for s, e, w in m:
        seg = [g for g in SEG if g[0] == f and g[1] <= s + 1e-6][-1]; off = seg[3] - seg[1]
        out.append([round(s + off, 2), round(e + off, 2), w.rstrip(',.!?') if not re.search(r'\d[.,]$', w) else w.rstrip(',.')])
ch, cur = [], []
for i, w in enumerate(out):
    cur.append(w)
    nxt = out[i + 1] if i + 1 < len(out) else None
    if len(cur) >= 3 or not nxt or nxt[0] - w[1] > .35 or sum(len(x[2]) for x in cur) > 16: ch.append(cur); cur = []
json.dump(ch, open('caps.json', 'w'))
print(len(ch), ch[:4])
