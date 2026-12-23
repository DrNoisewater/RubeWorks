// Ready-made machines, and an inventor that strings working modules together and test-runs the result.
import { DEFS, defaults, Sim } from './sim.js';
let n = 0;
const mk = (t, x, y, p = {}, o = {}) => ({ id: 'p' + (n++).toString(36), t, x, y, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const wire = (a, b, k = 'wire') => ({ a: a.id, b: b.id, k });
const L = { f: -1 };
const RED = '#e0402a', YEL = '#f3ae25', IVO = '#f2e9d8', STL = '#7e9fb4', GRN = '#23835b', BLU = '#2a63d0', PNK = '#ef7fa9', PLM = '#7b4aa8', ORG = '#ee7326', GRA = '#2c3840';

function breakfast() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]);
  a(mk('sign', -15.2, 23, { text: 'Breakfast, eventually', w: 7 }, { c: RED }));
  a(mk('marble', -17.4, 20.5)); a(mk('ramp', -14.97, 19.83, { len: 6 }, { r: -8 })); a(mk('shelf', -11.4, 19.4, { len: 1.5 }));
  a(mk('domino', -10.3, 19.4, { n: 11 }, { c: GRN }));
  a(mk('marble', -4.2, 19.7, {}, { c: BLU })); a(mk('shelf', -4.05, 19.4, { len: 0.75 })); a(mk('track', -1, 16, { pts: [[-2.7, 3.3], [-1.7, 2.8], [0.4, 0.2], [2, -1.9], [3.75, -2]] }));
  a(mk('loop', 4.5, 14, { R: 1.5 }, { c: YEL })); a(mk('shelf', 8.1, 14, { len: 3.5 })); const lev = a(mk('lever', 9, 14, {}, { c: BLU })); a(mk('block', 10.1, 14.7, { w: 0.5, h: 1.4 }, { c: RED }));
  const gl = a(mk('glove', 17.4, 10.4, { reach: 1.5, pw: 7 }, { ...L, c: BLU })); a(mk('marble', 15.4, 10.42, { kind: 'bowling', size: 0.4 }, { c: PNK })); a(mk('shelf', 14.6, 10, { len: 3.5 })); a(mk('ramp', 9.6, 9.35, { len: 6.2 }, { r: 7, c: YEL }));
  const pu = a(mk('pulley', 3.6, 10, { w: 4, drop: 5, tip: false, right: 'weight', cw: 0.2 }, { ...L, c: RED })); a(mk('block', 4.55, 9.6, { w: 0.4, h: 1.8 }, { c: IVO }));
  const ca = a(mk('candle', -15, 16.2, { rope: 2.5, burn: 1.5 })), bt = a(mk('button', -15, 4)); a(mk('shelf', -15, 4, { len: 3 }));
  const cn = a(mk('cannon', -11, 1.1, { a: 58, pw: 17, fuse: 0.8 }, { c: BLU })), ba = a(mk('balloon', -3.2, 10.4, { kind: 'duck' }, { c: PNK }));
  a(mk('car', -3.2, 0, { sp: 6 }, { c: RED })); const lv2 = a(mk('lever', 0.2, 0, {}, { c: YEL })), ml = a(mk('swing', 3.4, 4, { len: 3.2, ang: 95 }, { c: BLU })); a(mk('domino', 4.2, 0, { n: 11, sp: 0.6, grow: 3, shelf: false }, { c: ORG }));
  const to = a(mk('toaster', 13.3, 0, { pw: 15 }, { c: RED })), be = a(mk('bell', 13.5, 6.3, { size: 1.1 }));
  const cf = a(mk('confetti', 18, 1.6, {}, { r: 12 })), cu = a(mk('cuckoo', 17.4, 17, { n: 3 })), la = a(mk('lamp', 11, 17.2)), fl = a(mk('flag', -18, 0, { h: 4 }, { c: RED }));
  return { name: 'Breakfast, eventually', room: 'mint', board: 'm', parts: P, wires: [wire(lev, gl), wire(lv2, ml), wire(pu, ca), wire(bt, cn, 'fuse'), wire(be, cf), wire(be, cu), wire(be, la), wire(be, fl)] };
}

