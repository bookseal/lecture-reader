// Ep.14. These props sit upstage of the chapter's working model and share
// its clock. The same positions are used for playback, scrubbing and print.
const sea = '#31968c',
  jade = '#80edc4',
  wood = '#996044',
  ink = '#172e4a',
  brass = '#ecab49',
  red = '#ef6859',
  sky = '#77c5e9',
  violet = '#947dc3',
  paper = '#f6dfb6',
  pine = '#356f64',
  steel = '#4e7496';
const pi = Math.PI,
  tau = pi * 2;
const clamp = (t) => Math.min(1, Math.max(0, t));
function move(t, start, end) {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}
function cloud({ mesh }, x, y, z, s) {
  for (let j = -2; j <= 2; j++)
    mesh(
      'orb',
      j % 2 ? '#4c6c87' : '#64809c',
      x + j * 0.53 * s,
      y - 0.105 * s * j * j,
      z + (j % 2) * 0.16,
      0.79 * s,
      (0.72 - 0.08 * Math.abs(j)) * s,
      0.4 * s,
    );
}
function apple({ mesh, rod }, x, y, z, r, color) {
  for (const sign of [-1, 1]) mesh('orb', color, x + 0.25 * r * sign, y, z, r * 0.75, r * 0.9, r * 0.79);
  rod(wood, x, y + 0.45 * r, z, x + 0.17 * r, y + 1.32 * r, z, 0.085 * r);
  mesh('orb', jade, x + 0.43 * r, y + 1.11 * r, z + 0.05, 0.45 * r, 0.14 * r, 0.23 * r, false, 0, 0, 0.5);
}
function tree({ rod, mesh }, x, y, z, s) {
  rod(wood, x, y, z, x, y + 0.8 * s, z, 0.08 * s);
  for (let j = 0; j < 3; j++) {
    const r = s * (0.47 - j * 0.08);
    mesh('cone', j === 2 ? '#468473' : pine, x, y + (0.75 + j * 0.3) * s, z, r, 0.85 * s, r);
  }
}
function pennant({ rod, surface }, x, y, z, c, u) {
  rod(wood, x, y - 0.93, z, x, y + 0.04, z, 0.043);
  const tip = y - 0.23 + 0.13 * Math.sin(10 * u);
  surface(
    [
      [x, y],
      [x + 0.85, tip],
      [x, y - 0.42],
    ],
    z,
    0.08,
    c,
  );
}
function note({ box, rod }, x, y, z, s, c = paper) {
  box(c, x, y, z, s * 1.44, s, 0.14);
  for (const d of [-1, 1])
    rod(wood, x + 0.67 * d * s, y + 0.45 * s, z + 0.09, x, y - 0.09 * s, z + 0.09, 0.026);
}
function cup({ mesh, ring, rod }, x, y, z, s, u) {
  mesh('disk', paper, x, y, z, 0.38 * s, 0.68 * s, 0.38 * s);
  mesh('disk', '#734731', x, y + 0.35 * s, z, 0.31 * s, 0.018, 0.31 * s);
  ring(paper, x + 0.4 * s, y, z, 0.21 * s);
  for (let j = 0; j < 3; j++) {
    let prev;
    for (let a = 0; a < 8; a++) {
      const p = [
        x + (0.12 * (j - 1) + 0.05 * Math.sin(2 * j + 10 * u + a * 0.85)) * s,
        y + (0.45 + 0.08 * a) * s,
        z,
      ];
      if (prev) rod('#83aabc', ...prev, ...p, 0.017 * s);
      prev = p;
    }
  }
}
function volume({ box }, x, y, z, s, col) {
  box(col, x, y, z, s * 0.4, s, s * 0.77);
  for (const d of [-1, 1]) box(brass, x, y + d * s * 0.31, z + s * 0.39, 0.37 * s, 0.05 * s, 0.034);
}
function cog({ mesh, box, ring }, x, y, z, r, angle) {
  mesh('disk', steel, x, y, z, 0.83 * r, 0.2, 0.83 * r, false, pi / 2);
  for (let j = 0; j < 12; j++) {
    const a = angle + (tau * j) / 12;
    box(
      steel,
      x + 0.88 * r * Math.cos(a),
      y + 0.88 * r * Math.sin(a),
      z,
      0.24 * r,
      0.23 * r,
      0.19,
      false,
      0,
      0,
      a,
    );
  }
  ring(brass, x, y, z + 0.12, r * 0.56);
  for (let j = 0; j < 3; j++) {
    const a = angle + (tau * j) / 3;
    mesh(
      'disk',
      ink,
      x + 0.37 * r * Math.cos(a),
      y + 0.37 * r * Math.sin(a),
      z + 0.117,
      0.11 * r,
      0.02,
      0.11 * r,
      false,
      pi / 2,
    );
  }
}
function string(k, x, y, z, X, Y, Z, sag, c) {
  let prev;
  for (let n = 0; n <= 18; n++) {
    const u = n / 18;
    const p = [x + (X - x) * u, y + (Y - y) * u - 4 * sag * u * (1 - u), z + (Z - z) * u];
    if (prev) k.rod(c, ...prev, ...p, 0.04);
    prev = p;
  }
}
function pencil({ rod }, x, y, z, r, dx, dy) {
  const len = Math.hypot(dx, dy);
  const tip = (d) => [x + (dx * d) / len, y + (dy * d) / len, z];
  rod('#293342', ...tip(0.125), ...tip(0), r * 0.5, false, true);
  rod(paper, ...tip(0.34), ...tip(0.1), r, false, true);
  rod(brass, ...tip(0.34), ...tip(len), r);
  rod(steel, ...tip(len), ...tip(len + 0.14), r);
  rod(red, ...tip(len + 0.14), ...tip(len + 0.36), r);
}
function star(k, x, y, z, r, a) {
  k.surface(
    Array.from({ length: 10 }, (_, j) => {
      const t = a + (pi * j) / 5,
        rad = r * (j % 2 ? 0.47 : 1);
      return [x + rad * Math.sin(t), y + rad * Math.cos(t)];
    }),
    z,
    0.17,
    brass,
  );
}

