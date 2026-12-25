// A theatre kit in local coordinates. A unit is the height of an object.
// Joint angles, the open book and the hand-off are driven by the lesson clock.
import { prop } from '../props.js';
export const mint = '#60e2c8',
  rose = '#fb7a65',
  wood = '#b96d44',
  oat = '#fff1cb',
  blue = '#609ae4',
  ink = '#19283e',
  gold = '#ffbc49',
  leaf = '#6ebf78';
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const pi = Math.PI;
export function actor(k, x, y, z, d, face, reach, mood = 0, shirt = blue, step = 0) {
  const skin = shirt === mint ? '#c8855c' : '#ffc696',
    hair = shirt === blue ? '#59322f' : '#40283a';
  const nod = 0.024 * Math.sin(7 * step),
    look = face * 0.038;
  const orb = (c, a, b, h, w, l = w, r = w) =>
    k.mesh('orb', c, x + a * d, y + b * d, z + h * d, w * d, l * d, r * d);
  const limb = (c, a, b, h, A, B, H, r) =>
    k.rod(c, x + a * d, y + b * d, z + h * d, x + A * d, y + B * d, z + H * d, r * d);
  for (const s of [-1, 1]) {
    const ankle = 0.076 * s + 0.078 * step * s;
    limb(ink, 0.062 * s, -0.18, 0, ankle, -0.405, 0.022 * s, 0.049);
    orb(oat, ankle + 0.019 * face, -0.426, 0.035 * s, 0.083, 0.044, 0.072);
    limb(shirt, 0.095 * s, 0.018, 0, 0.176 * s, -0.064 + 0.089 * reach, 0.021, 0.053);
    const raised = s === face ? reach : Math.max(0, mood * reach - 0.3);
    const a = s * (0.17 + 0.137 * raised),
      b = -0.174 + 0.305 * raised;
    limb(shirt, 0.176 * s, -0.064 + 0.089 * reach, 0.021, a, b, 0.089, 0.042);
    orb(skin, a, b, 0.095, 0.05);
    orb(skin, 0.163 * s, 0.235 + nod, 0, 0.042);
  }
  orb(shirt, 0, -0.073, 0, 0.157, 0.191, 0.125);
  orb(oat, 0, 0.05, 0.064, 0.078, 0.023, 0.061);
  for (const a of [-0.052, -0.122]) orb(oat, look, a, 0.122, 0.011);
  orb(skin, 0, 0.248 + nod, 0.001, 0.181, 0.189, 0.167);
  orb(hair, -look, 0.339 + nod, -0.043, 0.202, 0.138, 0.184);
  for (let j = -2; j <= 2; j++)
    orb(hair, 0.064 * j - look * 0.38, 0.389 - 0.018 * j * j + nod, 0.097, 0.072, 0.076, 0.066);
  for (const s of [-1, 1]) {
    orb(ink, look + s * 0.064, 0.25 + nod, 0.168, 0.016, 0.024, 0.013);
    orb(oat, look + s * 0.064 + 0.004, 0.259 + nod, 0.181, 0.005);
    orb('#fb9272', look * 0.6 + s * 0.093, 0.193 + nod, 0.135, 0.029, 0.014, 0.011);
    limb(ink, look, 0.169 + nod, 0.166, look + s * 0.038, 0.17 + nod + 0.018 * mood, 0.161, 0.006);
  }
}
export function object(k, name, x, y, z, d, t = 0, a = 0) {
  if (d < 0.002) return;
  const C = Math.cos(a),
    S = Math.sin(a),
    P = (u, v, w = 0) => [x + d * (u * C - v * S), y + d * (u * S + v * C), z + d * w];
  const box = (c, u, v, w, l, h, b, rz = 0, lit = false) =>
    k.box(c, ...P(u, v, w), d * l, d * h, d * b, lit, 0, 0, a + rz);
  const orb = (c, u, v, w, l, h = l, b = l) =>
    k.mesh('orb', c, ...P(u, v, w), l * d, h * d, b * d, false, 0, 0, a);
  const disk = (c, u, v, w, r, h) => k.mesh('disk', c, ...P(u, v, w), r * d, h * d, r * d, false, 0, 0, a);
  const bar = (c, u, v, U, V, r = 0.021, w = 0.02) => k.rod(c, ...P(u, v, w), ...P(U, V, w), r * d);
  const ring = (c, u, v, w, r) => k.ring(c, ...P(u, v, w), d * r);
  const shim = (c, u, v, w, l, h) => box(c, u, v, w, l, h, 0.025);
  const lines = (count, u, v, L, w) => {
    for (let j = 0; j < count; j++)
      shim(j === count - 1 ? rose : ink, u, v - 0.079 * j, w, j === count - 1 ? L * 0.68 : L, 0.019);
  };
  const sign = [-1, 1];
  switch (name) {
    case 'fish':
      orb(mint, 0, 0, 0, 0.36, 0.203, 0.115);
      orb(ink, 0.234, 0.066, 0.092, 0.024);
      for (const s of [-1, 1]) bar(blue, -0.27, 0, -0.463, 0.116 * s + 0.054 * Math.sin(12 * t), 0.078);
      break;
    case 'moon':
      orb(oat, 0, 0, 0, 0.342);
      for (const [u, v] of [
        [0.061, -0.13],
        [-0.15, 0.101],
        [0.121, 0.175],
      ])
        orb('#b8b4a8', u, v, 0.281, 0.064, 0.057, 0.026);
      break;
    case 'hat':
      disk(ink, 0, -0.112, 0, 0.492, 0.027);
      disk(ink, 0, 0.067, 0, 0.213, 0.356);
      for (const s of [-1, 1]) bar(ink, 0.21 * s, -0.11, 0.04 * s, -0.44, 0.009);
      break;
    case 'dish':
      disk(oat, 0, -0.137, 0, 0.421, 0.058);
      orb(oat, 0, -0.16, 0, 0.36, 0.098, 0.36);
      for (let i = -1; i <= 1; i++)
        orb([rose, leaf, gold][i + 1], i * 0.172, -0.037, 0.01, 0.108, 0.094, 0.098);
      break;
    case 'bread':
      for (const [c, w, z] of [
        [wood, 0.353, 0],
        [oat, 0.303, 0.062],
      ]) {
        box(c, 0, -0.057, z, w * 1.67, w * 1.75, 0.11);
        orb(c, 0, 0.169, z, w, w * 0.63, 0.067);
      }
      for (let j = 0; j < 5; j++) orb(gold, Math.sin(j * 7) * 0.152, -0.186 + j * 0.082, 0.123, 0.018);
      break;
    case 'person':
      actor(k, x, y, z, d, 1, t, 1, rose);
      break;
    case 'chair':
    case 'table': {
      const chair = name === 'chair';
      for (const i of sign)
        for (const j of sign)
          box(wood, i * (chair ? 0.235 : 0.398), -0.244, 0.17 * j, 0.063, 0.45, 0.06, 0.086 * i);
      box(chair ? mint : wood, 0, -0.012, 0, chair ? 0.61 : 0.96, 0.1, 0.52);
      if (chair) {
        for (const i of sign) box(wood, i * 0.22, 0.2, -0.16, 0.06, 0.46, 0.07);
        box(mint, 0, 0.31, -0.16, 0.62, 0.19, 0.07);
      }
      break;
    }
    case 'window':
    case 'door':
    case 'house':
      box(wood, 0, -0.06, 0, 0.72, 0.74, 0.36);
      box(name === 'door' ? '#7164ac' : oat, 0, -0.06, 0.19, 0.63, 0.69, 0.045);
      if (name === 'house') {
        for (const s of sign) box(rose, s * 0.21, 0.357, 0.02, 0.57, 0.125, 0.54, -s * 0.59);
        box(ink, 0.18, -0.234, 0.227, 0.178, 0.38, 0.04);
        box(blue, -0.13, 0.013, 0.229, 0.248, 0.23, 0.04);
        for (let j = 0; j < 2; j++) box(wood, -0.13, 0.014, 0.252, j ? 0.25 : 0.025, j ? 0.025 : 0.23, 0.03);
      } else if (name === 'window') {
        box(blue, 0, -0.057, 0.22, 0.59, 0.63, 0.03);
        for (let j = 0; j < 2; j++) box(oat, 0, -0.06, 0.245, j ? 0.62 : 0.044, j ? 0.044 : 0.66, 0.026);
      } else {
        box(ink, 0, -0.06, 0.22, 0.58, 0.65, 0.026);
        const angle = -1.48 * ease(t);
        k.box(
          mint,
          ...P(-0.29 + 0.29 * Math.cos(angle), -0.06, 0.252 - 0.29 * Math.sin(angle)),
          0.58 * d,
          0.65 * d,
          0.05 * d,
          false,
          0,
          angle,
          a,
        );
        orb(gold, -0.29 + 0.48 * Math.cos(angle), -0.09, 0.29 - 0.48 * Math.sin(angle), 0.041);
      }
      break;
    case 'heart':
    case 'star':
    case 'puzzle':
    case 'mask':
      if (name === 'heart') {
        for (let j = 0; j < 17; j++) {
          const b = (pi * 2 * j) / 17;
          orb(
            rose,
            0.283 * Math.sin(b) ** 3,
            0.023 * (13 * Math.cos(b) - 5 * Math.cos(2 * b) - 2 * Math.cos(3 * b) - Math.cos(4 * b)),
            0,
            0.095,
          );
        }
        orb(rose, 0, 0.002, 0, 0.285, 0.222, 0.166);
      } else if (name === 'puzzle') {
        for (const i of sign) {
          const h = i * (0.158 + 0.122 * (1 - t));
          box(i === 1 ? gold : mint, h, 0, 0, 0.3, 0.52, 0.16);
          orb(i === 1 ? mint : gold, h, i * 0.272, 0, 0.095);
        }
        orb(mint, -0.122 * (1 - t), 0, 0.04, 0.093);
      } else if (name === 'mask') {
        orb(oat, 0, 0, 0, 0.405, 0.245, 0.124);
        for (const i of sign) orb(ink, i * 0.17, 0.047, 0.119, 0.093, 0.046, 0.033);
        bar(rose, -0.082, -0.095, 0.082, -0.095, 0.018, 0.122);
      } else
        for (let j = 0; j < 5; j++) {
          const b = (2 * pi * j) / 5;
          box(gold, -0.135 * Math.sin(b), 0.135 * Math.cos(b), 0, 0.16, 0.48, 0.11, b);
        }
      break;
    case 'phone':
    case 'screen':
    case 'file':
    case 'notebook':
    case 'card':
    case 'calendar':
    case 'ticket':
    case 'speech': {
      const slim = name === 'phone',
        wide = ['screen', 'card', 'speech', 'ticket'].includes(name);
      const w = slim ? 0.425 : wide ? 0.882 : 0.603,
        h = wide ? 0.533 : 0.81;
      box(slim || name === 'screen' ? ink : blue, 0, 0, 0, w, h, 0.084);
      box(slim ? '#21486a' : oat, 0, 0, 0.05, w - 0.04, h - 0.056, 0.03);
      if (slim) {
        box(ink, 0, 0.34, 0.081, 0.135, 0.03, 0.014);
        for (let j = 0; j < 3; j++)
          if (j <= Math.floor(2.99 * t)) {
            shim(j % 2 ? mint : oat, (j % 2 ? 1 : -1) * 0.044, 0.17 - 0.155 * j, 0.085, 0.237, 0.106);
            shim(ink, (j % 2 ? 1 : -1) * 0.044, 0.17 - 0.155 * j, 0.105, 0.161, 0.013);
          }
        orb(oat, 0, -0.341, 0.09, 0.023);
      } else if (name === 'calendar') {
        shim(rose, 0, 0.234, 0.082, 0.56, 0.16);
        for (let j = 0; j < 12; j++)
          shim(ink, (j % 4) * 0.123 - 0.184, 0.07 - 0.133 * Math.floor(j / 4), 0.085, 0.051, 0.055);
        ring(rose, 0.062, -0.063, 0.108, 0.069);
      } else {
        shim(name === 'speech' ? blue : rose, -w * 0.185, h * 0.279, 0.076, w * 0.355, 0.049);
        lines(wide ? 3 : 5, 0, h * 0.071, w * 0.65, 0.083);
        if (name === 'notebook') for (let j = 0; j < 7; j++) ring(ink, -0.29, 0.32 - 0.106 * j, 0.072, 0.036);
        if (name === 'speech') box(oat, -0.27, -0.243, 0.024, 0.138, 0.14, 0.05, 0.75);
        if (name === 'ticket') for (const i of sign) orb(ink, i * 0.43, 0, 0.005, 0.081);
        if (name === 'screen') box(ink, 0, -0.32, 0, 0.235, 0.13, 0.09);
      }
      break;
    }
    case 'envelope':
      box(oat, 0, 0, 0, 0.834, 0.54, 0.096);
      for (const i of sign) bar(wood, i * 0.417, 0.27, 0, -0.035, 0.017, 0.07);
      orb(rose, 0, -0.035, 0.105, 0.076, 0.076, 0.022);
      break;
    case 'book':
      for (const i of sign) {
        const angle = i * (0.16 + 0.72 * (1 - t));
        for (const [j, c] of [rose, oat].entries())
          k.box(
            c,
            ...P(i * 0.211 * Math.cos(angle), 0, 0.211 * Math.sin(Math.abs(angle)) + 0.048 * j),
            d * (0.442 - 0.034 * j),
            d * (0.62 - 0.048 * j),
            d * (0.04 + 0.024 * j),
            false,
            0,
            -angle,
            a,
          );
        for (let j = 0; j < 5; j++)
          k.box(
            ink,
            ...P(i * 0.21 * Math.cos(angle), 0.15 - j * 0.079, 0.21 * Math.sin(Math.abs(angle)) + 0.091),
            0.23 * d,
            0.012 * d,
            0.015 * d,
            false,
            0,
            -angle,
            a,
          );
      }
      break;
    case 'pencil':
    case 'microphone':
      bar(name === 'pencil' ? gold : ink, -0.224, -0.33, 0.183, 0.237, 0.072);
      if (name === 'microphone') {
        orb(ink, 0.2, 0.26, 0.02, 0.166);
        ring(mint, 0.2, 0.26, 0.116, 0.111);
      } else {
        bar(wood, 0.172, 0.23, 0.24, 0.33, 0.047);
        bar(ink, 0.24, 0.33, 0.27, 0.38, 0.021);
        bar(rose, -0.236, -0.34, -0.18, -0.268, 0.074);
      }
      break;
    case 'cup':
      ring(oat, 0.262, 0, 0, 0.152);
      disk(oat, 0, 0, 0, 0.26, 0.46);
      disk(wood, 0, 0.24, 0, 0.221, 0.019);
      for (let i = 0; i < 3; i++)
        orb(
          '#c7e9f9',
          i * 0.119 - 0.11 + 0.017 * Math.cos(t * 8 + i),
          0.319 + 0.086 * Math.sin(t * 5 + i),
          0,
          0.024,
          0.079,
          0.037,
        );
      break;
    case 'key':
      ring(gold, -0.23, 0.12, 0, 0.137);
      bar(gold, -0.124, 0.053, 0.365, -0.22, 0.04);
      for (let j = 0; j < 2; j++)
        bar(gold, 0.205 + j * 0.123, -0.14 - j * 0.063, 0.15 + j * 0.123, -0.234 - j * 0.063, 0.036);
      break;
    case 'gift':
    case 'bag':
    case 'box':
      box(name === 'gift' ? rose : wood, 0, -0.064, 0, 0.686, 0.552, 0.474);
      if (name === 'bag') ring(ink, 0, 0.22, 0, 0.17);
      else box(gold, 0, 0.184 + 0.121 * t, 0, 0.764, 0.11, 0.54);
      if (name === 'gift') {
        for (const i of sign) ring(gold, i * 0.104, 0.303 + 0.121 * t, 0.032, 0.098);
        box(gold, 0, -0.073, 0.25, 0.131, 0.55, 0.015);
      }
      break;
    case 'flag':
      bar(oat, -0.208, -0.45, -0.208, 0.446, 0.022);
      for (let j = 0; j < 9; j++)
        box(
          rose,
          -0.168 + j * 0.071,
          0.248 + 0.034 * Math.sin(t * 7 + j * 0.57),
          0.07 * Math.sin(t * 5 - j * 0.55),
          0.077,
          0.313,
          0.026,
        );
      break;
    case 'umbrella':
    case 'rain':
      if (name === 'umbrella') {
        for (let j = 0; j < 8; j++)
          k.mesh(
            'canopy',
            j % 2 ? rose : gold,
            ...P(0, 0.039),
            0.456 * d,
            0.34 * d,
            0.456 * d,
            false,
            0,
            (j * pi) / 4,
            a,
          );
        bar(oat, 0, 0.039, 0, -0.359);
        bar(oat, -0.12, -0.341, 0, -0.359);
      } else
        for (let j = 0; j < 22; j++) {
          const h = 0.34 - ((t * 2 + j * 0.713) % 1);
          bar(blue, (j % 6) * 0.14 - 0.26, h + 0.15, (j % 6) * 0.14 - 0.298, h + 0.043, 0.012);
        }
      break;
    case 'bridge':
    case 'boat':
      if (name === 'boat') {
        box(rose, 0, -0.19, 0, 0.81, 0.152, 0.365);
        bar(wood, 0, -0.116, 0, 0.42);
        k.surface(
          [
            [0.024, 0.419],
            [0.024, -0.104],
            [0.349, -0.104],
          ].map(([u, w]) => P(u, w).slice(0, 2)),
          z,
          0.061 * d,
          oat,
        );
      } else {
        box(wood, 0, -0.068, 0, 0.98, 0.104, 0.272);
        for (const i of sign) box(oat, 0.348 * i, -0.196, 0, 0.093, 0.424, 0.253);
        for (let j = 0; j < 9; j++)
          bar(mint, -0.4 + j * 0.1, -0.048, -0.4 + j * 0.1, 0.19 + 0.13 * Math.cos((j * pi) / 4));
      }
      break;
    case 'pear':
      orb(gold, 0, -0.107, 0, 0.274, 0.287, 0.256);
      orb(gold, 0, 0.112, 0, 0.17, 0.227, 0.17);
      bar(wood, 0, 0.277, 0.063, 0.429);
      orb(leaf, 0.127, 0.325, 0, 0.124, 0.05, 0.051);
      break;
    case 'plane':
      orb(oat, 0, 0, 0, 0.489, 0.117, 0.117);
      box(blue, -0.28, 0.118, 0, 0.155, 0.191, 0.036, 0.31);
      box(rose, -0.06, -0.01, 0, 0.174, 0.076, 0.91, -0.17);
      for (let j = -2; j <= 3; j++) orb(ink, j * 0.09, 0.031, 0.097, 0.029);
      break;
    case 'kettle':
      orb(mint, 0, 0, 0, 0.284, 0.261, 0.276);
      disk(ink, 0, 0.24, 0, 0.154, 0.042);
      orb(wood, 0, 0.311, 0, 0.06);
      ring(wood, -0.237, 0.048, 0, 0.187);
      bar(mint, 0.162, -0.05, 0.421, 0.189, 0.074);
      break;
    case 'map':
      for (let j = -1; j <= 1; j++) box(oat, j * 0.278, 0, 0, 0.29, 0.611, 0.042, 0.082 * j);
      for (let j = 0; j < 9; j++) orb(mint, -0.34 + 0.087 * j, 0.16 * Math.sin(j), 0.06, 0.027);
      orb(rose, 0.34, 0.166, 0.064, 0.066);
      break;
    case 'bus':
      box(gold, 0, 0.011, 0, 0.908, 0.524, 0.444);
      for (let j = -2; j <= 2; j++) shim(blue, j * 0.168, 0.084, 0.23, 0.135, 0.18);
      for (const i of sign) {
        orb(ink, i * 0.286, -0.24, 0.186, 0.109);
        orb(oat, i * 0.286, -0.24, 0.28, 0.048);
      }
      break;
    case 'hand':
      orb('#ffb984', 0, -0.09, 0, 0.209, 0.23, 0.1);
      for (let j = 0; j < 4; j++)
        bar('#ffb984', -0.15 + j * 0.1, 0, -0.19 + j * 0.121, 0.264 + 0.11 * Math.sin(j), 0.052);
      bar('#ffb984', -0.12, -0.153, -0.33, 0.026, 0.07);
      break;
    case 'headset':
      for (let j = 0; j < 16; j++)
        bar(
          ink,
          0.313 * Math.cos((j * pi) / 16),
          0.326 * Math.sin((j * pi) / 16),
          0.313 * Math.cos(((j + 1) * pi) / 16),
          0.326 * Math.sin(((j + 1) * pi) / 16),
          0.041,
        );
      for (const i of sign) {
        orb(blue, i * 0.34, -0.062, 0, 0.117, 0.191, 0.173);
        orb(ink, i * 0.298, -0.06, 0.093, 0.087, 0.142, 0.141);
      }
      break;
    case 'eye':
    case 'mirror':
      orb(oat, 0, 0, 0, 0.448, 0.29, 0.23);
      if (name === 'eye') {
        orb(mint, 0.127 * (2 * t - 1), 0, 0.22, 0.179, 0.179, 0.05);
        orb(ink, 0.127 * (2 * t - 1), 0, 0.27, 0.093);
        orb(oat, 0.127 * (2 * t - 1) - 0.04, 0.053, 0.346, 0.034);
      } else {
        orb(blue, 0, 0, 0.049, 0.422, 0.259, 0.221);
        for (let j = 0; j < 2; j++)
          bar(oat, -0.21 + 0.091 * j, -0.098, -0.091 + j * 0.094, 0.116, 0.015, 0.27);
      }
      break;
    case 'cat':
    case 'chicken': {
      const cat = name === 'cat',
        color = cat ? gold : oat;
      orb(color, 0, -0.137, 0, 0.22, 0.234, 0.21);
      orb(color, 0, 0.142, 0.035, 0.267, 0.213, 0.245);
      for (const i of sign) {
        if (cat)
          k.mesh(
            'cone',
            gold,
            ...P(0.155 * i, 0.353),
            0.103 * d,
            0.23 * d,
            0.083 * d,
            false,
            0,
            0,
            -0.19 * i,
          );
        else orb(rose, 0.069 * i, 0.344, 0, 0.073, 0.104, 0.046);
        orb(ink, 0.1 * i, 0.168, 0.26, 0.027);
        orb(cat ? oat : gold, i * 0.108, -0.37, 0.07, 0.078, 0.04, 0.099);
        if (cat) for (let j = 0; j < 3; j++) bar(oat, 0.122 * i, 0.094, 0.302 * i, 0.05 * j, 0.009, 0.25);
      }
      orb(cat ? rose : gold, 0, 0.091, 0.287, cat ? 0.039 : 0.091, 0.035, 0.053);
      if (cat) bar(gold, 0.14, -0.212, 0.411, 0.082, 0.056);
      break;
    }
    case 'brain':
      for (const i of sign)
        for (let j = 0; j < 9; j++)
          orb(
            i < 0 ? '#fa977d' : '#de94c5',
            i * (0.18 + 0.085 * Math.cos(j * 2.4)),
            Math.sin(j * 3.24 + 0.99) * 0.215,
            0.085 * Math.sin(j * 2.4),
            0.15,
          );
      break;
    case 'snow':
      for (let j = 0; j < 6; j++) {
        const b = (j * pi) / 3,
          U = Math.cos(b),
          V = Math.sin(b);
        bar(oat, 0, 0, 0.423 * U, 0.423 * V);
        for (const i of sign)
          bar(mint, 0.211 * U, 0.211 * V, 0.31 * U + 0.087 * i * V, 0.31 * V - 0.087 * i * U);
      }
      break;
    case 'shovel':
      bar(wood, 0, -0.31, 0, 0.315, 0.036);
      ring(gold, 0, 0.343, 0, 0.093);
      box(blue, 0, -0.256, 0, 0.321, 0.229, 0.051);
      orb(blue, 0, -0.36, 0, 0.161, 0.076, 0.036);
      break;
    case 'pill':
    case 'bottle':
      if (name === 'pill') {
        bar(oat, -0.197, -0.19, 0, 0, 0.129);
        bar(rose, 0, 0, 0.197, 0.19, 0.129);
        for (const i of sign) orb(i === 1 ? rose : oat, 0.197 * i, 0.19 * i, 0.02, 0.129);
      } else {
        disk(mint, 0, -0.056, 0, 0.186, 0.59);
        orb(mint, 0, 0.204, 0, 0.186, 0.12, 0.188);
        disk(ink, 0, 0.34, 0, 0.094, 0.129);
        disk(oat, 0, -0.067, 0, 0.19, 0.224);
      }
      break;
    default:
      if (!prop(k, name, x, y, z, d, a)) throw new Error('Unknown theatre object ' + name);
  }
}
