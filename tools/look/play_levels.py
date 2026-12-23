# Solves every hand-made level and a few daily and endless ones through the real page. All should end with 3 stars (7).
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
async def main():
    serve()
    async with async_playwright() as pw:
        b,p=await open_page(pw,500,400); await p.evaluate("()=>{document.getElementById('splash').hidden=true;__cw.st.setQuality('fast');__cw.st.pr=.2;__cw.st.size()}")
        r=await p.evaluate("""async()=>{const {levels}=await import('./js/game.js');const ids=[...levels().map(l=>l.id),'e0','e40','e90','e150','e200','d2026-12-22','d2026-12-25'],out=[];const st=__cw.st,R=st.render;
          for(const id of ids){__cw.play(id);const l=__cw.game.l,m=__cw.mach;st.render=()=>{};
            for(const [k,[x,y,r]] of Object.entries(l.sol||{})){const kit=l.kit.find(q=>q.id===k),q=__cw.putPiece({...kit,r:r??kit.r},0,0);q.x=x;q.y=y;__cw.settle(q);}
            for(const [a,b] of l.solw||[]) m.wires.push({a,b,k:'wire',mine:1}); for(const k in l.tuned||{}) Object.assign(m.parts.find(q=>q.id===k).p,l.tuned[k]);
            __cw.run();let n=0;const E=document.getElementById('end');while(E.hidden&&n++<2600){__cw.runFrame(1/30);if(n%40==0)await new Promise(r=>setTimeout(r,0));}
            out.push(id+':'+(__cw.stars[l.id]||0)+(E.hidden?' NO CARD':''));__cw.stopRun();st.render=R;await new Promise(r=>setTimeout(r,20));}
          return out;}"""); print(' '.join(r)); print('not perfect:',[x for x in r if not x.endswith(':7')])
        await p.evaluate("()=>__cw.titleUp()"); await p.wait_for_timeout(600); print('title says',(await p.inner_text('#t-play')).replace('\n',' / '))
        await p.evaluate("()=>__cw.book()"); await p.wait_for_timeout(500); print((await p.inner_text('#menu'))[:260].replace('\n',' / ')); await p.keyboard.press('Escape'); await p.evaluate("()=>__cw.settings()"); await p.wait_for_timeout(300); print((await p.inner_text('#menu .in')).replace('\n',' / '))
        print('LOGS',[l[:400] for l in p.logs][:8]); await b.close()
asyncio.run(main())