// A three-dimensional summer camp behind the two documents. The tent is
// visible in the opening, before the cover is brought out into the light.
function camp(k, i, u) {
  const { box, mesh, rod, ball, surface, glow } = k;
  box('#132f45', 0, 0.48, -5, 16, 7, 0.14);
  const height = 1.35 + 0.94 * move(u, 0, 0.47);
  ball('#ffb663', 0.77, height, -4.27, 0.49, true);
  glow('#ffaf57', 0.77, height, -4.22, 3.2, 0.4);
  for (let j = -3; j < 4; j++) {
    const x = 2.44 * j,
      h = 2.2 + 0.85 * Math.sin(j * 5.72);
    surface(
      [
        [x - 2, -2],
        [x, h],
        [x + 2, -2],
      ],
      -4.1 + j * 0.03,
      0.3,
      '#234d5d',
    );
    surface(
      [
        [x, h],
        [x + 0.48, h - 1.02],
        [x - 0.12, h - 0.69],
        [x - 0.41, h - 0.88],
      ],
      -3.96,
      0.1,
      '#729aa9',
    );
  }
  for (const x of [-5.75, -4.88, -3.9, -2.2, 2.1, 3.65, 5.2])
    tree(k, x, -1.84, -3.55, 1.91 + 0.41 * Math.cos(x));
  box('#386451', 0, -2.09, -2.65, 13, 0.27, 2.4);
  surface(
    [
      [-1.3, -1.96],
      [0, -0.26],
      [1.3, -1.96],
    ],
    -1.67,
    0.94,
    '#ce8331',
  );
  surface(
    [
      [-0.57, -1.96],
      [0, -0.74],
      [0.57, -1.96],
    ],
    -1.6,
    0.06,
    ink,
  );
  for (const sign of [-1, 1]) rod(paper, sign * 1.38, -1.96, -1.61, -sign * 0.12, -0.13, -1.61, 0.048);
  pennant(k, 0, 0.67, -1.94, i && u > 0.7 ? jade : red, u);
  for (let j = 0; j < 6; j++) mesh('orb', pine, -5.5 + j * 2.1, -1.88, -2.59, 0.76, 0.28, 0.38);
}

