// Contraption physics: planar rigid bodies (planck) plus 3D "rail" paths for loops, spirals, lifts and tubes.
// No drawing in here, so it can also run head-less to test a machine.
import { World, Vec2, Box, Circle, Polygon, Chain, RevoluteJoint, PrismaticJoint, GearJoint, Settings } from 'planck';

Settings.velocityThreshold = 0.6;
export const DT = 1 / 120, G = 20, RAD = Math.PI / 180, REC = 4; // record every REC steps (30 Hz)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- curves ---------- */
export class Path {
  constructor(pts) { // [[x,y,z]...]
    this.p = pts; this.s = [0];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      this.s.push(this.s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)));
    }
    this.L = this.s[this.s.length - 1];
  }
  at(s) {
    const S = this.s, n = S.length; s = clamp(s, 0, this.L);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    const a = this.p[lo], b = this.p[hi], d = S[hi] - S[lo] || 1e-6, t = (s - S[lo]) / d;
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), z: lerp(a[2] || 0, b[2] || 0, t),
      tx: (b[0] - a[0]) / d, ty: (b[1] - a[1]) / d, tz: ((b[2] || 0) - (a[2] || 0)) / d };
  }
}
export function smooth(pts, step = 0.16) { // centripetal Catmull-Rom through the points
  if (pts.length < 2) return pts.slice();
  const P = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1], (pts[0][2] || 0)], ...pts,
    (() => { const a = pts[pts.length - 1], b = pts[pts.length - 2]; return [2 * a[0] - b[0], 2 * a[1] - b[1], a[2] || 0]; })()];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const d = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0))));
    const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], (p2[2] || 0) - (p1[2] || 0)), n = Math.max(2, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = t1 + (t2 - t1) * k / n, q = [];
      for (let c = 0; c < 3; c++) {
        const g = (a, b, ta, tb) => ((tb - t) * (a[c] || 0) + (t - ta) * (b[c] || 0)) / (tb - ta);
        const A1 = g(p0, p1, t0, t1), A2 = g(p1, p2, t1, t2), A3 = g(p2, p3, t2, t3);
        const B1 = ((t2 - t) * A1 + (t - t0) * A2) / (t2 - t0), B2 = ((t3 - t) * A2 + (t - t1) * A3) / (t3 - t1);
        q[c] = ((t2 - t) * B1 + (t - t1) * B2) / (t2 - t1);
      }
      out.push(q);
    }
  }
  const e = pts[pts.length - 1]; out.push([e[0], e[1], e[2] || 0]);
  return out;
}
const offset = (pts, d) => pts.map((p, i) => {
  const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d];
});
export const BR = 0.3; // nominal marble radius that rails are drawn for

/* 3D paths in a part's own coordinates (z is measured from the lane the marbles run in) */
export const loopPath = p => {
  const R = p.R, e = R * 0.75, o = [], zz = 0.42;
  for (let i = 0; i <= 8; i++) { const t = i / 8; o.push([-e + e * t, BR, zz * (t * t * (3 - 2 * t))]); }
  for (let i = 1; i <= 72; i++) { const a = i / 72 * Math.PI * 2; o.push([Math.sin(a) * R, BR + R - Math.cos(a) * R, zz - 2 * zz * i / 72]); }
  for (let i = 1; i <= 8; i++) { const t = i / 8; o.push([e * t, BR, -zz * (1 - t * t * (3 - 2 * t))]); }
  return new Path(o);
};
export const spiralPath = p => {
  const R = 1, n = Math.max(1, Math.round(p.h / 1.5)), o = [], top = p.h, e = 1.5;
  const m = n * 44;
  for (let i = 0; i <= 10; i++) { const t = i / 10; o.push([-e + e * t, top, R * (t * t * (3 - 2 * t))]); }
  for (let i = 1; i <= m; i++) { const a = i / m * n * Math.PI * 2; o.push([Math.sin(a) * R, top - (p.h - 0.35) * i / m, Math.cos(a) * R]); }
  for (let i = 1; i <= 10; i++) { const t = i / 10; o.push([e * t, 0.35 - 0.35 * t, R * (1 - t * t * (3 - 2 * t))]); }
  return new Path(o);
};
export const liftPath = p => { // up the left side, over the top wheel, tipped out on the right
  const o = [[-1.15, 0, 0], [-0.62, 0, 0]], r = 0.62;
  for (let i = 1; i <= 20; i++) o.push([-r, p.h * i / 20, 0]);
  for (let i = 1; i <= 12; i++) { const a = Math.PI * (1 - i / 12 * 0.62); o.push([Math.cos(a) * r, p.h + Math.sin(a) * r, 0]); }
  o.push([1.15, p.h + 0.25, 0]);
  return new Path(o);
};
export const liftLoop = p => 2 * p.h + Math.PI * 2 * 0.62, liftPitch = p => liftLoop(p) / Math.round(liftLoop(p) / 1.25);
export const tubePath = p => {
  const d = Math.hypot(p.bx, p.by), k = Math.max(1.5, d * 0.45), a = p.a1 * RAD, b = p.a2 * RAD;
  const P0 = [0, 0], P1 = [Math.cos(a) * k, Math.sin(a) * k], P3 = [p.bx, p.by], P2 = [p.bx - Math.cos(b) * k, p.by - Math.sin(b) * k], o = [];
  const n = Math.max(16, Math.round(d * 4)), H = Math.min(1.7, 0.5 + d * 0.12);
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], w = Math.sin(Math.PI * t);
    o.push([c[1] * P1[0] + c[2] * P2[0] + c[3] * P3[0], c[1] * P1[1] + c[2] * P2[1] + c[3] * P3[1], H * Math.pow(w, 0.7)]);
  }
  return new Path(o);
};
export const trackPts = p => smooth(p.pts);
export const gearR = n => n * 0.1; // 12 teeth -> 1.2
export const ballSpec = {
  glass: { n: 'Glass marble', d: 1.1, fr: 0.5, re: 0.25, mat: 'glass' },
  steel: { n: 'Steel ball', d: 2.8, fr: 0.45, re: 0.15, mat: 'steel', steel: 1 },
  wood: { n: 'Wooden ball', d: 0.65, fr: 0.6, re: 0.3, mat: 'wood' },
  rubber: { n: 'Rubber ball', d: 0.8, fr: 0.9, re: 0.8, mat: 'rubber' },
  pong: { n: 'Ping-pong ball', d: 0.16, fr: 0.5, re: 0.74, mat: 'pong' },
  bowling: { n: 'Bowling ball', d: 2.4, fr: 0.4, re: 0.12, mat: 'steel' },
};
export const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];
export const noteHz = n => 523.25 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11][n % 7] / 12 + Math.floor(n / 7));
export const dominoLayout = p => {
  const o = []; let x = 0;
  for (let i = 0; i < p.n; i++) {
    const k = Math.pow(1 + p.grow / 100, i), h = 1.1 * p.size * k;
    if (i) x += p.sp * p.size * k;
    o.push({ x, y: i * p.rise * p.size, h, w: 0.17 * h / 1.1, gap: p.sp * p.size * k });
  }
  return o;
};

/* ---------- the parts ---------- */
const S = (k, l, min, max, st, d) => ({ k, l, min, max, st, d });       // slider
const O = (k, l, d, ...o) => ({ k, l, o, d });                          // options
const B = (k, l, d) => ({ k, l, b: 1, d });                             // switch
const WHEN = d => O('when', 'Starts', d, ['go', 'At Go'], ['sig', 'When triggered'], ['bump', 'Bumped or triggered']);
const POWER = d => O('when', 'Power', d, ['go', 'Always on'], ['sig', 'Turns on when triggered'], ['off', 'Turns off when triggered']);
const BALLS = Object.entries(ballSpec).map(([k, v]) => [k, v.n]);
const isOn = (rt) => rt.p.when === 'go' ? 1 : rt.p.when === 'sig' ? (rt.fired ? 1 : 0) : (rt.fired ? 0 : 1);
const bumpable = rt => rt.p.when === 'bump';

export const CATS = [['track', 'Tracks'], ['thing', 'Things'], ['mech', 'Machines'], ['trig', 'Triggers'], ['fin', 'Finales']];

