// The rules of a puzzle, shared by the game, the tests and the level tools: what counts as solved, and where pieces may not go.
import { Sim } from './sim.js';
export const goals = l => [...(l.also || []), l.aim]; /* every one of them has to go off; with l.order, in this order */
export function doneAt(l, s) { // when the last goal went off, or -1
  let T = -1; for (const id of goals(l)) { const a = s.byId[id].act; if (a < 0 || l.order && a < T) return -1; T = Math.max(T, a); } return T;
}
export const wrongOrder = (l, s) => !!l.order && goals(l).every(id => s.byId[id].act >= 0) && doneAt(l, s) < 0;
// smooth panels: l.bare is a list of [left, bottom, right, top]. There are no holes in them, so nothing can hang there. Balls roll past as usual
export function outline(q) { // points around everything solid in a part
  const s = new Sim({ parts: [{ ...q, p: { ...q.p } }], wires: [] }), P = [], line = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.25)); for (let i = 0; i <= n; i++) P.push([a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n]); };
  for (const R of s.rts) for (const b of R.bi) for (let f = b.body.getFixtureList(); f; f = f.getNext()) { if (f.isSensor()) continue; const h = f.getShape(), t = h.getType();
    if (t === 'circle') { const c = b.body.getWorldPoint(h.getCenter()), r = h.getRadius(); for (let a = 0; a < 12; a++) P.push([c.x + r * Math.cos(a * Math.PI / 6), c.y + r * Math.sin(a * Math.PI / 6)]); }
    else { const v = h.m_vertices.map(p => b.body.getWorldPoint(p)); for (let i = 0; i < v.length - (t === 'chain' ? 1 : 0); i++) line(v[i], v[(i + 1) % v.length]); } }
  for (const r of s.rails) for (const p of r.path.p) P.push([p[0], p[1]]); return P;
}
export function blocked(l, q) { // would this piece touch a smooth panel?
  if (!l || !l.bare || !l.bare.length) return false; return outline(q).some(([x, y]) => l.bare.some(b => x > b[0] + 0.05 && x < b[2] - 0.05 && y > b[1] + 0.05 && y < b[3] - 0.05));
}
const seen = new Map(), STILL = new Set(['ramp', 'shelf', 'block', 'track', 'spiral', 'domino', 'cup', 'bell', 'chime', 'spring', 'button', 'lever', 'bumper', 'gate']); export function crowded(q, parts) { // dominoes that share their space with something get pushed out and fall over by themselves, so that is not allowed
  if (!STILL.has(q.t) || !parts.some(o => o.t === 'domino')) return false; const P = parts.filter(o => STILL.has(o.t)), k = JSON.stringify(P.map(o => [o.id, o.x, o.y, o.r, o.f, o.p])); let v = seen.get(k); if (v !== undefined) return v;
  const s = new Sim({ parts: P.map(o => ({ ...o, p: { ...o.p } })), wires: [] }), D = P.filter(o => o.t === 'domino'); v = false; while (s.n < 110 && !v) { s.step(); v = D.some(o => s.byId[o.id].act >= 0); }
  if (seen.size > 400) seen.clear(); seen.set(k, v); return v;
}
// the third star: a time to beat where a puzzle has one, otherwise a number of pieces
export const third = (l, used, T) => l.fast ? T <= l.fast + 0.001 : used <= l.par;