export function set14(k, ch, i, u) {
  const { box, rod, mesh, ring, ball, glow, surface } = k;
  const z = -2.6,
    a = move(u, 0, 0.42),
    b = move(u, 0.28, 0.76),
    c = move(u, 0.56, 1);
  switch (ch) {
    case 1: {
      // Rain moving across a row of windows.
      cloud(k, 2.72 + 0.54 * u, 2.1, z, 0.94);
      cloud(k, 4.6 - 0.42 * u, 2.14, z - 0.67, 0.76);
      for (let j = 0; j < 6; j++) {
        const t = (u * 2 + j * 0.31) % 1;
        mesh(
          'wire',
          sky,
          1.68 + 0.62 * j,
          -2.08 + 0.034 * j,
          -1 - j * 0.3,
          0.32 * t,
          0.19,
          0.2 * t,
          true,
          pi / 2,
        );
      }
      break;
    }
    case 2: {
      // A striped canopy above the coupon counter.
      for (let j = -7; j <= 7; j++) {
        const x = j * 0.78,
          col = j % 2 ? red : paper;
        const y = 2.58 - 0.36 * a + 0.04 * Math.sin(j + 7 * u);
        box(col, x, y, z, 0.775, 0.16, 1.3, false, 0.39);
        mesh('disk', col, x, y - 0.26, z + 0.56, 0.386, 0.12, 0.36, false, pi / 2);
      }
      for (const side of [-1, 1]) rod(wood, 5.42 * side, -2, z, 5.42 * side, 2.53, z, 0.083);
      break;
    }
    case 3:
      camp(k, i, u);
      break;
    case 4: {
      // The gear for multiplication drives the counting drum.
      const turns = (i === 1 ? 3 : 2) * tau * u;
      cog(k, -5.12, 0.3, z, 0.92, turns);
      cog(k, -4.32, 1.68, z, 0.76, -turns + pi / 12);
      for (let j = 0; j < (i === 1 ? 10 : i === 2 ? 8 : 7); j++) {
        const h = 0.26 + 0.4 * move(u, j * 0.07, 0.3 + j * 0.07);
        rod(steel, 1.47 + j * 0.42, -2.11, z, 1.47 + j * 0.42, -2.11 + h, z, 0.079);
        ball(j >= (i === 1 ? 9 : 6) ? brass : jade, 1.47 + j * 0.42, -2.11 + h, z, 0.135);
      }
      break;
    }
    case 5: {
      // A museum facade appears only on the friend's messages.
      if (i !== 1) {
        surface(
          [
            [-3.1, 1.14],
            [0, 2.73],
            [3.1, 1.14],
          ],
          z,
          0.43,
          '#9c8364',
        );
        for (const x of [-2.25, -1.5, 1.5, 2.25]) {
          mesh('disk', paper, x, -0.45, z, 0.17, 3, 0.17);
          box(wood, x, 1.04, z, 0.54, 0.21, 0.48);
        }
        ring(brass, 0, 1.85, z + 0.17, 0.34);
      }
      note(k, -5.4 + u * 0.32, 1.25 - 2.53 * u, z, 1.13, i === 1 ? red : paper);
      break;
    }
    case 6: {
      // Festival string lights. The invitation is pinned on a noticeboard.
      string(k, -5.81, 2.77, z, 5.81, 2.77, z, 1.13, wood);
      for (let j = -5; j <= 5; j++) {
        const y = 1.61 + 1.13 * (j / 5.81) ** 2;
        const col = [brass, jade, red][(j + 6) % 3];
        surface(
          [
            [j - 0.27, y],
            [j, y - 0.5],
            [j + 0.27, y],
          ],
          z,
          0.05,
          col,
        );
        if (j + 5 <= 10 * u) {
          ball(col, j, y, z + 0.05, 0.074, true);
          glow(col, j, y, z + 0.1, 0.63, 0.47);
        }
      }
      if (!i) note(k, 4.94, -1.91 + 1.55 * c, -1.7, 0.82);
      break;
    }
    case 7: {
      // A book aisle behind the files.
      for (let j = 0; j < 16; j++) {
        const x = (j < 8 ? -5.29 : 2.13) + (j % 8) * 0.43;
        const h = 1.31 + 0.39 * Math.cos(j * 7.12);
        volume(
          k,
          x,
          -1.83 + h / 2 + (i && j === 10 ? 1.32 * b : 0.21 * u),
          z,
          h * 0.86,
          [sea, wood, violet, steel][j % 4],
        );
      }
      box(wood, 0, -1.96, z, 11.41, 0.15, 1.31);
      break;
    }
    case 8: {
      cup(k, 4.89, -1.45, z, 1.46, u);
      for (let j = 0; j < 8; j++)
        mesh(
          'orb',
          '#97633c',
          3.2 + j * 0.29,
          -2.01,
          z + 0.23 * Math.sin(j),
          0.16,
          0.079,
          0.1,
          false,
          0,
          j * 0.8,
        );
      break;
    }
    case 9: {
      cloud(k, 3.37 + 0.39 * u, 2.08, z, 0.68);
      for (let j = 0; j < 14; j++) {
        const x = 2.26 + j * 0.22,
          y = 1.83 - ((u * 5.1 + j * 1.36) % 3.85);
        rod(i ? steel : sky, x, y, z, x - 0.08, y - 0.25, z, 0.03);
      }
      break;
    }
    case 10: {
      // Eight leaves. The same marker retraces its path on a second reading.
      const turns = (i ? 2 : 1) * u;
      const current = Math.min(7, Math.floor(8 * (turns - (u === 1 ? i : Math.floor(turns)))));
      for (let j = 0; j < 8; j++) {
        box(
          j === current ? brass : paper,
          -4.7 + j * 0.62,
          -1.86 + (j === current ? 0.41 : 0),
          z,
          0.52,
          0.64,
          0.14,
        );
      }
      rod(wood, -5.24, -2.1, z, 0, -2.1, z, 0.07);
      break;
    }
    case 11: {
      const phase = Math.min(1, u * (i ? 3 : 1));
      const count = i ? 3 : 1;
      for (let j = 0; j < count; j++) {
        const t = move(u, j / count, (j + 1) / count);
        box(steel, -3.92 + j * 0.51, 1.22 - 0.52 * Math.sin(pi * t), z, 0.31, 1.56, 0.31);
        box(brass, -3.92 + j * 0.51, 0.42 - 0.52 * Math.sin(pi * t), z, 0.48, 0.21, 0.47);
      }
      cog(k, -4.95, -1.36, z, 0.64, phase + u * count * pi);
      break;
    }
    case 12: {
      // The incoming message splits towards one of two mail slots.
      for (const d of [-1, 1])
        string(k, -2.6, 0, z, 4.85, d * 1.23, z, 0.39, d === (i ? -1 : 1) ? sea : steel);
      note(k, -2.6 + 7.45 * u, (i ? -1 : 1) * 1.23 * u - 1.56 * u * (1 - u), z + 0.2, 0.68);
      break;
    }
    case 13: {
      box(wood, -0.1, -2.02, z, 10.8, 0.16, 2);
      for (let j = 0; j < 3; j++) {
        box(wood, -5.21 + j * 0.75, -1.49, z, 0.68, 0.88, 0.95);
        apple(k, -5.21 + j * 0.75, -1.02 + 0.15 * Math.sin(5 * u + j), z, 0.33, j ? jade : red);
      }
      break;
    }
    case 14: {
      // Two blades share their hinge, closing when the cards separate.
      for (const d of [-1, 1]) {
        const angle = d * (0.17 + 0.47 * Math.cos((i ? 2 : 1) * pi * u) ** 2) + 0.26 * u;
        const ax = Math.cos(angle),
          ay = Math.sin(angle);
        rod(paper, -5.27, -1.33, z, -5.27 + 1.94 * ax, -1.33 + 1.94 * ay, z, 0.07);
        ring(sky, -5.27 - 0.45 * ax, -1.33 - 0.45 * ay, z, 0.255);
      }
      ball(brass, -5.27, -1.33, z + 0.1, 0.16);
      break;
    }
    case 15: {
      const dir = i ? -1 : 1;
      for (const d of [-1, 1]) rod(steel, -5.2, -1.93, z + 0.14 * d, 5.2, -1.93, z + 0.14 * d, 0.045);
      for (let j = 0; j < 2; j++) {
        const x = dir * (-4.1 + 8.2 * move(u, 0.16 * j, 0.8 + 0.16 * j));
        box(j ? jade : brass, x, -1.69, z, 0.92, 0.41, 0.45);
        for (const d of [-1, 1]) ring(ink, x + 0.22 * d, -1.91, z + 0.25, 0.11);
      }
      break;
    }
    case 16: {
      // Guide rulers: three slots on top, five on the bottom, then two blanks.
      for (const s of [-1, 1]) {
        const y = s * 0.72;
        for (let j = 0; j < (s < 0 ? 5 : 3); j++)
          mesh('disk', steel, -3.46 + j * 1.7, y, z, 0.28, 0.63, 0.28);
        if (s > 0 && i) for (let j = 3; j < 5; j++) ring(brass, -3.46 + j * 1.7, y + 0.85 * (1 - b), z, 0.42);
      }
      box(wood, -5.05 + u * 9.92, -1.93, z, 0.12, 0.52, 0.41);
      break;
    }
    case 17: {
      for (const d of [-1, 1]) {
        const x = -0.42 + d * (1.58 - 1.12 * b);
        for (let j = 0; j < 2; j++) rod(j ? red : sky, x, -1.12, z + j * 0.48, x, -0.42, z + j * 0.48, 0.15);
        rod(steel, x, -1.12, z, x, -1.12, z + 0.48, 0.15);
        ball(brass, x, -0.26 + 0.16 * u, z, 0.1);
      }
      break;
    }
    case 18: {
      cloud(k, 3.52 + 0.41 * u, 2.12, z, 0.62);
      for (let j = 0; j < 5; j++) {
        const lit = j < [1, 2, 4][i];
        note(k, -4.4 + j * 1.57, -1.74 + 0.19 * Math.sin(pi * u + j), z, 0.76, lit ? sky : steel);
      }
      break;
    }
    case 19: {
      // Drawer slides extend in depth to the selected slot.
      for (let j = 0; j < 6; j++) {
        const active = j === (i ? 5 : 2);
        box(active ? brass : steel, -4.05, 1.56 - j * 0.64, z, 2.28, 0.07, 1 + u * (active ? 2 : 0.1));
        rod(wood, -5.22, 1.56 - j * 0.64, z, -5.22, 0.93 - j * 0.64, z, 0.09);
      }
      break;
    }
    case 20: {
      for (const d of [-1, 1]) {
        const y = -1.73 + 0.2 * Math.sin(6 * u + 2 * d);
        mesh('disk', paper, d * 4.94, y, z, 0.73, 0.19, 0.73);
        for (let j = 0; j < 3; j++)
          mesh('disk', j === 1 ? '#a86648' : brass, d * 4.94, y + 0.21 + j * 0.18, z, 0.54, 0.17, 0.54);
        ball(red, d * 4.94, y + 0.83, z, 0.18);
      }
      break;
    }
    case 21: {
      for (let j = 0; j < 12; j++) {
        const x = -5 + j * 0.92,
          y = 2 + 0.46 * Math.sin(j * 1.74);
        star(k, x, y, z, 0.09 + 0.08 * Math.cos(j * 4 + u * 6), pi * 0.1);
      }
      star(k, (i ? 3 : -3) * u, 2.12 - 1.42 * Math.sin(pi * u), z, 0.46, u * 2 * pi);
      break;
    }
    case 22: {
      const x = i ? -1.2 : 3.6;
      apple(k, x * b, 1.15 - 2.33 * b, z, 0.53, red);
      for (const d of [-1, 1]) rod(wood, d * 5.15, -2, z, d * 5.15, 2, z, 0.1);
      break;
    }
    case 23: {
      // A folded blue umbrella is still in the cloakroom.
      const x = -4.98 + 0.62 * u;
      rod(steel, x, -1.74, z, x, 1.2, z, 0.046);
      mesh('cone', i && u > 0.5 ? steel : sky, x, -0.37, z, 0.38, 2.44, 0.38, false, 0, 0, pi);
      ring(brass, x + 0.19, 1.28, z, 0.19);
      break;
    }
    case 24: {
      tree(k, -5.19, -1.98, z, 1.88);
      tree(k, 5.13, -1.98, z, 2.2);
      // The runner's feet swing in opposite phases.
      const x = -4.34 + 8.68 * u;
      ball(paper, x, -1.13, z, 0.14);
      rod(violet, x, -1.23, z, x - 0.11, -1.64, z, 0.13);
      for (const s of [-1, 1])
        rod(steel, x - 0.11, -1.64, z, x - 0.12 + s * 0.28 * Math.sin(14 * pi * u), -2, z, 0.07);
      break;
    }
    case 25: {
      mesh('orb', sky, 4.91, -1.31, z, 0.83, 0.54, 0.78);
      mesh('orb', paper, 4.91, -1.01, z, 0.72, 0.41, 0.69);
      for (let j = 0; j < 2; j++) rod(wood, 4.81 + j * 0.2, -0.86, z, 5.36 + j * 0.23, -0.2 + u, z, 0.045);
      break;
    }
    case 26: {
      for (let j = 0; j < 3; j++) {
        const x = -4.89 + 0.46 * j;
        const y = 1.5 + (0.22 + 0.1 * j) * Math.sin(u * 3 + j);
        volume(k, x, y, z, 1.09, [red, sky, pine][j]);
      }
      cup(k, 4.88, -1.36, z, 1.18, u);
      break;
    }
    case 27: {
      // The pointer on the mixing lever moves by the fraction from the blue end.
      rod(steel, 0.74, -1.89, z, 5.04, -1.89, z, 0.071);
      for (let j = 0; j < 5; j++)
        ball(j === 4 ? sky : j === 0 ? brass : steel, 0.74 + 1.075 * j, -1.89, z, 0.13);
      const x = 0.74 + 1.075 * (i + 1) * u;
      mesh('cone', jade, x, -1.57, z, 0.19, 0.44, 0.18, true, 0, 0, pi);
      break;
    }
    case 28: {
      for (let n = 0; n < 3; n++) {
        const x = (n - 1) * 3.15;
        rod(steel, 0, 1.19, z, x, -1.62, z, 0.08);
        const h = 1.19 - 2.81 * u;
        ring([sky, jade, brass][n], x * u, h, z, 0.22, true);
      }
      break;
    }
    case 29: {
      // Rails for a physical roll-up blind at the future position.
      for (const x of [1.96, 4.95]) rod(steel, x, -2, z, x, 2, z, 0.085);
      rod(wood, 1.95, 1.9, z, 4.97, 1.9, z, 0.16);
      for (let n = 0; n < 12; n++)
        box(n % 2 ? sea : pine, 3.44, 1.77 - (n + 0.5) * 0.25 * (i ? 1 - u : u), z, 2.77, 0.115, 0.16);
      break;
    }
    case 30: {
      const lift = 1.87 - 3.41 * u;
      for (const s of [-1, 1]) {
        const x = s * (4.75 - 1.12 * b);
        rod(wood, x, 2.6, z, x, lift, z, 0.047);
        box(steel, x, lift, z, 1.05, 0.24, 0.7);
        for (const d of [-1, 1])
          rod(s < 0 ? sky : brass, x + d * 0.48, lift, z, x + d * (0.47 - 0.22 * c), lift - 0.63, z, 0.069);
      }
      break;
    }
    case 31: {
      for (let j = 0; j < 2; j++) {
        const x = 5.05 * (j ? 1 : -1);
        for (let row = 0; row < 5; row++)
          box(row % 2 ? steel : sky, x, 1.2 - row * 0.59, z - 0.11 * row, 0.87, 0.15, 0.85);
        box(brass, x, 1.78 - u * 3.36, z + 0.57, 0.76, 0.15, 0.3);
      }
      break;
    }
    case 32: {
      // Calipers close in from the two ends, independent of the displayed unit.
      rod(steel, -5.7, 0.09, z, 5.7, 0.09, z, 0.055);
      for (const d of [-1, 1]) {
        const x = d * (5.63 - 1.52 * u);
        box(brass, x, 0, z, 0.21, 1.88, 0.25);
        for (const s of [-1, 1]) box(brass, x - 0.31 * d, 0.89 * s, z, 0.7, 0.18, 0.25);
      }
      break;
    }
    case 33: {
      for (const d of [-1, 1]) {
        const y = d * 0.93;
        for (let j = 0; j < 3; j++) rod(steel, -4.89, y - 0.21 * j, z, 4.89, y - 0.21 * j, z, 0.027);
        for (let j = 0; j < 3; j++)
          ball(d < 0 ? brass : sea, -4.81 + (i === 2 ? 4.3 : 8) * u, y - j * 0.21, z, 0.1);
      }
      break;
    }
    case 34: {
      const h = i === 1 ? 0 : i === 0 ? 1 : move(u, 0.05, 0.92);
      rod(wood, -0.53, -2, z, -0.53, -0.9, z, 0.17);
      const angle = 0.25 * pi * (1 - h);
      rod(red, -0.53, -0.98, z, -0.53 + 2.56 * Math.cos(angle), -0.98 + 2.56 * Math.sin(angle), z, 0.11);
      ball(brass, -4.9 + 4.22 * u, -1.56, z, 0.31);
      break;
    }
    case 35: {
      for (const d of [-1, 1]) rod(wood, d * 3.55, -2, z, d * 3.55, 1.53, z, 0.11);
      string(k, -3.55, 1.52, z, 3.55, 1.52, z, 0.66, steel);
      for (let j = -5; j <= 5; j++) {
        if (i === 1 && Math.abs(j) < 2) continue;
        box(wood, 0.61 * j, 0.45, z, 0.58, 0.18, 1);
      }
      if (i !== 1) ball(jade, -3.23 + 6.46 * u, 0.78, z, 0.23);
      else ball(brass, -3.23 + 2.22 * a, 0.78 - 2.49 * b * b, z, 0.23);
      break;
    }
    case 36: {
      for (let j = 0; j < 12; j++) {
        const x = j < 6 ? -5.13 : 5.13,
          y = -1.83 + (j % 6) * 0.68;
        box(ink, x, y, z, 1, 0.62, 0.63);
        for (const s of [-1, 1])
          box((i || j === 0) && b > 0.4 ? brass : steel, x + 0.21 * s, y, z + 0.33, 0.28, 0.29, 0.07);
      }
      cog(k, -5.12, 2.11, z, 0.48, pi * u);
      break;
    }
    case 37: {
      // Rain slows and stops when the first reading wins.
      cloud(k, 0.44 + u * 0.47, 2.36, z, 0.71);
      for (let j = 0; j < 15; j++) {
        const x = -4.5 + j * 0.65,
          y = 1.88 - ((7 * u + 0.81 * j) % 4);
        if (i || u < 0.72) rod(sky, x, y, z, x - 0.04, y - 0.25, z, 0.022);
      }
      if (!i) ball(brass, -1.61, 1.63 + b, z - 0.67, 0.24 + 0.35 * u, true);
      break;
    }
    case 38: {
      const x = -4.83 + (i ? 4 : 1) * u;
      ring(brass, x, -1.43, z, 0.32);
      rod(brass, x + 0.31, -1.43, z, x + 1.35, -1.43, z, 0.094);
      for (const d of [0.87, 1.17]) box(brass, x + d, -1.64, z, 0.13, 0.43, 0.14);
      break;
    }
    case 39: {
      box(wood, 0, -1.99, z, 10.43, 0.19, 1.2);
      pencil(k, (i ? 0 : -3) + 3 * u, -1.51, z, 0.145, 1.05, 1.86);
      break;
    }
    case 40: {
      const t = (i ? 0.55 : 0.09) * u;
      box(paper, 0, 0, z, 9.47, 0.16, 0.51, false, 0, 0, -t);
      mesh('cone', wood, 0, -0.98, z, 0.86, 1.84, 0.46);
      for (const d of [-1, 1])
        ball(d > 0 ? red : sky, d * 4.36 * Math.cos(t), 0.36 - d * 4.36 * Math.sin(t), z, 0.32);
      break;
    }
    case 41: {
      for (let j = 0; j < 4; j++) {
        const x = 3.87 + j * 0.53;
        const t = move(u, j / (1 + i), (j + 1) / (1 + i));
        box(steel, x, 0.36, z, 0.29, 3.86, 0.39);
        box(jade, x, 1.88 - 3.29 * t, z, 0.41, 0.31, 0.53);
      }
      break;
    }
    case 42: {
      const h = 0.3 + [0.64, 1.31, 2.58][i] * u;
      rod(steel, -5, -1.27, z, -5, 1.73, z, 0.26);
      ball(red, -5, -1.45, z + 0.19, 0.41);
      box(red, -5, -1.31 + h / 2, z + 0.26, 0.2, h, 0.11, true);
      for (let j = 0; j < 10; j++) box(paper, -4.58, -1 + j * 0.26, z, 0.23, 0.053, 0.08);
      break;
    }
    case 43: {
      const angle = u * pi;
      for (let j = 0; j < 12; j++) {
        const x = 4.73 + 0.77 * Math.cos((pi * j) / 6 + angle),
          y = -1.26 + 0.77 * Math.sin((pi * j) / 6 + angle);
        rod(j % 2 ? steel : brass, x, y, z - 0.45, x, y, z + 0.45, 0.071);
      }
      ring(brass, 4.73, -1.26, z + 0.45, 0.77);
      ball(jade, 4.73 - 0.28 * Math.sin(9 * u), -1.7 + 0.55 * Math.abs(Math.sin(7 * u)), z, 0.15);
      break;
    }
    case 44: {
      box(steel, 0, -2.07, z, 11.57, 0.13, 1.95);
      for (let j = 0; j < 10; j++) box(paper, -5.05 + 1.1 * j, -1.93, z, 0.53, 0.045, 0.11);
      note(k, -5.32 + (i ? 2.32 : 9.7) * u, -1.54, z, 0.81);
      break;
    }
    case 45: {
      cog(k, -4.7, 1.57, z, 0.68, pi * 2 * u);
      if (i) cog(k, -3.61, 1.57, z, 0.49, -pi * 2 * u);
      else for (let j = 0; j < 6; j++) cog(k, -3.79 + j * 0.63, 1.6, z, 0.32, -pi * u);
      break;
    }
    case 46: {
      for (let j = 0; j < 5; j++) {
        const x = -4.56 + j * 2.24;
        box(steel, x, -2, z, 1.89, 0.18, 0.67);
        const active = j <= u * (i ? 4 : 0);
        if (active) glow(jade, x, -1.86, z, 1.34, 0.6);
      }
      note(k, -4.53 + 8.93 * u, -1.43, z, 0.69);
      break;
    }
    case 47: {
      box(wood, -0.27, -1.9, z, 11.1, 0.32, 1.63);
      cup(k, 5.1, -1.33, z, 1.18, u);
      pencil(k, -4.74 + 2.27 * u, -1.64, z, 0.16, 0.87, 2.25);
      break;
    }
  }
}
