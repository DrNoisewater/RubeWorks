// Tiling materials painted in code: colour, relief and gloss for wood, brick, pegboard and brushed metal.
import * as THREE from 'three';
const TAB = new Float32Array(4096); { let s = 90210; for (let i = 0; i < 4096; i++) { s = (s * 48271) % 2147483647; TAB[i] = s / 2147483647; } }
const h2 = (x, y, k) => TAB[(x * 157 + y * 271 + k * 911) & 4095];
export function noise(x, y, px, py, k = 0) { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = ((ix % px) + px) % px, b = (a + 1) % px, c = ((iy % py) + py) % py, d = (c + 1) % py; const p = h2(a, c, k), q = h2(b, c, k), r = h2(a, d, k), s = h2(b, d, k); return p + (q - p) * fx + (r - p + (p - q - r + s) * fx) * fy; }
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
function make(w, h, f, relief) { // f(u, v) -> [r, g, b, height 0..1, roughness 0..1]
  const cv = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, A = cv(), N = cv(), R = cv(), ga = A.getContext('2d'), gn = N.getContext('2d'), gr = R.getContext('2d'), a = ga.createImageData(w, h), n = gn.createImageData(w, h), r = gr.createImageData(w, h), H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = f((x + 0.5) / w, (y + 0.5) / h, x, y), i = y * w + x, j = i * 4; a.data[j] = o[0]; a.data[j + 1] = o[1]; a.data[j + 2] = o[2]; a.data[j + 3] = 255; H[i] = o[3]; r.data[j] = r.data[j + 1] = r.data[j + 2] = sat(o[4]) * 255; r.data[j + 3] = 255; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = H[y * w + (x + w - 1) % w], q = H[y * w + (x + 1) % w], t = H[((y + h - 1) % h) * w + x], b = H[((y + 1) % h) * w + x], dx = (l - q) * relief, dy = (b - t) * relief, k = 1 / Math.sqrt(dx * dx + dy * dy + 1), j = (y * w + x) * 4; n.data[j] = (dx * k * 0.5 + 0.5) * 255; n.data[j + 1] = (dy * k * 0.5 + 0.5) * 255; n.data[j + 2] = (k * 0.5 + 0.5) * 255; n.data[j + 3] = 255; }
  ga.putImageData(a, 0, 0); gn.putImageData(n, 0, 0); gr.putImageData(r, 0, 0); const T = (c, s) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(A, 1), normalMap: T(N), roughnessMap: T(R) };
}
export function wood(light, mid, dark, o = {}) {
  const L = hex(light), M = hex(mid), D = hex(dark), S = o.seed || 0, rings = o.rings || 7, sz = o.size || 512;
  return make(sz, sz, (u, v) => {
    const warp = noise(u * 2, v * 3, 2, 3, S) * 1.5 + noise(u * 5, v * 9, 5, 9, S + 1) * 0.35, ring = (v * rings + warp) % 1, r = ring < 0 ? ring + 1 : ring, late = Math.pow(r, 3.2), fib = noise(u * 7, v * 190, 7, 190, S + 2), fine = noise(u * 26, v * 256, 26, 256, S + 3), pore = noise(u * 34, v * 230, 34, 230, S + 4), broad = noise(u * 3, v * 5, 3, 5, S + 5);
    const p = pore > 0.82 ? (pore - 0.82) * 5.5 : 0, t = sat(late * 0.62 + fib * 0.26 + (broad - 0.5) * 0.35), c = t < 0.5 ? mixc(L, M, t * 2) : mixc(M, D, (t - 0.5) * 2), k = 1 - p * 0.3 + (fine - 0.5) * 0.06; return [c[0] * k, c[1] * k, c[2] * k, 0.6 - late * 0.25 + fib * 0.22 - p * 0.6, 0.42 + fib * 0.16 + p * 0.3 - late * 0.1];
  }, o.relief || 1.5);
}
export function planks(n, tones) { // bench top: boards with dark seams, long grain and a worn varnish
  const C = tones.map(t => t.map(hex)); return make(1024, 512, (u, v) => {
    const b = Math.floor(v * n), f = v * n - b, cut = (h2(b, 3, 7) + 0.1) % 1, su = (u - cut + 1) % 1, half = su < 0.5 ? 0 : 1, id = (b * 2 + half) % C.length, S = b * 3 + half, warp = noise(u * 2, v * n * 2, 2, n * 2, S) * 1.6, r = (f * 2.2 + warp + h2(b, half, 1)) % 1, late = Math.pow(r, 2.6), fib = noise(u * 9, v * 300, 9, 300, S), pore = noise(u * 50, v * 256, 50, 256, S + 1), wear = noise(u * 4, v * 3, 4, 3, 40);
    const seam = Math.min(f, 1 - f) * 64, end = Math.min(su, 1 - su, Math.abs(su - 0.5)) * 1024, gap = Math.min(seam, end * 0.7), g = sat(gap / 1.6), bev = sat(gap / 4), p = pore > 0.84 ? (pore - 0.84) * 5 : 0, [L, M, D] = C[id], t = sat(late * 0.6 + fib * 0.3), c = t < 0.5 ? mixc(L, M, t * 2) : mixc(M, D, (t - 0.5) * 2), k = (0.25 + 0.75 * g) * (1 - p * 0.35) * (0.94 + wear * 0.1);
    return [c[0] * k, c[1] * k, c[2] * k, bev * 0.8 + fib * 0.1 - p * 0.25, 0.3 + wear * 0.24 + fib * 0.12 + (1 - g) * 0.4];
  }, 2.4);
}
export function brick(base) { // painted brick: the colour is one coat of paint, the relief does the work
  const B = hex(base), nx = 4, ny = 8; return make(512, 512, (u, v) => {
    const y = v * ny, row = Math.floor(y), off = row % 2 ? 0.5 : 0, x = (u * nx + off) % nx, col = Math.floor(x), fx = x - col, fy = y - row, id = h2(col, row, 5), wob = (noise(u * 24, v * 24, 24, 24, 9) - 0.5) * 0.05, ex = Math.min(fx, 1 - fx) * 2.35 + wob, ey = Math.min(fy, 1 - fy) + wob, d = Math.min(ex, ey), e = sat((d - 0.03) / 0.11), s = e * e * (3 - 2 * e), g = noise(u * 60, v * 60, 60, 60, 2), g2 = noise(u * 14, v * 14, 14, 14, 3);
    const k = 0.9 + s * 0.06 + (id - 0.5) * 0.085 + (g2 - 0.5) * 0.06 + (g - 0.5) * 0.035; return [B[0] * k, B[1] * k, B[2] * k, s * (0.62 + id * 0.12) + g * 0.05 + g2 * 0.1, 0.72 + g2 * 0.2];
  }, 2.7);
}
export function peg(paint, hole, line) { // one square of painted hardboard with a punched, slightly dished hole
  const P = hex(paint), Q = hex(hole), W = [255, 255, 255]; return make(256, 256, (u, v) => {
    const d = Math.hypot(u - 0.5, v - 0.5), o = noise(u * 40, v * 40, 40, 40, 1), o2 = noise(u * 9, v * 9, 9, 9, 2), rim = sat((d - 0.074) / 0.026), inn = sat((d - 0.066) / 0.01), k = 0.96 + (o2 - 0.5) * 0.025 + (o - 0.5) * 0.02; let c = mixc(Q, P, inn); const wear = sat(1 - Math.abs(d - 0.098) / 0.02) * 0.14; c = mixc(c, W, wear * inn);
    if (line) { const e = Math.min(u, v, 1 - u, 1 - v), m = Math.min(Math.abs((u * 4) % 1 - 0.5), Math.abs((v * 4) % 1 - 0.5)); if (e < 0.006) c = mixc(c, W, 0.3); else if (0.5 - m < 0.012) c = mixc(c, W, 0.1); }
    return [c[0] * k, c[1] * k, c[2] * k, rim * 0.85 + o * 0.012 + o2 * 0.004, 0.46 + o2 * 0.22 + (1 - inn) * 0.4];
  }, 4.2);
}
export function brushed() { return make(256, 256, (u, v) => { const a = noise(u * 4, v * 256, 4, 256, 1), b = noise(u * 9, v * 128, 9, 128, 2), c = noise(u * 5, v * 5, 5, 5, 3), g = 200 + (a - 0.5) * 40; return [g, g, g, a * 0.5 + b * 0.3, 0.55 + a * 0.35 + (c - 0.5) * 0.35]; }, 0.7); }

