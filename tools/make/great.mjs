// Grows the Great Machine: one long chain on the big board where every shorter version of it also works, because players get it one section at a time.
// node tools/make/great.mjs <seed> <sections> <seconds> <out file> [codes to carry on from]. Put the printed line in web/js/great.js.
import { build } from '../../web/js/invent.js'; import { Sim } from '../../web/js/sim.js'; import fs from 'node:fs';
export const BIG = [29.2, 33.2]; /* the same as in web/js/great.js */
let rs = +process.argv[2] || 1; const want = +process.argv[3] || 37, lim = +(process.argv[4] || 600) * 1000, out = process.argv[5], t0 = Date.now(), rnd = () => { rs = rs * 48271 % 2147483647; return rs / 2147483647; };
const mk = c => build(c, 'hall', null, BIG);
const run = (m, ids, T) => { const s = new Sim({ ...m, parts: m.parts.map(q => ({ ...q, p: { ...q.p } })) }); while (s.t < T && !s.done) { s.step(); if (s.n % 12 === 0 && ids.every(i => s.byId[i].act >= 0)) return s.t; } return ids.every(i => s.byId[i].act >= 0) ? s.t : 0; };
// quick look: only what follows the last electric trigger, started by a clock
function tail(m, ids) { let j = m.marks.length - 2; while (j >= 0 && !m.marks[j][1]) j--; if (j < 0) return 1; const from = m.marks[j][0], old = m.marks[j][1], P = m.parts.slice(from), has = new Set(P.map(q => q.id)), W = m.wires.filter(w => has.has(w.b)).map(w => w.a === old ? { ...w, a: 'zz' } : w); return run({ ...m, parts: [...P, { id: 'zz', t: 'timer', x: 28, y: 32, r: 0, f: 1, c: '#fff', p: { sec: 0.5, when: 'go' } }], wires: W }, ids, 26); }
// a ball that rolls into a corner where nothing fits is a dead end: see that there are several ways on before keeping a section
const spare = (m, k) => m.trail.filter(q => q === k).length < 4 && !m.trail.slice(-3).includes(k);
function waysOn(codes, m) { const ks = new Set(); let n = 0; for (let i = 0; i < 220; i++) { const q = mk([...codes, Math.floor(rnd() * 1296)]); if (!q) continue; const k = q.trail[q.trail.length - 1]; if (spare(m, k)) { n++; ks.add(k); } } return n >= 14 && ks.size >= 3; }
const S = []; let best = 0, tries = 0, dead = 0;
for (const c of (process.argv[6] || '').split(' ').filter(Boolean).map(c => parseInt(c, 36))) { const m = mk([...S.map(q => q.c), c]), T = S.length ? S[S.length - 1].t : 0, t = m && run(m, [...S.map(q => q.key), m.key], T + 9); if (!t) break; S.push({ c, t, key: m.key, sig: m.cur.k === 'sig' ? m.cur.id : '', k: m.trail[m.trail.length - 1] }); best = S.length; }
while (Date.now() - t0 < lim) {
  const last = S.length === want - 1, codes = S.map(q => q.c), T = S.length ? S[S.length - 1].t : 0, c = Math.floor(rnd() * 1296) + (last ? 3000 : 0); if (last && S.length && !S[S.length - 1].sig) { S.pop(); continue; }
  tries++; const m = mk([...codes, c]); dead++; if (dead > 2500) { for (let k = 0; k < 1 + Math.floor(rnd() ** 2 * 9); k++) S.pop(); dead = 0; continue; } if (!m) continue;
  const k = m.trail[m.trail.length - 1]; if (!S.length && k !== 'marble') continue; if (!last) { if (m.trail.slice(-4, -1).includes(k) || m.trail.filter(q => q === k).length > 4 || rnd() > [1, 0.4, 0.15, 0.06][m.trail.filter(q => q === k).length - 1]) continue; /* parts not used yet go first */ if (S.length === want - 2 && m.cur.k !== 'sig') continue; }
  const ids = last ? m.wires.filter(w => w.a === S[S.length - 1].sig).map(w => w.b) : [m.key]; if (last && ids.length < 5) continue; dead += 25; if (!last && !waysOn([...codes, c], m)) continue; if (!tail(m, ids)) continue; const t = run(m, [...S.map(q => q.key), ...ids], T + 9); if (!t || t - T > 6.5) { dead += 100; continue; }
  S.push({ c, t, key: m.key || ids[0], sig: m.cur.k === 'sig' ? m.cur.id : '', k }); dead = 0; if (S.length > best) { best = S.length; const line = `${best} t=${t.toFixed(0)} parts=${m.parts.length} ${S.map(q => q.c.toString(36)).join(' ')}`; if (out) fs.appendFileSync(out, line + '\n'); if (best === want) { console.log(line, '\n' + m.trail.join('>')); break; } }
}
console.log('seed', process.argv[2], 'best', best, 'tries', tries, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
