// Talks to the Windows app about new versions. In a plain browser there is no app, and all of this stays quiet.
const app = window.rubeApp || null;
export const inApp = !!app;
let state = null, tell = () => { };
export function startUpdates(f) { if (!app) return; tell = f; app.onUpdate(s => { state = s; tell(s); }); app.update().then(s => { state = s; tell(s); }); }
export const update = () => state;
export const checkNow = () => app && app.check();
export const installNow = () => app && app.install();
export function says(s) { // one plain line for Settings
  if (!s) return ''; const v = 'Version ' + s.version;
  return { checking: v + '. Looking for a newer one…', latest: v + '. You have the newest version.', downloading: `${v}. Getting ${s.next}: ${s.percent}%.`, ready: `${v}. Version ${s.next} is ready to install.`, offline: v + '. Could not reach GitHub to look for a newer one.' }[s.status] || v + '.';
}
