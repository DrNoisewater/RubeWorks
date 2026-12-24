// Plays a puzzle without a screen: puts pieces down, lets them snap like they do under a finger, and runs the physics.
import { Sim } from '../web/js/sim.js'; import { clickInto, landOn } from '../web/js/ports.js'; import { machineOf } from '../web/js/levels.js'; import { doneAt, blocked, crowded, third } from '../web/js/puzzle.js';
const r3 = v => Math.round(v * 1000) / 1000;
// one piece at a time, as a player does it: a piece can only click onto what is already there
const drop = (m, q) => { m.parts.push(q); const c = clickInto(q, m.parts); if (c) { q.x = r3(q.x + c.dx); q.y = r3(q.y + c.dy); return; } const y = landOn(q, m.parts); if (y !== null) q.y = r3(y); };
// put: pieces with x, y and r. wires: [from, to] pairs. tuned: use the level's own aim settings.
export function play(l, put = [], o = {}) { const s = play.set(l, put, o); while (!s.done && s.t < (o.T || 70) && doneAt(l, s) < 0) s.step(); return s; }
play.set = (l, put = [], { wires = [], tuned = false } = {}) => { /* ready to go, but not started */
  const m = machineOf(l, [], wires.map(([a, b]) => ({ a, b, k: 'wire' }))); let off = 0; for (const q of put) { drop(m, { ...q }); const p = m.parts[m.parts.length - 1]; if (blocked(l, p) || crowded(p, m.parts)) off++; } if (tuned && l.tuned) for (const id in l.tuned) Object.assign(m.parts.find(q => q.id === id).p, l.tuned[id]);
  const s = new Sim(m); s.off = off; /* pieces on a smooth panel: not allowed */ return s;
};
export const won = (l, s) => !s.off && doneAt(l, s) >= 0;
export const placed = (l, sol) => Object.entries(sol || {}).map(([id, [x, y, r]]) => { const k = l.kit.find(k => k.id === id); return { ...k, x, y, r: r ?? k.r }; });
export const solution = l => placed(l, l.sol);
export const solve = (l, o) => play(l, solution(l), { wires: l.solw || [], tuned: true, ...o });
// the crown: every piece in the box on the board, and every one of them part of the reaction
export const wildPut = l => Object.entries(l.wild || {}).map(([id, [x, y, r]]) => ({ ...l.kit.find(k => k.id === id), x, y, r }));
export const wildly = (l, s) => won(l, s) && l.kit.every(k => s.byId[k.id] && s.byId[k.id].act >= 0);
// a good puzzle does nothing by itself, and its solution reaches the goal and picks up the gold gear
export function check(l) { const a = play(l), b = solve(l), bad = []; if (doneAt(l, a) >= 0) bad.push('solves itself'); if (!won(l, b)) bad.push(b.off ? 'its solution hangs a piece on a smooth panel' : 'its solution fails'); else if (!l.proof && b.gold === undefined) bad.push('its solution misses the gold gear'); if (l.proof) { const go = k => play(l, placed(l, l.proof[k] || l.sol), { wires: l.solw || [], tuned: true }), g = go('gear'), f = go('fast'); if (!won(l, g) || g.gold === undefined) bad.push('its gold gear cannot be reached'); if (!won(l, f) || !third(l, Object.keys(l.proof.fast || l.sol).length + (l.solw || []).length, doneAt(l, f))) bad.push('its third star cannot be won'); } if (l.wild && !wildly(l, play(l, wildPut(l), { wires: l.solw || [], tuned: true }))) bad.push('its crown cannot be won'); return bad.join(', '); }
