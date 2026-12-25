const steel = '#425c76',
  shell = '#192e46',
  dark = '#0c192d',
  white = '#dfeef8',
  gold = '#ffb253';
export const accents = [
  '',
  '#54f8ea',
  '#90c3ff',
  '#ffc895',
  '#93dcff',
  '#d6acff',
  '#ffca78',
  '#9cf1d5',
  '#8bddff',
  '#9beeae',
  '#71d8ff',
  '#ffb3b1',
  '#79ffce',
  '',
  '#b4bcff',
];
// Observatory with a recessed rail, optical rulers and rack-mounted instruments.
export function room(k, v) {
  const { box, mesh, ball, rod, ring, glow } = k,
    { floor: f, accent: a, episode: ep } = v;
  const y = -f;
  const place = v.book ? locationFor(v) : v.place;
  const town = ['street', 'station', 'night'].includes(place);
  const natural = ['garden', 'field'].includes(place);
  const library =
    ['library', 'cafe', 'kitchen', 'classroom', 'office'].includes(place) ||
    (!place && [3, 4, 6, 7, 8].includes(ep));
  const bio = [5, 9, 11].includes(ep),
    logic = [2, 12, 14].includes(ep);
  box(shell, 0, y - 0.15, 0, 11.6, 0.23, 3.65);
  box(dark, 0, y - 0.03, 0, 11.36, 0.06, 3.45);
  for (const side of [-1, 1]) {
    box(steel, 0, y, side * 1.65, 11.35, 0.065, 0.09);
    box(a, 0, y - 0.065, side * 1.79, 10.9, 0.035, 0.04, true);
    for (let i = 0; i <= 40; i++)
      box(
        i % 5 ? steel : a,
        (i - 20) * 0.27,
        y + 0.01,
        side * 1.39,
        0.017,
        0.023,
        i % 5 ? 0.1 : 0.24,
        i % 5 === 0,
      );
    if (town || natural || library) continue;
    // Structural ribs recede from the viewer into the observation bay.
    for (let i = 0; i < 6; i++) {
      const x = side * 6.38,
        z = 1.5 - 2.7 * i;
      box(shell, x, y + 3, z, 0.42, 6.2, 0.52);
      box(steel, x - side * 0.22, y + 3, z, 0.08, 5.7, 0.38);
      box(a, x - side * 0.28, y + 3, z, 0.034, 3.52, 0.065, true);
      box(dark, x, y + 1.1, z, 0.78, 2.45, 0.9);
      for (let j = 0; j < 8; j++) box(steel, x - side * 0.42, y + 0.4 + j * 0.17, z, 0.04, 0.07, 0.62);
      box(a, x, y + 2.4, z, 0.67, 0.04, 0.72, true);
      rod(steel, x, 3, z, x - side * 1.9, 4.8, z, 0.19);
      rod(a, x, 2.95, z, x - side * 1.9, 4.75, z, 0.042, true);
      box(steel, 0, 4.88, z, 10, 0.19, 0.24);
      box(white, 0, 4.75, z, 5, 0.05, 0.15, true);
    }
    for (const z of [-2.7, -6.3, -9.6]) {
      const x = side * 5.6;
      box(shell, x, y + 0.42, z, 1.5, 0.92, 2.52);
      box(steel, x, y + 0.95, z, 1.6, 0.16, 2.54);
      for (let j = 0; j < 4; j++) {
        const r = x - 0.51 + j * 0.34;
        if (bio) {
          mesh('disk', '#317b87', r, y + 1.62, z, 0.14, 1.18, 0.14);
          ring(a, r, y + 2.22, z, 0.14, true, Math.PI / 2);
          ball(a, r, y + 1.36 + j * 0.16, z + 0.13, 0.057, true);
        } else {
          box(dark, r, y + 1.4, z, 0.31, 0.76, 1.32);
          for (let n = 0; n < 4; n++)
            box(n === j ? gold : steel, r, y + 1.17 + 0.135 * n, z + 0.67, 0.21, 0.045, 0.03, n === j);
        }
      }
    }
  }
  // Far window. Stars use fixed positions so pausing a lesson also freezes the view.
  if (town || natural || library) {
    backdrop(k, v, town, natural);
    return;
  }
  for (let i = 0; i < 96; i++) {
    const x = Math.sin(i * 99.12) * 12,
      z = -11 - (i % 7);
    ball(i % 3 ? '#6b869f' : '#bad8eb', x, Math.cos(i * 7.45) * 6, z, i % 9 ? 0.014 : 0.034, true);
  }
  if (ep === 10 || v.launch) {
    const x = ep === 10 ? 4 : 5.4;
    ball('#386a99', x, 2.96, -12, 2.5);
    ring('#85dfff', x, 2.96, -12, 2.42, true);
    ring('#adc3df', x, 2.96, -12, 3.35, false, 1.35, 0.38);
    glow('#519cfd', x, 2.96, -12, 10, 0.42);
  }

  if (logic) {
    // Copper traces running from racks to the processor sockets.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const x = side * (1.76 + 0.33 * j);
        const z = -1.45 + 0.14 * j;
        box('#976237', x, y + 0.009, z, 0.032, 0.014, 1.6);
        rod('#976237', x, y + 0.016, z + 0.8, x - side * 0.49, y + 0.016, z + 1.29, 0.018);
        mesh('disk', j % 3 ? a : gold, x - side * 0.49, y + 0.017, z + 1.29, 0.05, 0.02, 0.05, true);
      }
      for (let j = 0; j < 6; j++) {
        let z = -3 - j * 1.75;
        box(dark, side * 5.82, 0.82, z, 1.52, 5.8, 1.65);
        for (let m = 0; m < 9; m++) {
          box(steel, side * 5.04, 0.13 + m * 0.38, z, 0.1, 0.23, 1.48);
          box(m % 4 ? a : gold, side * 4.98, 0.13 + m * 0.38, z, 0.1, 0.05, 0.76, true);
        }
      }
    }
  } else if (bio) {
    for (const side of [-1, 1]) {
      let previous = [];
      for (let j = 0; j <= 26; j++) {
        const t = j * 0.4,
          y = -2 + j * 0.22;
        const joints = [-1, 1].map((sign) => [
          side * 6.35 + sign * Math.cos(t) * 0.74,
          y,
          -6 + sign * Math.sin(t) * 0.74,
        ]);
        rod('#254969', ...joints[0], ...joints[1], 0.054);
        joints.forEach((pt, i) => {
          if (j) rod(i ? '#4e7196' : '#32777a', ...previous[i], ...pt, 0.086);
          if (j % 2 === 0) ball(i ? '#8be1da' : '#c49aec', ...pt, 0.115);
        });
        previous = joints;
      }
    }
  }
}
// Build physical sets behind the demonstration using the location in the lesson.
function backdrop(k, v, town, natural) {
  const { mesh, ball, box, rod, glow } = k;
  const y = -v.floor;
  if (natural || town) {
    const sun = natural ? '#ffe2a9' : '#ffd2a6';
    ball(sun, -6.4, 3.35, -12, 1.09, true);
    glow(sun, -6.4, 3.35, -11.8, 8, 0.49);
    for (let j = -12; j <= 12; j++) {
      const h = 2 + 1.57 * Math.sin(j * 19.5) + Math.abs(j) * 0.21,
        x = j * 0.94;
      if (natural) {
        mesh('cone', j % 2 ? '#1e4954' : '#244059', x, y + h * 0.5, -10 - (j % 3), 2, h, 2);
        const z = -5 + Math.sin(j * 6.87);
        rod('#754641', x, y, z, x, y + h * 0.4, z, 0.105);
        for (let i = 0; i < 3; i++)
          mesh(
            'cone',
            i === 2 ? '#497b6a' : '#194949',
            x,
            y + h * (0.34 + 0.12 * i),
            z,
            0.64 - 0.107 * i,
            h * 0.38,
            0.58,
          );
      } else {
        const z = -10 + Math.cos(j * 9);
        box(j % 2 ? '#1f344b' : '#102239', x, y + h / 2, z, 0.92, h, 0.98);
        for (let m = 0; m < h - 0.2; m += 0.48) {
          box(
            Math.cos(j * m * 4) > 0.45 ? '#996945' : '#26465e',
            x,
            y + m + 0.15,
            z + 0.495,
            0.59,
            0.115,
            0.015,
            true,
          );
        }
      }
    }
    for (const side of [-1, 1]) {
      let x = side * 5.77;
      rod('#777580', x, y, 0, x, 1.94, 0, 0.07);
      box('#304860', x, 1.98, 0, 0.69, 0.12, 0.38);
      box(sun, x, 1.89, 0, 0.57, 0.06, 0.29, true);
      glow(sun, x, 1.85, 0.2, 1.2, 0.55);
    }
    return;
  }
  const wood = '#7c4e3a';
  box('#172332', 0, 1, -8, 23, 9, 1);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (5.98 + i * 0.27),
        z = 0.52 - i * 2.74;
      box(wood, x, 1, z, 0.9, 6.4, 2.73);
      for (let j = 0; j < 5; j++) {
        box('#241e26', x - side * 0.46, 3.11 - j * 1.14, z, 0.1, 1, 2.59);
        for (let m = 0; m < 10; m++) {
          const h = 0.65 + 0.17 * Math.sin(m * 7 + i + j);
          const dz = z - 1.12 + m * 0.25;
          box(
            ['#396771', '#985c38', '#685466', '#33435d'][(i + j + m) % 4],
            x - side * 0.65,
            2.63 - j * 1.14 + h * 0.5,
            dz,
            0.32,
            h,
            0.22,
          );
          box('#aa8860', x - side * 0.82, 2.75 - j * 1.14, dz, 0.02, 0.04, 0.19);
        }
      }
    }
    const x = side * 4.91;
    rod(wood, x, 6, -3.94, x, 2.41, -3.94, 0.036);
    mesh('cone', wood, x, 2.58, -3.94, 0.65, 0.47, 0.65);
    ball(gold, x, 2.34, -3.94, 0.18, true);
    glow(gold, x, 2.34, -3.94, 2.24, 0.77);
  }
}

// Give scenes drawn from daily life a setting that matches the question.
function locationFor({ episode, chapter: n }) {
  if (episode === 14) {
    if ([1, 5, 8, 9, 14, 18, 22, 23, 24, 29, 44, 47].includes(n)) return 'night';
    if ([3, 6, 10, 13, 15, 16, 17, 19, 20, 21, 30, 37, 38, 39, 41, 46].includes(n)) return 'library';
    if ([12, 26, 27, 32, 34, 42, 43].includes(n)) return 'garden';
  } else {
    if ([2, 7, 14, 18].includes(n)) return 'night';
    if ([3, 4, 5, 6, 8, 12, 15, 16, 19].includes(n)) return 'library';
    if ([10, 13, 20, 21].includes(n)) return 'garden';
  }
}
