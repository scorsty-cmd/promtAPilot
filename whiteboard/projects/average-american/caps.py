# Caption chunks for the Reels on the prep.py timeline (original casing; ≤3 words / 16 chars per chunk)
import json, re
from prep import words_on_timeline
out = [[s, e, w.rstrip(',.!?') if not re.search(r'\d[.,]$', w) else w.rstrip(',.')] for s, e, w in words_on_timeline()]
ch, cur = [], []
for i, w in enumerate(out):
    cur.append(w); nxt = out[i + 1] if i + 1 < len(out) else None
    if len(cur) >= 3 or not nxt or nxt[0] - w[1] > .35 or sum(len(x[2]) for x in cur) > 16: ch.append(cur); cur = []
json.dump(ch, open('caps.json', 'w')); print(len(ch))
