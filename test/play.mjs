// Plays a puzzle without a screen: puts pieces down, lets them snap like they do under a finger, and runs the physics.
import { Sim } from '../web/js/sim.js'; import { clickInto, landOn } from '../web/js/ports.js'; import { machineOf } from '../web/js/levels.js';
const r3 = v => Math.round(v * 1000) / 1000;
// one piece at a time, as a player does it: a piece can only click onto what is already there
const drop = (m, q) => { m.parts.push(q); const c = clickInto(q, m.parts); if (c) { q.x = r3(q.x + c.dx); q.y = r3(q.y + c.dy); return; } const y = landOn(q, m.parts); if (y !== null) q.y = r3(y); };
// put: pieces with x, y and r. wires: [from, to] pairs. tuned: use the level's own aim settings.
export function play(l, put = [], { wires = [], tuned = false, T = 70 } = {}) {
  const m = machineOf(l, [], wires.map(([a, b]) => ({ a, b, k: 'wire' }))); for (const q of put) drop(m, { ...q }); if (tuned && l.tuned) for (const id in l.tuned) Object.assign(m.parts.find(q => q.id === id).p, l.tuned[id]);
  const s = new Sim(m); while (!s.done && s.t < T && s.byId[l.aim].act < 0) s.step(); return s;
}
export const solution = l => Object.entries(l.sol || {}).map(([id, [x, y, r]]) => { const k = l.kit.find(k => k.id === id); return { ...k, x, y, r: r ?? k.r }; });
export const solve = (l, o) => play(l, solution(l), { wires: l.solw || [], tuned: true, ...o });
// the crown: every piece in the box on the board, and every one of them part of the reaction
export const wildPut = l => Object.entries(l.wild || {}).map(([id, [x, y, r]]) => ({ ...l.kit.find(k => k.id === id), x, y, r }));
export const wildly = (l, s) => s.byId[l.aim].act >= 0 && l.kit.every(k => s.byId[k.id] && s.byId[k.id].act >= 0);
// a good puzzle does nothing by itself, and its solution reaches the goal and picks up the gold gear
export function check(l) { const a = play(l), b = solve(l), bad = []; if (a.byId[l.aim].act >= 0) bad.push('solves itself'); if (b.byId[l.aim].act < 0) bad.push('its solution fails'); else if (b.gold === undefined) bad.push('its solution misses the gold gear'); if (l.wild && !wildly(l, play(l, wildPut(l), { wires: l.solw || [], tuned: true }))) bad.push('its crown cannot be won'); return bad.join(', '); }
