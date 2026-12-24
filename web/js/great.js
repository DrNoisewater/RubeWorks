// The Great Machine: one long chain that gains a section for every campaign puzzle solved.
// Grown by tools/make/great.mjs. Every shorter version works too, and npm test plays each of them.
import { build, CARDS } from './invent.js';
const CODES = '0 5y oo g1 bj 93 89 m3 7f ij qh ls tu'.split(' ').map(s => parseInt(s, 36));
export const BIG = [29.2, 33.2], SECTIONS = CODES.length;
export const sections = solved => Math.min(SECTIONS, 1 + solved);
const cache = new Map();
export function great(n) { // the machine with its first n sections
  if (!cache.has(n)) cache.set(n, build(CODES.slice(0, n), 'hall', null, BIG));
  return structuredClone(cache.get(n));
}
const NAMES = Object.fromEntries([...CARDS.start, ...CARDS.ball, ...CARDS.sig]);
export function sectionName(n) { // what section n is, counted from 1
  if (n === SECTIONS) return 'Grand finale';
  return NAMES[great(n).trail[n - 1]] || 'One more surprise';
}
// the shape play() in app.js expects; nothing to place, and no goal to reach
export function greatLevel(n) {
  const m = great(n);
  return { id: 'great', n: 'The Great Machine', goal: '', aim: '', hint: '', room: 'hall', board: 'l', fixed: m.parts, wires: m.wires, kit: [], cable: 0, par: 0, sol: {}, great: n, marks: m.marks };
}
