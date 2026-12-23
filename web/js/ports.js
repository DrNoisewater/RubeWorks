// Where a ball comes in and goes out of each part, so parts can click together and the builder knows what comes next.
import { DEFS, defaults, trackPts, dominoLayout, canSend } from './sim.js';
const RAD = Math.PI / 180, full = q => Object.assign(defaults(q.t), q.p);
export const world = (q, x, y) => { const a = (DEFS[q.t].norot ? 0 : q.r || 0) * RAD, c = Math.cos(a), s = Math.sin(a); x *= q.f || 1; return [q.x + x * c - y * s, q.y + x * s + y * c]; };
export function ports(q) { // { in: [[x, y, d]], out: [[x, y, d]] }: a surface edge, and which way the ball is travelling
  const p = full(q), f = q.f || 1, I = [], O = [], add = (L, x, y, d) => { const w = world(q, x, y); L.push([w[0], w[1], d]); };
  if (q.t === 'ramp' || q.t === 'shelf' || q.t === 'belt') {
    let a = world(q, -p.len / 2, 0), b = world(q, p.len / 2, 0); const cs = Math.cos((q.r || 0) * RAD); if (Math.abs(cs) < 0.35) return { in: I, out: O }; const sw = a[0] > b[0]; if (sw) [a, b] = [b, a]; const m = (b[1] - a[1]) / (b[0] - a[0]);
    const lips = { l: p.lip === 'l' || p.lip === 'b', r: p.lip === 'r' || p.lip === 'b' }; let ll = lips.l, lr = lips.r; if ((f < 0) !== (cs < 0)) [ll, lr] = [lr, ll];
    const dirs = q.t === 'belt' ? [f * (cs > 0 ? 1 : -1)] : Math.abs(m) < 0.02 ? [1, -1] : [m < 0 ? 1 : -1]; for (const d of dirs) { const s = d > 0 ? a : b, e = d > 0 ? b : a; if (!(d > 0 ? ll : lr)) I.push([s[0], s[1], d]); if (!(d > 0 ? lr : ll)) O.push([e[0], e[1], d]); }
  } else if (q.t === 'track') {
    const P = trackPts(p).map(a => world(q, a[0], a[1])), n = P.length, end = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [a[0], a[1], dx / l, dy / l]; }, A = end(P[0], P[Math.min(2, n - 1)]), Z = end(P[n - 1], P[Math.max(0, n - 3)]), dy = A[1] - Z[1], go = (e, L, s) => { if (Math.abs(e[2]) > 0.4) L.push([e[0], e[1], Math.sign(e[2]) * s]); };
    const off = p.style === 'glass' ? -0.42 : 0; A[1] += off; Z[1] += off; if (dy > -0.12) { go(A, I, -1); go(Z, O, 1); } if (dy < 0.12) { go(Z, I, -1); go(A, O, 1); }
  } else if (q.t === 'loop') { const e = p.R * 0.75 + 0.7; for (const d of [1, -1]) { add(I, -e * d * f, 0, d); add(O, e * d * f, 0, d); } }
  else if (q.t === 'spiral') { add(I, -2.45, p.h - 0.25, f); add(O, 2.45, -0.29, f); }
  else if (q.t === 'lift') { add(I, -1.98, -0.25, f); add(O, 1.58, p.h - 0.29, f); }
  else if (q.t === 'tube') { const a = Math.cos(p.a1 * RAD), b = Math.cos(p.a2 * RAD); if (Math.abs(a) > 0.7) add(I, -0.58 * Math.sign(a), -0.3, f * Math.sign(a)); if (Math.abs(b) > 0.7) add(O, p.bx + 0.1 * Math.sign(b), p.by - 0.32, f * Math.sign(b)); }
  else if (q.t === 'screw') { const c = Math.cos((q.r || 0) * RAD); if (Math.abs(c) > 0.4) { add(I, -p.len / 2 - 0.66, -0.44, f * Math.sign(c)); add(O, p.len / 2 + 0.45, -0.2, f * Math.sign(c)); } }
  else if (q.t === 'domino' && !p.rise) { const L = dominoLayout(p), e = L[L.length - 1]; add(I, -0.6, 0, f); O.push([...world(q, e.x, e.y), f, 'push']); }
  return { in: I, out: O };
}
const GAP = [0.04, -0.05];
export function clickInto(q, others, reach = 1.3) { // the smallest nudge that joins this part to a neighbour
  const me = ports(q); let best = null; const tryIt = (dx, dy, at) => { const d = Math.hypot(dx, dy); if (d < reach && (!best || d < best.d)) best = { d, dx, dy, at }; };
  for (const o of others) { if (o === q || o.id === q.id) continue; const th = ports(o); for (const a of me.in) for (const b of th.out) if (b[2] === a[2] && !b[3]) tryIt(b[0] + GAP[0] * b[2] - a[0], b[1] + GAP[1] - a[1], [b[0], b[1]]); for (const a of me.out) if (!a[3]) for (const b of th.in) if (b[2] === a[2]) tryIt(b[0] - GAP[0] * a[2] - a[0], b[1] - GAP[1] - a[1], [b[0], b[1]]); } return best;
}
// how far below its own origin each free-standing part touches down
const FOOT = { car: 0, domino: 0, button: 0, lever: 0, toaster: 0, cactus: 0, cup: 0, drum: 1.12, lamp: 0, flag: 0, rocket: 0, catapult: 0, cannon: 1.05, timer: 0.95, seesaw: 1.08, spring: 0.62, confetti: 0.05 };
const PROP = { crate: 0.45, weight: 0.4, duck: 0.4, book: 0.55, teapot: 0.43 };
export function landOn(q, others) { // set something down on the shelf, ramp or bench just beneath it
  const p = full(q); let foot = FOOT[q.t], r = 0; if (q.t === 'marble') r = foot = p.size; if (q.t === 'prop') foot = PROP[p.kind] * p.size; if (foot === undefined || (!DEFS[q.t].norot && Math.abs(q.r || 0) > 3) || (q.t === 'domino' && p.shelf)) return null; let best = null;
  const at = (y, sl) => { const Y = y + (r ? r * Math.hypot(1, sl) : foot), d = q.y - Y; if (d < 1.1 && d > -0.75 && (best === null || Math.abs(d) < Math.abs(q.y - best))) best = Y; }; at(0, 0);
  for (const o of others) { if (o.id === q.id) continue; if (['ramp', 'shelf', 'belt'].includes(o.t)) { const L = full(o).len / 2, a = world(o, -L, 0), b = world(o, L, 0), lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (hi - lo < 0.5 || q.x < lo - 0.1 || q.x > hi + 0.1) continue; const m = (b[1] - a[1]) / (b[0] - a[0]); at(a[1] + (q.x - a[0]) * m, m); } else if (o.t === 'track' && r) { const P = trackPts(full(o)).map(c => world(o, c[0], c[1])); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if ((q.x - a[0]) * (q.x - b[0]) <= 0 && Math.abs(b[0] - a[0]) > 1e-3) { const m = (b[1] - a[1]) / (b[0] - a[0]); if (Math.abs(m) < 1.2) at(a[1] + (q.x - a[0]) * m, m); } } } } return best;
}
export function exits(q, mach) { // ways this part can lead on: a rolling ball, a falling domino, or a signal
  const L = ports(q).out.map(o => ({ k: 'ball', x: o[0] + o[2] * 0.02, y: o[1] - 0.03, d: o[2], push: !!o[3], id: q.id })); if (canSend(q.t)) L.push({ k: 'sig', id: q.id, x: q.x, y: q.y, used: mach.wires.some(w => w.a === q.id) }); return L;
}
export function taken(e, mach, boxes) { // is something already waiting where this ball goes?
  if (e.k === 'sig') return e.used; for (const o of mach.parts) { if (o.id === e.id) continue; for (const i of ports(o).in) if (i[2] === e.d && Math.abs(i[0] - e.x) < 0.8 && Math.abs(i[1] - e.y) < 0.7) return true; const b = boxes.get(o.id); if (b) for (const [dx, dy] of e.push ? [[0.6, 0.3]] : [[0.45, 0.3], [0.9, -0.2]]) { const x = e.x + e.d * dx, y = e.y + dy; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; } } return false;
}
