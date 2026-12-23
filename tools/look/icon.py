# Draws the app icon: the R from the title sign, lit up, on the blue pegboard. Writes build/icon.png and build/icon.ico.
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
from PIL import Image, ImageDraw
async def main():
    serve()
    async with async_playwright() as pw:
        b, p = await open_page(pw, 900, 900)
        await p.evaluate("""()=>{document.getElementById('splash').hidden=true;const T=__cw.title,M=__cw.mach;M.parts=M.parts.filter(q=>q.id==='L0');const q=M.parts[0];q.x=0;q.y=17.35;M.wires=[];__cw.rebuild();__cw.titleRun();document.getElementById('title').hidden=true;
          const o=__cw.titleFrame,s=__cw.st;s.look0=s.look.bind(s);s.look=()=>({...s.look0(),vig:.2});window.__icon=()=>{const v=__cw.views.get('L0'),a=new Float32Array([3]);v.upd(a,0);v.lamps(()=>1);s.bulb.color.set('#ffb765');s.bulb.position.set(0,15.2,5);s.bulb.intensity=14;s.eye=null;Object.assign(s.g,{x:0,y:15.12,z:1,d:9.2,az:-.16,po:-.03});Object.assign(s.c,s.g);s.place(true);s.pr=1;s.setQuality('rich');s.size();s.render();};__cw.hold(window.__icon);}""")
        await p.wait_for_timeout(4000); await p.screenshot(path='/tmp/icon_raw.png', timeout=90000); print([l[:300] for l in p.logs][:4]); await b.close()
    im = Image.open('/tmp/icon_raw.png').convert('RGBA'); S = im.width; m = Image.new('L', (S * 2, S * 2), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, S * 2 - 1, S * 2 - 1), radius=int(S * .36), fill=255); im.putalpha(m.resize((S, S), Image.LANCZOS))
    d = os.path.join(os.path.dirname(__file__), '..', '..', 'build'); im.resize((512, 512), Image.LANCZOS).save(os.path.join(d, 'icon.png')); im.resize((256, 256), Image.LANCZOS).save(os.path.join(d, 'icon.ico'), sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
asyncio.run(main())
