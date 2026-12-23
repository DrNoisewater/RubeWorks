// Runs the machine silently after every change, in a background thread when the browser allows it,
// so the board can show where the ball will go and which parts it will reach before anyone presses Go.
import { Dry } from './sim.js';
let worker = null, ready = false, seq = 0, cb = null, local = null, wait = null;
const RUN = `
let job = null, dry = null; const go = () => { if (!job) return; if (!dry) { try { dry = new Dry(job.m, job.keys); } catch (e) { postMessage({ n: job.n, bad: 1 }); job = null; return; } }
  const t = performance.now(); if (dry.slice(14)) { postMessage({ n: job.n, r: dry.result() }); job = dry = null; } else { if (!job.last || t - job.last > 160) { job.last = t; postMessage({ n: job.n, r: dry.result(), part: 1 }); } setTimeout(go, 0); } };
onmessage = e => { job = e.data; dry = null; setTimeout(go, 0); }; postMessage({ up: 1 });`;
export const threaded = () => ready; // is the background thread doing the work?
export async function startPredictor(f) {
  cb = f; try {
    const src = await (await fetch(new URL('./sim.js', import.meta.url))).text(), lib = new URL('../vendor/planck/planck.mjs', import.meta.url).href, w = new Worker(URL.createObjectURL(new Blob([src.replace("from 'planck'", `from '${lib}'`) + RUN], { type: 'text/javascript' })), { type: 'module' });
    w.onmessage = e => { if (e.data.up) { ready = true; worker = w; if (wait) { w.postMessage(wait); local = null; wait = null; } return; } if (e.data.n === seq && !e.data.bad) cb(e.data.r, !e.data.part); }; w.onerror = () => { if (!ready) w.terminate(); };
  } catch { /* the slower way below still works */ }
}
export function predict(m, keys) { seq++; const job = { n: seq, m: JSON.parse(JSON.stringify(m)), keys }; if (ready) worker.postMessage(job); else { wait = job; local = { job, dry: null, since: performance.now() }; } }
export function predictTick(busy) { // without a thread: a few milliseconds of work in each frame
  if (!local || ready || busy || performance.now() - local.since < 250) return; try { if (!local.dry) local.dry = new Dry(local.job.m, local.job.keys); if (local.dry.slice(7)) { const r = local.dry.result(); local = null; cb(r, true); } } catch { local = null; }
}
