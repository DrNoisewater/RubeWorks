# Uses the sandbox with a mouse and keyboard: python tools/look/mouse.py desk|phone
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
J='''()=>({n:__cw.mach.parts.length,w:__cw.mach.wires,parts:__cw.mach.parts.map(p=>[p.t,p.x,p.y,p.r,p.f,p.p.len,p.p.pts&&p.p.pts.length])})'''
async def mdrag(p,a,b,steps=8):
    await p.mouse.move(*a); await p.mouse.down(); 
    for i in range(1,steps+1): await p.mouse.move(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps); await p.wait_for_timeout(30)
    await p.mouse.up(); await p.wait_for_timeout(250)
async def tdrag(c,a,b,steps=8,wait=0):
    await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
    for i in range(1,steps+1):
        await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*i/steps,'y':a[1]+(b[1]-a[1])*i/steps}]}); await asyncio.sleep(.04)
    await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
async def desk(pw):
    b,p=await open_page(pw,1360,850); await p.wait_for_function('window.__ready',timeout=90000); await p.evaluate("()=>{document.getElementById('splash').hidden=true;__cw.free()}"); await p.evaluate("()=>{__cw.st.setQuality('fast');__cw.st.pr=.4;__cw.st.size()}"); await p.wait_for_timeout(1200)
    st=lambda: p.evaluate(J)
    scr=lambda i: p.evaluate("(i)=>{const q=__cw.mach.parts[i];return __cw.st.screen(q.x,q.y,1)}",i)
    await p.click('#b-menu'); await p.click('text=Start from scratch'); await p.wait_for_timeout(700); print('blank',(await st())['n']); await p.click('[data-m=parts]'); await p.wait_for_timeout(400)
    await p.click('[aria-label="Add Ramp"]'); await p.wait_for_timeout(400); s0=await st(); print('ramp',s0['parts'])
    q=await scr(0); await mdrag(p,(q['x'],q['y']),(q['x']-120,q['y']-90)); print('moved',(await st())['parts'])
    hs=await p.evaluate("[...document.querySelectorAll('.h')].map(e=>{const r=e.getBoundingClientRect();return [e.className,r.x+r.width/2,r.y+r.height/2]})"); print('handles',len(hs))
    h=hs[1]; await mdrag(p,(h[1],h[2]),(h[1]+90,h[2]+40)); print('stretched',(await st())['parts'])
    hs=await p.evaluate("[...document.querySelectorAll('.h.rot')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})"); await mdrag(p,hs[0],(hs[0][0]+60,hs[0][1]+10)); print('turned',(await st())['parts'])
    await p.click('#tabs >> text=Triggers'); t=await p.locator('[aria-label="Add Big red button"]').bounding_box(); await p.wait_for_timeout(700)
    await mdrag(p,(t['x']+30,t['y']+30),(760,500)); print('dragged on',(await st())['parts'][-1])
    await p.click('#tabs >> text=Machines'); t=await p.locator('[aria-label="Add Cannon"]').bounding_box(); await mdrag(p,(t['x']+30,t['y']+30),(560,620)); print((await st())['parts'][-1])
    q=await scr(1); await p.mouse.click(q['x'],q['y']); await p.wait_for_timeout(300); print('picked',await p.inner_text('#insp h2'))
    await p.click('text=Connect to a part'); await p.wait_for_timeout(300); print('targets',await p.locator('.h.tgt').count(), await p.inner_text('#tip')); await p.screenshot(path=OUT+'/i_link.jpg',type='jpeg',quality=85)
    t=await p.locator('.h.tgt').first.bounding_box(); await p.mouse.click(t['x']+22,t['y']+22); await p.wait_for_timeout(300); print('wires',(await st())['w'])
    await p.keyboard.press('Escape'); q=await scr(2); await p.mouse.click(q['x'],q['y']); await p.wait_for_timeout(500); await p.screenshot(path=OUT+'/i_cannon.jpg',type='jpeg',quality=85)
    n=(await st())['n']; await p.keyboard.press('d'); await p.wait_for_timeout(200); print('dup',n,(await st())['n']); await p.keyboard.press('Delete'); print('del',(await st())['n']); await p.keyboard.press('Control+z'); await p.wait_for_timeout(200); print('undo',(await st())['n']); await p.keyboard.press('Control+Shift+z'); await p.wait_for_timeout(200); print('redo',(await st())['n'])
    await p.click('#b-menu'); await p.click('text=Copy its code'); await p.wait_for_timeout(500); code=await p.input_value('#code'); print('code',len(code),code[:30]); before=await st()
    await p.click('text=Start from scratch'); await p.wait_for_timeout(300); await p.click('#b-menu'); await p.fill('#code',code); await p.click('text=Build from a code'); await p.wait_for_timeout(500); print('same after code',(await st())==before)
    await p.click('#b-menu'); await p.fill('#code','rubbish'); await p.click('text=Build from a code'); await p.wait_for_timeout(200); print('bad code:',await p.inner_text('#menu .note[role=status]')); await p.click('text=Invent one for me'); await p.wait_for_timeout(1500); print('invented',(await st())['n'],await p.input_value('#name'))
    await p.keyboard.press('Space'); await p.wait_for_timeout(1500); print('mode',await p.evaluate("document.getElementById('app').dataset.mode")); 
    await p.mouse.click(700,400); await p.click('#r-speed'); await p.click('#r-cam'); await p.wait_for_timeout(500); print('cam',await p.inner_text('#r-cam')); await p.click('#r-play'); await p.click('#r-stop'); await p.wait_for_timeout(800); print('mode',await p.evaluate("document.getElementById('app').dataset.mode"))
    nm=await p.input_value('#name'); await p.wait_for_timeout(1200); await p.reload(); await p.wait_for_function('window.__ready',timeout=90000); await p.evaluate("()=>{document.getElementById('splash').hidden=true;__cw.free()}"); print('after reload',nm==await p.input_value('#name'),(await st())['n']); await p.click('#b-menu'); await p.wait_for_timeout(500); print('mine',await p.locator('.mine .open').count())
    print('LOGS',[l for l in p.logs][:12]); await b.close()