export const DEFS = {
  /* ===== tracks ===== */
  ramp: {
    n: 'Ramp', c: 'track', line: 1, col: 0, params: [S('len', 'Length', 1.5, 16, 0.5, 6), O('lip', 'End stop', 'none', ['none', 'None'], ['l', 'Left'], ['r', 'Right'], ['b', 'Both']), O('style', 'Style', 'wood', ['wood', 'Wood'], ['rail', 'Chrome rails'])],
    say: '{a} rolls down ramp {b}', rot: -10,
    build(R) {
      const h = R.p.len / 2, s = [['box', 0, -0.08, h, 0.08, 0]];
      if ('lb'.includes(R.p.lip)) s.push(['box', -h + 0.06, 0.2, 0.06, 0.2, 0]);
      if ('rb'.includes(R.p.lip)) s.push(['box', h - 0.06, 0.2, 0.06, 0.2, 0]);
      R.fix(s, { fr: 0.5, mat: R.p.style === 'rail' ? 'steel' : 'wood' });
    },
  },
  track: {
    n: 'Bendy track', c: 'track', col: 1, params: [O('style', 'Style', 'rail', ['rail', 'Chrome rails'], ['wood', 'Wooden chute'], ['glass', 'Glass tube'])],
    fresh: () => ({ pts: [[-3.5, 1.5], [-1, 0], [1, 0], [3.5, 1]] }),
    say: '{a} swoops along track {b}',
    build(R) {
      const c = trackPts(R.p), mat = { rail: 'steel', wood: 'wood', glass: 'glass' }[R.p.style];
      if (R.p.style === 'glass') { R.fix([['chain', offset(c, -0.42)]], { fr: 0.4, mat }); R.fix([['chain', offset(c, 0.42)]], { fr: 0.1, mat }); }
      else R.fix([['chain', c]], { fr: 0.5, mat });
    },
  },
  shelf: {
    n: 'Shelf', c: 'track', line: 1, col: 0, params: [S('len', 'Length', 1, 16, 0.5, 4)], say: '{a} lands on shelf {b}',
    build(R) { R.fix([['box', 0, -0.14, R.p.len / 2, 0.14, 0]], { fr: 0.55, mat: 'wood' }); },
  },
  block: {
    n: 'Block', c: 'track', col: 2, params: [S('w', 'Width', 0.5, 6, 0.25, 1), S('h', 'Height', 0.5, 6, 0.25, 1)], say: '{a} bumps into block {b}',
    build(R) { R.fix([['box', 0, 0, R.p.w / 2, R.p.h / 2, 0]], { fr: 0.5, mat: 'wood' }); },
  },
  funnel: {
    n: 'Funnel', c: 'track', col: 3, params: [S('w', 'Mouth', 2, 6, 0.25, 3), S('gap', 'Spout', 0.75, 1.6, 0.05, 0.85)], say: '{a} swirls down funnel {b}',
    build(R) {
      const g = R.p.gap / 2, w = R.p.w / 2, h = w * 0.72;
      R.fix([['chain', [[-w, h], [-g, 0], [-g, -0.7]]], ['chain', [[w, h], [g, 0], [g, -0.7]]]], { fr: 0.15, mat: 'tin' });
    },
  },
  pegs: {
    n: 'Peg field', c: 'track', col: 3, params: [S('cols', 'Columns', 3, 11, 1, 6), S('rows', 'Rows', 2, 10, 1, 5), S('sp', 'Spacing', 0.9, 1.6, 0.05, 1.1), B('walls', 'Side walls', true)], say: '{a} rattles through peg field {b}',
    build(R) {
      const { cols, rows, sp } = R.p, s = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols - (j % 2); i++) s.push(['circ', (i - (cols - 1) / 2 + (j % 2) / 2) * sp, -j * sp * 0.87, 0.09]);
      R.fix(s, { fr: 0.1, re: 0.35, mat: 'pin' });
      if (R.p.walls) { const w = cols * sp / 2, h = (rows - 1) * sp * 0.87; R.fix([['box', -w, -h / 2, 0.07, h / 2 + 0.6, 0], ['box', w, -h / 2, 0.07, h / 2 + 0.6, 0]], { fr: 0.1, mat: 'wood' }); }
    },
  },
  loop: {
    n: 'Loop-the-loop', c: 'track', col: 1, params: [S('R', 'Radius', 0.9, 3, 0.1, 1.5)], say: '{a} loops the loop at {b}', hint: 'Needs speed: drop in from about three times the loop radius.',
    build(R) {
      const e = R.p.R * 0.75 + 0.7; R.fix([['box', 0, -0.06, e, 0.06, 0]], { fr: 0.4, mat: 'steel' });
      R.sim.addRail(R, loopPath(R.p), { mode: 'roll', drag: 0.05, bi: true, cap: 0.3 });
    },
  },
  spiral: {
    n: 'Spiral tower', c: 'track', col: 1, params: [S('h', 'Height', 2, 14, 0.5, 5)], say: '{a} corkscrews down tower {b}',
    build(R) { R.fix([['box', -1.95, R.p.h - BR - 0.06, 0.5, 0.06, 0], ['box', 1.95, -BR - 0.06, 0.5, 0.06, 0]], { fr: 0.4, mat: 'steel' });
      R.sim.addRail(R, spiralPath(R.p), { mode: 'roll', drag: 0.42, bi: false, cap: 0.5, min: 1.5 }); },
  },
  gate: {
    n: 'Trapdoor', c: 'track', line: 1, col: 4, inn: 'opens', params: [S('len', 'Length', 1, 6, 0.25, 2), O('style', 'Opens by', 'drop', ['drop', 'Dropping'], ['slide', 'Sliding away']), O('when', 'Opens', 'sig', ['sig', 'When triggered'], ['go', 'At Go']), S('delay', 'Delay', 0, 6, 0.25, 0)],
    say: '{a} rests on trapdoor {b}', sig: '{a} springs open trapdoor {b}', nv: 1,
    build(R) {
      const h = R.p.len / 2; R.k = R.body('door', -h, 0, 0, [['box', h, -0.08, h, 0.08, 0]], { type: 'kinematic', fr: 0.5, mat: 'wood', quiet: 1 });
      R.T = -1; if (R.p.when === 'go') R.T = R.p.delay;
    },
    signal(R) { if (R.T < 0) R.T = R.sim.t + R.p.delay; return true; },
    busy: R => R.T >= 0 && R.v[0] < 1,
    step(R, dt) {
      if (R.T < 0 || R.sim.t < R.T || R.v[0] >= 1) { if (R.moving) { R.k.setLinearVelocity(new Vec2(0, 0)); R.k.setAngularVelocity(0); R.moving = 0; } return; }
      if (!R.moving) { R.moving = 1; R.sim.ev('latch', R); }
      const d = 0.16, o = R.v[0], n = Math.min(1, o + dt / d); R.v[0] = n;
      if (R.p.style === 'drop') R.k.setAngularVelocity(-R.f * 1.5 * (n - o) / dt);
      else { const q = R.wd(-R.p.len * (n - o) / dt, 0); R.k.setLinearVelocity(q); }
    },
  },
  tube: {
    n: 'Vacuum tube', c: 'track', col: 5, params: [S('a1', 'Way in', -180, 180, 15, 0), S('a2', 'Way out', -180, 180, 15, 0), S('sp', 'Speed', 4, 20, 1, 9)], fresh: () => ({ bx: 6, by: 5 }),
    say: '{a} is sucked up tube {b}', norot: 1,
    build(R) { R.sim.addRail(R, tubePath(R.p), { mode: 'drive', speed: R.p.sp, out: 0.55, cap: 0.55, pull: 1.3, snd: 'whoosh' }); },
  },
  lift: {
    n: 'Bucket lift', c: 'track', col: 4, params: [S('h', 'Height', 2, 18, 0.5, 6), S('sp', 'Speed', 1, 8, 0.5, 3.5), POWER('go')], inn: 'switches', say: '{a} rides bucket lift {b}', sig: '{a} switches bucket lift {b}', nv: 1,
    build(R) {
      R.fix([['box', -1.35, -BR - 0.06, 0.62, 0.06, 0], ['box', -0.05, 0.05, 0.05, 0.35, 0], ['box', 1.3, R.p.h - 0.16, 0.32, 0.05, -0.2]], { fr: 0.3, mat: 'steel' });
      R.pitch = liftPitch(R.p);
      R.rail = R.sim.addRail(R, liftPath(R.p), { mode: 'drive', speed: R.p.sp, cap: 0.45, pull: 0, outV: 1.6, on: () => isOn(R), wait: s => { const u = ((s - R.v[0]) % R.pitch + R.pitch) % R.pitch; return u > 0.14 && u < R.pitch - 0.14; }, waitAt: 0.55 });
    },
    signal(R) { R.fired = 1; return true; },
    step(R, dt) { if (isOn(R)) R.v[0] += R.p.sp * dt; },
  },
  screw: {
    n: 'Archimedes screw', c: 'track', line: 1, col: 5, params: [S('len', 'Length', 3, 16, 0.5, 6), S('sp', 'Speed', 0.5, 5, 0.25, 2), POWER('go')], inn: 'switches', say: '{a} climbs screw {b}', sig: '{a} switches screw {b}', rot: 35, nv: 1,
    build(R) {
      const h = R.p.len / 2, o = []; for (let i = 0; i <= 20; i++) o.push([lerp(-h, h, i / 20), 0, 0]);
      R.sim.addRail(R, new Path(o), { mode: 'drive', speed: R.p.sp, cap: 0.6, pull: 0.9, out: 0.5, outV: Math.max(1.8, R.p.sp), on: () => isOn(R), waitAt: 0, wait: s => { const u = ((s - R.v[0]) % 0.9 + 0.9) % 0.9; return u < 0.38 || u > 0.52; } });
      R.fix([['box', -h - 0.35, -0.5, 0.35, 0.05, -0.12]], { fr: 0.3, mat: 'tin' });
    },
    signal(R) { R.fired = 1; return true; },
    step(R, dt) { if (isOn(R)) R.v[0] += R.p.sp * dt; },
  },
  belt: {
    n: 'Conveyor belt', c: 'track', line: 1, col: 3, params: [S('len', 'Length', 2, 16, 0.5, 5), S('sp', 'Speed', 1, 10, 0.5, 3.5), POWER('go')], inn: 'switches', say: '{a} rides belt {b}', sig: '{a} switches belt {b}', nv: 1,
    build(R) { const h = R.p.len / 2; R.b = R.fix([['box', 0, -0.25, h, 0.25, 0], ['circ', -h, -0.25, 0.25], ['circ', h, -0.25, 0.25]], { fr: 0.95, mat: 'rubber', belt: 1 }); },
    signal(R) { R.fired = 1; return true; },
    beltSpeed: R => isOn(R) * R.p.sp * R.f,
    step(R, dt) { if (!isOn(R)) return; R.v[0] += R.p.sp * dt; if (R.sim.n % 12 === 0) for (let e = R.b.getContactList(); e; e = e.next) if (!e.other.isAwake()) e.other.setAwake(true); },
  },

  /* ===== things ===== */
  marble: {
    n: 'Ball', c: 'thing', col: 0, params: [O('kind', 'Kind', 'glass', ...BALLS), S('size', 'Size', 0.2, 0.7, 0.05, 0.3)], say: '{b} is knocked loose by {a}', first: '{b} is set free', name: R => ballSpec[R.p.kind].n.toLowerCase(),
    build(R) { R.ball('b', 0, 0, R.p.size, R.p.kind); },
  },
  dropper: {
    n: 'Marble hopper', who: 'marble from hopper', c: 'thing', col: 3, inn: 'drops', params: [S('n', 'How many', 1, 12, 1, 3), S('gap', 'Seconds apart', 0.2, 4, 0.1, 0.8), O('kind', 'Kind', 'glass', ...BALLS.slice(0, 5)), WHEN('go')], say: '{a} jolts hopper {b} open', sig: '{a} opens hopper {b}', first: 'hopper {b} drops a marble', nv: 1, norot: 1,
    build(R) {
      R.fix([['box', -0.75, 0.55, 0.07, 0.75, 0.1], ['box', 0.75, 0.55, 0.07, 0.75, -0.1]], { fr: 0.2, mat: 'tin' });
      R.q = []; for (let i = 0; i < R.p.n; i++) { const b = R.ball('b' + i, 0, 0, 0.3, R.p.kind); R.q.push(b); R.park(b, ...DEFS.dropper.slot(i)); }
      R.T = R.p.when === 'go' ? 0.1 : -1; R.k = 0;
    },
    slot: i => { const row = Math.floor(i / 3), c = i % 3; return [(c - 1) * 0.42 + (row % 2) * 0.12, 0.25 + row * 0.4, (i % 2) * 0.16 - 0.08]; },
    signal(R) { if (R.T < 0) R.T = R.sim.t; return true; }, bump: bumpable,
    busy: R => R.T >= 0 && R.k < R.p.n,
    step(R) {
      if (R.T >= 0 && R.k < R.p.n && R.sim.t >= R.T + R.k * R.p.gap) {
        const b = R.q[R.k++]; R.free(b, 0, -0.75, 0, -1); b.bi.z = 0; R.v[0] = R.k; R.sim.activate(R, R.by || null, R.by ? 'sig' : 'first'); R.sim.ev('latch', R);
        for (let i = R.k; i < R.p.n; i++) R.park(R.q[i], ...DEFS.dropper.slot(i - R.k));
      }
    },
  },
  domino: {
    n: 'Dominoes', c: 'thing', col: 4, params: [S('n', 'How many', 2, 40, 1, 10), S('sp', 'Spacing', 0.3, 0.9, 0.05, 0.55), S('size', 'Size', 0.6, 2.2, 0.1, 1), S('rise', 'Step up or down', -0.5, 0.35, 0.05, 0), S('grow', 'Each one bigger by %', 0, 12, 1, 0), B('shelf', 'Shelf underneath', true)], say: '{a} topples dominoes {b}', plural: 1, norot: 1,
    build(R) {
      const L = dominoLayout(R.p), s = [];
      if (R.p.shelf) {
        if (!R.p.rise) { const a = L[0], b = L[L.length - 1]; s.push(['box', (a.x + b.x) / 2, -0.1, (b.x - a.x) / 2 + 0.35, 0.1, 0]); }
        else L.forEach((d, i) => { const n = L[i + 1], g = (n ? n.gap : d.gap); const x0 = d.x - (i ? d.gap / 2 : 0.3), x1 = d.x + g / 2; s.push(['box', (x0 + x1) / 2, d.y - 0.1, (x1 - x0) / 2, 0.1, 0]); });
        R.fix(s, { fr: 0.6, mat: 'wood' });
      }
      L.forEach((d, i) => R.body('d' + i, d.x, d.y + d.h / 2, 0, [['box', 0, 0, d.w / 2, d.h / 2, 0]], { d: 1, fr: 0.32, re: 0.05, mat: 'domino', mover: 1, asleep: 1 }));
    },
  },
  prop: {
    n: 'Loose object', c: 'thing', col: 2, params: [O('kind', 'What', 'crate', ['crate', 'Crate'], ['weight', 'Iron weight'], ['duck', 'Rubber duck'], ['book', 'Fat book'], ['teapot', 'Teapot']), S('size', 'Size', 0.6, 2, 0.1, 1)], say: '{a} shoves {b}', name: R => ({ crate: 'crate', weight: 'iron weight', duck: 'rubber duck', book: 'fat book', teapot: 'teapot' })[R.p.kind],
    build(R) { R.propBody('b', 0, 0, R.p.kind, R.p.size); },
  },
  car: {
    n: 'Wind-up car', c: 'thing', col: 0, inn: 'drives off', params: [S('sp', 'Speed', 2, 14, 1, 6), O('when', 'Drives', 'bump', ['bump', 'Bumped or triggered'], ['go', 'At Go'], ['sig', 'Only when triggered'], ['no', 'Never (rolls freely)'])], say: '{a} bumps car {b} into gear', sig: '{a} sends car {b} off', first: 'car {b} sets off', nv: 1,
    build(R) {
      const c = R.body('car', 0, 0.42, 0, [['box', 0, 0, 0.85, 0.2, 0], ['poly', [[-0.5, 0.2], [0.42, 0.2], [0.2, 0.55], [-0.4, 0.55]]]], { d: 0.9, fr: 0.3, mat: 'tin', mover: 1 });
      R.j = [-0.5, 0.52].map((x, i) => { const w = R.body('w' + i, x, 0.24, 0, [['circ', 0, 0, 0.24]], { d: 1.2, fr: 1.2, mat: 'rubber', mover: 1, quiet: 1 });
        return R.sim.world.createJoint(new RevoluteJoint({ maxMotorTorque: 4, motorSpeed: 0, enableMotor: false }, c, w, w.getPosition())); });
      R.car = c; if (R.p.when === 'go') R.on = 0.4;
    },
    bump: R => R.p.when === 'bump', signal(R) { if (R.on || R.p.when === 'no') return false; R.on = R.sim.t; return true; },
    busy: R => R.on && R.sim.t < R.on + 0.3,
    step(R, dt) {
      if (R.on && R.sim.t >= R.on) { const run = R.sim.t - R.on < 9; for (const j of R.j) { j.enableMotor(run); j.setMotorSpeed(-R.f * R.p.sp / 0.24); } if (!R.begun) { R.begun = 1; R.car.setAwake(true); R.sim.ev('windup', R); } if (run) R.v[0] += dt * 6; }
    },
  },
  balloon: {
    n: 'Balloon', who: 'load from balloon', c: 'thing', col: 0, out: 'it pops', inn: 'lets go', params: [O('mode', 'Behaviour', 'hold', ['hold', 'Holds up a weight until popped'], ['float', 'Floats up when released']), O('kind', 'Weight', 'weight', ['weight', 'Iron weight'], ['crate', 'Crate'], ['duck', 'Rubber duck'], ['none', 'Nothing']), WHEN('sig')], say: '{a} pops balloon {b}', sig: '{a} releases balloon {b}', first: 'balloon {b} floats up', nv: 1, norot: 1,
    build(R) {
      const hold = R.p.mode === 'hold';
      R.b = R.body('bal', 0, 0, 0, [['circ', 0, 0, 0.72], ['circ', 0, -0.55, 0.4]], { type: hold || R.p.when !== 'go' ? 'static' : 'dynamic', d: 0.12, fr: 0.2, re: 0.4, mat: 'balloon', mover: 1, ld: 1.4, ad: 2 });
      if (hold && R.p.kind !== 'none') { R.w = R.propBody('w', 0, -2.15, R.p.kind, 0.9, { type: 'static' }); }
      R.go = !hold && R.p.when === 'go';
    },
    signal(R) { if (R.p.mode === 'hold') { DEFS.balloon.pop(R); return true; } if (R.go) return false; R.go = 1; R.b.setType('dynamic'); R.b.setAwake(true); return true; },
    pop(R) { if (R.v[0]) return; R.v[0] = 1; R.sim.defer(() => { R.b.setActive(false); R.b.bi.hid = 1; if (R.w) { R.w.setType('dynamic'); R.w.setAwake(true); } }); R.sim.ev('pop', R); R.sim.emit(R); },
    hit(R, o, sp) { if (o.rt === R || R.v[0]) return; if (o.sharp || (o.mover && sp > (R.p.mode === 'hold' ? 0.8 : 6))) { DEFS.balloon.pop(R); R.sim.activate(R, o.rt, 'say'); } },
    step(R) { if (R.go && !R.v[0]) { const m = R.b.getMass(); R.b.applyForceToCenter(new Vec2(0, m * (G + 9)), true); R.b.setAngularVelocity(R.b.getAngularVelocity() * 0.96 - R.b.getAngle() * 0.08); } },
  },

  /* ===== machines ===== */
  seesaw: {
    n: 'Seesaw', c: 'mech', col: 0, params: [S('len', 'Length', 3, 9, 0.5, 5), O('tilt', 'Rests', '1', ['1', 'Left end down'], ['0', 'Level'], ['-1', 'Right end down']), S('lim', 'Swing', 10, 35, 1, 20), B('lips', 'Raised ends', true)], say: '{a} tips seesaw {b}', norot: 1, live: 1,
    build(R) {
      const h = R.p.len / 2, la = +R.p.tilt * R.p.lim * RAD, s = [['box', 0, 0.07, h, 0.07, 0]];
      if (R.p.lips) s.push(['box', -h + 0.05, 0.25, 0.05, 0.14, 0], ['box', h - 0.05, 0.25, 0.05, 0.14, 0]);
      const b = R.body('plank', 0, 0, la, s, { d: 0.55, fr: 0.6, mat: 'wood', mover: 1, swivel: 1 });
      const l = R.p.lim * RAD, base = -R.f * la;
      R.sim.world.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: base - l, upperAngle: base + l, enableMotor: true, motorSpeed: 0, maxMotorTorque: 0.6 }, R.sim.ground, b, b.getPosition()));
    },
  },
  swing: {
    n: 'Swinging mallet', c: 'mech', col: 0, inn: 'lets go', params: [O('kind', 'Head', 'mallet', ['mallet', 'Mallet'], ['ball', 'Wrecking ball'], ['boot', 'Old boot']), S('len', 'Arm', 1.5, 7, 0.25, 3), S('ang', 'Pulled back', 0, 170, 5, 90), WHEN('bump')], say: '{a} knocks {b} off its hook', sig: '{a} lets {b} swing', first: '{b} swings down', name: R => ({ mallet: 'mallet', ball: 'wrecking ball', boot: 'old boot' })[R.p.kind], nv: 1, norot: 1,
    build(R) {
      const L = R.p.len, k = R.p.kind, la = -R.p.ang * RAD;
      const s = k === 'ball' ? [['circ', 0, -L, 0.48]] : k === 'boot' ? [['box', -0.05, -L + 0.25, 0.24, 0.45, 0], ['box', 0.22, -L - 0.12, 0.5, 0.18, 0]] : [['box', 0, -L, 0.55, 0.3, 0]];
      const b = R.body('arm', 0, 0, la, s, { d: { ball: 3.2, boot: 1.4, mallet: 1.3 }[k], fr: 0.4, re: 0.15, mat: { ball: 'steel', boot: 'leather', mallet: 'wood' }[k], type: R.p.when === 'go' || R.p.ang === 0 ? 'dynamic' : 'static', mover: 1, swivel: 1, ad: 0.25 });
      R.b = b; R.sim.world.createJoint(new RevoluteJoint({}, R.sim.ground, b, b.getPosition()));
      R.free1 = R.p.when === 'go' || R.p.ang === 0; R.v[0] = R.free1 ? 1 : 0;
    },
    bump: bumpable, signal(R) { if (R.free1) return false; R.free1 = 1; R.v[0] = 1; R.sim.defer(() => { R.b.setType('dynamic'); R.b.setAwake(true); }); R.sim.ev('latch', R); return true; },
  },
  cradle: {
    n: "Newton's cradle", c: 'mech', col: 3, inn: 'lets go', params: [S('n', 'Balls', 3, 7, 1, 5), S('lift', 'Pulled back', 0, 3, 1, 1), WHEN('bump')], say: '{a} starts cradle {b} clicking', sig: '{a} starts cradle {b} clicking', first: 'cradle {b} starts clicking', norot: 1,
    build(R) {
      const n = R.p.n, r = 0.33, L = 2.4; R.held = [];
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (2 * r + 0.012), up = i < R.p.lift, b = R.body('b' + i, x, 0, up ? -50 * RAD : 0, [['circ', 0, -L, r]], { d: 2.6, fr: 0, re: 0.985, mat: 'steel', mover: 1, swivel: 1, ad: 0.02, type: up && R.p.when !== 'go' ? 'static' : 'dynamic', bullet: 1, selfHit: 1 });
        if (up) R.held.push(b); R.sim.world.createJoint(new RevoluteJoint({}, R.sim.ground, b, b.getPosition()));
      }
    },
    bump: bumpable, signal(R) { if (R.done || R.p.when === 'go') return false; R.done = 1; R.sim.defer(() => R.held.forEach(b => { b.setType('dynamic'); b.setAwake(true); })); return true; },
  },
  gear: {
    n: 'Gear', c: 'mech', col: 4, out: 'it has turned half way', inn: 'starts turning', params: [S('n', 'Teeth', 8, 32, 4, 12), O('mot', 'Motor', 'no', ['no', 'None (driven by neighbours)'], ['go', 'Always on'], ['sig', 'Turns on when triggered']), S('sp', 'Motor speed', -6, 6, 0.5, 2), O('arm', 'Arms', '0', ['0', 'None'], ['1', 'One'], ['2', 'Two'], ['4', 'Four'])], say: '{a} turns gear {b}', sig: '{a} powers up gear {b}', first: 'gear {b} turns', norot: 1, nv: 1, live: 1,
    build(R) {
      const r = gearR(R.p.n), s = [['circ', 0, 0, r]], m = +R.p.arm;
      for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2 + Math.PI / 2; s.push(['box', Math.cos(a) * (r + 0.45), Math.sin(a) * (r + 0.45), 0.45, 0.09, a]); }
      R.b = R.body('gear', 0, 0, 0, s, { d: 0.5, fr: 0.7, mat: 'steel', swivel: 1, ad: 0.15, quiet: 1, mover: m ? 1 : 0 }); R.rad = r;
      const on = R.p.mot === 'go';
      R.j = R.sim.world.createJoint(new RevoluteJoint({ enableMotor: true, motorSpeed: on ? R.p.sp : 0, maxMotorTorque: on ? 60 : 0.08 }, R.sim.ground, R.b, R.b.getPosition()));
      R.motor = on; R.sim.gears.push(R);
    },
    signal(R) { if (R.p.mot !== 'sig' || R.motor) return false; R.motor = 1; R.j.setMotorSpeed(R.p.sp); R.j.setMaxMotorTorque(60); R.b.setAwake(true); R.sim.ev('latch', R); return true; },
    step(R) { if (R.act < 0 && Math.abs(R.b.getAngularVelocity()) > 0.25 && R.sim.t > 0.03) { const g = (R.near || []).find(o => o.act >= 0); if (g) R.sim.activate(R, g, 'say'); else if (R.motor) R.sim.activate(R, null, 'first'); else if (R.b.info.lastBy) R.sim.activate(R, R.b.info.lastBy, 'say'); }
      if (!R.sent && Math.abs(R.b.getAngle()) > Math.PI) { R.sent = 1; R.sim.emit(R); } },
  },
  wheel: {
    n: 'Paddle wheel', c: 'mech', col: 1, out: 'it has turned a quarter', params: [S('R', 'Radius', 1, 3, 0.1, 1.5), S('n', 'Paddles', 3, 10, 1, 6)], say: '{a} spins paddle wheel {b}', norot: 1, live: 1,
    build(R) {
      const s = [['circ', 0, 0, 0.28]]; for (let i = 0; i < R.p.n; i++) { const a = i / R.p.n * Math.PI * 2, m = (R.p.R + 0.25) / 2, h = (R.p.R - 0.25) / 2; s.push(['box', Math.cos(a) * m, Math.sin(a) * m, h, 0.05, a]); }
      R.b = R.body('wheel', 0, 0, 0, s, { d: 0.35, fr: 0.4, mat: 'wood', swivel: 1, ad: 0.5, mover: 1 });
      R.sim.world.createJoint(new RevoluteJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0.12 }, R.sim.ground, R.b, R.b.getPosition()));
    },
    step(R) { if (!R.sent && Math.abs(R.b.getAngle()) > Math.PI / 2) { R.sent = 1; R.sim.emit(R); } },
  },
  spring: {
    n: 'Spring pad', c: 'mech', col: 0, params: [S('w', 'Width', 1, 4, 0.25, 1.5), S('pw', 'Bounce', 4, 26, 1, 14)], say: '{a} bounces off spring {b}', nv: 1,
    build(R) { R.fix([['box', 0, -0.08, R.p.w / 2, 0.08, 0]], { fr: 0.4, mat: 'spring', tag: 'top' }); R.fix([['box', 0, -0.55, R.p.w / 2 - 0.15, 0.12, 0]], { mat: 'wood' }); R.T = -9; },
    hit(R, o, sp, tag) {
      if (tag !== 'top' || !o.mover || o.body.getType() !== 'dynamic') return; const l = R.lp(o.body.getWorldCenter()); if (l.y < 0) return;
      const n = R.wd(0, 1), v = o.body.getLinearVelocity(), vn = v.x * n.x + v.y * n.y; R.sim.defer(() => { const k = R.p.pw - vn; o.body.setLinearVelocity(new Vec2(v.x + n.x * k, v.y + n.y * k)); });
      R.T = R.sim.t; R.sim.ev('boing', R); R.sim.activate(R, o.rt, 'say');
    },
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 0.9 ? Math.exp(-u * 5) * Math.cos(u * 34) : 0; },
  },
  catapult: {
    n: 'Catapult', c: 'mech', col: 1, inn: 'flings', out: 'it fires', params: [S('pw', 'Power', 6, 24, 0.5, 14), S('aim', 'Launch angle', 15, 75, 5, 50), O('when', 'Fires', 'land', ['land', 'When something lands in it'], ['sig', 'Only when triggered'], ['go', 'At Go'])], say: '{a} drops into catapult {b}', sig: '{a} fires catapult {b}', first: 'catapult {b} fires', norot: 1,
    build(R) {
      const L = 2.4, s = [['box', -L / 2 + 0.35, 0, L / 2 + 0.35, 0.07, 0], ['box', -L - 0.42, 0.22, 0.05, 0.28, 0], ['box', -L + 0.42, 0.18, 0.05, 0.22, 0]];
      R.L = L; R.rest = 13 * RAD; R.b = R.body('arm', 0, 0.62, R.rest, s, { d: 0.8, fr: 0.7, mat: 'wood', swivel: 1, mover: 1, bullet: 1 });
      R.j = R.sim.world.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: R.f > 0 ? -(90 - R.p.aim) * RAD - R.rest : 0, upperAngle: R.f > 0 ? 0 : (90 - R.p.aim) * RAD + R.rest, enableMotor: true, motorSpeed: 0, maxMotorTorque: 400 }, R.sim.ground, R.b, R.b.getPosition()));
      R.T = R.p.when === 'go' ? 0.6 : -1;
    },
    hit(R, o) { if (R.p.when !== 'land' || R.T >= 0 || !o.mover || R.sim.t < 0.1) return; const l = o.body.getWorldCenter(), a = R.b.getLocalPoint(l); if (Math.abs(a.x * R.f + R.L) < 0.5 && a.y > 0) { R.T = R.sim.t + 0.55; R.sim.activate(R, o.rt, 'say'); } },
    signal(R) { if (R.T >= 0) return false; R.T = R.sim.t + 0.05; return true; }, busy: R => R.T >= 0 && R.sim.t < R.T + 0.4,
    step(R) {
      if (R.T < 0) return; const u = R.sim.t - R.T; if (u < 0) return;
      if (!R.sent) { R.sent = 1; R.sim.emit(R); R.sim.ev('twang', R); R.b.setAwake(true); }
      const w = R.p.pw / R.L; R.j.setMotorSpeed(R.f * (u < 0.7 ? -w * Math.min(1, u / 0.07 + 0.15) : 0.8));
      if (u > 0.7) R.j.setMaxMotorTorque(8);
    },
  },
  cannon: {
    n: 'Cannon', who: 'cannonball from cannon', c: 'mech', col: 5, inn: 'fires', out: 'it fires', params: [S('a', 'Aim', 5, 85, 1, 45), S('pw', 'Power', 6, 28, 0.5, 15), O('load', 'Fires', 'own', ['own', 'Its own cannonball'], ['drop', 'Whatever drops in']), S('fuse', 'Fuse seconds', 0.2, 4, 0.1, 0.9)], say: '{a} lights the fuse of cannon {b}', sig: '{a} lights the fuse of cannon {b}', nv: 2, norot: 1,
    build(R) {
      R.fix([['box', -0.15, -0.72, 0.75, 0.2, 0]], { mat: 'steel' });
      R.fix([['circ', -0.1, 0.05, 0.62]], { sensor: 1, tag: 'breech', mat: 'steel' });
      if (R.p.load === 'own') { R.b = R.ball('b', 0, 0, 0.3, 'steel'); R.sim.hide(R.b); } R.T = -1;
    },
    arm(R) { if (R.T >= 0) return false; R.T = R.sim.t + R.p.fuse; R.t0 = R.sim.t; R.sim.ev('fuse', R); return true; },
    hit(R, o) { if (o.rt === R || !o.mover || R.T >= 0 || R.sim.t < 0.05) return; if (R.p.load === 'drop') { if (!o.ball) return; R.b = o.body; R.sim.defer(() => { R.sim.hide(o.body); o.body.setTransform(R.wp(0, 0), 0); }); } DEFS.cannon.arm(R); R.sim.activate(R, o.rt, 'say'); },
    signal(R) { return DEFS.cannon.arm(R); }, busy: R => R.T >= 0 && !R.shot,
    step(R) {
      if (R.T >= 0 && !R.shot) { R.v[0] = clamp((R.sim.t - R.t0) / R.p.fuse, 0, 1); if (R.sim.t >= R.T) { R.shot = R.sim.t; const a = R.p.a * RAD, c = Math.cos(a), s = Math.sin(a); if (R.b) { R.sim.show(R.b); R.free(R.b, c * 1.75, s * 1.75, c * R.p.pw, s * R.p.pw); R.b.setBullet(true); R.sim.active(R.b.bi.rt, R); } R.sim.ev('boom', R, { x: c * 1.7, y: s * 1.7 }); R.sim.emit(R); } }
      if (R.shot) R.v[1] = Math.exp(-(R.sim.t - R.shot) * 5);
    },
  },
  glove: {
    n: 'Boxing glove', c: 'mech', col: 0, inn: 'punches', params: [S('reach', 'Reach', 1, 6, 0.25, 2.5), S('pw', 'Punch', 4, 22, 1, 12), WHEN('sig')], say: '{a} sets off boxing glove {b}', sig: '{a} sets off boxing glove {b}', first: 'boxing glove {b} punches', nv: 1,
    build(R) {
      R.fix([['box', 0, 0, 0.6, 0.45, 0]], { mat: 'wood', tag: 'box' }); R.k = R.body('glove', 1.15, 0, 0, [['circ', 0, 0, 0.42]], { type: 'kinematic', fr: 0.5, re: 0.1, mat: 'leather', bullet: 1, mover: 1 });
      R.T = R.p.when === 'go' ? 0.5 : -1; R.ext = 0;
    },
    bump: R => bumpable(R), signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; return true; }, busy: R => R.T >= 0 && !R.end,
    step(R, dt) {
      if (R.T < 0 || R.sim.t < R.T || R.end) return; const u = R.sim.t - R.T, d = R.p.reach / R.p.pw, tgt = u < d ? R.p.reach * u / d : u < d + 0.35 ? R.p.reach : Math.max(0, R.p.reach - (u - d - 0.35) * 2.5);
      if (!R.go) { R.go = 1; R.sim.ev('punch', R); }
      R.k.setLinearVelocity(R.wd((tgt - R.ext) / dt, 0)); R.ext = tgt; R.v[0] = tgt; if (u > d && tgt === 0) { R.end = 1; R.k.setLinearVelocity(new Vec2(0, 0)); }
    },
  },
  fan: {
    n: 'Fan', c: 'mech', col: 5, inn: 'switches', params: [S('pw', 'Strength', 2, 24, 1, 9), S('rng', 'Reach', 2, 12, 0.5, 6), POWER('go')], say: '{b} blows {a} along', sig: '{a} switches fan {b}', first: 'fan {b} whirrs', nv: 2,
    build(R) { R.fix([['box', 0, 0, 0.22, 0.95, 0]], { mat: 'tin' }); },
    signal(R) { R.fired = 1; R.sim.ev('latch', R); return true; },
    step(R, dt) {
      const on = isOn(R); R.v[1] = lerp(R.v[1], on, 0.02); R.v[0] += R.v[1] * dt * 22; if (R.v[1] < 0.1) return;
      for (const bi of R.sim.movers) { if (bi.body.getType() !== 'dynamic' || bi.held || bi.swivel) continue; const l = R.lp(bi.body.getWorldCenter()); if (l.x < 0 || l.x > R.p.rng || Math.abs(l.y) > 1.05) continue; const k = R.p.pw * (1 - 0.55 * l.x / R.p.rng) * bi.sz * R.v[1], w = R.wd(k, 0); bi.body.applyForceToCenter(w, true); if (bi.body.getLinearVelocity().length() > 0.8) R.sim.activate(R, bi.rt, 'say'); }
    },
  },
  magnet: {
    n: 'Magnet', c: 'mech', col: 0, inn: 'switches', params: [S('pw', 'Strength', 10, 80, 5, 35), S('rng', 'Reach', 2, 8, 0.5, 4), POWER('off')], say: '{b} grabs {a}', sig: '{a} switches magnet {b}', nv: 1, hint: 'Only pulls steel balls.',
    build(R) { R.fix([['box', -0.42, -0.1, 0.17, 0.6, 0], ['box', 0.42, -0.1, 0.17, 0.6, 0], ['box', 0, 0.45, 0.55, 0.2, 0]], { mat: 'steel', fr: 0.8 }); },
    signal(R) { R.fired = 1; R.sim.ev('latch', R); return true; },
    step(R) {
      const on = isOn(R); R.v[0] = on; if (!on) return; const p = R.wp(0, -0.65);
      for (const bi of R.sim.movers) { if (!bi.ball || !bi.ball.steel || bi.held || bi.body.getType() !== 'dynamic') continue; const c = bi.body.getPosition(), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy); if (d > R.p.rng || d < 1e-3) continue; const F = R.p.pw / (d * d + 0.45); bi.body.applyForceToCenter(new Vec2(dx / d * F, dy / d * F), true); if (d < 0.9) { const v = bi.body.getLinearVelocity(); bi.body.setLinearVelocity(new Vec2(v.x * 0.985, v.y * 0.985)); R.sim.activate(R, bi.rt, 'say'); } }
    },
  },
  pulley: {
    n: 'Pulley and buckets', c: 'mech', col: 2, out: 'the left bucket reaches the bottom', params: [S('w', 'Width', 2.5, 12, 0.5, 4), S('drop', 'Travel', 1.5, 12, 0.5, 4), S('cw', 'Counterweight', 0, 1, 0.05, 0.1), O('right', 'Right side', 'plat', ['plat', 'Platform'], ['bucket', 'Bucket'], ['weight', 'Iron weight']), B('tip', 'Left bucket tips out', true)], say: '{a} weighs down bucket {b}', norot: 1, live: 1,
    build(R) {
      const w = R.p.w / 2, T = R.p.drop, yb = -1.7, buck = [['box', 0, -0.5, 0.56, 0.06, 0], ['box', 0.55, 0, 0.05, 0.52, 0.06], ['box', -0.55, 0, 0.05, 0.52, -0.06]];
      R.a = R.body('L', -w, yb, 0, buck, { d: 0.6, fr: 0.5, mat: 'tin', mover: 1, swivel: 1, tags: [null, null, 'flap'] });
      const rs = R.p.right === 'plat' ? [['box', 0, -0.5, 0.95, 0.07, 0]] : R.p.right === 'bucket' ? buck : [['poly', [[-0.5, -0.5], [0.5, -0.5], [0.34, 0.35], [-0.34, 0.35]]]];
      R.b = R.body('R', w, yb - T, 0, rs, { d: 0.6, fr: 0.6, mat: 'tin', mover: 1, swivel: 1 });
      const m = 0.45; for (const [b, k] of [[R.a, m], [R.b, m + R.p.cw * 1.2]]) b.setMassData({ mass: k, center: new Vec2(0, 0), I: 1 });
      const up = new Vec2(0, 1), W = R.sim.world, J = (b, lo, hi) => W.createJoint(new PrismaticJoint({ enableLimit: true, lowerTranslation: lo, upperTranslation: hi, enableMotor: true, motorSpeed: 0, maxMotorForce: 0.35 }, R.sim.ground, b, b.getPosition(), up));
      const j1 = J(R.a, -T, 0.01), j2 = J(R.b, -0.01, T); R.j1 = j1; W.createJoint(new GearJoint({}, R.a, R.b, j1, j2, 1));
    },
    step(R) {
      const q = -R.j1.getJointTranslation();
      if (!R.sent && q > R.p.drop - 0.12) { R.sent = 1; R.sim.emit(R); R.sim.ev('clunk', R);
        if (R.p.tip) { for (let f = R.a.getFixtureList(); f; f = f.getNext()) if (f.getUserData().tag === 'flap') f.setSensor(true); R.open = R.sim.t; } }
      if (R.open && R.sim.t < R.open + 1.2) { const c = R.a.getPosition(); for (const bi of R.sim.movers) if (bi.ball && !bi.held) { const p = bi.body.getPosition(); if (Math.abs(p.x - c.x) < 0.75 && Math.abs(p.y - c.y) < 0.75) { const v = bi.body.getLinearVelocity(); bi.body.setLinearVelocity(new Vec2(-R.f * 2.2, v.y)); } } }
      R.v[0] = R.open ? Math.min(1, R.v[0] + 0.06) : 0;
    }, nv: 1,
  },
  candle: {
    n: 'Candle and rope', who: 'falling weight from candle', c: 'mech', col: 1, inn: 'lights', out: 'the rope burns through', params: [S('rope', 'Rope', 1.5, 8, 0.25, 3), S('burn', 'Burn seconds', 0.5, 6, 0.25, 2), O('kind', 'Weight', 'weight', ['weight', 'Iron weight'], ['crate', 'Crate'], ['duck', 'Rubber duck'], ['teapot', 'Teapot']), WHEN('sig')], say: '{a} lights candle {b}', sig: '{a} lights candle {b}', first: 'candle {b} is lit', nv: 2, norot: 1,
    build(R) { R.fix([['box', 0.95, -R.p.rope * 0.5 - 0.62, 0.45, 0.06, 0]], { mat: 'wood' }); R.w = R.propBody('w', 0, -R.p.rope - 0.45, R.p.kind, 1, { type: 'static' }); R.T = R.p.when === 'go' ? 0.3 : -1; },
    bump: bumpable, signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; R.sim.ev('match', R); return true; }, busy: R => R.T >= 0 && !R.v[1],
    step(R) { if (R.T < 0 || R.v[1]) return; const u = R.sim.t - R.T; if (u < 0) return; R.v[0] = clamp(u / R.p.burn, 0.001, 1); if (u >= R.p.burn) { R.v[1] = 1; R.w.setType('dynamic'); R.w.setAwake(true); R.sim.ev('snap', R); R.sim.emit(R); R.sim.focusOn(R.w.bi); } },
  },
  cactus: {
    n: 'Cactus', c: 'mech', col: 4, params: [S('size', 'Size', 0.6, 2, 0.1, 1)], say: '{a} meets cactus {b}', hint: 'Pops balloons.',
    build(R) { const k = R.p.size; R.fix([['poly', [[-0.36 * k, 0], [0.36 * k, 0], [0.46 * k, 0.62 * k], [-0.46 * k, 0.62 * k]]]], { mat: 'clay', sharp: 1 }); R.fix([['box', 0, 1.15 * k, 0.24 * k, 0.55 * k, 0], ['circ', 0, 1.7 * k, 0.24 * k], ['box', 0.5 * k, 1.25 * k, 0.12 * k, 0.28 * k, 0], ['box', 0.32 * k, 1.05 * k, 0.2 * k, 0.1 * k, 0]], { mat: 'plant', sharp: 1 }); },
  },

  /* ===== triggers ===== */
  button: {
    n: 'Big red button', c: 'trig', col: 0, out: 'pressed', params: [B('rep', 'Can be pressed again', false)], say: '{a} presses button {b}', nv: 1,
    build(R) { R.fix([['box', 0, 0.08, 0.7, 0.08, 0]], { mat: 'tin' }); R.fix([['box', 0, 0.26, 0.48, 0.12, 0]], { mat: 'button', tag: 'cap' }); R.T = -9; },
    hit(R, o, sp, tag) { if (!o.mover || tag !== 'cap' || R.sim.t < 0.06 || (R.used && !R.p.rep) || R.sim.t < R.T + 0.4) return; R.used = 1; R.T = R.sim.t; R.sim.ev('click', R); R.sim.activate(R, o.rt, 'say'); R.sim.emit(R); },
    step(R) { const u = R.sim.t - R.T; R.v[0] = lerp(R.v[0], (R.used && !R.p.rep) || u < 0.25 ? 1 : 0, 0.18); },
  },
  lever: {
    n: 'Toggle lever', c: 'trig', col: 5, out: 'flipped', params: [S('len', 'Handle', 0.8, 2.2, 0.1, 1.3)], say: '{a} flips lever {b}', live: 1,
    build(R) {
      R.fix([['box', 0, -0.1, 0.5, 0.1, 0]], { mat: 'steel' }); const l = 32 * RAD; R.b = R.body('arm', 0, 0, l, [['box', 0, R.p.len / 2 + 0.06, 0.05, R.p.len / 2 - 0.06, 0], ['circ', 0, R.p.len, 0.17]], { d: 0.25, fr: 0.3, mat: 'steel', mover: 1, swivel: 1, ad: 1.5 });
      R.sim.world.createJoint(new RevoluteJoint({ enableLimit: true, lowerAngle: R.f > 0 ? -2 * l : 0, upperAngle: R.f > 0 ? 0 : 2 * l }, R.sim.ground, R.b, R.b.getPosition()));
    },
    step(R) { const a = (R.b.getAngle() - R.r) * R.f; R.b.applyTorque(R.f * (a > 0 ? 1 : -1) * 0.3, false); if (!R.sent && a < 0) { R.sent = 1; R.sim.ev('clunk', R); R.sim.emit(R); } },
  },
  beam: {
    n: 'Light beam', c: 'trig', line: 1, col: 0, out: 'the beam is broken', params: [S('len', 'Length', 1.5, 12, 0.5, 3), B('rep', 'Every time', false)], say: '{a} breaks beam {b}', nv: 1, rot: 90,
    build(R) { const h = R.p.len / 2; R.fix([['box', 0, 0, h - 0.2, 0.04, 0]], { sensor: 1, tag: 'beam', mat: 'air' }); R.T = -9; },
    hit(R, o, sp, tag) { if (!o.mover || (R.used && !R.p.rep) || R.sim.t < R.T + 0.3 || R.sim.t < 0.05) return; R.used = 1; R.T = R.sim.t; R.sim.ev('beep', R); R.sim.activate(R, o.rt, 'say'); R.sim.emit(R); },
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 0.35 ? 1 : lerp(R.v[0], 0, 0.2); },
  },
  timer: {
    n: 'Alarm clock', c: 'trig', col: 5, inn: 'starts counting', out: 'it rings', params: [S('sec', 'Seconds', 0.5, 15, 0.5, 3), WHEN('sig')], say: '{a} starts alarm clock {b}', sig: '{a} starts alarm clock {b}', first: 'alarm clock {b} starts ticking', nv: 2,
    build(R) { R.fix([['circ', 0, 0, 0.72]], { mat: 'tin' }); R.T = R.p.when === 'go' ? 0 : -1; R.last = 0; },
    bump: bumpable, signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; return true; }, busy: R => R.T >= 0 && !R.rang,
    step(R) {
      if (R.T < 0) return; const u = R.sim.t - R.T; if (u < 0) return; if (R.act < 0) R.sim.activate(R, null, 'first'); if (!R.rang) { R.v[0] = clamp(u / R.p.sec, 0, 1); if (Math.floor(u * 2) > R.last) { R.last = Math.floor(u * 2); R.sim.ev('tick', R); } if (u >= R.p.sec) { R.rang = R.sim.t; R.sim.ev('alarm', R); R.sim.emit(R); } }
      R.v[1] = R.rang && R.sim.t - R.rang < 1.4 ? 1 : 0;
    },
  },

  /* ===== finales ===== */
  bell: {
    n: 'Brass bell', c: 'fin', col: 1, inn: 'rings', out: 'rung', params: [S('size', 'Size', 0.7, 2.2, 0.1, 1)], say: '{a} rings bell {b}', sig: '{a} rings bell {b}', nv: 1, norot: 1, fin: 1,
    build(R) { const k = R.p.size; R.fix([['poly', [[-0.62 * k, -0.62 * k], [0.62 * k, -0.62 * k], [0.36 * k, 0.4 * k], [-0.36 * k, 0.4 * k]]]], { mat: 'bell', re: 0.4 }); R.T = -9; },
    ring(R, k = 1) { if (R.sim.t < R.T + 0.12) return; R.T = R.sim.t; R.amp = Math.min(1, 0.35 + k * 0.1); R.sim.ev('bell', R, { s: k, size: R.p.size }); if (!R.sent) { R.sent = 1; R.sim.emit(R); } },
    hit(R, o, sp) { if (o.mover && sp > 0.35 && !R.part.still) { DEFS.bell.ring(R, sp); R.sim.activate(R, o.rt, 'say'); } }, signal(R) { DEFS.bell.ring(R, 6); return true; },
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 4 ? R.amp * Math.exp(-u * 1.3) * Math.sin(u * 11) : 0; },
  },
  chime: {
    n: 'Chime bar', c: 'fin', col: 4, inn: 'plays', out: 'struck', params: [S('note', 'Note', 0, 14, 1, 4)], say: '{a} plays a note on chime {b}', sig: '{a} plays chime {b}', nv: 1, rot: -15,
    build(R) { const h = 1.15 - R.p.note * 0.04; R.fix([['box', 0, -0.06, h, 0.06, 0]], { mat: 'chime', re: 0.62, fr: 0.2 }); R.T = -9; },
    hit(R, o, sp) { if (o.mover && sp > 0.5 && R.sim.t > R.T + 0.08) { R.T = R.sim.t; R.sim.ev('chime', R, { s: sp, note: R.p.note }); R.sim.activate(R, o.rt, 'say'); if (!R.sent) { R.sent = 1; R.sim.emit(R); } } },
    signal(R) { R.T = R.sim.t; R.sim.ev('chime', R, { s: 6, note: R.p.note }); return true; },
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 1.5 ? Math.exp(-u * 4) * Math.sin(u * 60) : 0; },
  },
  drum: {
    n: 'Bass drum', c: 'fin', col: 0, inn: 'booms', out: 'struck', params: [S('w', 'Width', 1.4, 4, 0.2, 2)], say: '{a} booms off drum {b}', sig: '{a} beats drum {b}', nv: 1,
    build(R) { R.fix([['box', 0, -0.05, R.p.w / 2, 0.05, 0]], { mat: 'drum', re: 0.86, fr: 0.4, tag: 'skin' }); R.fix([['box', 0, -0.62, R.p.w / 2 - 0.04, 0.5, 0]], { mat: 'wood' }); R.T = -9; },
    hit(R, o, sp, tag) { if (o.mover && sp > 0.6 && tag === 'skin' && R.sim.t > R.T + 0.08) { R.T = R.sim.t; R.sim.ev('drum', R, { s: sp, w: R.p.w }); R.sim.activate(R, o.rt, 'say'); if (!R.sent) { R.sent = 1; R.sim.emit(R); } } },
    signal(R) { R.T = R.sim.t; R.sim.ev('drum', R, { s: 8, w: R.p.w }); return true; },
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 1 ? Math.exp(-u * 7) * Math.cos(u * 40) : 0; },
  },
  lamp: {
    n: 'Light bulb', c: 'fin', col: 1, inn: 'lights up', out: 'lit', params: [O('hue', 'Colour', 'warm', ['warm', 'Warm'], ['red', 'Red'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink'])], say: '{a} switches on lamp {b}', sig: '{a} lights lamp {b}', nv: 1, fin: 1,
    build(R) { R.fix([['circ', 0, 0.75, 0.42], ['box', 0, 0.15, 0.25, 0.2, 0]], { mat: 'glass' }); },
    signal(R) { if (R.lit) return false; R.lit = 1; R.sim.ev('ding', R); R.sim.emit(R); return true; }, bump: () => true,
    step(R) { if (R.lit) R.v[0] = lerp(R.v[0], 1, 0.06); },
  },
  confetti: {
    n: 'Party popper', c: 'fin', col: 0, inn: 'goes off', params: [S('n', 'Confetti', 60, 400, 20, 220)], say: '{a} sets off party popper {b}', sig: '{a} sets off party popper {b}', nv: 1, fin: 1,
    build(R) { R.fix([['poly', [[-0.22, 0], [0.22, 0], [0.5, 1.3], [-0.5, 1.3]]]], { mat: 'card' }); R.T = -9; },
    signal(R) { if (R.done) return false; R.done = 1; R.T = R.sim.t; const q = R.wd(0, 1); R.sim.ev('confetti', R, { n: R.p.n, y: 1.3, dx: q.x, dy: q.y }); return true; }, bump: () => true,
    busy: R => R.done && R.sim.t < R.T + 2.5,
    step(R) { const u = R.sim.t - R.T; R.v[0] = u < 1 ? Math.exp(-u * 6) : 0; },
  },
  flag: {
    n: 'Victory flag', c: 'fin', col: 0, inn: 'goes up', params: [S('h', 'Pole', 2, 8, 0.5, 4)], say: '{a} raises flag {b}', sig: '{a} raises flag {b}', nv: 2, norot: 1, fin: 1,
    build(R) { R.fix([['box', 0, 0.15, 0.45, 0.15, 0]], { mat: 'wood' }); },
    signal(R) { if (R.up) return false; R.up = 1; R.sim.ev('fanfare', R); return true; }, bump: () => true, busy: R => R.up && R.v[0] < 0.98,
    step(R, dt) { if (R.up) R.v[0] = Math.min(1, R.v[0] + dt * 0.8); R.v[1] += dt; },
  },
  rocket: {
    n: 'Rocket', c: 'fin', col: 0, inn: 'launches', params: [S('fuse', 'Countdown seconds', 0.5, 5, 0.25, 1.5)], say: '{a} lights rocket {b}', sig: '{a} lights rocket {b}', nv: 2, fin: 1,
    build(R) { R.fix([['box', 0, 0.06, 0.5, 0.06, 0]], { mat: 'steel' }); R.fix([['box', 0, 0.9, 0.3, 0.65, 0]], { mat: 'tin', tag: 'body' }); R.T = -1; R.y = 0; R.vy = 0; },
    signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; R.sim.ev('fuse', R); return true; }, bump: () => true, busy: R => R.T >= 0 && !R.burst,
    step(R, dt) {
      if (R.T < 0 || R.burst) return; const u = R.sim.t - R.T; R.v[1] = clamp(u / R.p.fuse, 0.01, 1); if (u < R.p.fuse) return;
      if (!R.go) { R.go = 1; R.sim.ev('launch', R); } R.vy += dt * 14; R.y += R.vy * dt; R.v[0] = R.y; const q = R.wp(0, R.y + 1); R.sim.hint = { x: q.x, y: q.y, t: R.sim.t };
      if (R.y > 13) { R.burst = 1; R.v[0] = 99; R.sim.ev('firework', R, { y: R.y + 1 }); }
    },
  },
  cuckoo: {
    n: 'Cuckoo clock', c: 'fin', col: 4, inn: 'cuckoos', params: [S('n', 'Cuckoos', 1, 8, 1, 3)], say: '{a} wakes cuckoo clock {b}', sig: '{a} wakes cuckoo clock {b}', nv: 2, norot: 1, fin: 1,
    build(R) { R.fix([['box', 0, 0, 0.8, 0.75, 0], ['poly', [[-1.05, 0.7], [1.05, 0.7], [0, 1.6]]]], { mat: 'wood' }); R.T = -1; R.k = 0; },
    signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; return true; }, bump: () => true, busy: R => R.T >= 0 && R.k < R.p.n,
    step(R, dt) { R.v[1] += dt; if (R.T < 0) return; const u = (R.sim.t - R.T) / 0.75, i = Math.floor(u); if (i >= R.p.n) { R.v[0] = lerp(R.v[0], 0, 0.1); return; } const w = u - i; R.v[0] = w < 0.75 ? Math.min(1, w * 6) : Math.max(0, 1 - (w - 0.75) * 5); if (i >= R.k && w > 0.1) { R.k = i + 1; R.sim.ev('cuckoo', R); } },
  },
  toaster: {
    n: 'Toaster', who: 'flying toast from toaster', c: 'fin', col: 5, inn: 'pops', out: 'it pops', params: [S('pw', 'Pop', 6, 22, 1, 13), S('sec', 'Toasting seconds', 0, 5, 0.25, 0.75), WHEN('bump')], say: '{a} pushes down the toast in toaster {b}', sig: '{a} starts toaster {b}', first: 'toaster {b} warms up', nv: 2, norot: 1, fin: 1,
    build(R) { R.fix([['box', 0, 0.12, 0.85, 0.12, 0], ['box', -0.78, 0.6, 0.09, 0.48, 0], ['box', 0.78, 0.6, 0.09, 0.48, 0]], { mat: 'tin' }); R.t2 = [-0.3, 0.3].map((x, i) => R.body('t' + i, x, 0.742, 0, [['box', 0, 0, 0.14, 0.5, 0]], { d: 0.6, fr: 0.3, mat: 'toast', mover: 1, asleep: 1, quiet: 1 })); R.T = R.p.when === 'go' ? 0.3 : -1; },
    bump: bumpable, signal(R) { if (R.T >= 0) return false; R.T = R.sim.t; R.sim.ev('click', R); return true; }, busy: R => R.T >= 0 && !R.done,
    step(R) { if (R.T < 0 || R.done) return; const u = R.sim.t - R.T; R.v[0] = clamp(u / Math.max(0.05, R.p.sec), 0, 1); if (u >= R.p.sec) { R.done = 1; R.v[0] = 0; R.v[1] = 1; R.sim.ev('toast', R); R.t2.forEach((b, i) => { b.setAwake(true); b.setLinearVelocity(new Vec2((i ? 1 : -1) * 0.9, R.p.pw * (1 - i * 0.12))); b.setAngularVelocity((i ? -1 : 1) * 1.5); }); R.sim.emit(R); R.sim.focusOn(R.t2[0].bi); } },
  },
  cup: {
    n: 'Trophy cup', c: 'fin', col: 1, out: 'filled', params: [S('n', 'Marbles needed', 1, 12, 1, 1), S('w', 'Width', 1.2, 3, 0.1, 1.5)], say: '{a} lands in trophy cup {b}', nv: 1, norot: 1, fin: 1,
    build(R) { const w = R.p.w / 2; R.fix([['box', 0, 0.55, w * 0.7, 0.07, 0], ['box', -w * 0.88, 1.25, 0.05, 0.75, 0.14], ['box', w * 0.88, 1.25, 0.05, 0.75, -0.14], ['box', 0, 0.08, 0.5, 0.08, 0], ['box', 0, 0.3, 0.12, 0.2, 0]], { mat: 'bell', fr: 0.6, re: 0.05 }); R.fix([['box', 0, 0.85, w * 0.6, 0.15, 0]], { sensor: 1, tag: 'in', mat: 'air' }); R.set = new Set(); },
    hit(R, o, sp, tag) { if (tag !== 'in' || !o.mover || R.set.has(o)) return; R.set.add(o); R.v[0] = R.set.size / R.p.n; R.sim.activate(R, o.rt, 'say'); R.sim.ev('coin', R, { i: R.set.size }); if (R.set.size >= R.p.n && !R.sent) { R.sent = 1; R.sim.ev('win', R); R.sim.emit(R); } },
  },
  letter: { // hangs folded under a beam until something rolls or topples past overhead, then swings down
    n: 'Sign letter', c: 'none', col: 0, params: [{ k: 'ch', l: 'Letter', txt: 1, d: 'R' }, S('h', 'Height', 1, 6, 0.1, 3)], say: '{a} drops letter {b}', nv: 1, norot: 1,
    build(R) { R.T = -1; },
    step(R) {
      if (R.T >= 0) { R.v[0] = R.sim.t - R.T; return; } const x = R.part.x, y = R.part.y; for (const b of R.sim.movers) { if (b.hid) continue; const p = b.body.getPosition(); if (Math.abs(p.x - x) > 0.45 || p.y < y || p.y > y + 3) continue; const v = b.body.getLinearVelocity(); if (Math.max(b.sp || 0, Math.hypot(v.x, v.y), Math.abs(b.body.getAngularVelocity()) * 0.6) < 0.7) continue; R.T = R.sim.t; R.sim.activate(R, b.rt, 'say'); R.sim.ev('letter', R, { i: R.part.n || 0 }); return; }
    },
  },
  token: {
    n: 'Gold gear', c: 'none', col: 1, params: [], say: '{a} picks up gold gear {b}', nv: 1, norot: 1, deco: 1,
    build(R) { R.fix([['circ', 0, 0, 0.62]], { sensor: 1, tag: 'in', mat: 'air' }); },
    hit(R, o) { if (!o.mover || R.got) return; R.got = 1; R.v[0] = 1; R.sim.gold = R.sim.t; R.sim.ev('gold', R); },
  },
  sign: {
    n: 'Sign', c: 'fin', col: 3, params: [{ k: 'text', l: 'Words', txt: 1, d: 'Start here' }, S('w', 'Width', 1.5, 9, 0.25, 3.5)], say: '', deco: 1,
    build() {},
  },
};
for (const k in DEFS) { DEFS[k].t = k; DEFS[k].nv = DEFS[k].nv || 0; }
export const defaults = t => { const o = {}; for (const q of DEFS[t].params) o[q.k] = q.d; return Object.assign(o, DEFS[t].fresh ? DEFS[t].fresh() : {}); };
export const canSend = t => !!DEFS[t].out, canReceive = t => !!DEFS[t].inn;

