const mint = '#5fefcf',
  amber = '#ffb962',
  red = '#ff7257',
  blue = '#68b2ed',
  ink = '#213a52',
  paper = '#f6ebca',
  green = '#64ca93';
export function prop(k, name, x, y, z, d, a) {
  if (!d) return false;
  const P = (u, v, w = 0) => [
    x + d * (u * Math.cos(a) - v * Math.sin(a)),
    y + d * (u * Math.sin(a) + v * Math.cos(a)),
    z + w * d,
  ];
  const box = (c, u, v, w, l, h, b) => k.box(c, ...P(u, v, w), l * d, h * d, b * d, false, 0, 0, a);
  const ball = (c, u, v, w, r) => k.ball(c, ...P(u, v, w), d * r);
  const bar = (c, u, v, U, V, w = 0, r = 0.035) => k.rod(c, ...P(u, v, w), ...P(U, V, w), d * r);
  const ring = (c, u, v, w, r) => k.ring(c, ...P(u, v, w), d * r);
  switch (name) {
    case 'person':
      ball(amber, 0, 0.31, 0, 0.12);
      bar(blue, 0, 0.1, 0, -0.1, 0, 0.13);
      for (const s of [-1, 1]) {
        bar(blue, 0.07 * s, 0.11, 0.23 * s, -0.06);
        bar(ink, 0.065 * s, -0.11, 0.14 * s, -0.39, 0, 0.054);
        box(mint, 0.15 * s, -0.4, 0.02, 0.16, 0.065, 0.18);
      }
      break;
    case 'car':
    case 'train':
    case 'bicycle':
      for (const s of [-1, 1]) {
        ring(paper, s * 0.285, -0.19, 0.12, 0.114);
        ball(ink, s * 0.285, -0.19, 0.12, 0.09);
        bar(amber, s * 0.285, -0.19, 0, 0);
      }
      if (name === 'bicycle') {
        bar(blue, 0, 0, 0.21, 0.21);
        bar(blue, 0.21, 0.21, 0.285, -0.19);
        bar(amber, -0.2, 0.13, 0, 0);
        break;
      }
      box(name === 'car' ? red : mint, 0, -0.046, 0, 0.86, 0.24, 0.31);
      box(blue, 0, 0.142, 0, 0.55, 0.21, 0.28);
      box(amber, 0.407, -0.013, 0.15, 0.09, 0.08, 0.048);
      break;
    case 'clock':
    case 'wheel':
    case 'gear':
    case 'compass':
      ring(mint, 0, 0, 0, 0.39);
      ball(amber, 0, 0, 0.03, 0.06);
      for (let j = 0; j < 12; j++) {
        const b = (j * Math.PI) / 6,
          r = name === 'wheel' ? 0 : 0.3;
        bar(paper, r * Math.cos(b), r * Math.sin(b), 0.43 * Math.cos(b), 0.43 * Math.sin(b), 0, 0.018);
      }
      bar(amber, 0, 0, 0.15, 0.27);
      bar(red, 0, 0, -0.21, 0.06);
      break;
    case 'screen':
    case 'monitor':
    case 'camera':
    case 'detector':
    case 'speaker':
      box(ink, 0, 0.02, 0, 0.84, 0.56, 0.22);
      box(blue, 0, 0.02, 0.12, 0.72, 0.43, 0.045);
      if (['camera', 'speaker', 'detector'].includes(name)) {
        ring(amber, 0, 0.02, 0.16, 0.18);
        ball(ink, 0, 0.02, 0.16, 0.144);
      } else {
        bar(ink, 0, -0.17, 0, -0.38);
        box(paper, 0, -0.38, 0, 0.47, 0.04, 0.28);
      }
      break;
    case 'atom':
      ball(amber, 0, 0, 0, 0.106);
      for (let i = 0; i < 3; i++)
        k.mesh('ring', mint, x, y, z, 0.42 * d, 0.42 * d, 0.42 * d, true, 0.98, 0, a + (i * Math.PI) / 3);
      break;
    case 'bulb':
    case 'ball':
    case 'coin':
    case 'apple':
    case 'seed':
      ball(name === 'apple' ? red : name === 'ball' ? mint : amber, 0, 0.03, 0, 0.31);
      if (name === 'bulb') {
        box(ink, 0, -0.3, 0, 0.22, 0.2, 0.2);
        k.glow(amber, x, y, z + d * 0.27, d * 1.35);
      }
      if (name === 'apple') bar(green, 0, 0.28, 0.14, 0.45);
      if (name === 'coin') ring(paper, 0, 0.03, 0.13, 0.29);
      break;
    case 'tree':
    case 'plant':
      bar(amber, 0, -0.4, 0, 0.2);
      ball(green, 0, 0.16, 0, 0.24);
      ball(mint, -0.16, 0.06, 0, 0.14);
      ball(green, 0.18, 0.1, 0, 0.14);
      if (name === 'plant') box(red, 0, -0.28, 0, 0.35, 0.25, 0.27);
      break;
    case 'file':
    case 'notebook':
    case 'ticket':
    case 'book':
    case 'card':
    case 'envelope':
      box(blue, 0, 0, 0, 0.72, 0.57, 0.12);
      box(paper, 0, 0, 0.066, 0.66, 0.52, 0.028);
      for (let j = 0; j < 3; j++) box(ink, -0.01, 0.13 - j * 0.12, 0.088, 0.44, 0.028, 0.02);
      break;
    default:
      return false;
  }
  return true;
}
