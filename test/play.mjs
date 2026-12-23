// Plays a puzzle without a screen: puts pieces down, lets them snap like they do under a finger, and runs the physics.
import { Sim } from '../web/js/sim.js'; import { clickInto, landOn } from '../web/js/ports.js'; import { machineOf } from '../web/js/levels.js';
export const settle = (m, ids) => { for (const id of ids) { const q = m.parts.find(q => q.id === id), c = clickInto(q, m.parts); if (c) { q.x += c.dx; q.y += c.dy; continue; } const y = landOn(q, m.parts); if (y !== null) q.y = y; } };
// put: pieces with x, y and r. wires: [from, to] pairs. tuned: use the level's own aim settings.
export function play(l, put = [], { wires = [], tuned = false, T = 70 } = {}) {
  const m = machineOf(l, put.map(q => ({ ...q })), wires.map(([a, b]) => ({ a, b, k: 'wire' }))); settle(m, put.map(q => q.id)); if (tuned && l.tuned) for (const id in l.tuned) Object.assign(m.parts.find(q => q.id === id).p, l.tuned[id]);
  const s = new Sim(m); while (!s.done && s.t < T && s.byId[l.aim].act < 0) s.step(); return s;
}
export const solution = l => Object.entries(l.sol || {}).map(([id, [x, y, r]]) => { const k = l.kit.find(k => k.id === id); return { ...k, x, y, r: r ?? k.r }; });
export const solve = (l, o) => play(l, solution(l), { wires: l.solw || [], tuned: true, ...o });
// a good puzzle does nothing by itself, and its solution reaches the goal and picks up the gold gear
export function check(l) { const a = play(l), b = solve(l), bad = []; if (a.byId[l.aim].act >= 0) bad.push('solves itself'); if (b.byId[l.aim].act < 0) bad.push('its solution fails'); else if (b.gold === undefined) bad.push('its solution misses the gold gear'); return bad.join(', '); }