/* ---------- a part while the machine is running ---------- */
class RT {
  constructor(sim, part) {
    this.sim = sim; this.part = part; this.id = part.id; this.t = part.t; this.d = DEFS[part.t]; this.p = Object.assign(defaults(part.t), part.p);
    this.f = part.f || 1; this.r = (this.d.norot ? 0 : (part.r || 0)) * RAD; this.c = Math.cos(this.r); this.s = Math.sin(this.r);
    this.v = new Float32Array(this.d.nv); this.bi = []; this.act = -1;
  }
  wp(x, y) { x *= this.f; return new Vec2(this.part.x + x * this.c - y * this.s, this.part.y + x * this.s + y * this.c); }
  wd(x, y) { x *= this.f; return new Vec2(x * this.c - y * this.s, x * this.s + y * this.c); }
  lp(w) { const x = w.x - this.part.x, y = w.y - this.part.y; return { x: (x * this.c + y * this.s) * this.f, y: -x * this.s + y * this.c }; }
  shape(s) {
    const f = this.f;
    if (s[0] === 'box') return new Box(s[3], s[4], new Vec2(f * s[1], s[2]), f * s[5]);
    if (s[0] === 'circ') return new Circle(new Vec2(f * s[1], s[2]), s[3]);
    if (s[0] === 'poly') return new Polygon(s[1].map(q => new Vec2(f * q[0], q[1])));
    const v = []; for (const q of s[1]) { const w = new Vec2(f * q[0], q[1]), l = v[v.length - 1]; if (!l || Math.hypot(l.x - w.x, l.y - w.y) > 0.03) v.push(w); }
    return new Chain(v, false);
  }
  mk(b, shapes, o) {
    b.info = { rt: this, body: b, mover: !!o.mover, ball: o.ball || null, sharp: o.sharp, swivel: o.swivel, selfHit: o.selfHit, quiet: o.quiet, held: false, hid: 0, z: 0, sz: 0.6, key: o.key, wake: -1, sp: 0 };
    shapes.forEach((s, i) => b.createFixture({ shape: this.shape(s), density: o.d ?? 1, friction: o.fr ?? 0.4, restitution: o.re ?? 0.08, isSensor: !!o.sensor, userData: { tag: o.tags ? o.tags[i] : o.tag, mat: o.mat || 'wood', belt: o.belt } }));
    b.bi = b.info; this.bi.push(b.info); return b;
  }
  fix(shapes, o = {}) { const b = this.sim.world.createBody({ type: 'static', position: this.wp(0, 0), angle: this.r }); return this.mk(b, shapes, o); }
  body(key, x, y, a, shapes, o = {}) {
    const b = this.sim.world.createBody({ type: o.type || 'dynamic', position: this.wp(x, y), angle: this.r + this.f * a, bullet: !!o.bullet, linearDamping: o.ld || 0, angularDamping: o.ad || 0, awake: !o.asleep });
    this.mk(b, shapes, { ...o, key }); const A = b.info; A.i = this.sim.bodies.length; this.sim.bodies.push(A); if (A.mover) this.sim.movers.push(A); return b;
  }
  ball(key, x, y, r, kind, o = {}) { const q = ballSpec[kind], b = this.body(key, x, y, 0, [['circ', 0, 0, r]], { d: q.d, fr: q.fr, re: q.re, mat: q.mat, mover: 1, ball: { r, kind, steel: q.steel }, ad: 0.25, bullet: 1, ...o }); b.info.sz = 2 * r; return b; }
  propBody(key, x, y, kind, k, o = {}) {
    const s = { crate: [['box', 0, 0, 0.45 * k, 0.45 * k, 0]], weight: [['poly', [[-0.46 * k, -0.4 * k], [0.46 * k, -0.4 * k], [0.34 * k, 0.3 * k], [-0.34 * k, 0.3 * k]]], ['box', 0, 0.42 * k, 0.16 * k, 0.12 * k, 0]], duck: [['poly', [[-0.4 * k, -0.4 * k], [0.36 * k, -0.4 * k], [0.52 * k, -0.1 * k], [0.36 * k, 0.12 * k], [-0.5 * k, 0.12 * k], [-0.58 * k, -0.05 * k]]], ['circ', 0.22 * k, 0.3 * k, 0.27 * k]], book: [['box', 0, 0, 0.18 * k, 0.55 * k, 0]], teapot: [['circ', 0, 0, 0.42 * k], ['box', 0, -0.36 * k, 0.28 * k, 0.07 * k, 0]] }[kind];
    const m = { crate: [0.55, 'wood', 0.5], weight: [3.4, 'steel', 0.5], duck: [0.35, 'rubber', 0.6], book: [0.9, 'card', 0.45], teapot: [0.9, 'clay', 0.4] }[kind];
    const b = this.body(key, x, y, 0, s, { d: m[0], mat: m[1], fr: m[2], re: kind === 'duck' ? 0.4 : 0.05, mover: 1, ...o }); b.info.sz = 0.9 * k; return b;
  }
  park(b, x, y, z) { b.setActive(false); b.setTransform(this.wp(x, y), 0); b.info.held = true; b.info.z = z || 0; }
  free(b, x, y, vx, vy) { b.setActive(true); b.setType('dynamic'); b.setTransform(this.wp(x, y), 0); b.info.held = false; b.info.z = 0; b.setLinearVelocity(this.wd(vx, vy)); b.setAngularVelocity(0); b.setAwake(true); }
}

