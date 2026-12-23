// The title: a real machine, run by the same physics as everything else, that drops nine letters into place.
import { defaults } from './sim.js';
import { GLYPHS } from './glyphs.js';
const F = (id, t, x, y, p = {}, o = {}) => ({ id, t, x, y, r: 0, f: 1, ...o, p: { ...defaults(t), ...p } });
const RED = '#e0402a', YEL = '#f3ae25', IVO = '#f2e9d8', BLU = '#2a63d0', GRN = '#23835b', PNK = '#ef7fa9', ORG = '#ee7326', PLM = '#7b4aa8';
const word = (s, h, gap, y, c, n) => { const w = [...s].map(k => GLYPHS[k].w * h), W = w.reduce((a, b) => a + b, 0) + gap * (s.length - 1); let x = -W / 2; return [...s].map((ch, i) => { const q = F('L' + (n + i), 'letter', Math.round((x + w[i] / 2) * 100) / 100, y, { ch, h }, { c, n: n + i }); x += w[i] + gap; return q; }); };
export const TOP = 17.35, LOW = 11.25;
export const titleMachine = () => ({
  name: 'Rube Works', room: 'night', board: 'm', parts: [
    ...word('RUBE', 3.75, 0.6, TOP, RED, 0), ...word('WORKS', 2.95, 0.36, LOW, YEL, 4),
    // the marble: down one ramp, round the bend, and along over the first word
    F('m', 'marble', -1.6, 22.86, { kind: 'steel' }), F('r0', 'ramp', -3.5, 22, { len: 5.4 }, { r: 15, c: BLU }), F('u', 'track', -6.16, 21.3, { pts: [[2.5, 1.7], [2.55, -0.6], [1.8, -2.2], [0.2, -3], [-1.9, -3.25]], style: 'wood' }, { f: -1, c: ORG }),
    F('r1', 'ramp', 1.95, 17.72, { len: 12.3 }, { r: -2, c: GRN }), F('b1', 'shelf', 0, TOP, { len: 16.2 }), F('w', 'block', 9.15, 17.6, { w: 0.5, h: 3.4 }),
    F('s1', 'shelf', 8.55, 13.4, { len: 1.5 }), F('t1', 'button', 8.5, 13.4, {}, { c: RED }),
    // the fuse, the glove and the dominoes over the second word
    F('gl', 'glove', -8.75, LOW + 0.62, { reach: 1.5, pw: 12 }, { c: RED }), F('d', 'domino', -6.95, LOW, { n: 26 }, { c: YEL }), F('b2', 'shelf', 0, LOW, { len: 17.4 }), F('t2', 'button', 8.02, LOW + 0.6, {}, { r: 90, c: GRN }),
    F('c1', 'confetti', -8.6, 5.2, { n: 260 }, { c: PNK, r: -12 }), F('c2', 'confetti', 8.6, 5.2, { n: 260 }, { c: BLU, r: 12 }),
    // idle clockwork at the sides, for wide screens
    F('g1', 'gear', -13.2, 15.4, { n: 24, mot: 'go', sp: 1 }, { c: BLU }), F('g2', 'gear', -13.2, 11.6, { n: 14 }, { c: ORG }), F('g3', 'gear', -15.7, 10.31, { n: 14 }, { c: PNK }),
    F('g4', 'gear', 13.2, 15.4, { n: 24, mot: 'go', sp: -1 }, { c: RED }), F('g5', 'gear', 13.2, 11.6, { n: 14 }, { c: GRN }), F('g6', 'gear', 15.7, 10.31, { n: 14 }, { c: YEL }), F('ck', 'cuckoo', -13.2, 19.6), F('lm', 'lamp', 13.4, 19.2),
  ], wires: [{ a: 't1', b: 'gl', k: 'fuse', sp: 20 }, { a: 't2', b: 'c1', k: 'wire' }, { a: 't2', b: 'c2', k: 'wire' }, { a: 't2', b: 'ck', k: 'wire' }, { a: 't2', b: 'lm', k: 'wire' }],
});
