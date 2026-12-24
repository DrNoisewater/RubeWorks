// Puzzles without an author: proven machines with a few key pieces taken out. Every one was solved by a test run before it went in the list.
import { RECIPES } from './recipes.js';
import { build } from './invent.js';
import { PICKS } from './picks.js';
import { defaults, DEFS } from './sim.js';
import { levels, CHAPTERS } from './levels.js';
const GOAL = { flag: 'Raise the flag', rocket: 'Launch the rocket', cuckoo: 'Wake the cuckoo', confetti: 'Set off the party popper', toaster: 'Make some toast', lamp: 'Light the lamp' };
const EXTRA = [['ramp', { len: 5 }, -10], ['spring', { w: 2, pw: 12 }, 0], ['domino', { n: 6 }, 0], ['ramp', { len: 4 }, 12], ['seesaw', { len: 5 }, 0], ['belt', { len: 4 }, 0]];
export const COUNT = PICKS.length;
const BACK = [50]; /* these only click together when put down from the last piece to the first, so that is the order the hints give */
export function endless(n, id = 'e' + n, name = 'Machine ' + (n + 1), room) {
  const [i, aim, ids, gx, gy] = PICKS[n % COUNT].split(' '), codes = RECIPES[parseInt(i, 36)].match(/.{2}/g).map(s => parseInt(s, 36)); codes[codes.length - 1] += 3000;
  const m = build(codes, room || ['mint', 'birch', 'blue', 'night'][n % 4]), take = new Set(ids.split(',')), kit = m.parts.filter(q => take.has(q.id)), used = new Set(kit.map(q => q.t)), x = EXTRA.slice(n % EXTRA.length).concat(EXTRA).find(e => !used.has(e[0]));
  const spare = { id: 'z1', t: x[0], x: 0, y: 0, r: x[2], f: 1, c: '#ef7fa9', p: { ...defaults(x[0]), ...x[1] } }, all = [...kit]; all.splice(n % (kit.length + 1), 0, spare);
  return { id, n: name, goal: GOAL[m.parts.find(q => q.id === aim).t], aim, board: 'm', room: m.room, wires: m.wires, cable: 0, fixed: m.parts.filter(q => !take.has(q.id)), kit: all, gear: [+gx, +gy], par: kit.length, sol: Object.fromEntries((BACK.includes(n % COUNT) ? [...kit].reverse() : kit).map(q => [q.id, [q.x, q.y, q.r]])), hint: 'Follow the ball from the start. Where it drops off the route, something is missing.', far: 1 };
}
export const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function daily(key = dayKey()) { const n = Math.round(Date.UTC(...key.split('-').map((v, i) => +v - (i === 1 ? 1 : 0))) / 864e5); return { ...endless(n * 31 % COUNT, 'd' + key, 'Daily puzzle', 'blue'), day: key }; }
export const find = id => id[0] === 'd' && id[5] === '-' ? daily(id.slice(1)) : /^e\d+$/.test(id) ? endless(+id.slice(1)) : levels().find(l => l.id === id);
// every campaign puzzle ever solved adds a section to the Great Machine
export const solvedCount = S => levels().filter(l => S[l.id] & 1).length;
// endless puzzles from gentle to nasty: fewer missing pieces and shorter machines come first. The ids stay as they are, because stars are kept by id.
const hard = PICKS.map(p => { const [i, , ids] = p.split(' '); return ids.split(',').length * 20 + RECIPES[parseInt(i, 36)].length / 2; });
export const ORDER = PICKS.map((_, i) => i).sort((a, b) => hard[a] - hard[b] || a - b);
export const RANKS = [[0, 'Apprentice'], [8, 'Tinkerer'], [20, 'Mechanic'], [40, 'Engineer'], [65, 'Inventor'], [95, 'Contraptionist'], [130, 'Master of Works'], [180, 'Living legend']];
export const rank = t => RANKS.filter(r => r[0] <= t).pop()[1];
// one line for the first time a part turns up in a puzzle
export const NOTES = {
  track: 'a ball follows it round every bend.', loop: 'needs a fast ball, or it slides back down.', lift: 'takes balls in at the bottom and tips them out at the top.', spring: 'throws a ball the way it is tilted.',
  domino: 'reaches as far as it is tall, then passes the push on.', seesaw: 'what lands on one end throws the other end up.', prop: 'no wheels, no plan, but it does have weight.', swing: 'swings down and hits whatever is at the bottom.', car: 'drives off as soon as something taps it.',
  button: 'sends a signal down its wire when hit.', cannon: 'fires when its wire or fuse goes off. Tap it to aim.', beam: 'sends a signal when something crosses the light.', gate: 'holds things up until a signal opens it.', fan: 'only moves light things.', pulley: 'one side sinks, the other side rises.', timer: 'waits, then sends its signal on.', candle: 'burns through the rope, and the load falls.', glove: 'punches when a signal arrives.', dropper: 'lets a ball go.',
  belt: 'carries whatever rolls onto it, uphill too.', magnet: 'pulls steel. Glass, wood and rubber feel nothing.', balloon: 'holds up its load until something sharp comes by.', cactus: 'very bad for balloons.', tube: 'sucks a ball in at one end and spits it out at the other.', catapult: 'flings what sits in the spoon.', gear: 'turns every gear it touches, the other way round.', screw: 'winds balls slowly upwards.', wheel: 'turns when something falls on its paddles.', cradle: 'one ball in, one ball out.', funnel: 'gathers a messy landing into one neat drop.', pegs: 'scatters a ball, the same way every time.', spiral: 'a long way down in a small space.', drum: 'bouncier than it looks.', chime: 'rings when hit, and a ball bounces off.', lever: 'sends a signal when it is knocked over.',
};
export const count = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1);
export const total = S => Object.values(S).reduce((a, b) => a + count(b) + (b >> 3 & 1), 0); /* a crown counts as one more star */
/* a chapter opens when 4 puzzles in the one before are solved, or its boss is. Stars still open it too, so nothing that was open ever closes */
export const openTo = S => {
  const t = total(S), A = levels(); let o = 1;
  while (o < CHAPTERS.length) { const prev = A.filter(l => l.c === o - 1); if (prev.filter(l => S[l.id] & 1).length >= 4 || prev.some(l => l.boss && S[l.id] & 1) || t >= CHAPTERS[o].need) o++; else break; }
  return o;
};
export function streak(S) { let n = 0; const d = new Date(); if (!S['d' + dayKey(d)]) d.setDate(d.getDate() - 1); while (S['d' + dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
export { levels, CHAPTERS, DEFS };
export { machineOf } from './levels.js';
