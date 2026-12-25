// The dock stays put. A ticket cannot take a traveller across when the
// crossing closes. The timing in the flat player still drives the crossing.
import { prop } from './props.js';
export function crossing(k, t) {
  const waves = Math.min(1, Math.max(0, t * 3 - 1));
  const gate = Math.min(1, Math.max(0, t * 3 - 2));
  for (let lane = 0; lane < 4; lane++) {
    let last;
    for (let j = 0; j <= 42; j++) {
      const x = -0.45 + j * 0.128;
      const y = -1.1 - 0.15 * lane + (0.08 + 0.26 * waves) * Math.sin(x * 4.1 - t * 15 + lane * 0.8);
      if (last) k.rod(lane % 2 ? '#80eddc' : '#52acdc', ...last, x, y, lane * 0.25, 0.048, true);
      last = [x, y, lane * 0.25];
    }
  }
  for (let i = 0; i < 12; i++) k.box('#ac7858', -4.56 + 0.36 * i, -1.05, 0.2, 0.345, 0.22, 1.8);
  for (let i = 0; i < 3; i++)
    prop(k, 'person', -3.97 + i * 0.96 + Math.min(1, 3 * t) * 0.52, -0.26, 0.02, 1.54, 0);
  if (t > 0.12) prop(k, 'ticket', -1.04, 0.36, 0.7, Math.min(1, (t - 0.12) * 6) * 1.16, -0.12);
  const bob = Math.sin(16 * t);
  const bx = 2.45,
    by = 0.04 + 0.28 * waves * bob;
  const roll = 0.27 * waves * bob;
  const point = (x, y) => [
    bx + x * Math.cos(roll) - y * Math.sin(roll),
    by + y * Math.cos(roll) + x * Math.sin(roll),
  ];
  k.box('#ffb361', ...point(0, -0.72), 0, 2.25, 0.46, 0.83, false, 0, 0, roll);
  k.rod('#d1e8ed', ...point(0, -0.5), 0, ...point(0, 1.43), 0, 0.045);
  k.surface(
    [
      [0.04, -0.36],
      [1.08, -0.36],
      [0.04, 1.4],
    ].map((a) => point(...a)),
    0,
    0.12,
    '#7bf4de',
  );
  k.surface(
    [
      [-0.12, -0.36],
      [-0.84, -0.36],
      [-0.12, 0.94],
    ].map((a) => point(...a)),
    0,
    0.12,
    '#ff8b77',
  );
  if (waves > 0)
    for (let j = 0; j < 24; j++) {
      const x = 0.14 + (j % 8) * 0.57,
        y = 2.2 - ((t * 6 + j * 0.45) % 1.25);
      k.rod('#8dceff', x, y, -0.45, x - 0.18 * waves, y - 0.35 * waves, -0.45, 0.024, true);
    }
  if (gate) {
    k.rod('#ff7765', -0.36, -1, 0.82, -0.36, -1 + 2.24 * gate, 0.82, 0.075);
    k.box('#f75b43', -0.36, -1 + 2.24 * gate, 0.82, 1.8, 0.57, 0.17);
    k.text('운항 중단', -0.36, -1 + 2.24 * gate, 0.98, 0.35, '#ffffff');
  }
}
