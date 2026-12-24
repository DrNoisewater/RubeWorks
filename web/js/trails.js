// Trails a rolling ball can leave: prizes, so they only decorate. Each add() is called every frame with where the
// ball was and where it is now. F is the stage's effects, v the speed, r the ball's radius, dt the frame time.
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
/* how many to drop this frame for a steady count per second, whatever the frame rate */
const count = (rate, dt, most) => Math.min(most, Math.floor(rate * dt + Math.random()));
const along = (x0, y0, x1, y1, n, f) => { for (let i = 0; i < n; i++) { const u = (i + 1) / n; f(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, u); } };
const jumped = (x0, y0, x1, y1) => Math.hypot(x1 - x0, y1 - y0) > 3; /* a tube or a lift moved it: draw nothing across the gap */

export const TRAILS = {
  comet: { n: 'Comet tail', add(F, x0, y0, x1, y1, z, v, r, dt) {
    if (v < 1.5 || jumped(x0, y0, x1, y1)) return; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.min(4, Math.ceil(L / (r * 0.5)))), a = Math.min(0.85, v * 0.12);
    along(x0, y0, x1, y1, n, (x, y) => F.shape(x, y, z - r * 0.9, 0, 0, 0, 0.32, r * 2.1, '#ff7a14', { grow: -0.85, a: a * 0.75 }));
    F.sp.add(x1, y1, z - r * 0.6, rand(-0.6, 0.6), rand(-0.3, 0.9), 0, 0.3, r * 1.7, '#ffcf55', { g: 0, d: 1, a: a * 0.7 });
    if (Math.random() < 14 * dt) F.shape(x1, y1, z - r, rand(-1.2, 1.2), rand(-0.6, 1.4), 0, rand(0.35, 0.6), r * 0.7, '#ffb01f', { g: 4 });
  } },
  rainbow: { n: 'Rainbow ribbon', add(F, x0, y0, x1, y1, z, v, r, dt) {
    if (v < 0.8 || jumped(x0, y0, x1, y1)) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1e-4) return; const turn = Math.atan2(dy, dx), n = Math.max(1, Math.min(5, Math.ceil(L / (r * 0.75))));
    along(x0, y0, x1, y1, n, (x, y) => F.shape(x, y, z - r * 0.9, 0, 0, 0, 0.5, r * 2.6, '#ffffff', { cell: 5, turn, a: Math.min(0.62, v * 0.14) }));
  } },
  bubbles: { n: 'Soap bubbles', add(F, x0, y0, x1, y1, z, v, r, dt) {
    if (v < 0.6 || jumped(x0, y0, x1, y1)) return;
    along(x0, y0, x1, y1, count(Math.min(22, 6 + v * 2), dt, 3), (x, y) => F.shape(x + rand(-r, r) * 0.6, y + rand(-r, r) * 0.6, z + rand(-0.5, 0.3), rand(-0.4, 0.4), rand(0.2, 0.9), 0, rand(0.7, 1.4), r * rand(0.8, 1.8), pick(['#4fc4ff', '#ff86d6', '#a68cff', '#5fe8b0']), { cell: 2, g: -0.5, d: 0.8, grow: 0.25 }));
  } },
  stardust: { n: 'Stardust', add(F, x0, y0, x1, y1, z, v, r, dt) {
    if (v < 0.8 || jumped(x0, y0, x1, y1)) return;
    along(x0, y0, x1, y1, count(Math.min(30, 8 + v * 3), dt, 3), (x, y) => F.shape(x + rand(-r, r), y + rand(-r, r), z - r * 0.7, rand(-0.7, 0.7), rand(-0.3, 0.8), 0, rand(0.45, 0.9), r * rand(1.1, 2), pick(['#ffb400', '#ffd633', '#ff9a00', '#fff3b0']), { cell: 1, g: 2, d: 1, turn: rand(0, 6), spin: rand(-6, 6), grow: -0.6 }));
    if (Math.random() < 20 * dt) F.sp.add(x1 + rand(-r, r), y1 + rand(-r, r), z - r * 0.5, 0, 0, 0, 0.35, r * 0.6, '#fff0a8', { g: 0, d: 0 });
  } },
  notes: { n: 'Humming tune', add(F, x0, y0, x1, y1, z, v, r, dt) {
    if (v < 0.6 || jumped(x0, y0, x1, y1)) return;
    if (Math.random() < Math.min(9, 3 + v) * dt) F.shape(x0, y0 + r, z + 0.1, rand(-0.6, 0.6), rand(0.9, 1.7), 0, rand(0.9, 1.3), r * rand(2.1, 2.7), pick(['#ff4a6e', '#ff9a1f', '#2fc46a', '#2f8fff', '#a65cf0']), { cell: pick([3, 4]), d: 1.1, turn: rand(-0.35, 0.35), spin: rand(-0.7, 0.7) });
    if (v > 3 && Math.random() < 18 * dt) F.sp.add(x0, y0, z - r, 0, 0, 0, 0.22, r * 1.2, '#fff6df', { g: 0, d: 0, a: 0.3 });
  } },
};
