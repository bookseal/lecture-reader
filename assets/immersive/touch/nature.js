import { settings } from '../plays/nature.js';
import {
  object,
  actor,
  ease,
  clamp,
  rose,
  ink,
  mint,
  leaf,
  blue,
  wood,
  gold,
  oat,
} from '../plays/objects.js';
import { life, cellWorld } from './natureLife.js';
import { earth, earthWorld } from './natureEarth.js';

const sea = '#347bc8',
  ice = '#c4ebff',
  stone = '#8496b1',
  plum = '#ad96ef',
  peach = '#f6aaa9',
  grass = '#58af89';
const colors = [mint, gold, rose, blue, plum];
const many = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
const both = (fn) => {
  fn(-1);
  fn(1);
};
const pos = (x) => 6.8 * x - 3.4;
// Coordinates of the handle are shared with the DOM hit target.
const anchor = (x) => [pos(x), -1.61];
function stage(k, x, t, life) {
  const { box, mesh, rod, ring, ball, glow } = k;
  const brick = (c, X, Y, w, h, d = 0.56, z = 0, a = 0) => box(c, X, Y, z, w, h, d, false, 0, 0, a);
  const oval = (c, X, Y, w, h = w, z = 0, d = w * 0.65, a = 0) =>
    mesh('orb', c, X, Y, z, w, h, d, false, 0, 0, a);
  const line = (c, X, Y, U, V, r = 0.046, z = 0.32) => rod(c, X, Y, z, U, V, z, r);
  const label = (text, X, Y, size = 0.35, c = oat, z = 1.08) => k.text(text, X, Y, z, size, c, 4.15);
  const prop = (name, X, Y, size, z = 0, a = 0) => object(k, name, X, Y, z, size, t, a);
  const kid = (X, Y, size = 1.8, face = 1, color = blue, reach = t) =>
    actor(k, X, Y, 0, size, face, reach, 0.83, color, 0.38 * Math.sin(t * 13));
  const pin = (X, Y, r = 0.33, c = gold) => {
    ring(c, X, Y, 0.79, r, true);
    glow(c, X, Y, 0.74, r * 2.9, 0.32);
  };
  const color = life ? plum : mint;
  brick(life ? '#192043' : '#102f42', 0, 0, 26, 13, 0.5, -5);
  // Deep recesses keep the control scale separate from the specimen.
  both((s) => {
    brick('#264362', 5.32 * s, 0, 0.39, 6, 0.41, -2.4);
    brick(color, 5.32 * s, 0, 0.053, 5.9, 0.06, -2.14);
    many(5, (j) => brick('#52728a', s * 4.98, j * 0.63 - 0.85, 0.15, 0.061, 0.04, -2.4));
  });
  brick('#304964', 0, -1.78, 10.23, 0.815, 1.49);
  brick(ink, 0, -1.59, 8.08, 0.312, 0.27, 0.713);
  line('#507690', -3.56, -1.6, 3.56, -1.6, 0.048, 0.876);
  line(color, -3.56, -1.6, pos(x), -1.6, 0.056, 0.883);
  many(21, (j) =>
    brick(j % 5 ? '#82a2bd' : oat, pos(j / 20), -1.963, 0.023, j % 5 ? 0.09 : 0.2, 0.055, 0.776),
  );
  brick(color, pos(x), -1.605, 0.69, 0.35, 0.173, 0.952);
  both((s) => line(ink, pos(x) + s * 0.084, -1.703, pos(x) + s * 0.084, -1.506, 0.024, 1.055));
  glow(color, pos(x), -1.6, 1.01, 1.42, 0.23);
  return {
    brick,
    oval,
    line,
    label,
    prop,
    kid,
    pin,
    many,
    both,
    colors,
    sea,
    ice,
    stone,
    plum,
    peach,
    grass,
  };
}
export function nature(v) {
  if (v.lab || !v.ordinal) return;
  const bio = v.episode === 11,
    n = v.ordinal,
    example = v.el.dataset.kind === 'example';
  const row = (bio ? life : earth)[n - 1][example ? 0 : 1];
  const [title, label, options, action, results, steps = 2] = row;
  const names = typeof options === 'string' ? options.split('|') : [];
  const namesAt = (x) => names[Math.round(x * 2)];
  const outcomes = typeof results === 'string' ? results.split('|') : null;
  const value = (x) => (typeof options === 'function' ? options(x) : namesAt(x));
  return {
    title,
    label,
    action,
    steps,
    anchor,
    initial: 0,
    hint: settings[v.episode][n - 1][example ? 0 : 1],
    value,
    result: (x) => (outcomes ? outcomes[Math.round(2 * x)] : results(x)),
    presets: [0, 0.5, 1].map((x) => [x, value(x)]),
    draw(k, x, t) {
      const data = {
        n,
        e: example,
        x,
        t,
        s: ease(t),
        i: Math.round(2 * x),
        pick: value(x),
        ...stage(k, x, t, bio),
      };
      (bio ? cellWorld : earthWorld)(k, data);
    },
  };
}
