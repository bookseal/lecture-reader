// Bench coordinates are shared with the episode renderer. The copper shuttle
// stays under the reader's hand, even if the measured quantity is an angle.
export { object, clamp, ease } from '../plays/objects.js';
export const aqua = '#53f2d1',
  ice = '#bceeff',
  blue = '#559bff',
  red = '#ff7a70',
  gold = '#ffba4c',
  paper = '#fff2d2',
  brass = '#b87235',
  steel = '#476986',
  slate = '#1b3348',
  dark = '#091e32',
  lilac = '#c59aff';
export const { sin, cos, PI, round, sqrt } = Math;
export const tau = 2 * PI;
export const percent = (q) => Number((q * 100).toFixed(1)) + '%';
export const num = (x) => Number(x.toFixed(2));
export const both = (fn) => {
  fn(-1);
  fn(1);
};
export function repeat(n, fn) {
  for (let j = 0; j < n; j++) fn(j);
}
export function tag(k, s, x, y, color = paper, size = 0.405, width = 3.25) {
  k.text(String(s), x, y, 0.97, size, color, width);
}
export function flare(k, c, x, y, r = 0.135, z = 0.15) {
  k.ball(c, x, y, z, r, true);
  k.glow(c, x, y, z + 0.04, r * 6, 0.74);
}
export function panel(k, x, y, w, h, c = slate, z = -0.8) {
  k.box(c, x, y, z, w, h, 0.26);
  k.box(dark, x, y, z + 0.162, w - 0.115, h - 0.115, 0.086);
  both((s) => both((q) => k.ball(steel, x + s * (w / 2 - 0.124), y + q * (h / 2 - 0.124), z + 0.21, 0.044)));
}
export function line(k, c, x, y, X, Y, r = 0.024, z = 0.12, lit = true) {
  k.rod(c, x, y, z, X, Y, z, r, lit);
}
export function arrow(k, c, x, y, dx, dy, z = 0.22) {
  const d = Math.hypot(dx, dy);
  if (d < 0.001) return;
  const a = Math.min(0.33, 0.2 / d);
  line(k, c, x, y, x + dx * (1 - a), y + dy * (1 - a), 0.044, z);
  k.rod(c, x + dx * (1 - a), y + dy * (1 - a), z, x + dx, y + dy, z, 0.107, true, true);
}
export function trace(k, c, x, y, w, fn, z = 0.06, r = 0.027, n = 68) {
  let prev = fn(0);
  repeat(n, (i) => {
    const x1 = x + (i * w) / n,
      next = fn((i + 1) / n);
    line(k, c, x1, y + prev, x1 + w / n, y + next, r, z);
    prev = next;
  });
}
export function meter(k, x, y, w, q, c = aqua) {
  k.box(steel, x, y, -0.15, w + 0.13, 0.372, 0.21);
  k.box(dark, x, y, -0.01, w + 0.036, 0.275, 0.134);
  if (q > 0) k.box(c, x - (w * (1 - q)) / 2, y, 0.086, w * q, 0.202, 0.083, true);
  repeat(9, (i) => k.box(dark, x + (w * (i - 4)) / 10, y, 0.157, 0.024, 0.219, 0.018, true));
}
export function dial(k, x, y, a, c = gold, r = 1) {
  k.mesh('disk', slate, x, y, -0.14, r, 0.26, r, false, PI / 2);
  k.ring(steel, x, y, -0.015, r);
  repeat(24, (i) => {
    const u = (i * tau) / 24,
      f = i % 3 ? 0.903 : 0.82;
    line(
      k,
      i % 3 ? steel : ice,
      x + r * f * sin(u),
      y + r * f * cos(u),
      x + r * 0.98 * sin(u),
      y + r * 0.98 * cos(u),
      0.017,
      0.03,
    );
  });
  arrow(k, c, x, y, r * 0.88 * sin(a), r * 0.88 * cos(a), 0.15);
  flare(k, c, x, y, 0.092, 0.19);
}
export function apparatus(title, label, hint, action, value, result, draw, steps = 20, initial = 0.5) {
  return {
    title,
    label,
    hint,
    action,
    value,
    result,
    steps,
    initial: round(initial * steps) / steps,
    anchor: (x) => [7 * x - 3.5, -1.63],
    draw(k, x, t) {
      k.box('#0c2134', 0, 0.3, -3.31, 17, 8, 0.22);
      repeat(11, (j) => k.box('#142e46', (j - 5) * 1.21, 0.2, -3.14, 1.17, 7, 0.1));
      both((s) => {
        k.box(steel, s * 5.08, 0.07, -2.23, 0.32, 5.48, 0.32);
        k.box(ice, s * 5.08, 0.45, -2, 0.066, 3.68, 0.081, true);
        k.glow(blue, s * 5.07, 0.17, -1.96, 3.08, 0.23);
      });
      draw(k, x, t);
      // Slot, vernier scale, and actual sliding control.
      k.box(slate, 0, -1.655, 0, 8.71, 0.74, 0.61);
      k.box(dark, 0, -1.625, 0.32, 7.28, 0.29, 0.07);
      k.box(steel, 0, -1.63, 0.363, 7, 0.091, 0.041, true);
      if (x > 0) k.box(aqua, -3.5 + 3.5 * x, -1.63, 0.402, 7 * x, 0.078, 0.033, true);
      const ticks = steps <= 24 ? steps : 20;
      repeat(ticks + 1, (i) =>
        k.box(ice, (7 * i) / ticks - 3.5, -1.89, 0.329, 0.021, i % 5 ? 0.083 : 0.156, 0.02, true),
      );
      both((s) => {
        k.ring(steel, s * 4, -1.64, 0.32, 0.147);
        line(k, ice, 4 * s - 0.068, -1.64, 4 * s + 0.068, -1.64, 0.019, 0.37);
      });
      line(k, ice, 4, -1.71, 4, -1.57, 0.019, 0.37);
      k.mesh('disk', brass, 7 * x - 3.5, -1.63, 0.457, 0.268, 0.23, 0.268, false, PI / 2);
      k.ring(gold, 7 * x - 3.5, -1.63, 0.598, 0.223, true);
      k.glow(gold, 7 * x - 3.5, -1.63, 0.658, 1, 0.38);
    },
  };
}
