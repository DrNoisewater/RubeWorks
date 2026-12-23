// The Windows app: one window showing web/ from the app's own files, plus the update check.
const { app, BrowserWindow, Menu, protocol, net, shell, session } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const updates = require('./updates.cjs'), smoke = process.env.RUBE_SMOKE ? require('./smoke.cjs') : null;

const WEB = path.join(__dirname, '..', 'web');
// app:// behaves like a normal website, so modules, the background thread and saved games all work
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
const CSP = "default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-src 'none'";
app.commandLine.appendSwitch('force_high_performance_gpu'); // laptops with two graphics chips: use the fast one
if (smoke) for (const [k, v] of [['use-gl', 'angle'], ['use-angle', 'swiftshader'], ['enable-unsafe-swiftshader'], ['ignore-gpu-blocklist']]) app.commandLine.appendSwitch(k, v || ''); // the robot has no graphics card
if (smoke) app.setPath('userData', fs.mkdtempSync(path.join(app.getPath('temp'), 'rube-smoke-')));

const keep = () => path.join(app.getPath('userData'), 'window.json');
function lastWindow() { try { const w = JSON.parse(fs.readFileSync(keep(), 'utf8')); return { width: Math.max(900, w.width | 0), height: Math.max(600, w.height | 0), max: !!w.max }; } catch { return { width: 1440, height: 900, max: false }; } }

let win = null;
function create() {
  const was = lastWindow(); win = new BrowserWindow({ width: was.width, height: was.height, minWidth: 900, minHeight: 600, backgroundColor: '#13224f', title: 'Rube Works', icon: process.platform === 'linux' ? path.join(__dirname, '..', 'build', 'icon.png') : undefined, webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  if (was.max && !smoke) win.maximize();
  win.on('close', () => { try { fs.writeFileSync(keep(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch { /* the size is only a convenience */ } });
  win.on('closed', () => { win = null; });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  // links open in the browser, and this window never leaves the game
  const out = url => { if (/^https:\/\//.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { out(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://rubeworks/')) { e.preventDefault(); out(url); } });
  win.loadURL('app://rubeworks/index.html'); return win;
}

if (!app.requestSingleInstanceLock()) app.quit(); // opening it twice brings the first window forward
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', async req => {
      const u = new URL(req.url), p = decodeURIComponent(u.pathname), file = path.normalize(path.join(WEB, p === '/' ? 'index.html' : p));
      if (u.host !== 'rubeworks' || !file.startsWith(WEB + path.sep) || !fs.existsSync(file)) return new Response('Not found', { status: 404 });
      const r = await net.fetch(pathToFileURL(file).toString()), h = new Headers(r.headers); h.set('Content-Security-Policy', CSP); h.set('Cache-Control', 'no-store'); if (/\.m?js$/.test(file)) h.set('Content-Type', 'text/javascript'); return new Response(r.body, { status: r.status, headers: h });
    });
    session.defaultSession.setPermissionRequestHandler((w, what, yes) => yes(['clipboard-sanitized-write', 'fullscreen'].includes(what)));
    const up = updates({ window: () => win, quiet: !!smoke }); create(); if (smoke) smoke({ app, win, up }); else up.check();
    app.on('activate', () => { if (!win) create(); });
  });
  app.on('window-all-closed', () => app.quit());
}
