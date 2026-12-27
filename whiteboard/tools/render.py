import asyncio, base64, functools, http.server, os, subprocess, sys, json
import threading
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); ARGS=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def serve():
    s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=ROOT))
    threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_address[1]
async def grab(pg,t,q=.92):
    u=await pg.evaluate(f"(window.seek({t}),document.getElementById('c').toDataURL('image/jpeg',{q}))")
    return base64.b64decode(u.split(",",1)[1])
async def main():
    mode,page=sys.argv[1],sys.argv[2]; d=os.path.join(ROOT,os.path.dirname(page)); SD=os.environ.get("SD",f"{d}/stills"); os.makedirs(SD,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS)
        vw=(1080,1920) if "reel" in page else (1920,1080); pg=await b.new_page(viewport={"width":vw[0],"height":vw[1]}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.on("console",lambda m:print("LOG:",m.text) if m.type in("log","warning","error") else None)
        await pg.goto(f"http://127.0.0.1:{serve()}/{page}"); await pg.wait_for_function("window.ready===true",timeout=120000)
        if mode=="stills":
            for t in sys.argv[3:]: open(f"{SD}/t_{float(t):06.2f}.jpg","wb").write(await grab(pg,float(t)))
        elif mode=="sched":
            open(f"{d}/sched.json","w").write(json.dumps(await pg.evaluate("window.exportSched()")))
        elif mode=="video":
            t0,t1,out=float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]; fps=int(sys.argv[6]) if len(sys.argv)>6 else 30
            tmp=out[:-4]+".part.mp4"
            ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(fps),"-i","-","-c:v","libx264",
                "-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-r",str(fps),tmp],stdin=subprocess.PIPE)
            n=round((t1-t0)*fps)
            for i in range(n): ff.stdin.write(await grab(pg,t0+i/fps))
            ff.stdin.close()
            if ff.wait()==0: os.replace(tmp,out); print("done",out)
        if errs: print("PAGE ERRORS:",*errs[:10],sep="\n  ")
        await b.close()
if __name__=="__main__": asyncio.run(main())