/* other walls. size: how many units of wall one picture covers */
const cell = (u, v, nx, ny, off) => { const y = v * ny, row = Math.floor(y), x = (u * nx + (off && row % 2 ? 0.5 : 0)) % nx, col = Math.floor(x); return [col, row, x - col, y - row]; };
export function tiles(base) { // glazed laboratory tiles
  const B = hex(base); return Object.assign(make(512, 512, (u, v) => { const [c, r, fx, fy] = cell(u, v, 4, 4), d = Math.min(fx, 1 - fx, fy, 1 - fy), s = sat((d - 0.018) / 0.05), id = h2(c, r, 6), g = noise(u * 12, v * 12, 12, 12, 4), k = (0.55 + s * 0.45) * (0.94 + (id - 0.5) * 0.14 + (g - 0.5) * 0.08); return [B[0] * k, B[1] * k, B[2] * k, s + g * 0.04, s > 0.9 ? 0.3 + g * 0.2 : 0.9]; }, 2.4), { size: [8, 8] });
}
export function plates(base) { // riveted iron plates for the engine hall
  const B = hex(base); return Object.assign(make(512, 512, (u, v) => { const [c, r, fx, fy] = cell(u, v, 2, 2, 1), ex = Math.min(fx, 1 - fx), ey = Math.min(fy, 1 - fy), d = Math.min(ex, ey), s = sat((d - 0.008) / 0.025), rx = Math.abs((fx * 6) % 1 - 0.5) / 6, ry = Math.abs((fy * 6) % 1 - 0.5) / 6, rv = Math.max(sat(1 - Math.hypot(rx, ey - 0.07) / 0.035), sat(1 - Math.hypot(ry, ex - 0.07) / 0.035)), g = noise(u * 16, v * 16, 16, 16, 3), sc = noise(u * 3, v * 40, 3, 40, 8), k = (0.6 + s * 0.4) * (0.93 + (h2(c, r, 2) - 0.5) * 0.14 + (g - 0.5) * 0.14 + (sc - 0.5) * 0.08) + rv * 0.28; return [B[0] * k, B[1] * k, B[2] * k, s * 0.5 + Math.sqrt(rv) * 0.5 + g * 0.05, 0.55 + g * 0.25]; }, 4), { size: [10, 10] });
}
export function panels(base) { // smooth hull panels for the moon base
  const B = hex(base); return Object.assign(make(512, 512, (u, v) => { const [c, r, fx, fy] = cell(u, v, 2, 3, 1), d = Math.min(Math.min(fx, 1 - fx) * 1.5, Math.min(fy, 1 - fy)), s = sat((d - 0.012) / 0.03), g = noise(u * 30, v * 30, 30, 30, 5), vent = h2(c, r, 9) > 0.7 && fx > 0.3 && fx < 0.7 && fy > 0.35 && fy < 0.65 ? sat((Math.abs((fy * 20) % 1 - 0.5) - 0.2) * 8) : 1, k = (0.55 + s * 0.45) * (0.95 + (h2(c, r, 7) - 0.5) * 0.2 + (g - 0.5) * 0.04) * (0.6 + vent * 0.4); return [B[0] * k, B[1] * k, B[2] * k, s * vent, 0.45 + g * 0.1]; }, 3), { size: [9, 9] });
}
export function stripes(base) { // candy striped wallpaper with little dots
  const B = hex(base), C = [255, 243, 232]; return Object.assign(make(256, 256, (u, v) => { const a = (u * 4) % 1, stripe = sat((Math.abs(a - 0.5) - 0.25) * 60 + 0.5), dot = stripe < 0.5 ? sat(1 - (Math.hypot(a - 0.5, ((v * 4 + (Math.floor(u * 4) % 2) * 0.5) % 1) - 0.5) - 0.07) * 40) : 0, c = mixc(mixc(B, C, stripe), C, dot), g = noise(u * 60, v * 60, 60, 60, 1), k = 0.98 + (g - 0.5) * 0.04; return [c[0] * k, c[1] * k, c[2] * k, g * 0.15, 0.85]; }, 1), { size: [6, 6] });
}
