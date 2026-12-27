# scan the whole film for JS errors (no video output). Usage - python3 scan.py PAGE STEP
import asyncio, sys, render
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=render.ARGS); pg=await b.new_page()
        await pg.goto(f"http://127.0.0.1:{render.serve()}/{sys.argv[1]}"); await pg.wait_for_function("window.ready===true")
        print(await pg.evaluate("(st)=>{const bad=[];for(let t=0;t<window.END;t+=st){try{window.seek(t)}catch(e){bad.push([t.toFixed(2),String(e)])}}return JSON.stringify(bad.slice(0,20))}",float(sys.argv[2]) if len(sys.argv)>2 else .1)); await b.close()
asyncio.run(main())
