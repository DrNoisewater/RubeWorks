// The puzzle book. Each level is a machine with something missing: fixed parts are bolted down, the kit is what you get.
import { defaults } from './sim.js';
import { EXAMPLES } from './machines.js';
const F = (id, t, x, y, p = {}, o = {}) => ({ id, t, x, y, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const K = (id, t, p = {}, o = {}) => ({ id, t, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const RED = '#e0402a', YEL = '#f3ae25', IVO = '#f2e9d8', STL = '#7e9fb4', GRN = '#23835b', BLU = '#2a63d0', PNK = '#ef7fa9', PLM = '#7b4aa8', ORG = '#ee7326';
const dip = (w, h) => [[0.03, -0.06], [w * 0.22, -h * 0.35], [w * 0.55, -h], [w * 0.85, -h - 0.05], [w, -h - 0.02]], turn = [[2.5, 1.7], [2.55, -0.6], [1.8, -2.2], [0.2, -3], [-1.9, -3.25]];
const bell = (id, x, y, d = 1) => [F(id + 's', 'shelf', x + d * 1.27, y - 0.03, { len: 2.5 }), F(id, 'bell', x + d * 3.1, y + 0.72, { size: 1.15 })]; // a bell at the end of a short shelf
export const CHAPTERS = [
  { n: 'First rolls', d: 'Gravity does the work. You do the pointing.', need: 0 },
  { n: 'Push and shove', d: 'Dominoes, springs, boots and seesaws.', need: 5 },
  { n: 'Sparks', d: 'Wires, cannons, fans and good timing.', need: 14 },
  { n: 'Broken masterpieces', d: 'Six great machines, each with holes in it.', need: 24 },
];
export const LEVELS = [
  { id: 'gap', c: 0, n: 'Mind the gap', goal: 'Ring the bell', aim: 'b', hint: 'One ramp has to carry the marble across. Its high end belongs where the first ramp stops.',
    fixed: [F('m', 'marble', -11, 14.66, {}, { c: BLU }), F('a', 'ramp', -9, 14, { len: 5 }, { r: -10 }), F('c', 'ramp', 3, 11.5, { len: 6 }, { r: -10, c: YEL }), ...bell('b', 5.97, 10.95)],
    kit: [K('k1', 'ramp', { len: 6.5 }, { r: -13, c: GRN }), K('k2', 'ramp', { len: 3 }, { r: -10, c: PNK })], sol: { k1: [-3.33, 12.79] } },
  { id: 'bend', c: 0, n: 'Round the bend', goal: 'Ring the bell', aim: 'b', hint: 'The marble is going the wrong way. The curved track can turn it round.',
    fixed: [F('m', 'marble', -3.5, 15.4, {}, { c: YEL }), F('a', 'ramp', -1, 14.6, { len: 6 }, { r: -10 }), F('c', 'ramp', -3, 10.17, { len: 6 }, { r: 8, c: BLU }), ...bell('b', -5.99, 9.72, -1)],
    kit: [K('k1', 'track', { pts: turn, style: 'wood' }, { c: ORG }), K('k2', 'ramp', { len: 4 }, { r: 10, c: GRN })], sol: { k1: [1.99, 14.02] } },
  { id: 'zig', c: 0, n: 'Zigzag', goal: 'Land in the cup', aim: 'b', hint: 'Walls bounce. Let the marble run into one, then catch it with a ramp going back.',
    fixed: [F('m', 'marble', -9, 16.05, {}, { c: RED }), F('a', 'ramp', -5, 15, { len: 9 }, { r: -7, c: YEL }), F('w1', 'block', 3.4, 13, { w: 0.6, h: 5 }), F('w2', 'block', -9.6, 9.6, { w: 0.6, h: 5 }), F('b', 'cup', 6, 0, { w: 2.4 })],
    kit: [K('k1', 'ramp', { len: 9 }, { r: 10, c: BLU }), K('k2', 'ramp', { len: 9 }, { r: -10, c: GRN }), K('k3', 'ramp', { len: 5 }, { r: -20, c: PNK })], sol: { k1: [-2.75, 13.25, 10], k2: [0, 4.5, -25] } },
  { id: 'speed', c: 0, n: 'Need for speed', goal: 'Ring the bell', aim: 'b', hint: 'A slow marble slides back down the loop. The bigger the drop, the faster it goes.',
    fixed: [F('m', 'marble', -12.4, 15.72, {}, { c: PNK }), F('a', 'ramp', -10.5, 15, { len: 4.5 }, { r: -10 }), F('lp', 'loop', 0.2, 6.6, { R: 1.8 }, { c: YEL }), ...bell('b', 2.27, 6.57)],
    kit: [K('k1', 'track', { pts: dip(6.4, 7.9), style: 'rail' }, { c: BLU }), K('k2', 'track', { pts: dip(6.4, 3), style: 'rail' }, { c: RED }), K('k3', 'ramp', { len: 5 }, { r: -20, c: GRN })], sol: { k1: [-8.26, 14.6] } },
  { id: 'up', c: 0, n: 'Going up', goal: 'Ring the bell', aim: 'b', hint: 'The bucket lift takes marbles in at the bottom left and tips them out at the top right.',
    fixed: [F('m', 'marble', -12, 3.9, {}, { c: GRN }), F('a', 'ramp', -9.5, 2.95, { len: 6 }, { r: -8 }), ...bell('b', 3.2, 10.4)],
    kit: [K('k1', 'lift', { h: 9, sp: 4 }, { c: RED }), K('k2', 'ramp', { len: 6 }, { r: -9, c: BLU }), K('k3', 'spring', { w: 2, pw: 12 }, { c: YEL })], sol: { k1: [-4.55, 2.75], k2: [0.1, 11] } },
  { id: 'hop', c: 0, n: 'Over the wall', goal: 'Land in the cup', aim: 'b', hint: 'Tilt the spring so it points where you want the marble to go.',
    fixed: [F('m', 'marble', -11.6, 12.9, { kind: 'rubber' }, { c: RED }), F('a', 'ramp', -9.5, 12.1, { len: 5 }, { r: -10, c: YEL }), F('w', 'block', 0, 3, { w: 1, h: 6 }), F('b', 'cup', 6, 0, { w: 3 })],
    kit: [K('k1', 'spring', { w: 2.5, pw: 17 }, { c: BLU }), K('k2', 'ramp', { len: 5 }, { r: -20, c: GRN })], sol: { k1: [-4.5, 0.75, -14] } },

  { id: 'teeth', c: 1, n: 'Missing teeth', goal: 'Ring the bell', aim: 'b', hint: 'Dominoes only reach as far as they are tall. Close the gap.',
    fixed: [F('m', 'marble', -12, 10.43, {}, { c: YEL }), F('a', 'ramp', -10, 9.62, { len: 4.5 }, { r: -10 }), F('d1', 'domino', -7.1, 9.15, { n: 6 }, { c: RED }), F('d2', 'domino', 0.55, 9.15, { n: 7 }, { c: BLU }), F('b', 'bell', 5.25, 10.1, { size: 1.3 })],
    kit: [K('k1', 'domino', { n: 8 }, { c: GRN }), K('k2', 'domino', { n: 4 }, { c: PNK })], sol: { k1: [-3.75, 9.15] } },
  { id: 'heavy', c: 1, n: 'The heavy end', goal: 'Ring the bell', aim: 'b', hint: 'Whatever lands on one end of the seesaw throws the other end up. Heavier and higher is better.',
    fixed: [F('s', 'seesaw', 0, 1.2, { len: 7, tilt: '1' }, { c: YEL }), F('m', 'marble', -2.95, 0.72, {}, { c: BLU }), F('b', 'bell', 0.1, 7.3, { size: 1.6 })],
    kit: [K('k1', 'prop', { kind: 'weight', size: 1.2 }), K('k2', 'prop', { kind: 'duck', size: 1.2 })], sol: { k1: [3, 9] } },
  { id: 'boot', c: 1, n: 'Boot camp', goal: 'Ring the bell', aim: 'b', hint: 'The boot swings down as soon as you press Go. Hang it so the toe meets the marble.',
    fixed: [F('m', 'marble', -6, 8.3, {}, { c: GRN }), F('sh', 'shelf', -5.6, 8, { len: 2.4 }), F('c', 'ramp', 3.4, 2.6, { len: 7 }, { r: -8, c: YEL }), ...bell('b', 6.88, 2.08)],
    kit: [K('k1', 'swing', { kind: 'boot', len: 3, ang: 80, when: 'go' }), K('k2', 'ramp', { len: 4 }, { r: -8, c: BLU })], sol: { k1: [-7, 11.5, 0] } },
  { id: 'stones', c: 1, n: 'Stepping stones', goal: 'Land in the cup', aim: 'b', hint: 'Two springs, two hops. The first one has to land the marble on the second.',
    fixed: [F('m', 'marble', -12.4, 13.7, {}, { c: ORG }), F('a', 'ramp', -10.8, 13, { len: 4 }, { r: -10 }), F('b', 'cup', 9.5, 4, { w: 2.8 }), F('bs', 'shelf', 9.5, 4, { len: 3 }), F('w', 'block', 11.6, 7, { w: 0.5, h: 6 })],
    kit: [K('k1', 'spring', { w: 2.5, pw: 14 }, { c: RED }), K('k2', 'spring', { w: 2.5, pw: 14 }, { c: BLU }), K('k3', 'ramp', { len: 5 }, { r: -15, c: GRN })], sol: { k1: [-4.25, 0.75, -5], k2: [2.75, 3.25, -10] } },
  { id: 'car', c: 1, n: 'Car trouble', goal: 'Raise the flag', aim: 'b', hint: 'The car only needs a tap to get going, and a road to drive on.',
    fixed: [F('m', 'marble', -12.2, 10.06, {}, { c: YEL }), F('a', 'ramp', -10, 9.15, { len: 5 }, { r: -10 }), F('r1', 'shelf', -5, 8.68, { len: 5 }), F('r2', 'shelf', 5.5, 8.68, { len: 7 }), F('lv', 'lever', 5.6, 8.68, {}, { c: BLU }), F('w', 'block', 8.6, 9.4, { w: 0.5, h: 1.5 }), F('b', 'flag', 0, 0, { h: 5 }, { c: RED })], wires: [{ a: 'lv', b: 'b', k: 'wire' }],
    kit: [K('k1', 'car', { sp: 6 }, { c: RED }), K('k2', 'shelf', { len: 4.5 }, { c: GRN }), K('k3', 'spring', { w: 2, pw: 10 }, { c: PNK })], sol: { k1: [-5.5, 8.68], k2: [-0.25, 8.68] } },
  { id: 'giant', c: 1, n: 'Small beginnings', goal: 'Ring the bell', aim: 'b', hint: 'A little domino can knock over one slightly bigger, and that one can knock over one bigger still.',
    fixed: [F('m', 'marble', -12.2, 6.96, {}, { c: PNK }), F('a', 'ramp', -10.2, 6.1, { len: 4.5 }, { r: -9 }), F('st', 'shelf', -2.6, 5.68, { len: 10.4 }), F('d', 'domino', 3.6, 5.68, { n: 3, size: 2.2, sp: 0.6 }, { c: BLU }), F('b', 'bell', 8.6, 7.2, { size: 1.6 })],
    kit: [K('k1', 'domino', { n: 10, size: 0.7, grow: 12, shelf: false }, { c: ORG }), K('k2', 'domino', { n: 10, size: 0.7, shelf: false }, { c: GRN })], sol: { k1: [-4.5, 5.75] } },

  { id: 'wire', c: 2, n: 'Wire it up', goal: 'Ring the bell', aim: 'b', cable: 2, hint: 'Tap the button, then pull the wire from it to whatever should go off.',
    fixed: [F('m', 'marble', -11, 12.06, {}, { c: BLU }), F('a', 'ramp', -9, 11.2, { len: 5 }, { r: -10 }), F('sh', 'shelf', -5.3, 10.72, { len: 2.5 }), F('t', 'button', -4, 11.15, {}, { r: 90 }), F('cn', 'cannon', -7, 2, { a: 62, pw: 18.6 }, { c: BLU }), F('cf', 'confetti', 2, 1, {}, { c: YEL }), F('b', 'bell', 5, 8.2, { size: 1.5 }, { deaf: 1 }), F('lm', 'lamp', 9.5, 2)],
    kit: [], solw: [['t', 'cn']], par: 1 },
  { id: 'sesame', c: 2, n: 'Open sesame', goal: 'Ring the bell', aim: 'b', hint: 'The beam is already wired to the trapdoor. Put it where a marble will cross it.',
    fixed: [F('m', 'marble', -11, 8.06, {}, { c: GRN }), F('a', 'ramp', -9, 7.2, { len: 5 }, { r: -10 }), F('g', 'gate', -1, 14, { len: 1.5 }, { c: YEL }), F('m2', 'marble', -1, 14.3, { kind: 'steel' }), F('c', 'ramp', 1.6, 11.6, { len: 7 }, { r: -9, c: BLU }), ...bell('b', 5.08, 11.02)], wires: [{ a: 'k1', b: 'g', k: 'wire' }],
    kit: [K('k1', 'beam', { len: 2.5 }, { r: 90, c: RED }), K('k2', 'ramp', { len: 4 }, { r: -10, c: PNK })], sol: { k1: [-4.75, 3.5, 75] } },
  { id: 'aim', c: 2, n: 'Take aim', goal: 'Raise the flag', aim: 'b', hint: 'Tap the cannon to change its aim and power. The dotted line shows where the shot will go.',
    fixed: [F('m', 'marble', -12.2, 12.06, {}, { c: YEL }), F('a', 'ramp', -10.2, 11.2, { len: 5 }, { r: -10 }), F('sh', 'shelf', -6.5, 10.72, { len: 2.5 }), F('t', 'button', -5.2, 11.15, {}, { r: 90 }), F('cn', 'cannon', -9, 1.05, { a: 30, pw: 10 }, { c: RED, tune: ['a', 'pw'] }), F('w', 'block', -1.5, 3.5, { w: 1, h: 7 }), F('ba', 'balloon', 6, 12.3, { kind: 'weight' }, { c: PNK }), F('t2', 'button', 6, 3.5), F('s2', 'shelf', 6, 3.5, { len: 2.6 }), F('b', 'flag', 10.5, 0, { h: 5 }, { c: RED })], wires: [{ a: 't', b: 'cn', k: 'fuse' }, { a: 't2', b: 'b', k: 'wire' }],
    kit: [K('k1', 'spring', { w: 2, pw: 14 }, { c: BLU })], sol: {}, tuned: { cn: { a: 60, pw: 23 } }, par: 0 },
  { id: 'huff', c: 2, n: 'Huff and puff', goal: 'Land in the cup', aim: 'b', hint: 'Fans only push what is in front of them, and ping-pong balls weigh almost nothing.',
    fixed: [F('m', 'marble', -7, 9.3, { kind: 'pong' }), F('sh', 'shelf', -6.6, 9, { len: 3 }), F('w', 'block', -1, 5, { w: 0.6, h: 6 }), F('b', 'cup', 5, 3, { w: 3 }), F('bs', 'shelf', 5, 3, { len: 3 }), F('w2', 'block', 7.4, 7, { w: 0.6, h: 7 })],
    kit: [K('k1', 'fan', { pw: 8, rng: 6 }, { c: BLU }), K('k2', 'ramp', { len: 6 }, { r: 12, c: YEL }), K('k3', 'spring', { w: 2, pw: 12 }, { c: RED })], sol: { k1: [-10, 9.75, 0] } },
  { id: 'bucket', c: 2, n: 'Bucket brigade', goal: 'Launch the rocket', aim: 'b', hint: 'Catch the ball in the left bucket. As it sinks, the other side rises.',
    fixed: [F('m', 'marble', -12, 15.06, { kind: 'steel' }), F('a', 'ramp', -10, 14.2, { len: 5 }, { r: -10 }), F('w', 'block', -4.9, 13.5, { w: 0.5, h: 3.6 }), F('t', 'button', -1.75, 11.5, {}, { r: 180 }), F('b', 'rocket', 7, 0, { fuse: 1 }, { c: RED })], wires: [{ a: 't', b: 'b', k: 'fuse' }],
    kit: [K('k1', 'pulley', { w: 4.5, drop: 5, tip: false, right: 'weight', cw: 0.1 }, { c: BLU }), K('k2', 'ramp', { len: 4 }, { r: -10, c: GRN })], sol: { k1: [-3.75, 13.25] } },
  { id: 'logic', c: 2, n: 'Who sets off whom', goal: 'Launch the rocket', aim: 'b', cable: 3, hint: 'Start at the rocket and work backwards. What can set it off, and what sets that off?',
    fixed: [F('m', 'marble', -12, 15.06, {}, { c: RED }), F('a', 'ramp', -10, 14.2, { len: 5 }, { r: -10 }), F('sh', 'shelf', -6.3, 13.72, { len: 2.5 }), F('t1', 'button', -5, 14.15, {}, { r: 90 }), F('g', 'gate', 1, 13, { len: 1.5 }, { c: YEL }), F('m2', 'marble', 1, 13.3), F('c', 'ramp', 3.4, 10.6, { len: 6 }, { r: -10, c: BLU }), F('s3', 'shelf', 7.7, 10.05, { len: 2.5 }), F('t2', 'button', 9, 10.48, {}, { r: 90 }), F('lm', 'lamp', -9, 6), F('b', 'rocket', 5, 0, { fuse: 1 }, { c: RED }), F('ck', 'timer', -3, 4.5, { sec: 1.5 }, { c: GRN }), F('cf', 'confetti', 10.5, 1)],
    kit: [], solw: [['t1', 'g'], ['t2', 'b']], par: 2 },
];
// the last chapter takes pieces out of the example machines
const from = (i, o) => { const m = EXAMPLES[i].make(), kit = o.take.map(f => m.parts.find(f)), ids = new Set(kit.map(q => q.id)); return { ...o, c: 3, room: m.room, board: m.board, fixed: m.parts.filter(q => !ids.has(q.id)), wires: m.wires, kit: [...kit.map(q => ({ ...q, r: q.r })), ...(o.spare || [])], sol: Object.fromEntries(kit.map(q => [q.id, [q.x, q.y, q.r]])), aim: m.parts.find(o.aim).id, take: undefined, spare: undefined }; };
const at = (t, x) => q => q.t === t && (x === undefined || Math.abs(q.x - x) < 0.2);
export const bigLevels = () => [
  from(1, { id: 'bigfirst', n: 'A bell unrung', goal: 'Set off the party popper', aim: at('confetti'), take: [at('domino'), at('track')], spare: [K('z1', 'spring', { w: 2, pw: 12 }, { c: YEL })], hint: 'Something has to knock the second marble off its shelf, and something has to catch it.' }),
  from(4, { id: 'road', n: 'Road works', goal: 'Raise the flag', aim: at('flag'), take: [at('spiral'), at('tube'), at('loop')], spare: [K('z1', 'ramp', { len: 5 }, { r: -10, c: PNK })], hint: 'Follow the marbles from the top. Wherever they fall off the route, a piece is missing.' }),
  from(5, { id: 'push', n: 'One small gap', goal: 'Raise the flag', aim: at('flag'), take: [at('domino', -6.7), at('seesaw')], spare: [K('z1', 'domino', { n: 6 }, { c: PNK })], hint: 'The stairs of dominoes and the seesaw are gone. The book needs something to land on.' }),
  from(3, { id: 'moon', n: 'Grounded', goal: 'Raise the flag', aim: at('flag'), take: [at('gear', 7.2), at('cannon')], spare: [K('z1', 'gear', { n: 8 }, { c: ORG })], hint: 'Gears only turn their neighbours when their teeth touch. The big one fills the big gap.' }),
  from(2, { id: 'duck', n: 'Where is that duck?', goal: 'Raise the flag', aim: at('flag'), take: [at('prop'), at('drum', 10.3)], spare: [K('z1', 'prop', { kind: 'teapot' }, { c: BLU })], hint: 'Nobody can play the tune without the duck. After its ride it needs something bouncy.' }),
  from(0, { id: 'toast', n: 'Breakfast, interrupted', goal: 'Raise the flag', aim: at('flag'), take: [at('domino', -10.3), at('glove'), at('swing')], spare: [K('z1', 'ramp', { len: 5 }, { r: -10, c: GRN })], hint: 'Three pieces are missing: one topples, one punches and one swings.' }),
];
// where the gold gear hangs: each spot is on the path of a tested solution
const GEAR = {"gap":[-0.5,12.5],"bend":[3.25,11.5],"zig":[1.5,14.75],"speed":[-3.25,6.5],"up":[-5.5,5.75],"hop":[-2.25,5],"heavy":[-0.75,5.25],"boot":[-3,7.75],"stones":[-0.25,5.25],"wire":[-5.25,5.25],"sesame":[4,12],"aim":[-7.75,3.25],"huff":[0.75,9.25],"bucket":[-6.25,10.75],"logic":[5.75,11],"bigfirst":[2.25,2.25],"road":[-9.75,14.75],"push":[-15,6.25],"moon":[-5,13.5],"toast":[5.5,5.5],"teeth":[-1.25,10],"car":[0.5,9.4],"giant":[1.5,7],"duck":[12.5,8.5]};
let all = null; export const levels = () => all || (all = [...LEVELS, ...bigLevels()].map((l, i) => ({ board: 's', room: ['mint', 'birch', 'night', 'mint'][l.c], wires: [], cable: 0, gear: GEAR[l.id], ...l, i, par: l.par ?? Object.keys(l.sol || {}).length })));
export const machineOf = (l, put = [], wires = []) => ({ name: l.n, room: l.room, board: l.board, parts: [...l.fixed.map(q => ({ ...q, p: { ...q.p }, ...(q.id === l.aim && (q.t === 'flag' || q.t === 'rocket') ? { still: 1 } : {}) })), ...(l.gear ? [F('gg', 'token', l.gear[0], l.gear[1])] : []), ...put], wires: [...l.wires, ...wires] });
