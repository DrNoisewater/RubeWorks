# Stills of the title sequence: python tools/look/title.py desk|phone [mid|rich] [seconds,seconds,...]
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
W=sys.argv[1]; Q=sys.argv[2] if len(sys.argv)>2 else 'mid'; TS=[float(x) for x in (sys.argv[3] if len(sys.argv)>3 else '1.5,4.2,6.6,8.2,9.6,14').split(',')]
async def main():
    serve()
    async with async_playwright() as pw:
        ph=W=='phone'; b,p=await open_page(pw,390 if ph else 1300,844 if ph else 800,ph)
        low="()=>{__cw.st.setQuality('fast');__cw.st.pr=.3;__cw.st.size()}"; await p.evaluate(low)
        if 'splash' in sys.argv:
            for t in (1500,2500): await p.wait_for_timeout(t); await p.screenshot(path=OUT+f'/s{W[0]}_{t}.jpg',type='jpeg',quality=85,timeout=90000)
        await p.evaluate("()=>{document.getElementById('splash').hidden=true}")
        await p.evaluate("()=>{__cw.titleRun()}")
        for i,t in enumerate(TS):
            await p.evaluate("""async t=>{const T=__cw.title;let n=0;while(T.t<t&&n++<900){const r=__cw.st.render;__cw.st.render=()=>{};__cw.titleFrame(.04);__cw.st.render=r;if(n%20==0)await new Promise(r=>setTimeout(r,0));}}""",t)
            await p.evaluate("([q,pr])=>{__cw.st.pr=pr;__cw.st.setQuality(q);__cw.st.size()}",[Q,2 if ph else 1]); await p.evaluate("()=>{__cw.titleFrame(.001)}"); await p.screenshot(path=OUT+f'/t{W[0]}_{i}.jpg',type='jpeg',quality=88,timeout=90000); await p.evaluate(low)
        print('T',await p.evaluate("[__cw.title.t,__cw.title.fin]"),await p.inner_text('#t-play'))
        print('LOGS',[l[:400] for l in p.logs][:8]); await b.close()
asyncio.run(main())
