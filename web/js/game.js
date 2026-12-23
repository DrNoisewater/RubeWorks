// Puzzles without an author: proven machines with a few key pieces taken out. Every one was solved by a test run before it went in the list.
import { RECIPES } from './recipes.js';
import { build } from './invent.js';
import { PICKS } from './picks.js';
import { defaults, DEFS } from './sim.js';
import { levels, CHAPTERS } from './levels.js';
const GOAL = { flag: 'Raise the flag', rocket: 'Launch the rocket', cuckoo: 'Wake the cuckoo', confetti: 'Set off the party popper', toaster: 'Make some toast', lamp: 'Light the lamp' };
const EXTRA = [['ramp', { len: 5 }, -10], ['spring', { w: 2, pw: 12 }, 0], ['domino', { n: 6 }, 0], ['ramp', { len: 4 }, 12], ['seesaw', { len: 5 }, 0], ['belt', { len: 4 }, 0]];
export const COUNT = PICKS.length;
export function endless(n, id = 'e' + n, name = 'Machine ' + (n + 1), room) {
  const [i, aim, ids, gx, gy] = PICKS[n % COUNT].split(' '), codes = RECIPES[parseInt(i, 36)].match(/.{2}/g).map(s => parseInt(s, 36)); codes[codes.length - 1] += 3000;
  const m = build(codes, room || ['mint', 'birch', 'blue', 'night'][n % 4]), take = new Set(ids.split(',')), kit = m.parts.filter(q => take.has(q.id)), used = new Set(kit.map(q => q.t)), x = EXTRA.slice(n % EXTRA.length).concat(EXTRA).find(e => !used.has(e[0]));
  const spare = { id: 'z1', t: x[0], x: 0, y: 0, r: x[2], f: 1, c: '#ef7fa9', p: { ...defaults(x[0]), ...x[1] } }, all = [...kit]; all.splice(n % (kit.length + 1), 0, spare);
  return { id, n: name, goal: GOAL[m.parts.find(q => q.id === aim).t], aim, board: 'm', room: m.room, wires: m.wires, cable: 0, fixed: m.parts.filter(q => !take.has(q.id)), kit: all, gear: [+gx, +gy], par: kit.length, sol: Object.fromEntries(kit.map(q => [q.id, [q.x, q.y, q.r]])), hint: 'Follow the ball from the start. Where it drops off the route, something is missing.', far: 1 };
}
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function daily(key = dayKey()) { const n = Math.round(Date.UTC(...key.split('-').map((v, i) => +v - (i === 1 ? 1 : 0))) / 864e5); return { ...endless(n * 31 % COUNT, 'd' + key, 'Daily puzzle', 'blue'), day: key }; }
export const find = id => id[0] === 'd' && id[5] === '-' ? daily(id.slice(1)) : /^e\d+$/.test(id) ? endless(+id.slice(1)) : levels().find(l => l.id === id);
export const count = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1);
export const total = S => Object.values(S).reduce((a, b) => a + count(b), 0);
export const openTo = S => { const t = total(S); return CHAPTERS.filter(c => c.need <= t).length; };
export function streak(S) { let n = 0; const d = new Date(); if (!S['d' + dayKey(d)]) d.setDate(d.getDate() - 1); while (S['d' + dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
export { levels, CHAPTERS, DEFS };
export { machineOf } from './levels.js';
