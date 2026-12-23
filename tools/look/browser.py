# Shared by the scripts in this folder: serves web/ and opens it in Chrome with software 3D.
# Needs: pip install playwright pillow, and Chrome at /usr/bin/google-chrome (or set CHROME).
# Software 3D is slow, so the scripts draw small and only sharpen the picture for a still. Run one at a time.
import asyncio, os, threading, http.server, functools, socketserver
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'web'); OUT = os.environ.get('OUT', '/tmp'); PORT = 8123
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.js': 'text/javascript'}
    def log_message(self, *a): pass
def serve():
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), functools.partial(H, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
LOW = "()=>{__cw.st.setQuality('fast');__cw.st.pr=.3;__cw.st.size();__cw.need()}"
async def open_page(pw, w, h, touch=False, dpr=1, init=None):
    b = await pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
    c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=dpr); p = await c.new_page(); p.logs = []
    if init: await c.add_init_script(init)
    p.on('console', lambda m: p.logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') and 'GL Driver' not in m.text else None); p.on('pageerror', lambda e: p.logs.append('PAGEERROR ' + str(e)))
    await p.goto(f'http://127.0.0.1:{PORT}/index.html'); await p.wait_for_function('window.__ready', timeout=120000); await p.evaluate(LOW); return b, p
async def still(p, name, q='mid', pr=1):
    await p.evaluate("([q,pr])=>{const s=__cw.st;s.pr=pr;s.setQuality(q);s.size();__cw.need()}", [q, pr]); await p.wait_for_timeout(1500); f = os.path.join(OUT, name + '.png'); await p.screenshot(path=f, timeout=90000); await p.evaluate(LOW); return f
