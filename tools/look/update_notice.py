# Shows what the player sees at each stage of an update, with a stand-in for the Windows app.
import asyncio, os, sys; sys.path.insert(0, os.path.dirname(__file__)); from browser import *
FAKE = """window.rubeApp={s:{version:'1.0.3',status:'checking',next:null,percent:0},f:null,calls:[],update(){return Promise.resolve(this.s)},check(){this.calls.push('check')},install(){this.calls.push('install')},onUpdate(f){this.f=f}};window.__say=o=>{Object.assign(rubeApp.s,o);rubeApp.f({...rubeApp.s})};"""
async def main():
    serve()
    async with async_playwright() as pw:
        b, p = await open_page(pw, 1300, 800, init=FAKE); await p.evaluate("()=>{document.getElementById('splash').hidden=true}")
        see = lambda: p.evaluate("()=>{const n=document.getElementById('t-new');return [document.getElementById('t-ver').textContent,n.hidden?null:n.innerText.replace(/\\n/g,' / ')]}")
        for s in ({'status': 'latest'}, {'status': 'offline'}, {'status': 'downloading', 'next': '1.0.4', 'percent': 43}, {'status': 'ready', 'percent': 100}):
            await p.evaluate("s=>__say(s)", s); await p.wait_for_timeout(200); t = await see(); await p.evaluate("()=>__cw.settings()"); await p.wait_for_timeout(200); print(s['status'].ljust(12), t, '| settings:', (await p.inner_text('#set-up')).replace('\n', ' / ')); await p.keyboard.press('Escape'); await p.wait_for_timeout(100)
        print(await still(p, 'update_ready')); await p.click('#t-new button'); print('pressed:', await p.evaluate("rubeApp.calls")); print('LOGS', p.logs[:5]); await b.close()
asyncio.run(main())
