# Builds with a finger on a phone-sized screen: draw, drag, wire, bin, snap, Go.
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
async def tdrag(c,pts,shot=None):
    await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pts[0][0],'y':pts[0][1]}]})
    for i,(x,y) in enumerate(pts[1:]):
        await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]}); await asyncio.sleep(.05)
    if shot: await shot()
    await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await asyncio.sleep(.5)
line=lambda a,b,n=9:[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
async def main():
    serve()
    async with async_playwright() as pw:
        b,p=await open_page(pw,390,800,True); await p.evaluate("()=>{document.getElementById('splash').hidden=true;__cw.free()}"); c=await p.context.new_cdp_session(p)
        await p.evaluate("()=>{__cw.st.setQuality('fast');__cw.st.pr=.4;__cw.st.size()}")
        P=lambda: p.evaluate("__cw.mach.parts.map(q=>[q.t,+q.x.toFixed(2),+q.y.toFixed(2),+q.r.toFixed(1),q.p.pts?q.p.pts.length:q.p.len])")
        scr=lambda x,y: p.evaluate("([x,y])=>{const s=__cw.st.screen(x,y,1);return [s.x,s.y]}",[x,y])
        async def settle():
            for _ in range(30):
                await p.wait_for_timeout(200)
                if await p.evaluate("!!__cw.pred&&__cw.pred.done&&!__cw.pend"): break
            await p.wait_for_timeout(400)
        async def shot(n): await p.evaluate("()=>{__cw.st.pr=1;__cw.st.size();__cw.need()}"); await p.wait_for_timeout(500); await p.screenshot(path=OUT+f'/b3_{n}.jpg',type='jpeg',quality=88,timeout=60000); await p.evaluate("()=>{__cw.st.pr=.4;__cw.st.size()}")
        await p.evaluate("__cw.open({name:'Draw',board:'s',parts:[{id:'m',t:'marble',x:-8,y:12.6,p:{}},{id:'r',t:'ramp',x:-6,y:11.9,r:-10,p:{len:5}}],wires:[]},null)"); await settle(); await p.evaluate("()=>{Object.assign(__cw.st.g,{x:0,y:6.5,d:78,az:0,po:.05});__cw.st.place(true);__cw.need()}"); await p.wait_for_timeout(500)
        await p.tap('[data-m=draw]'); await p.wait_for_timeout(400)
        e=await scr(-3.4,11.3); w=[(-3.4,11.3),(-2,10.2),(-.5,8.2),(1,6.6),(2.6,6.1),(4,6.3),(5.2,7)]; pts=[await scr(*q) for q in w]; full=[]; 
        for i in range(len(pts)-1): full+=line(pts[i],pts[i+1],5)[:-1]
        await tdrag(c,full+[pts[-1]],lambda: shot('ink')); await settle(); print('drew curve',(await P())[-1],'chip',await p.inner_text('#chip'))
        a,z=await scr(6,4.5),await scr(-2,4); await tdrag(c,line(a,z,16)); await settle(); print('drew line ->',(await P())[-1]); await shot('drawn')
        # all parts: swipe a bell up, drop near bench
        await p.tap('[data-m=parts]'); await p.tap('#tabs >> text=Triggers'); await p.wait_for_timeout(700); t=await p.locator('[aria-label="Add Big red button"]').bounding_box(); z=await scr(-5,2.2); await tdrag(c,line((t['x']+30,t['y']+20),(z[0],z[1]+46),12)); print('button near bench ->',(await P())[-1])
        await p.tap('#insp .done'); await p.tap('#tabs >> text=Finales'); await p.wait_for_timeout(500); t=await p.locator('[aria-label="Add Light bulb"]').bounding_box(); z=await scr(3,2); await tdrag(c,line((t['x']+30,t['y']+20),(z[0],z[1]+46),12)); print('lamp ->',(await P())[-1])
        await p.tap('#insp .done'); q=(await P())[4]; s=await scr(q[1],q[2]+.2); await p.touchscreen.tap(*s); await p.wait_for_timeout(500); print('selected',await p.inner_text('#insp h2')); await shot('sel')
        g=await p.evaluate("(()=>{const r=document.querySelector('.h.plug').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); l=(await P())[5]; z=await scr(l[1],l[2]+.6); await tdrag(c,line(g,z,10),lambda: shot('plug')); print('wires',await p.evaluate("__cw.mach.wires"))
        # drag to bin, without selecting first
        await p.evaluate("__cw.select([])"); n=len(await P()); s=await scr(l[1],l[2]+.8); await p.wait_for_timeout(300); s=await scr(l[1],l[2]+.8); await tdrag(c,line(s,(195,760),12),lambda: shot('bin')); print('bin',n,'->',len(await P()))
        # snap a ramp onto the first ramp's end
        await p.tap('[data-m=next]'); await p.wait_for_timeout(300)
        await p.evaluate("__cw.open({name:'Snap',board:'s',parts:[{id:'m',t:'marble',x:-8,y:12.6,p:{}},{id:'r',t:'ramp',x:-6,y:11.9,r:-10,p:{len:5}},{id:'s',t:'ramp',x:2,y:7,r:-8,p:{len:5}}],wires:[]},null)"); await settle(); await p.evaluate("()=>{Object.assign(__cw.st.g,{x:0,y:6.5,d:78,az:0,po:.05});__cw.st.place(true);__cw.need()}"); await p.wait_for_timeout(500); s=await scr(2,7); z=await scr(-.2,11.6); await tdrag(c,line(s,z,14)); r=await P(); print('snapped',r[2],'ends', -6+2.5*.985, 11.9-2.5*.174); await settle(); print(await p.inner_text('#chip'))
        await p.tap('#insp .done') if await p.is_visible('#insp .done') else None; await p.wait_for_timeout(400); await p.tap('.h.plus'); await p.wait_for_timeout(500); print('plus ->',await p.inner_text('#say p')); await p.locator('#list .pt',has_text='Ring a bell').first.tap(); await settle(); print(await p.inner_text('#chip'))
        await p.tap('#go'); await p.wait_for_timeout(300); await p.evaluate("()=>{const c=__cw;let k=0;while(!c.pb.ended&&k++<3000)c.runFrame(1/30)}"); await p.wait_for_timeout(500); print('end card:',(await p.inner_text('#end h2')),'|',await p.inner_text('#end p')); await p.tap('text=Keep building'); await settle(); print('mode',await p.evaluate("document.getElementById('app').dataset.mode"))
        print('LOGS',[l[:300] for l in p.logs][:8]); await b.close()
asyncio.run(main())
