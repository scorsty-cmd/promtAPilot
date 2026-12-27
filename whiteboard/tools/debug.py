# print page errors/console of a page (quick check before rendering)
import asyncio, os, sys, functools, http.server, threading
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=ROOT)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        pg=await b.new_page(); pg.on("pageerror",lambda e:print("ERR:",e,e.stack)); pg.on("console",lambda m:print("LOG:",m.text[:400],m.location))
        await pg.goto(f"http://127.0.0.1:{s.server_address[1]}/{sys.argv[1]}")
        for _ in range(40):
            await asyncio.sleep(.5)
            if await pg.evaluate("window.ready===true"): print("READY"); break
        await b.close()
asyncio.run(main())
