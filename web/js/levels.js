// The puzzle book. Each level is a machine with something missing: fixed parts are bolted down, the kit is what you get.
import { defaults } from './sim.js';
import { EXAMPLES } from './machines.js'; import { opening } from './opening.js';
const F = (id, t, x, y, p = {}, o = {}) => ({ id, t, x, y, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const K = (id, t, p = {}, o = {}) => ({ id, t, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const RED = '#e0402a', YEL = '#f3ae25', IVO = '#f2e9d8', STL = '#7e9fb4', GRN = '#23835b', BLU = '#2a63d0', PNK = '#ef7fa9', PLM = '#7b4aa8', ORG = '#ee7326';
const dip = (w, h) => [[0.03, -0.06], [w * 0.22, -h * 0.35], [w * 0.55, -h], [w * 0.85, -h - 0.05], [w, -h - 0.02]], turn = [[2.5, 1.7], [2.55, -0.6], [1.8, -2.2], [0.2, -3], [-1.9, -3.25]];
const bell = (id, x, y, d = 1) => [F(id + 's', 'shelf', x + d * 1.27, y - 0.03, { len: 2.5 }), F(id, 'bell', x + d * 3.1, y + 0.72, { size: 1.15 })]; // a bell at the end of a short shelf
export const CHAPTERS = [
  { n: 'First rolls', d: 'Gravity does the work. You do the pointing.', need: 0 },
  { n: 'Push and shove', d: 'Dominoes, springs, boots and seesaws.', need: 5 },
  { n: 'Sparks', d: 'Wires, cannons, fans and good timing.', need: 14 },
  { n: 'Strange forces', d: 'Belts, magnets, balloons, tubes and one catapult.', need: 20 },
  { n: 'Broken masterpieces', d: 'Six great machines, each with holes in it.', need: 24 },
  { n: 'Mad science', d: 'Several things at once. Some of the pieces are no help.', need: 44 },
];
export const LEVELS = [
  ...opening({ F, K, dip, turn, bell, RED, YEL, GRN, BLU, PNK, ORG, PLM }),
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
  { id: 'belt', c: 3, n: 'Moving walkway', goal: 'Ring the bell', aim: 'b', hint: 'A conveyor belt does not mind being flat. Put it where the marble falls off.',
    fixed: [F('m', 'marble', -12, 9.06, {}, { c: YEL }), F('a', 'ramp', -10, 8.2, { len: 5 }, { r: -10 }), ...bell('b', 2.6, 6.6)],
    kit: [K('k1', 'belt', { len: 8, sp: 6 }, { c: GRN }), K('k2', 'ramp', { len: 3 }, { r: -10, c: PNK })], sol: { k1: [-3.75, 7.75] } },
  { id: 'pickup', c: 3, n: 'Pick-me-up', goal: 'Ring the bell', aim: 'b', hint: 'The magnet pulls steel. Hang it high enough to lift the ball over the gap, not so close that it keeps it.',
    fixed: [F('m', 'marble', -10, 10.56, { kind: 'steel' }), F('a', 'ramp', -8, 9.7, { len: 5 }, { r: -10, c: YEL }), ...bell('b', -2, 9)],
    kit: [K('k1', 'magnet', { pw: 70, rng: 6 }, { c: RED })], sol: { k1: [-4, 11.25, -25] } },
  { id: 'choosy', c: 3, n: 'Not that one', goal: 'Ring the bell', aim: 'b', hint: 'Magnets ignore glass. Something else in the machine is not made of glass.',
    fixed: [F('g', 'gate', -9, 13, { len: 1.5 }, { c: YEL }), F('m2', 'marble', -9, 13.3, {}, { c: BLU }), F('s', 'shelf', 2, 4, { len: 7 }), F('m', 'marble', 0, 4.7, { kind: 'steel' }), F('t', 'button', 3, 4.43, {}, { r: 90 }), ...bell('b', 0, 8.5)], wires: [{ a: 't', b: 'g', k: 'wire' }],
    kit: [K('k1', 'magnet', { pw: 60, rng: 6 }, { c: RED }), K('k2', 'ramp', { len: 8 }, { r: -15, c: GRN })], sol: { k1: [4.25, 5.5, -15], k2: [-5.5, 11.25, -10] } },
  { id: 'letdown', c: 3, n: 'Let it drop', goal: 'Raise the flag', aim: 'b', hint: 'The marble can pop a balloon, and what hangs from it falls straight down. Think about what is below.',
    fixed: [F('m', 'marble', -11, 13.06, {}, { c: GRN }), F('a', 'ramp', -9, 12.2, { len: 5 }, { r: -10 }), F('c', 'ramp', -3, 11, { len: 7 }, { r: -8, c: YEL }), F('s', 'shelf', 3.5, 1.2, { len: 1.8 }), F('t', 'button', 3.5, 1.2), F('w1', 'block', 2.4, 2.5, { w: 0.4, h: 5 }), F('w2', 'block', 4.6, 2.5, { w: 0.4, h: 5 }), F('b', 'flag', 9, 0, { h: 5 }, { c: RED })], wires: [{ a: 't', b: 'b', k: 'wire' }],
    kit: [K('k1', 'balloon', { kind: 'weight' }, { c: PNK }), K('k2', 'cactus', {}, { c: GRN })], sol: { k1: [3.75, 7.75] } },
  { id: 'post', c: 3, n: 'Special delivery', goal: 'Ring the bell', aim: 'b', hint: 'A tube has two ends. Where the marble goes in decides where it comes out, and each tube comes out somewhere different.',
    fixed: [F('m', 'marble', -12, 6.06, {}, { c: ORG }), F('a', 'ramp', -10, 5.2, { len: 5 }, { r: -10 }), F('w', 'block', -2.5, 6, { w: 0.8, h: 12 }), ...bell('b', 7, 10.5)],
    kit: [K('k1', 'tube', { bx: 9, by: 9 }, { c: BLU }), K('k3', 'tube', { bx: 11, by: 4 }, { c: RED }), K('k2', 'ramp', { len: 6 }, { r: -12, c: GRN })], sol: { k1: [-5.75, 4] } },
  { id: 'payload', c: 3, n: 'Payload', goal: 'Ring the bell', aim: 'b', hint: 'The candle drops the weight by itself, and the weight fires the catapult. It needs a passenger before then: the belt can deliver one.',
    fixed: [F('m2', 'marble', -12.4, 5.56, {}, { c: BLU }), F('a', 'ramp', -10.8, 4.8, { len: 4 }, { r: -10 }), F('cd', 'candle', 9, 9, { rope: 2.5, burn: 5, when: 'go' }), F('s', 'shelf', 9, 3, { len: 2 }), F('t', 'button', 9, 3), F('b', 'bell', 4.5, 7.6, { size: 1.2 })], wires: [{ a: 't', b: 'k1', k: 'wire' }],
    kit: [K('k1', 'catapult', { pw: 14, aim: 50, when: 'sig' }, { c: GRN }), K('k2', 'belt', { len: 4, sp: 5 }, { c: YEL })], sol: { k1: [-0.5, 2.75], k2: [-7, 3.25, -5] } },
];
// the last chapter takes pieces out of the example machines
const from = (i, o) => { const m = EXAMPLES[i].make(), kit = o.take.map(f => m.parts.find(f)), ids = new Set(kit.map(q => q.id)); return { ...o, c: 4, room: m.room, board: m.board, fixed: m.parts.filter(q => !ids.has(q.id)), wires: m.wires, kit: [...kit.map(q => ({ ...q, r: q.r })), ...(o.spare || [])], sol: Object.fromEntries(kit.map(q => [q.id, [q.x, q.y, q.r]])), aim: m.parts.find(o.aim).id, take: undefined, spare: undefined }; };
const at = (t, x) => q => q.t === t && (x === undefined || Math.abs(q.x - x) < 0.2);
export const bigLevels = () => [
  from(1, { id: 'bigfirst', n: 'A bell unrung', goal: 'Set off the party popper', aim: at('confetti'), take: [at('domino'), at('track')], spare: [K('z1', 'spring', { w: 2, pw: 12 }, { c: YEL })], hint: 'Something has to knock the second marble off its shelf, and something has to catch it.' }),
  from(4, { id: 'road', n: 'Road works', goal: 'Raise the flag', aim: at('flag'), take: [at('spiral'), at('tube'), at('loop')], spare: [K('z1', 'ramp', { len: 5 }, { r: -10, c: PNK })], hint: 'Follow the marbles from the top. Wherever they fall off the route, a piece is missing.' }),
  from(5, { id: 'push', n: 'One small gap', goal: 'Raise the flag', aim: at('flag'), take: [at('domino', -6.7), at('seesaw')], spare: [K('z1', 'domino', { n: 6 }, { c: PNK })], hint: 'The stairs of dominoes and the seesaw are gone. The book needs something to land on.' }),
  from(3, { id: 'moon', n: 'Grounded', goal: 'Raise the flag', aim: at('flag'), take: [at('gear', 7.2), at('cannon')], spare: [K('z1', 'gear', { n: 8 }, { c: ORG })], hint: 'Gears only turn their neighbours when their teeth touch. The big one fills the big gap.' }),
  from(2, { id: 'duck', n: 'Where is that duck?', goal: 'Raise the flag', aim: at('flag'), take: [at('prop'), at('drum', 10.3)], spare: [K('z1', 'prop', { kind: 'teapot' }, { c: BLU })], hint: 'Nobody can play the tune without the duck. After its ride it needs something bouncy.' }),
  from(0, { id: 'toast', n: 'Breakfast, interrupted', goal: 'Raise the flag', aim: at('flag'), take: [at('domino', -10.3), at('glove'), at('swing')], spare: [K('z1', 'ramp', { len: 5 }, { r: -10, c: GRN })], hint: 'Three pieces are missing: one topples, one punches and one swings.' }),
];
// the hardest chapter: two things have to go right, and not every piece in the box helps
const TURN = { pts: turn, style: 'wood' };
export const MAD = [
  { id: 'double', c: 5, n: 'Double entry', goal: 'Land in the cup', aim: 'c', hint: 'One marble opens the way for the other. Get the first to the button, then bring the second one back round and over the wall.',
    fixed: [F('m', 'marble', -12.4, 15.66, {}, { c: RED }), F('a', 'ramp', -10.5, 14.9, { len: 4 }, { r: -10 }), F('s', 'shelf', -1, 12, { len: 3 }), F('t', 'button', 0.3, 12.43, {}, { r: 90 }), F('g', 'gate', 3, 11.6, { len: 1.5 }, { c: YEL }), F('m2', 'marble', 3, 11.9, {}, { c: BLU }), F('b', 'ramp', 5.5, 9, { len: 6 }, { r: -10 }), F('wb', 'block', 2.6, 3, { w: 0.6, h: 6 }), F('wa', 'block', -2.6, 5, { w: 0.6, h: 10 }), F('rf', 'block', -0.6, 10.3, { w: 4.6, h: 0.5 }), F('c', 'cup', 0, 0, { w: 2.6 })], wires: [{ a: 't', b: 'g', k: 'wire' }],
    kit: [K('k1', 'ramp', { len: 7 }, { r: -10, c: GRN }), K('k2', 'track', TURN, { c: ORG }), K('k3', 'spring', { w: 2.5, pw: 16 }, { c: BLU }), K('z1', 'cactus', {}, { c: PNK })], sol: { k1: [-6.75, 13.25, -15], k2: [9, 8.5, -5], k3: [5.25, 3.5, 15] } },
  { id: 'wake', c: 5, n: 'Wake-up call', goal: 'Ring the bell', aim: 'b', hint: 'The catapult fires when the first marble reaches the button. The second has to be aboard by then, so look at the alarm clock: it can be set.',
    fixed: [F('m', 'marble', 12.4, 16.2, {}, { c: RED }), F('a', 'ramp', 11, 15.3, { len: 4 }, { r: 10 }), F('sp', 'spiral', 5, 11.7, { h: 3 }, { f: -1 }), F('s', 'shelf', 2, 11.4, { len: 4 }), F('t', 'button', 0.3, 11.83, {}, { r: -90 }), F('g', 'gate', -10, 7, { len: 1.5 }, { c: YEL }), F('m2', 'marble', -10, 7.3, {}, { c: BLU }), F('ck', 'timer', -3, 14, { sec: 10, when: 'go' }, { c: GRN, tune: ['sec'] }), F('w', 'block', 2.9, 8, { w: 0.5, h: 5.4 }), F('b', 'bell', 1, 8.4, { size: 1.2 })], wires: [{ a: 'ck', b: 'g', k: 'wire' }, { a: 't', b: 'k1', k: 'wire' }],
    kit: [K('k1', 'catapult', { pw: 14, aim: 50, when: 'sig' }, { c: GRN }), K('k2', 'ramp', { len: 2.5 }, { r: 10, c: ORG }), K('k3', 'ramp', { len: 6 }, { r: -12, c: BLU }), K('z1', 'cactus', {}, { c: PNK })], sol: { k1: [-1, 3.75], k2: [8.25, 14.75, 10], k3: [-7.75, 5.5, -5] }, tuned: { ck: { sec: 2 } } },
  { id: 'flatpack', c: 5, n: 'Some assembly required', goal: 'Launch the rocket', aim: 'b', cable: 1, reach: 9, hint: 'A button of your own, wired to the trapdoor, starts the second marble. The wire is short, so the button has to be near.',
    fixed: [F('m', 'marble', -12, 16.06, {}, { c: ORG }), F('a', 'ramp', -10, 15.2, { len: 5 }, { r: -10 }), F('g', 'gate', 7, 12, { len: 1.5 }, { c: YEL }), F('m2', 'marble', 7, 12.3, { kind: 'steel' }), F('s', 'shelf', 9, 5, { len: 5 }), F('t2', 'button', 11.2, 5.43, {}, { r: 90 }), F('w', 'block', 2.8, 8.5, { w: 0.5, h: 17 }), F('lm', 'lamp', -7, 2), F('b', 'rocket', -11, 0, { fuse: 1 }, { c: RED, deaf: 1 })], wires: [{ a: 't2', b: 'b', k: 'wire' }],
    kit: [K('k1', 'button', {}, { c: RED }), K('k2', 'ramp', { len: 8 }, { r: -10, c: GRN }), K('k3', 'ramp', { len: 7 }, { r: -12, c: BLU }), K('z1', 'cactus', {}, { c: PNK })], sol: { k1: [1.5, 8, -20], k2: [-3, 12.25, -15], k3: [7, 6.5, -35] }, solw: [['k1', 'g']], par: 4 },
  { id: 'tailwind', c: 5, n: 'Tailwind', goal: 'Set off the party popper', aim: 'c', hint: 'The fan stays still until the marble below presses the button. A ping-pong ball goes wherever the air goes.',
    fixed: [F('m', 'marble', -12, 7.06, {}, { c: BLU }), F('a', 'ramp', -10, 6.2, { len: 5 }, { r: -10 }), F('s', 'shelf', -1.5, 3, { len: 2.5 }), F('t', 'button', -1.5, 3), F('m2', 'marble', -9, 14.3, { kind: 'pong' }), F('sh', 'shelf', -8.5, 14, { len: 3 }), F('w', 'block', 1, 5, { w: 0.6, h: 10 }), F('ps', 'shelf', 8, 5, { len: 4 }), F('c', 'confetti', 9, 5)], wires: [{ a: 't', b: 'k1', k: 'wire' }],
    kit: [K('k1', 'fan', { pw: 8, rng: 6, when: 'sig' }, { c: BLU }), K('k2', 'ramp', { len: 7 }, { r: -10, c: GRN }), K('k3', 'ramp', { len: 8 }, { r: -12, c: YEL }), K('z1', 'spring', { w: 2, pw: 12 }, { c: RED }), K('z2', 'domino', { n: 5 }, { c: PNK })], sol: { k1: [-11, 13.75], k2: [-4, 3.5, -20], k3: [-1.5, 10, -40] } },
  { id: 'command', c: 5, n: 'Chain of command', goal: 'Raise the flag', aim: 'c', hint: 'Three jobs: carry the topple across, catch the second marble, and hang something heavy over the button.',
    fixed: [F('m', 'marble', -12, 13.43, {}, { c: GRN }), F('a', 'ramp', -10, 12.62, { len: 4.5 }, { r: -10 }), F('d1', 'domino', -7.1, 12.15, { n: 6 }, { c: RED }), F('d2', 'domino', 0.55, 12.15, { n: 7 }, { c: BLU }), F('sh', 'shelf', 4.4, 12.15, { len: 1 }), F('m2', 'marble', 4.65, 12.45, {}, { c: YEL }), F('wr', 'block', 9, 10, { w: 0.6, h: 5 }), F('s', 'shelf', -5, 1.2, { len: 2 }), F('t', 'button', -5, 1.2), F('w1', 'block', -6.2, 2.5, { w: 0.4, h: 5 }), F('w2', 'block', -3.8, 2.5, { w: 0.4, h: 5 }), F('c', 'flag', 9, 0, { h: 5 }, { c: RED })], wires: [{ a: 't', b: 'c', k: 'wire' }],
    kit: [K('k1', 'domino', { n: 8 }, { c: GRN }), K('k2', 'ramp', { len: 8 }, { r: 12, c: ORG }), K('k3', 'balloon', { kind: 'weight' }, { c: PNK }), K('z1', 'ramp', { len: 3 }, { r: -10, c: YEL })], sol: { k1: [-3.75, 12.5], k2: [2.25, 8.5, 15], k3: [-5.75, 8.25] } },
  { id: 'registered', c: 5, n: 'Registered post', goal: 'Ring the bell', aim: 'c', hint: 'The steel ball signs for the trapdoor, and the glass one travels. Pull the first, then post the second.',
    fixed: [F('s', 'shelf', 7, 3, { len: 6 }), F('m', 'marble', 6, 3.7, { kind: 'steel' }), F('t', 'button', 9.5, 3.43, {}, { r: 90 }), F('g', 'gate', -10, 13, { len: 1.5 }, { c: YEL }), F('m2', 'marble', -10, 13.3, {}, { c: PNK }), F('w', 'block', -1.5, 6, { w: 0.6, h: 12 }), F('cf', 'confetti', 5, 0), F('c', 'bell', 11.25, 9.25, { size: 1.4 })], wires: [{ a: 't', b: 'g', k: 'wire' }],
    kit: [K('k1', 'magnet', { pw: 60, rng: 6 }, { c: RED }), K('k2', 'tube', { bx: 9, by: 9 }, { c: BLU }), K('k3', 'ramp', { len: 5 }, { r: -10, c: GRN }), K('z1', 'ramp', { len: 3 }, { r: -10, c: ORG }), K('z2', 'cactus', {}, { c: PNK })], sol: { k1: [10.75, 4.5, -10], k2: [-4.75, 6], k3: [-8, 6.25, -5] } },
];
// where the gold gear hangs: each spot is on the path of a tested solution
const GEAR = {"wire":[-5.25,5.25],"sesame":[4,12],"aim":[-7.75,3.25],"huff":[0.75,9.25],"bucket":[-6.25,10.75],"logic":[5.75,11],"bigfirst":[2.25,2.25],"road":[-9.75,14.75],"push":[-15,6.25],"moon":[-5,13.5],"toast":[5.5,5.5],"duck":[12.5,8.5],"belt":[-1.25,8],"choosy":[-2.25,10.5],"command":[5.75,10],"double":[-3.75,12.25],"flatpack":[-0.5,12],"letdown":[2,7.5],"payload":[-4.5,4],"pickup":[-1.5,10.25],"post":[-1,9.5],"registered":[-1.25,8.75],"tailwind":[-5.5,5.75],"wake":[-5.25,5.25]};
// crowns: a proven way to use every piece in the box, found by tools/make/wild.mjs
const WILD = {
  back: { k1: [-2.5, 12.75, 5], k2: [-0.25, 4, -15], k3: [1, 6.25, 5] },
  sizes: { k1: [-2.5, 5.75, 0], k2: [-7.25, 5.75, 0], k3: [-8.5, 8.25, -5] },
  hops: { k1: [-4.25, 0.75, -5], k2: [2.25, 3.25, -10], k3: [11.5, 6.75, 5] },
  aim: {k1: [1.25, 3.75, 5]},
  belt: {k1: [-3.75, 7.75, 0], k2: [2.75, 7.5, -5]},
  bigfirst: {p3: [-2.75, 7.5, 0], p6: [4.75, 5.25, 0], z1: [3.75, 5.5, -20]},
  bucket: {k1: [-3.75, 13.25, 0], k2: [-10.5, 14.5, -20]},
  command: {k1: [-3.75, 12.5, 0], k2: [2.25, 8.5, 15], k3: [-5.75, 8.25, 0], z1: [-2.5, 6, 5]},
  double: {k1: [-6.75, 13.25, -15], k2: [9, 8.5, -5], k3: [5.25, 3.5, 15], z1: [1.5, 10, -30]},
  duck: {p7: [-7.5, 11.75, -10], pt: [10.5, 6.75, -20], z1: [-11.5, 14.5, 25]},
  flatpack: {k1: [1.5, 8, -20], k2: [-3, 12.25, -15], k3: [7, 6.5, -35], z1: [2.25, 10, -25]},
  huff: {k1: [-10, 9.75, 0], k2: [3.25, 7.25, 10], k3: [0.5, 7.5, -25]},
  letdown: {k1: [3.5, 7.5, 0], k2: [4, 1.5, -30]},
  moon: {p8: [7.2, 16, 0], pe: [-0.6, 8, 0], z1: [-6.25, 13.75, 0]},
  post: {k1: [-5.75, 3.75, 0], k3: [-0.75, 7.75, 0], k2: [5.25, 12.5, 25]},
  push: {p4: [-6.7, 20.3, 0], p8: [13.4, 11, 0], z1: [-19, 1, 0]},
  registered: {z2: [-10.25, 10.5, -5], z1: [-4.25, 5.75, -30], k3: [-7.5, 6.5, -15], k2: [-3.5, 5.5, 0], k1: [9.75, 5.5, -10]},
  road: {p3: [-8, 11.4, 0], p9: [7.4, 7.6, 0], pb: [6.5, 4.1, 0], z1: [14, 13, -35]},
  sesame: {k1: [-4.75, 3.5, 75], k2: [-0.75, 0, -10]},
  tailwind: { k1: [-11, 13.75, 0], k2: [-3.5, 4, -25], k3: [-1.25, 9.5, -35], z1: [-3.5, 4.25, 5], z2: [-0.5, 4.5, 0] },
  toast: {p4: [-10.3, 19.4, 0], pc: [17.4, 10.4, 0], pp: [3.4, 4, 0], z1: [-10.25, 3.5, 10]},
  wake: {k1: [-1, 3.75, 0], k2: [8.25, 14.75, 10], k3: [-7.75, 5.5, -5], z1: [-10.25, 5, -5]},
};
let all = null; export const levels = () => all || (all = [...LEVELS, ...bigLevels(), ...MAD].map((l, i) => ({ board: 's', room: ['mint', 'birch', 'night', 'blue', 'mint', 'lab'][l.c], wires: [], cable: 0, gear: GEAR[l.id], look: l.c ? 'short' : '', ...l, wild: WILD[l.id], i, par: l.par ?? Object.keys(l.sol || {}).length })));
export const machineOf = (l, put = [], wires = []) => ({ name: l.n, room: l.room, board: l.board, parts: [...l.fixed.map(q => ({ ...q, p: { ...q.p }, ...(q.id === l.aim && (q.t === 'flag' || q.t === 'rocket') ? { still: 1 } : {}) })), ...(l.gear ? [F('gg', 'token', l.gear[0], l.gear[1])] : []), ...put], wires: [...l.wires, ...wires] });
