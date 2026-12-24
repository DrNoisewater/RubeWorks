// Proves a crown: a placement that uses every piece in the box, with every piece taking part: node tools/make/wild.mjs <level id> [seconds]. Copy the answer into WILD in web/js/levels.js.
import { levels } from '../../web/js/levels.js'; import { DEFS, Dry } from '../../web/js/sim.js'; import { play, solution, wildly, wildPut } from '../../test/play.mjs';
const [id, secs = 45] = process.argv.slice(2), l = levels().find(l => l.id === id), g = v => Math.round(v * 4) / 4, rnd = (a, s) => a + (Math.random() * 2 - 1) * s, wires = l.solw || [], W = l.board === 's' ? 13 : 19;
const base = solution(l), spare = l.kit.filter(k => !base.some(q => q.id === k.id)); if (!spare.length) { console.log(id, 'no spare pieces'); process.exit(); }
const run = put => play(l, put, { wires, tuned: true, T: 45 }), turn = (q, r) => DEFS[q.t].norot ? 0 : Math.round(r / 5) * 5;
// the places the balls go, which is where a spare piece has a chance of being met
const s0 = run(base), d = new Dry({ ...s0.m, parts: s0.m.parts.map(q => ({ ...q })) }, [], 40); while (!d.slice(500)); const pts = d.result().trails.flatMap(t => { const o = []; for (let i = 0; i < t.length; i += 4) if (t[i + 3] <= s0.byId[l.aim].act) o.push([t[i], t[i + 1]]); return o; }).concat(l.fixed.map(q => [q.x, q.y]));
const jig = (put, s, a) => put.map(q => ({ ...q, x: rnd(q.x, s), y: Math.max(0, rnd(q.y, s)), r: DEFS[q.t].norot ? 0 : rnd(q.r, a) }));
let best = null, n = 0, found = 0; const t0 = Date.now();
while (Date.now() - t0 < secs * 1000 && found < 12) {
  n++; const loose = Math.random() < 0.5 ? 0 : 0.6, put = [...base.map(q => loose ? { ...q, x: g(rnd(q.x, loose)), y: Math.max(0, g(rnd(q.y, loose))), r: turn(q, rnd(q.r, 10)) } : q), ...spare.map(k => { const p = pts[Math.floor(Math.random() * pts.length)]; return { ...k, x: Math.max(-W, Math.min(W, g(rnd(p[0], 1.5)))), y: Math.max(0, g(rnd(p[1] - 0.4, 1.5))), r: turn(k, rnd(k.r, 40)) }; })];
  if (!wildly(l, run(put))) continue; found++; let c = 0; for (let i = 0; i < 8; i++) if (wildly(l, run(jig(put, 0.1, 2)))) c++; if (!best || c > best.c) best = { c, put };
}
console.log(id, best ? `crown ${best.c}/8 after ${n} tries: ${id}: ${JSON.stringify(Object.fromEntries(best.put.map(q => [q.id, [q.x, q.y, q.r]]))).replaceAll('"', '')}` : `none in ${n} tries`);