async def phone(pw):
    b,p=await open_page(pw,390,780,True); await p.wait_for_function('window.__ready',timeout=90000); await p.evaluate("()=>{document.getElementById('splash').hidden=true;__cw.free()}"); await p.wait_for_timeout(1500); c=await p.context.new_cdp_session(p)
    st=lambda: p.evaluate(J)
    print('overflow',await p.evaluate("[document.documentElement.scrollWidth,innerWidth]"), 'bar',await p.evaluate("[...document.querySelectorAll('#bar .grp .ico')].map(e=>Math.round(e.getBoundingClientRect().right))"))
    await p.tap('#b-menu'); await p.tap('text=Start from scratch'); await p.wait_for_timeout(800)
    await p.tap('[aria-label="Add Shelf"]'); await p.wait_for_timeout(500); print('tap add',(await st())['parts']); await p.screenshot(path=OUT+'/i_ph1.jpg',type='jpeg',quality=85)
    q=await p.evaluate("(()=>{const q=__cw.mach.parts[0];return __cw.st.screen(q.x,q.y,1)})()"); await tdrag(c,(q['x'],q['y']),(q['x']+20,q['y']-70)); await p.wait_for_timeout(300); print('touch move',(await st())['parts'])
    await p.tap('#insp [aria-label=Close]'); await p.wait_for_timeout(300); t=await p.locator('[aria-label="Add Ramp"]').bounding_box(); await tdrag(c,(t['x']+40,t['y']+30),(200,330),10); await p.wait_for_timeout(400); print('swipe up add',(await st())['parts'])
    d0=await p.evaluate('__cw.st.c.d')
    await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':150,'y':300,'id':0},{'x':250,'y':300,'id':1}]})
    for i in range(6): await c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':150-i*10,'y':300,'id':0},{'x':250+i*10,'y':300,'id':1}]}); await asyncio.sleep(.03)
    await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); print('pinch',d0,await p.evaluate('__cw.st.c.d'))
    print('LOGS',[l for l in p.logs][:12]); await b.close()
async def main():
    serve()
    async with async_playwright() as pw:
        if 'phone' not in sys.argv: await desk(pw)
        if 'desk' not in sys.argv: await phone(pw)
asyncio.run(main())