function starter() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]);
  a(mk('sign', -4.5, 11.6, { text: 'Your first machine', w: 5 }, { c: BLU })); a(mk('marble', -8.4, 9.4)); a(mk('ramp', -6, 8.67, { len: 6 }, { r: -8 })); a(mk('domino', -2.4, 8.2, { n: 10 }, { c: YEL })); a(mk('marble', 3.2, 8.5, {}, { c: BLU })); a(mk('shelf', 3.2, 8.2, { len: 0.75 }));
  a(mk('track', 5, 5, { style: 'wood', pts: [[1.9, 3.4], [1.8, 1], [0.7, -1.1], [-1.5, -2.4], [-3.9, -2.6], [-5.3, -2.3]] }, { c: RED })); const b = a(mk('bell', -1.6, 3.4)), c = a(mk('confetti', -6, 0.6, { n: 180 }, { r: -10 }));
  return { name: 'Your first machine', room: 'mint', board: 's', parts: P, wires: [wire(b, c)] };
}
function music() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]), W = [];
  a(mk('sign', 0, 22.6, { text: 'Ode to Joy, for duck and conveyor', w: 8.5 }, { c: PLM }));
  a(mk('dropper', -16.5, 20.5, { n: 1, when: 'go' }, { c: RED })); a(mk('ramp', -15.2, 18.2, { len: 4.4 }, { r: -10 })); a(mk('ramp', -12, 15.65, { len: 6, lip: 'r' }, { r: 10, c: YEL })); a(mk('track', -14, 12, { pts: [[-3.4, 3.4], [-3.4, 1.6], [-2.6, 0.2], [-1, -0.35], [1.3, -0.4]], style: 'wood' }));
  const bt = a(mk('button', -12, 12.25, {}, { r: 90 })), be = a(mk('belt', 0, 11.6, { len: 16, sp: 2, when: 'sig' }, { c: BLU })); a(mk('prop', -7.3, 12.0, { kind: 'duck' })); W.push(wire(bt, be));
  const C = [0, 1, 2, 3, 4].map(i => a(mk('chime', -9 + i * 4.5, 17.4 + [0, 1.3, 1.8, 1.3, 0][i], { note: i }, { r: 0 }))), D = a(mk('drum', 0, 7.4, { w: 3 }, { c: RED }));
  [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1].forEach((k, i) => { const t = i < 13 ? i : i === 13 ? 13.5 : 14, b = a(mk('beam', -5.4 + t * 0.9, 12.6, { len: 1.8 }, { r: 90, c: PNK })); W.push(wire(b, C[k])); if (i % 4 === 0) W.push(wire(b, D)); });
  a(mk('drum', 10.3, 7, { w: 2.6 }, { c: ORG, r: -22 })); const lv = a(mk('button', 15.4, 3)); a(mk('shelf', 15.4, 3, { len: 4 })); a(mk('block', 17.5, 6, { w: 0.5, h: 6 }, { c: IVO }));
  const cf = a(mk('confetti', 5, 0.8, {}, { r: -8 })), c2 = a(mk('confetti', -5, 0.8, {}, { r: 8, c: BLU })), fl = a(mk('flag', 0, 0, { h: 4 }, { c: PLM })), cu = a(mk('bell', -13.5, 6.5, { size: 1.6 })); W.push(wire(lv, cf), wire(lv, c2), wire(lv, fl), wire(lv, cu));
  return { name: 'Ode to Joy, for duck', room: 'birch', board: 'm', parts: P, wires: W };
}
function moon() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]), W = [], w = (x, y, k) => W.push(wire(x, y, k));
  a(mk('sign', 13.5, 22.3, { text: 'Night flight to the moon', w: 7 }, { c: GRA }));
  const ck = a(mk('timer', -17, 20.6, { sec: 2, when: 'go' }, { c: RED })), bo = a(mk('swing', -12.6, 22, { kind: 'boot', len: 3, ang: 85, when: 'sig' })); w(ck, bo); a(mk('marble', -11.4, 18.8, { kind: 'rubber' }, { c: PNK })); a(mk('shelf', -10, 18.5, { len: 4.2 }));
  a(mk('domino', -7.3, 18.5, { n: 12, rise: -0.3 }, { c: BLU })); const b1 = a(mk('button', -0.25, 16.1, {}, { r: 90 }));
  const g1 = a(mk('gear', 4, 16, { n: 12, mot: 'sig', sp: -2.4 }, { c: YEL })), g2 = a(mk('gear', 7.2, 16, { n: 20 }, { c: RED })), g3 = a(mk('gear', 8.6, 13.575, { n: 8, arm: '1' }, { c: BLU })); a(mk('gear', 10.0, 18.0, { n: 14 }, { c: GRN })); w(b1, g1);
  a(mk('marble', 8.95, 11.9, { kind: 'steel' })); a(mk('shelf', 8, 11.6, { len: 4 })); a(mk('ramp', 3.9, 10.9, { len: 4.6 }, { r: 8, c: BLU }));
  const cn = a(mk('cannon', -0.6, 8, { a: 62, pw: 13.5, load: 'drop', fuse: 1 }, { ...L, c: PLM })), be = a(mk('bell', -6.6, 11.6, { size: 1.3 }));
  const R = [-17, -13.5, -10].map((x, i) => a(mk('rocket', x, 0, { fuse: 0.75 + i * 0.75 }, { c: [RED, BLU, YEL][i] }))); R.forEach(r => w(be, r, 'fuse'));
  [[-15, 14.6, 'pink'], [14, 14, 'blue'], [15.5, 9, 'warm'], [12, 5, 'red'], [6, 4, 'green']].forEach(([x, y, hue], i) => w([ck, g3, cn, be, be][i], a(mk('lamp', x, y, { hue })))); const cu = a(mk('cuckoo', 16.6, 3.4, { n: 4 }, { c: PLM })); w(be, cu); const fl = a(mk('flag', -5, 0, { h: 4.5 }, { c: PNK })); w(be, fl);
  return { name: 'Night flight to the moon', room: 'night', board: 'm', parts: P, wires: W };
}
function scenic() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]), W = [];
  a(mk('sign', 13.6, 22.4, { text: 'The scenic route', w: 6 }, { c: GRN })); a(mk('dropper', -17.6, 22, { n: 5, gap: 1.6 }, { c: BLU }));
  a(mk('track', -14, 18, { pts: [[-4.4, 2.2], [-3.2, 1.7], [-2, 0.9], [-0.6, 1.5], [0.8, 0.6], [2.2, 1], [3.6, -0.1]] })); a(mk('spiral', -8, 11.4, { h: 6 }, { c: RED }));
  a(mk('belt', -3.8, 10.9, { len: 4, sp: 4 }, { c: GRN })); a(mk('lift', 0, 11, { h: 8, sp: 5 }, { c: RED })); a(mk('ramp', 2.7, 18.6, { len: 3 }, { r: -8 }));
  a(mk('pegs', 7, 17.4, { cols: 6, rows: 5 })); a(mk('funnel', 7, 9.4, { w: 6 })); a(mk('tube', 7.4, 7.6, { bx: 5, by: 7, a1: -60, a2: 60 }, { c: BLU }));
  a(mk('track', 14, 9, { style: 'wood', pts: [[3.8, 7], [3.9, 2.8], [2.8, -0.4], [0, -3], [-3.4, -4.7], [-5.7, -4.9]] }, { c: YEL })); a(mk('loop', 6.5, 4.1, { R: 1.5 }, { ...L, c: RED }));
  a(mk('ramp', 2.4, 3.6, { len: 5 }, { r: 7, style: 'rail' })); a(mk('spring', -4.1, 1.4, { w: 2, pw: 7.5 }, { c: PNK })); const c = a(mk('cup', -11.5, 0, { n: 3, w: 3 })), f = a(mk('confetti', -15.6, 0.6, {}, { r: 10 })), l = a(mk('flag', -18.6, 0, { h: 5 }, { c: BLU })); W.push(wire(c, f), wire(c, l));
  return { name: 'The scenic route', room: 'birch', board: 'm', parts: P, wires: W };
}
function effect() {
  n = 0; const P = [], a = (...q) => (P.push(...q), q[0]), W = [];
  a(mk('sign', 12, 22.4, { text: 'One small push', w: 6 }, { c: ORG })); a(mk('marble', -18.6, 21.2)); a(mk('ramp', -17, 20.65, { len: 4 }, { r: -10 })); a(mk('domino', -14.4, 20.3, { n: 14 }, { c: RED })); a(mk('domino', -6.7, 20.3, { n: 12, rise: -0.4, sp: 0.6 }, { c: YEL })); a(mk('domino', 0.6, 15.9, { n: 16 }, { c: GRN }));
  a(mk('prop', 9.65, 16.45, { kind: 'book' }, { c: PLM })); a(mk('shelf', 9.75, 15.9, { len: 1 })); a(mk('seesaw', 13.4, 11, { len: 5, tilt: '-1' }, { c: BLU })); const b1 = a(mk('button', 15.6, 12.5, {}, { r: 180 }));
  const m = a(mk('swing', 16.4, 3.6, { len: 3, ang: 90, when: 'sig' }, { ...L, c: RED })); W.push(wire(b1, m, 'fuse')); a(mk('domino', 15.1, 0, { n: 14, size: 0.8, grow: 9, shelf: false }, { ...L, c: BLU })); const be = a(mk('bell', 1.7, 2.7, { size: 1.5 }));
  const h = a(mk('dropper', -14.2, 17, { n: 9, gap: 0.45, when: 'sig' }, { c: RED })); W.push(wire(be, h)); [[-13.6, 13.6, -18, 7], [-10.8, 11.2, 18, 5], [-13.6, 8.6, -18, 4], [-10.8, 6.2, 18, 2]].forEach(([x, y, r, note]) => a(mk('chime', x, y, { note }, { r })));
  const c = a(mk('cup', -13.6, 0, { n: 3, w: 3 })), f = a(mk('confetti', -8.4, 0.6, { n: 300 }, { r: 10 })), g = a(mk('flag', -4.6, 0, { h: 5 }, { c: YEL })); W.push(wire(c, f), wire(c, g));
  return { name: 'One small push', room: 'blue', board: 'm', parts: P, wires: W };
}
export const EXAMPLES = [
  { n: 'Breakfast, eventually', d: 'More than twenty steps to make two slices of toast.', make: breakfast },
  { n: 'Your first machine', d: 'A short one that is easy to take apart and copy.', make: starter },
  { n: 'Ode to Joy, for duck', d: 'A rubber duck rides a conveyor and plays Beethoven.', make: music },
  { n: 'Night flight to the moon', d: 'A boot, a gear train and a cannon launch three rockets.', make: moon },
  { n: 'The scenic route', d: 'Marbles take the longest way down to a trophy cup.', make: scenic },
  { n: 'One small push', d: 'One marble starts sixty dominoes that keep getting bigger.', make: effect },
];
export { invent } from './invent.js';
