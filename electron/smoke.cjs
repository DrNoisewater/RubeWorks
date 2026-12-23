// Used by the release robot, never by players. RUBE_SMOKE=start opens the packaged game and solves a level;
// RUBE_SMOKE=update pretends to be an old copy and checks that the newest release is found and
// downloaded; with RUBE_SMOKE_INSTALL=1 a real old copy goes on to install it.
// The answer goes to the file in RUBE_SMOKE_OUT, with a picture beside it.
const fs = require('fs');
module.exports = async ({ app, win, up }) => {
  const kind = process.env.RUBE_SMOKE, out = process.env.RUBE_SMOKE_OUT, wait = ms => new Promise(r => setTimeout(r, ms)), errors = [];
  const end = async (ok, info) => { const r = JSON.stringify({ ok, kind, version: app.getVersion(), ...info, errors }, null, 2); console.log(r); if (out) fs.writeFileSync(out, r); app.exit(ok ? 0 : 1); };
  setTimeout(() => end(false, { why: 'it took too long', update: up.state }), 240000);
  try {
    if (kind === 'update') { // RUBE_SMOKE_INSTALL=1: this really is an older copy, so go on and install the update too
      const u = up.updater, want = process.env.RUBE_SMOKE_WANT || app.getVersion(), real = !!process.env.RUBE_SMOKE_INSTALL; if (!real) { const V = u.currentVersion.constructor; u.currentVersion = new V('0.0.1'); }
      for (let i = 0; i < 12 && !(up.state.status === 'ready' && up.state.next === want); i++) { if (i) await wait(8000); up.check(); await wait(500); while (['checking', 'downloading'].includes(up.state.status)) await wait(250); } // a new release can take a moment to show up
      const ok = up.state.status === 'ready' && up.state.next === want; if (!ok || !real) return end(ok, { want, update: up.state });
      if (out) fs.writeFileSync(out, JSON.stringify({ ok, kind, version: app.getVersion(), want, installing: true }, null, 2)); return u.quitAndInstall(true, false);
    }
    win.webContents.on('console-message', e => { if (e.level === 'error' && !/navigator\.vibrate/.test(e.message)) errors.push(String(e.message).slice(0, 400)); }); const js = s => win.webContents.executeJavaScript(s);
    while (!(await js('!!window.__ready').catch(() => false))) await wait(250); await js("document.getElementById('splash').hidden = true; { const s = __cw.st; s.setQuality('fast'); s.pr = 0.5; s.size(); } __cw.titleRun(); 0"); // drawn small: there is no graphics card here
    const thread = await js("new Promise(r => { __cw.free(); const t = Date.now(), f = () => __cw.pred && __cw.pred.done || Date.now() - t > 90000 ? r(!!(__cw.pred && __cw.pred.done && __cw.threaded)) : setTimeout(f, 200); f(); })");
    const stars = await js(`(async () => { __cw.play('gap'); const l = __cw.game.l, st = __cw.st, draw = st.render; for (const [id, [x, y, r]] of Object.entries(l.sol)) { const k = l.kit.find(k => k.id === id), q = __cw.putPiece({ ...k, r: r ?? k.r }, 0, 0); q.x = x; q.y = y; __cw.settle(q); }
      st.render = () => {}; __cw.run(); const E = document.getElementById('end'); for (let n = 0; E.hidden && n < 2600; n++) __cw.runFrame(1 / 30); __cw.stopRun(); st.render = draw; return __cw.stars.gap || 0; })()`);
    await js(`(async () => { __cw.titleUp(); const T = __cw.title, st = __cw.st, draw = st.render; st.render = () => {}; for (let n = 0; n < 900 && !(T.fin > 1.2); n++) __cw.titleFrame(0.04); st.render = draw; })()`); await wait(6000); const pic = await win.webContents.capturePage().catch(() => null); if (pic && out) fs.writeFileSync(out.replace(/\.json$/, '') + '.png', pic.toPNG());
    end(stars === 7 && thread && !errors.length, { stars, thread, title: await js('document.title'), shell: await js('!!window.rubeApp') });
  } catch (e) { end(false, { why: String(e && e.stack || e) }); }
};