/* ---------- the whole machine ---------- */
export class Sim {
  constructor(m, opt = {}) {
    this.m = m; this.t = 0; this.n = 0; this.bodies = []; this.movers = []; this.rails = []; this.gears = []; this.rts = []; this.byId = {}; this.events = []; this.log = []; this.pulses = []; this.q = []; this.todo = [];
    this.world = new World({ gravity: { x: 0, y: -G }, allowSleep: true }); this.last = 0; this.focus = null; this.hint = null; this.done = false; this.rec = opt.record ? [] : null;
    const W = 400; this.ground = this.world.createBody({ type: 'static', position: new Vec2(0, 0) }); this.ground.createFixture({ shape: new Box(W, 1, new Vec2(0, -1), 0), friction: 0.6, restitution: 0.12, userData: { mat: 'bench' } });
    this.floor = { rt: null, body: this.ground }; this.ground.info = this.floor;
    for (const p of m.parts) { if (!DEFS[p.t]) continue; const R = new RT(this, p); this.rts.push(R); this.byId[p.id] = R; R.d.build(R); }
    this.toks = this.rts.filter(R => R.t === 'token'); this.mesh();
    this.wires = (m.wires || []).filter(w => this.byId[w.a] && this.byId[w.b]).map((w, i) => ({ ...w, i, T: -1, len: Math.hypot(this.byId[w.a].part.x - this.byId[w.b].part.x, this.byId[w.a].part.y - this.byId[w.b].part.y) }));
    let o = this.bodies.length * 4; for (const R of this.rts) { R.vi = o; o += R.v.length; } this.wi = o; this.N = o + this.wires.length;
    this.cur = new Float32Array(this.N); this.prev = new Float32Array(this.N); this.write(this.cur); this.prev.set(this.cur); if (this.rec) this.rec.push(this.cur.slice());
    this.world.on('begin-contact', c => this.contact(c));
    this.world.on('pre-solve', c => { const a = c.getFixtureA(), b = c.getFixtureB(), ua = a.getUserData(), ub = b.getUserData(); if (ua && ua.belt) { const R = a.getBody().info.rt; c.setTangentSpeed(this.beltDir(c, R, 1)); } else if (ub && ub.belt) { const R = b.getBody().info.rt; c.setTangentSpeed(this.beltDir(c, R, -1)); } });
  }
  beltDir(c, R, side) { // tangent = cross(normal, 1); normal points from A to B
    const wm = c.getWorldManifold(null); if (!wm) return 0; const n = wm.normal, tx = n.y, ty = -n.x, sp = DEFS.belt.beltSpeed(R); let up = R.wd(0, 1), top = (n.x * up.x + n.y * up.y) * side > 0 ? 1 : -1; const d = { x: R.c, y: R.s }; return side * top * sp * (tx * d.x + ty * d.y) * 1; }
  mesh() { // touching gears drive each other
    const g = this.gears; for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const a = g[i], b = g[j], d = Math.hypot(a.part.x - b.part.x, a.part.y - b.part.y); if (Math.abs(d - a.rad - b.rad) < 0.2) { (a.near ||= []).push(b); (b.near ||= []).push(a); this.world.createJoint(new GearJoint({}, a.b, b.b, a.j, b.j, b.rad / a.rad)); } } }
  addRail(R, path, o) { const w = new Path(path.p.map(q => { const v = R.wp(q[0], q[1]); return [v.x, v.y, q[2] || 0]; })), r = { R, path: w, ...o, balls: [] }; this.rails.push(r); return r; }
  defer(f) { this.todo.push(f); }
  hide(b) { b.setActive(false); b.info.held = true; b.info.hid = 1; } show(b) { b.info.hid = 0; }
  ev(k, R, x = {}) { const o = R ? R.wp(x.x || 0, x.y || 0) : { x: x.x, y: x.y }; this.events.push({ ...x, t: this.t, k, id: R ? R.id : null, x: o.x, y: o.y }); }
  emit(R) { R.did ??= this.t; for (const w of this.wires) if (w.a === R.id && (w.T < 0 || this.t > w.T + w.dur)) { w.T = this.t; w.dur = w.k === 'fuse' ? Math.max(0.4, w.len / (w.sp || 4)) : 0.16; w.hit = 0; this.pulses.push(w); this.events.push({ k: w.k === 'fuse' ? 'fizz' : 'zap', t: this.t, x: R.part.x, y: R.part.y, dur: w.dur }); } }
  active(R, by) { this.activate(R, by, 'say'); }
  activate(R, by, how) { // remembers who set off whom, which becomes the written story of the run
    if (!R || R.act >= 0 || R.d.deco) return; R.act = this.t; R.by = by; this.last = this.t; this.log.push({ t: this.t, id: R.id, by: by ? by.id : null, how: by ? how : 'first' }); this.ev('step', R);
  }
  focusOn(bi) { bi.wake = this.t; }
  contact(c) {
    const fa = c.getFixtureA(), fb = c.getFixtureB(), a = fa.getBody().info, b = fb.getBody().info; if (!a || !b) return; if (a.rt && a.rt === b.rt && !(a.selfHit && b.selfHit) && this.t > 0 && a.rt.t !== 'domino') return;
    const va = fa.getBody().getLinearVelocity(), vb = fb.getBody().getLinearVelocity(); let sp, x, y; const wm = c.getManifold().pointCount ? c.getWorldManifold(null) : null;
    if (wm) { const p = wm.points[0], q = fa.getBody().getLinearVelocityFromWorldPoint(p), r = fb.getBody().getLinearVelocityFromWorldPoint(p); sp = Math.abs((r.x - q.x) * wm.normal.x + (r.y - q.y) * wm.normal.y); x = p.x; y = p.y; } else { sp = Math.hypot(va.x - vb.x, va.y - vb.y); const p = (a.mover ? fa : fb).getBody().getPosition(); x = p.x; y = p.y; }
    if (a.rt && a.rt.act >= 0) { b.lastBy = a.rt; if (b.rt) b.rt.lastBy = a.rt; } if (b.rt && b.rt.act >= 0) { a.lastBy = b.rt; if (a.rt) a.rt.lastBy = b.rt; }
    this.q.push([a, b, fa.getUserData(), fb.getUserData(), sp, x, y, fa.isSensor() || fb.isSensor()]);
  }
  signal(R, by) { if (!R.d.signal) return; if (R.d.signal(R)) { R.by = R.by || by; this.activate(R, by, 'sig'); } }
  poke(x, y) { // a finger flick from the player
    let best = null, bd = 1.3; for (const b of this.movers) { if (b.hid || b.held) continue; const c = b.body.getWorldCenter(), d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = b; } }
    let tr = null, td = 1.1; for (const R of this.rts) if (R.d.signal || R.d.out) { const d = Math.hypot(R.part.x - x, R.part.y - y); if (d < td) { td = d; tr = R; } }
    if (tr && (!best || td < bd || best.body.getType() !== 'dynamic')) { if (R0(tr)) { this.ev('click', tr); return tr; } if (tr.d.out && !tr.d.signal) { this.activate(tr, null, 'first'); this.emit(tr); if (tr.t === 'button') { tr.used = 1; tr.T = this.t; } this.ev('click', tr); return tr; } }
    if (best && best.body.getType() === 'dynamic') { const c = best.body.getWorldCenter(), dx = c.x - x || 0.5, m = best.body.getMass(); best.body.applyLinearImpulse(new Vec2(Math.sign(dx) * m * 4, m * 2), new Vec2(c.x, c.y + 0.1), true); return best.rt; }
    const self = this; function R0(R) { const n = self.log.length; self.signal(R, null); return self.log.length > n || R.d.inn; } return null;
  }
  step() {
    const dt = DT; this.t += dt; this.n++; this.prev.set(this.cur);
    for (const R of this.rts) if (R.d.step) R.d.step(R, dt);
    this.world.step(dt, 8, 4);
    const q = this.q; this.q = [];
    for (const [a, b, ua, ub, sp, x, y, sens] of q) {
      const early = this.t < 0.1 && sp < 1.2;
      for (const [me, ot, ut] of [[a, b, ua], [b, a, ub]]) { const R = me.rt; if (!R || ot.rt === R || !ot.rt) continue; if (R.d.hit && !early) R.d.hit(R, ot, sp, ut && ut.tag); if (!early && !sens && R.d.bump && !R.part.still && R.d.bump(R) && ot.mover && sp > 0.25) this.signal2(R, ot.rt); }
      if (!sens && sp > 0.55 && this.t > 0.05) this.events.push({ k: 'hit', t: this.t, a: ua ? ua.mat : 'wood', b: ub ? ub.mat : 'wood', sp, x, y, qa: a.quiet && b.quiet });
    }
    for (const p of this.pulses) if (!p.hit && this.t >= p.T + p.dur) { p.hit = 1; this.signal(this.byId[p.b], this.byId[p.a]); }
    this.pulses = this.pulses.filter(p => !p.hit);
    this.railStep(dt); for (const R of this.toks) if (!R.got) for (const b of this.movers) if (b.held && !b.hid && b.sp) { const p = b.body.getPosition(); if (Math.hypot(p.x - R.part.x, p.y - R.part.y) < 0.9) { R.d.hit(R, b); break; } }
    if (this.todo.length) { const t = this.todo; this.todo = []; for (const f of t) f(); }
    if (this.n % 2 === 0) this.trace();
    this.write(this.cur);
    if (this.rec && this.n % REC === 0 && this.rec.length < 30 * 60 * 4) this.rec.push(this.cur.slice());
  }
  signal2(R, by) { if (R.d.signal(R)) { R.by = R.by || by; this.activate(R, by, 'say'); } }
  railStep(dt) {
    for (const r of this.rails) {
      const P = r.path, on = r.on ? r.on() : 1;
      for (const bi of this.movers) {
        if (!bi.ball || bi.held || bi.hid || bi.body.getType() !== 'dynamic') continue; if (bi.offRail === r && this.t < bi.offT + 0.35) continue;
        const c = bi.body.getPosition(), v = bi.body.getLinearVelocity();
        for (let e = 0; e < (r.bi ? 2 : 1); e++) {
          const s0 = e ? P.L : 0, q = P.at(e ? P.L : 0), dir = e ? -1 : 1, dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy); let vt = (v.x * q.tx + v.y * q.ty) * dir;
          if (r.mode === 'drive' && on && r.pull && d < r.pull && d > r.cap && !e) { const m = bi.body.getMass(); bi.body.applyForceToCenter(new Vec2(-dx / d * m * 60, -dy / d * m * 60), true); }
          if (d > r.cap || !on) continue; if (r.mode === 'roll' && r.R.t === 'loop' && vt < 0.3) continue;
          if (r.mode === 'roll') vt = Math.max(vt, r.R.t === 'spiral' ? 0.6 : 0.2);
          bi.body.setActive(false); bi.held = true; r.balls.push({ bi, s: s0 + dir * Math.max(0, (dx * q.tx + dy * q.ty) * dir), v: r.mode === 'drive' ? r.speed : vt * dir, w: r.wait ? 1 : 0, a: bi.body.getAngle(), off: bi.ball.r - BR }); this.lastRail = this.t; this.activate(r.R, bi.rt, 'say'); if (r.snd) this.ev(r.snd, r.R); break;
        }
      }
      for (let i = r.balls.length - 1; i >= 0; i--) {
        const b = r.balls[i]; if (b.bi.hid) { r.balls.splice(i, 1); continue; }
        if (r.mode === 'drive') { const q = P.at(b.s); if (!on) { /* power cut: hold still */ } else if (b.w && b.s >= r.waitAt && r.wait(b.s)) { /* waiting for the next bucket */ } else { if (b.s >= (r.waitAt || 0)) b.w = 0; b.v += ((q.s, r.speed) - b.v) * 0.1; b.s += b.v * dt; } }
        else { const q = P.at(b.s); b.v += (-G * q.ty * 0.68 - r.drag * b.v) * dt; if (r.min && b.v < r.min) b.v = r.min; b.s += b.v * dt; if (Math.abs(b.v) < 0.02 && Math.abs(q.ty) < 0.02) b.v = 0.25 * Math.sign(b.v || 1); }
        const q = P.at(b.s), end = b.s >= P.L ? 1 : b.s <= 0 && b.v < 0 ? -1 : 0; b.a -= b.v * dt / b.bi.ball.r * (r.R.f || 1);
        const nx = -q.ty, ny = q.tx, k = ny * 1 < 0 && r.R.t !== 'loop' ? -1 : 1, off = r.R.t === 'tube' || r.R.t === 'screw' ? 0 : b.off;
        b.bi.body.setTransform(new Vec2(q.x + nx * off * (r.R.f > 0 ? 1 : -1), q.y + ny * off * (r.R.f > 0 ? 1 : -1)), b.a); b.bi.z = q.z; b.bi.sp = Math.abs(b.v);
        if (end) { r.balls.splice(i, 1); const B = b.bi, v = r.mode === 'drive' ? (r.outV || r.speed) : Math.abs(b.v), o = r.mode === 'drive' ? (r.out || 0.15) : 0.05; B.held = false; B.z = 0; B.offRail = r; B.offT = this.t; B.body.setActive(true); B.body.setTransform(new Vec2(q.x + q.tx * o * end, q.y + Math.max(0, off * 0) + q.ty * o * end), b.a); B.body.setLinearVelocity(new Vec2(q.tx * v * end, q.ty * v * end)); B.body.setAngularVelocity(-q.tx * v * end / B.ball.r); B.body.setAwake(true); }
      }
    }
  }
  trace() { // spread "this moved because that touched it" through the contacts, and pick what the camera should watch
    let moving = 0, top = null;
    for (const b of this.movers) {
      if (b.hid) continue; let sp;
      if (b.held) sp = b.sp || 0; else if (b.body.getType() === 'static' || !b.body.isAwake()) sp = 0; else { const v = b.body.getLinearVelocityFromWorldPoint(b.body.getWorldCenter()); sp = Math.hypot(v.x, v.y) + (b.swivel ? Math.abs(b.body.getAngularVelocity()) * 0.8 : 0); }
      const P0 = b.held ? null : b.body.getPosition(); if (P0 && !b.home) b.home = [P0.x, P0.y, b.body.getAngle()]; const gone = P0 && (Math.hypot(P0.x - b.home[0], P0.y - b.home[1]) > 0.42 || Math.abs(b.body.getAngle() - b.home[2]) > (b.ball ? 1.6 : 0.16)); b.sp = sp; if (sp > 0.5 && b.wake < 0) b.wake = this.t; if (sp < 0.12) b.calm = (b.calm || 0) + 1; else b.calm = 0; if (b.calm > 20) b.wake = -1;
      if (sp > 0.14 && b.rt.t !== 'gear' && !(b.swivel && this.t - this.last > 5)) moving++; if (sp > 0.3 && b.wake >= 0 && b.rt.act >= 0 && (!top || b.rt.act > top.rt.act || (b.rt === top.rt && b.wake > top.wake))) top = b;
      if (sp > 0.45 && gone && b.rt.act < 0 && b.rt.t !== 'gear') { let by = null; for (let e = b.body.getContactList(); e; e = e.next) { const o = e.other.info; if (o && o.rt && o.rt !== b.rt && o.rt.act >= 0 && e.contact.isTouching() && (!by || o.rt.act > by.act)) by = o.rt; } if (!by) by = b.lastBy && b.lastBy.act >= 0 ? b.lastBy : b.rt.lastBy || null; this.activate(b.rt, by, 'say'); }
    }
    for (let c = this.world.getContactList(); c; c = c.getNext()) {
      if (!c.isTouching()) continue; const a = c.getFixtureA().getBody().info, b = c.getFixtureB().getBody().info; if (a === this.floor && b.ball) b.bench = this.n; else if (b === this.floor && a.ball) a.bench = this.n; if (!a || !b || !a.rt || !b.rt || a.rt === b.rt) continue;
      if (a.rt.act >= 0) b.lastBy = a.rt; if (b.rt.act >= 0) a.lastBy = b.rt;
      if (c.getFixtureA().isSensor() || c.getFixtureB().isSensor()) continue;
      if (a.rt.act >= 0 && b.rt.act < 0 && a.mover && !a.swivel && a.rt.t !== 'domino' && a.sp > 0.35 && !b.mover) this.touch(b.rt, a.rt); else if (b.rt.act >= 0 && a.rt.act < 0 && b.mover && !b.swivel && b.rt.t !== 'domino' && b.sp > 0.35 && !a.mover) this.touch(a.rt, b.rt);
    }
    for (const b of this.movers) if (b.ball) b.body.setLinearDamping(b.bench === this.n ? 1.1 : 0); // the bench top is felt, so stray marbles stop
    const f0 = this.focus; if (top && f0 && top !== f0 && !f0.hid && f0.sp > 0.35 && !(top.rt.act > f0.rt.act || (top.rt === f0.rt && top.rt.t === 'domino'))) top = f0; // stay with the leader
    this.focus = top; let busy = moving > 0 || this.pulses.length > 0; if (!busy) for (const r of this.rails) if (r.balls.length && (!r.on || r.on())) busy = true;
    if (!busy) for (const R of this.rts) if (R.d.busy && R.d.busy(R)) { busy = true; break; }
    this.idle = busy ? 0 : (this.idle || 0) + 2 * DT; if (busy && moving && this.t - Math.max(this.last, this.lastRail || 0) > 14 && !this.pulses.length) this.idle = 9; if (this.t > 235) this.idle = 9; /* endless marble loops stop when the recording is full */ if (this.t > 0.6 && this.idle > 1.6) this.done = true;
  }
  touch(R, by) { if (R.d.bump && R.d.bump(R)) return; if (['button', 'beam', 'cannon', 'catapult', 'spring', 'bell', 'chime', 'drum', 'cup', 'timer', 'glove', 'dropper', 'gate', 'fan', 'magnet', 'loop', 'spiral', 'lift', 'screw', 'candle', 'cradle', 'balloon', 'toaster', 'pulley'].includes(R.t)) return; this.activate(R, by, 'say'); }
  write(a) {
    let o = 0; for (const b of this.bodies) { const p = b.body.getPosition(); a[o++] = p.x; a[o++] = p.y; a[o++] = b.body.getAngle(); a[o++] = b.hid ? 99 : b.z; }
    for (const R of this.rts) { a.set(R.v, R.vi); } for (const w of this.wires) a[this.wi + w.i] = w.T < 0 ? 0 : clamp((this.t - w.T) / w.dur, 0, 1) + (this.t > w.T + w.dur ? Math.min(1, (this.t - w.T - w.dur) * 2) : 0);
  }
}
export function letters(i) { let s = ''; i++; while (i > 0) { i--; s = String.fromCharCode(65 + i % 26) + s; i = Math.floor(i / 26); } return s; }
export function partName(R) { return (R.d.name ? R.d.name(R) : R.d.n.toLowerCase()); }
export function sentence(sim, i) { // one step of the story, in the voice of a patent drawing
  const L = sim.log[i], R = sim.byId[L.id], tag = id => { const k = sim.log.findIndex(e => e.id === id); return k < 0 ? '' : letters(k); };
  const nm = r => 'the ' + partName(r) + ' (' + tag(r.id) + ')', b = '(' + tag(R.id) + ')'; let T = L.how === 'first' ? R.d.first : L.how === 'sig' ? (R.d.sig || R.d.say) : R.d.say;
  const own = R.d.name ? nm(R) : b; if (L.how === 'first') T = T || '{b} starts moving';
  if (L.how === 'first' && !R.d.name && !R.d.first) T = 'the ' + R.d.n.toLowerCase() + ' {b} starts moving';
  if (L.by && sim.byId[L.by].d.plural) T = T.replace(/(\{a\} )(\w+)/, (m, a, v) => a + (v === 'is' ? 'are' : /(ss|sh|ch)es$/.test(v) ? v.slice(0, -2) : v.replace(/s$/, '')));
  let s = T.replace('{a}', L.by ? (sim.byId[L.by].d.who && L.how !== 'sig' ? 'the ' + sim.byId[L.by].d.who + ' (' + tag(L.by) + ')' : nm(sim.byId[L.by])) : '').replace('{b}', own); if (!R.d.name) s = s.replace(/^\(([A-Z]+)\)/, (m) => 'the ' + R.d.n.toLowerCase() + ' ' + m); return s[0].toUpperCase() + s.slice(1);
}
export function flight(x, y, vx, vy, n = 60, dt = 0.04) { const o = []; for (let i = 0; i < n; i++) { const t = i * dt, Y = y + vy * t - G * t * t / 2; o.push([x + vx * t, Y]); if (Y < -0.2) break; } return o; }

