import sys,json
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8')
out={}
for f in sys.argv[1:]:
    import subprocess,numpy as np
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    segs,_=m.transcribe(a,word_timestamps=True,beam_size=5)
    L=[]
    for s in segs:
        L.append({'s':round(s.start,2),'e':round(s.end,2),'t':s.text.strip(),'w':[(round(w.start,2),round(w.end,2),w.word) for w in s.words]})
    out[f]=L
json.dump(out,open('tr.json','w'))
for f,L in out.items():
    print('=== ',f)
    for s in L: print(f"[{s['s']:.1f}-{s['e']:.1f}] {s['t']}")