/* a quiet rehearsal: no pictures, no recording, just who sets off whom and where the balls go */
export class Dry {
  constructor(m, keys, limit = 70) { this.s = new Sim(m); this.keys = keys; this.limit = limit; this.tr = new Map(); this.mark(); }
  mark() { const s = this.s; for (const b of s.movers) { if (!b.ball) continue; let L = this.tr.get(b.i); if (b.hid || (b.held && !b.sp)) { if (L) L.gap = 1; continue; } const p = b.body.getPosition(); if (!L) { L = []; this.tr.set(b.i, L); } const n = L.length; if (n > 2400) continue; if (!n || L.gap || Math.hypot(p.x - L[n - 4], p.y - L[n - 3], b.z - L[n - 2]) > 0.24) { L.push(p.x, p.y, b.z, s.t); L.gap = 0; } } }
  slice(ms) { const s = this.s, t0 = performance.now(); do { for (let i = 0; i < 6 && !s.done; i++) s.step(); this.mark(); s.events.length = 0; if (s.done || s.t > this.limit) return true; } while (performance.now() - t0 < ms); return false; }
  result() { const s = this.s; return { log: s.log.map(l => ({ ...l })), sent: s.rts.filter(R => R.did !== undefined).map(R => [R.id, R.did]), trails: [...this.tr.values()].filter(L => L.length > 4).map(L => Float32Array.from(L)), t: s.t, done: s.done, gold: s.gold, keys: (this.keys || []).filter(k => s.byId[k] && s.byId[k].act >= 0) }; }
}
