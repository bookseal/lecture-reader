// Each stage follows the same clock as its experiment. No wall-clock animations:
// a page, seek, or choice replays the exact same arrangement of props.
const pi = Math.PI,
  { sin, cos } = Math;
const wood = '#79432f',
  oak = '#ba7651',
  brass = '#eda64f',
  lemon = '#ffdf8c',
  green = '#68deb6',
  sky = '#72baff',
  sheet = '#f7eac3',
  ink = '#101e37',
  iron = '#416582',
  red = '#db564a',
  plum = '#7b496c';
const each = (count, fn) => {
  for (let i = 0; i < count; i++) fn(i);
};
const both = (fn) => {
  fn(-1);
  fn(1);
};
function rise(u, from = 0, to = 1) {
  const t = Math.max(0, Math.min(1, (u - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
function plank(k, x, y, z, width, height, color) {
  k.box(color, x, y, z, width, height, 0.21);
  k.box(oak, x, y + height * 0.42, z + 0.106, width, 0.025, 0.02);
}
function circleOf(k, x, y, z, r, n, angle, fn) {
  each(n, (j) => {
    const a = angle + (j * 2 * pi) / n;
    fn(x + r * cos(a), y + r * sin(a), z, a, j);
  });
}
function clock(k, x, y, z, r, t) {
  k.mesh('disk', ink, x, y, z, r, 0.18, r, false, pi / 2);
  k.ring(brass, x, y, z + 0.11, r);
  circleOf(k, x, y, z + 0.12, r * 0.82, 12, 0, (a, b, d, angle) =>
    k.box(sheet, a, b, d, 0.1 * r, 0.038 * r, 0.05, false, 0, 0, angle),
  );
  k.rod(sheet, x, y, z + 0.13, x + 0.48 * r * cos(t * 0.2), y - 0.48 * r * sin(t * 0.2), z + 0.13, 0.043);
  k.rod(lemon, x, y, z + 0.14, x + 0.7 * r * sin(t), y + 0.7 * r * cos(t), z + 0.14, 0.032, true);
  k.ball(brass, x, y, z + 0.15, 0.076);
}
function lamp(k, x, y, z, c, level) {
  k.rod(ink, x, y, z, x, 4, z, 0.029);
  k.mesh('cone', iron, x, y, z, 0.42, 0.48, 0.42);
  k.ball(c, x, y - 0.22, z, 0.18, true);
  k.glow(c, x, y - 0.27, z + 0.15, 1.9, 0.12 + 0.54 * level);
}
function curtain(k, gap, color) {
  both((s) => {
    each(9, (j) =>
      k.mesh(
        'disk',
        j % 2 ? color : '#5d2749',
        s * (gap + ((7 - gap) * j) / 8),
        0.44,
        -2.72 + 0.16 * (j % 2),
        0.27,
        5.96,
        0.26,
      ),
    );
    k.box(brass, s * (gap + 0.46), -0.93, -2.36, 1.64, 0.19, 0.19);
  });
  k.rod(brass, -7, 2.94, -2.72, 7, 2.94, -2.72, 0.091);
}
function gear(k, x, y, z, r, a, col) {
  k.ring(col, x, y, z, r);
  circleOf(k, x, y, z, r, 12, a, (cx, cy, d, angle, j) => {
    k.box(col, cx, cy, d, r * 0.28, r * 0.14, 0.17, false, 0, 0, angle);
    if (j % 3 === 0) k.rod(col, cx, cy, d, x, y, d, 0.055);
  });
  k.ball(brass, x, y, z, 0.18);
}
function binding(k, x, y, z, h, c, tilt = 0) {
  k.box(c, x, y, z, 0.34, h, 0.62, false, 0, 0, tilt);
  for (const f of [-0.37, 0.21, 0.27])
    k.box(
      brass,
      x - h * f * sin(tilt),
      y + h * f * cos(tilt),
      z + 0.32,
      0.31,
      0.042,
      0.037,
      false,
      0,
      0,
      tilt,
    );
}
function leaves(k, x, y, z, scale, a) {
  each(5, (j) => {
    const angle = a + (j - 2) * 0.72;
    k.mesh(
      'orb',
      j % 2 ? '#21996d' : '#3dbc8d',
      x + scale * 0.53 * sin(angle),
      y + scale * 0.53 * cos(angle),
      z + 0.06 * j,
      0.22 * scale,
      0.62 * scale,
      0.1 * scale,
      false,
      0,
      0,
      -angle,
    );
  });
}
function bench(k, tint, base) {
  k.box(tint, 0, base - 0.14, -1.33, 12.2, 0.26, 5.99);
  k.box(ink, 0, base - 0.03, 1.65, 12.2, 0.07, 0.09);
}
function opener(k, v, i, u) {
  const { box, mesh, ring, ball, rod, glow } = k;
  const t = rise(u),
    z = -2.1;
  if (v.launch) {
    // Flags along the track mark equal intervals of travel. No extra projectiles.
    const f = Math.min(1, u / 0.75);
    bench(k, '#163449', -2.1);
    each(9, (j) => {
      const x = -3.54 + 0.9475 * j;
      const touched = j <= 8 * f;
      rod(iron, x, -2.11, z, x, -1.36, z, 0.041);
      const a = 0.38 * (1 - 0.38 * Math.sin(j + u * 7));
      k.surface(
        [
          [x, -1.36],
          [x + a, -1.51],
          [x, -1.66],
        ],
        z,
        0.06,
        touched ? lemon : iron,
      );
      if (touched) glow(brass, x, -1.52, z, 0.8, 0.29);
    });
    clock(k, 4.56, 1.93, -2.86, 0.59, f * 1.5 * pi);
  } else if (v.detector) {
    bench(k, ink, -2.24);
    // The plate is hermetically mounted between copper coils with a live charge indicator.
    both((s) => {
      const x = s * 5.42;
      mesh('disk', iron, x, 0.1, -1, 0.38, 4.45, 0.38);
      each(12, (j) => ring('#c17d50', x, -1.6 + j * 0.31, -1, 0.43, false, pi / 2));
      box(ink, x, 0.08, -0.53, 0.35, 3.87, 0.12);
      each(10, (j) =>
        box(j / 10 < Math.min(1, u * 1.3) ? green : iron, x, -1.49 + j * 0.35, -0.41, 0.21, 0.23, 0.07, true),
      );
      rod(iron, x, 2.13, -1, x * 0.49, 2.13, -1, 0.17);
      glow(green, x, 2.11, -0.83, 1.23, 0.7 - t * 0.46);
    });
  } else {
    // A tide gauge rises and falls in step with the sum at the central mark.
    bench(k, '#133f54', -2.34);
    each(14, (j) => {
      const x = -5.93 + j * 0.91;
      const h = -1.95 + 0.067 * sin(4 * x - u * 8);
      mesh('orb', j % 2 ? '#227494' : '#165981', x, h, -3, 0.83, 0.17, 0.92);
    });
    both((s) => {
      each(6, (j) => {
        const x = s * (5.63 + 0.14 * j);
        rod('#2e766a', x, -2.3, z, x + 0.11 * sin(4 * u + j), -1.08 + 0.17 * j, z, 0.046);
        mesh('orb', brass, x + 0.11 * sin(4 * u + j), -1.06 + 0.17 * j, z, 0.087, 0.23, 0.089);
      });
    });
    const y = -1.72 + (i ? 0.0 : 0.67 * cos(2 * pi * u));
    mesh('orb', red, 5.64, y, z, 0.26, 0.21, 0.32);
    rod(sheet, 5.64, y, z, 5.64, y + 0.53, z, 0.037);
    ball(lemon, 5.64, y + 0.56, z, 0.085, true);
  }
}
export function set12(k, v, i, u) {
  const { box, mesh, ring, rod, ball, glow } = k;
  const t = rise(u),
    z = -2.4;
  if (v.episode === 1) return opener(k, v, i, u);
  if (v.episode === 12) return chapter(k, v.chapter || 1, i, u);
  switch (v.episode) {
    case 2:
      if (i) {
        bench(k, wood, -2.24);
        plank(k, 1.9, 1.91, z, 8, 0.15, wood);
        each(5, (j) => {
          const x = -0.61 + j * 1.3;
          mesh('disk', j % 2 ? '#447c8d' : '#386474', x, 2.32, z, 0.29, 0.68, 0.29);
          mesh('disk', brass, x, 2.71, z, 0.32, 0.11, 0.32);
        });
        each(15, (j) => {
          const f = (u * 2.1 + j * 0.13) % 1;
          mesh(
            'orb',
            '#4f8b94',
            2.04 + 0.56 * sin(j * 3 + f * 3),
            -0.3 + f * 2.13,
            -1.55,
            0.1 + 0.12 * f,
            0.13 + 0.17 * f,
            0.1,
          );
        });
      } else {
        bench(k, iron, -2.24);
        const x = -3.31;
        mesh('disk', ink, x, 0.14, z, 2.26, 0.51, 2.26, false, pi / 2);
        for (const r of [1.75, 2.17]) ring(iron, x, 0.14, z + 0.28, r);
        circleOf(k, x, 0.14, z + 0.32, 1.98, 20, (t * pi) / 3, (a, b, d) => ball(brass, a, b, d, 0.071));
        circleOf(k, x, 0.14, z + 0.33, 1.52, 6, (t * pi) / 3, (a, b, d) =>
          rod(iron, x, 0.14, d, a, b, d, 0.092),
        );
      }
      break;
    case 3:
      curtain(k, 3.83 + 1.72 * t, '#843258');
      both((s) => lamp(k, s * 2.87, 2.58, -1.96, i === 1 ? brass : sky, t));
      if (i !== 1)
        each(7, (j) => binding(k, 3.35 + j * 0.34, 0.09, z, 1.76 + 0.45 * cos(j), [iron, wood, plum][j % 3]));
      break;
    case 4:
      // Shop awning rises to reveal the shop window and the first customer.
      both((s) => box(wood, s * 5.78, 0, z, 0.2, 5.42, 0.35));
      each(15, (j) => {
        const x = -5.48 + j * 0.78,
          c = j % 2 ? '#b15245' : '#c4be98';
        box(c, x, 2.4 + t * 0.51, z, 0.78, 0.82, 1.63, false, 0.48);
        mesh('disk', c, x, 2.02 + t * 0.51, -1.73, 0.39, 0.12, 0.39, false, pi / 2);
      });
      box('#174257', 0, 0, -3.91, 11.41, 4.68, 0.15);
      each(4, (j) => box('#235a67', -4.97 + j * 0.67, 0, -3.74, 0.21, 5.14, 0.07, false, 0, 0, -0.48));
      break;
    case 5:
      // Camera aperture and the sequence of exposed film frames.
      bench(k, '#233047', -2.24);
      both((s) => {
        const x = 5.34 * s;
        ring(iron, x, 0.16, z, 0.9);
        circleOf(k, x, 0.16, z, 0.61, 6, (i ? -1 : 1) * t, (a, b, d, angle) =>
          box('#334866', a, b, d, 0.53, 0.36, 0.17, false, 0, 0, angle + 0.49),
        );
        glow(i ? green : lemon, x, 0.16, z, 1.42, 0.14 + 0.51 * t);
      });
      each(16, (j) =>
        box(j / 16 < t ? brass : iron, -4.52 + 0.59 * j, -2.02, -1.82, 0.38, 0.18, 0.15, j / 16 < t),
      );
      break;
    case 6:
      bench(k, '#3c2d34', -2.24);
      // A pair of silk lanterns swings above the gate.
      both((s) => {
        const x = s * 5.08 + 0.15 * sin(2.25 * pi * u);
        rod(brass, x, 1.8, 0.6, s * 5.08, 2.42, 0.6, 0.03);
        mesh('orb', red, x, 1.34, 0.6, 0.36, 0.52, 0.35);
        for (const d of [-1, 1]) mesh('disk', brass, x, 1.34 + d * 0.42, 0.6, 0.23, 0.14, 0.23);
        rod(red, x, 0.84, 0.6, x - 0.24 * sin(2.25 * pi * u), 0.43, 0.6, 0.06);
        glow(brass, x, 1.4, 0.92, 1.22, 0.45);
        each(8, (j) =>
          box(
            '#254165',
            s * (j + 0.5) * 0.72,
            2.73 - 0.12 * j + 0.013 * j * j,
            0.14,
            0.77,
            0.38,
            0.95,
            false,
            0,
            0,
            s * (j - 5) * 0.05,
          ),
        );
      });
      break;
    case 7:
      box('#1f3059', 0, 0.32, -3.86, 9.36, 5.44, 0.13);
      ball('#f3cf9b', -1.92 + u * 2, 1.66 + 0.54 * t, -3.68, 0.57, true);
      ball('#1f3059', -1.71 + u * 2, 1.78 + 0.54 * t, -3.56, 0.51, true);
      each(14, (j) => ball(sheet, 3.8 * sin(j * 3.4), 1 + 1.66 * Math.abs(cos(j * 1.6)), -3.54, 0.036, true));
      each(3, (j) => plank(k, 0, -0.8 + 1.75 * j, -3.13, 9.61, 0.13, wood));
      both((s) =>
        each(4, (j) =>
          binding(k, s * (4.54 + j * 0.35), 0.01, z, 1.77 + 0.46 * cos(j), [iron, wood, plum][j % 3]),
        ),
      );
      lamp(k, -4.42, 1.95, -1.84, lemon, 0.23 + 0.76 * t);
      break;
    case 8:
      bench(k, '#784d40', -2.24);
      each(5, (j) => lamp(k, -4.7 + 2.35 * j, 2.44, z, lemon, 0.37 + 0.51 * sin(pi * u + j)));
      plank(k, 0, -0.93, -3, 12, 0.21, oak);
      each(12, (j) => {
        const x = -5.02 + 0.92 * j,
          c = j % 3 ? '#bc5036' : '#d68c46';
        ball(c, x, -0.52, -2.79, 0.32);
        leaves(k, x, -0.27, -2.79, 0.26, 0.17 * sin(j));
      });
      break;
    case 9:
      // The second interview chair remains empty while only one microphone is live.
      both((s) => {
        const x = s * 4.58;
        box('#684445', x, 0.09, z, 1.86, 2.83, 0.46);
        box('#402a36', x, -1.19, z, 2.07, 0.36, 1.37);
        both((d) => box(ink, x + d * 0.81, -1.79, z, 0.16, 1.03, 0.36));
      });
      each(17, (j) => box(j % 2 ? ink : '#203247', -5.79 + j * 0.73, 1.4, -4.2, 0.59, 3.4, 0.45));
      each(13, (j) => {
        const h = 0.14 + (i ? 0.95 : 0.22) * Math.abs(sin(u * 9 + 1.34 * j));
        box(i ? red : iron, -1.38 + 0.23 * j, 1.93, -3, 0.14, h, 0.16, true);
      });
      break;
    case 10:
      bench(k, '#403534', -2.24);
      both((s) => {
        rod(wood, 0, 3.04, z, s * 5.97, 1.72, z, 0.21);
        box('#654339', s * 5.68, -0.18, z, 0.42, 4.27, 0.46);
        each(8, (j) => box('#476478', s * 5.67, -1.87 + 0.47 * j, z + 0.3, 0.61, 0.12, 0.36));
      });
      const xx = -4.14 + 7.79 * t;
      plank(k, 0, -1.95, z, 10.6, 0.41, wood);
      each(32, (j) => box(brass, -4.91 + j * 0.32, -1.87, z + 0.13, 0.032, j % 4 ? 0.11 : 0.28, 0.04));
      mesh('cone', lemon, xx, -1.5, z, 0.2, 0.4, 0.19, true, 0, 0, pi);
      break;
    case 11:
      bench(k, '#283655', -2.24);
      // Raised rims around each culture well. The two examples have
      // different numbers of original cells but the same magnification.
      each(i ? 3 : 1, (j) => {
        const y = i ? (1 - j) * 1.33 : 0;
        mesh('disk', '#653956', -3.33, y, -0.68, 0.69, 0.16, 0.69, false, pi / 2);
        ring('#da9baa', -3.33, y, -0.54, 0.66);
        ring(plum, -3.33, y, -0.56, 0.59 + 0.11 * t);
      });
      each(28, (j) =>
        mesh(
          'speck',
          '#38667e',
          6.44 * sin(j * 1.73),
          2.4 * cos(j * 2.34 + 0.51 * u),
          -3.5 - 0.67 * cos(j),
          0.091,
          0.091,
          0.091,
        ),
      );
      break;
  }
}
function chapter(k, n, i, u) {
  const { box, ball, mesh, ring, rod, glow } = k;
  const t = rise(u),
    z = -2.1;
  const accent = [green, lemon, sky][i];
  const palette = [wood, iron, plum, '#3e7668'];
  bench(k, ['#3b2d39', '#382736', '#263955', '#204756'][n % 4], -2.24);
  switch (n) {
    case 1:
      // Hand press: each encounter feeds another leaf through the rollers.
      both((s) => {
        const x = 5.34 * s;
        box(wood, x, 0, z, 0.89, 4.67, 0.46);
        each(12, (j) => box(oak, x, -1.8 + j * 0.34, z + 0.26, 0.72, 0.049, 0.09));
        gear(k, x, 1.17, z + 0.61, 0.61, s * 3.7 * t, brass);
      });
      each([0, 1, 4][i], (j) =>
        box(sheet, -5.19 + t * 1.64, -0.8 + j * 0.25, z + 0.68, 1.11, 0.18, 0.77, false, 0, 0, 0.26 * t),
      );
      break;
    case 2:
      curtain(k, 4.75 + 0.62 * t, '#873247');
      each(5, (j) => lamp(k, -4.4 + j * 2.2, 2.69, z, accent, rise(u, j * 0.13, j * 0.13 + 0.46)));
      each(11, (j) => {
        const x = -4.98 + j;
        box('#6c3748', x, -1.74, z, 0.84, 0.91, 0.26);
        box(ink, x, -1.99, z + 0.23, 0.91, 0.19, 0.78);
      });
      break;
    case 3:
      box('#285375', 0, 0.36, -4.7, 15, 5.27, 0.2);
      each(46, (j) => {
        const x = sin(j * 2.17) * 6.8,
          y = 2.84 - ((j * 0.77 + t * 9) % 5);
        rod(sky, x, y, -3, x - 0.11, y - 0.47, -3, 0.014, true);
      });
      both((s) => {
        box(wood, s * 5.87, 0.17, -2.8, 0.24, 5.03, 0.4);
        leaves(k, s * 5.42, -2, -2.32, 1.03, -s * 0.71 + 0.21 * sin(7 * u));
      });
      break;
    case 4:
      // Six movable type punches. The last can be detached.
      box(lemon, -4.8 + t * 9.6, 2.58, z + 0.17, 0.23, 0.26, 0.13, true);
      plank(k, 0, 2.58, z, 11.22, 0.38, wood);
      each(i ? 5 : 6, (j) => {
        const x = (j - 2.5) * 1.67,
          y = 2.1 - 0.83 * sin(pi * rise(u, 0.09 * j, 0.48 + 0.09 * j));
        rod(iron, x, 2.64, z, x, y, z, 0.13);
        box(brass, x, y, z, 0.89, 0.34, 0.91);
        box(ink, x, y - 0.27, z, 0.66, 0.22, 0.68);
      });
      break;
    case 5:
      // The paper moves through two separate rollers.
      both((s) => {
        const x = 5.56 * s;
        mesh('disk', iron, x, 0.01, z, 0.51, 4.51, 0.51);
        each(2, (j) =>
          gear(k, x, -1.64 + 3.27 * j, z + 0.62, 0.53, (j ? -1 : 1) * (i ? 0.48 : 2) * t, brass),
        );
      });
      each(18, (j) => box(iron, -5 + j * 0.59 - (i ? 0 : 0.49 * t), -1.92, z, 0.24, 0.13, 0.19));
      break;
    case 6:
      plank(k, 0, -1.91, z, 11.42, 0.55, oak);
      each(41, (j) => box(ink, -5.2 + j * 0.26, -1.78, z + 0.15, 0.028, j % 4 ? 0.23 : 0.39, 0.1));
      // Paper ribbon stays attached to the bookmark's leading edge.
      const x = -5.2 + t * (i ? 8 : 4) * 0.26;
      box(red, x, -1.71, z + 0.33, 0.26, 0.8, 0.1);
      k.surface(
        [
          [x - 0.13, -2.08],
          [x, -1.96],
          [x + 0.13, -2.08],
        ],
        z + 0.39,
        0.07,
        lemon,
      );
      break;
    case 7:
      // Slatted privacy screen behind the answers.
      each(11, (j) => {
        const a = 0.12 + 1.35 * (i ? t : 1 - t);
        box('#385963', 3.3, 2.19 - 0.41 * j, -2, 5.38, 0.41, 0.08, false, a);
      });
      rod(brass, 5.65, -1.78 + 1.51 * t, z, 5.65, 2.6, z, 0.026);
      ball(brass, 5.65, -1.78 + 1.51 * t, z, 0.15);
      break;
    case 8:
      // A tray for each batch slides into the cabinet as it is processed.
      both((s) => {
        const x = 5.63 * s;
        box(ink, x, 0, z, 1.17, 4.37, 0.72);
        const count = i ? 10 : 5;
        each(count, (j) => {
          const y = 1.81 - (j * 3.96) / count,
            p = rise(u, j / count, (j + 1) / count);
          box(s === 1 ? oak : iron, x, y, z + 0.39, 0.92, 0.29, 0.73);
          box(s === 1 ? accent : sheet, x, y, z + 0.8, 0.74 * (s === 1 ? p : 1 - p), 0.09, 0.07, true);
        });
      });
      break;
    case 9:
      // A reading head travels to the chosen row.
      box(iron, -5.41, 0.04, z, 0.32, 4.53, 0.47);
      box(accent, -5.41, (i ? 1 : -1) * 1.41 * t, z + 0.35, 0.74, 0.54, 0.66, true);
      each(13, (j) => box(iron, -5.81, -1.79 + j * 0.31, z, 0.29, 0.05, 0.09));
      both((s) => box('#173755', 3.17, s * 2.13, z, 5.4, 0.11, 0.64));
      break;
    case 10:
      // Fairground bulbs chase around the wheel.
      circleOf(k, -2.4, 0, z, 2.49, 28, 0, (a, b, d, angle, j) => {
        const on = (Math.floor(27 * u) + j) % 5 < 2;
        ball(on ? accent : iron, a, b, d, 0.103, on);
        if (on) glow(accent, a, b, d, 0.78, 0.43);
      });
      lamp(k, 3.02, 2.52, z, accent, 0.83);
      break;
    case 11:
      // Card catalogue with two moving banks of drawers.
      both((s) =>
        each(7, (j) => {
          const y = 1.91 - j * 0.62;
          const c = s === 1 && i ? iron : wood;
          const depth = rise(u, j * 0.07, 0.53 + j * 0.07);
          box(c, s * 5.36, y, z + 0.39 * depth, 1.47, 0.57, 1.12);
          box(brass, s * 5.36, y, z + 0.39 * depth + 0.62, 0.49, 0.13, 0.16);
        }),
      );
      break;
    case 12:
      // A key turns only in the lock selected by the student.
      both((s) => {
        const x = s * 5.19,
          f = (i ? -s : s) > 0 ? t : 0;
        box(wood, x, -0.66, z, 1.34, 1.42, 0.53);
        ring(brass, x, 0.04 + 0.44 * f, z, 0.5);
        rod(
          lemon,
          x,
          -0.59,
          z + 0.38,
          x + 0.49 * sin((pi * f) / 2),
          -0.59 - 0.49 * cos((pi * f) / 2),
          z + 0.38,
          0.083,
        );
        ball(ink, x, -0.59, z + 0.28, 0.19);
      });
      plank(k, 0, -1.94, z, 11.97, 0.32, wood);
      break;
    case 13:
      each(17, (j) => {
        const x = -6.01 + 0.75 * j;
        box(j % 2 ? '#b04236' : '#d7ab74', x, 2.53, z, 0.74, 0.42, 1.69, false, 0.41);
        mesh('disk', j % 2 ? '#b04236' : '#d7ab74', x, 2.11, z + 0.74, 0.37, 0.12, 0.37, false, pi / 2);
      });
      both((s) => {
        const x = s * 5.32;
        leaves(k, x, -1.62, z, 1.18, 0.26 * sin(u * 5 + s));
        mesh('disk', wood, x, -1.79, z, 0.55, 0.77, 0.57);
        ring(brass, x, -1.46, z, 0.56, false, pi / 2);
      });
      break;
    case 14:
      // Three outfeeds indicate three different jobs.
      each(3, (j) => {
        const y = 1.64 - 1.62 * j;
        box(iron, 5.52, y, z, 1, 0.96, 1.06);
        ring(j === i ? accent : ink, 5.52, y, z + 0.56, 0.33, true);
        ball(j === i ? accent : ink, 5.52, y, z + 0.51, j === i ? 0.11 + 0.17 * t : 0.09, j === i);
        rod(j === i ? accent : iron, 4.03, 0, z, 5.52, y, z, 0.04, j === i);
      });
      break;
    case 15:
      box('#1e4c49', 0, 0.03, -2.72, 12, 5.01, 0.15);
      each(25, (j) => box('#316667', -5.9 + j * 0.49, 0.04, -2.55, 0.024, 4.92, 0.02));
      each(11, (j) => box('#316667', 0, -2.4 + j * 0.49, -2.55, 11.85, 0.02, 0.02));
      both((s) =>
        each(2, (j) => {
          const x = s * 5.38,
            y = j ? 1.89 : -1.84;
          rod(iron, x, y, z, x + 0.18 * t, y + 0.16, z + 0.34, 0.035);
          ball(red, x + 0.18 * t, y + 0.16, z + 0.34, 0.133);
        }),
      );
      break;
    case 16:
      // A physical stamp descends on the answer end of the marking sheet.
      const y = 1.43 - 2.36 * rise(u, 0.1, 0.68) + 0.42 * rise(u, 0.68);
      mesh('disk', wood, 5.05, y, z, 0.19, 0.88, 0.19);
      ball(red, 5.05, y + 0.48, z, 0.38);
      box(ink, 5.05, y - 0.48, z, 1.48, 0.25, 0.87);
      box(red, 5.05, y - 0.64, z, 1.43, 0.08, 0.83);
      plank(k, 5.05, -1.81, z, 1.52, 0.18, wood);
      break;
    case 17:
      each(4, (j) => {
        const x = -4.48 + j * 2.95;
        plank(k, x, -1.19, z, 2.31, 0.26, wood);
        both((s) => box(iron, x + s * 0.93, -1.75, z, 0.14, 0.92, 0.19));
        box(sheet, x, -0.97, -1.96, 1.47, 0.07, 0.81, false, 0.19);
      });
      clock(k, 4.78, 1.81, z, 0.74, pi * u);
      break;
    case 18:
      // Seven evenings. The same dates light up as in the diary.
      ball(lemon, -4.68 + 9.36 * t, 2.43, z, 0.14, true);
      each(7, (j) => {
        const x = (j - 3) * 1.56,
          open = rise(u, j / 8, (j + 2) / 8);
        const on = (i || [0, 2, 4].includes(j)) && open > 0.4;
        box(ink, x, 0.1, z, 1.47, 4.58, 0.51);
        box(on ? brass : iron, x, 1.92, z + 0.28, 1.06, 0.56, 0.08, on);
        if (on) glow(brass, x, 1.92, z + 0.31, 1.26, 0.51);
      });
      break;
    case 19:
      both((s) => {
        const x = s * 5.3;
        box(iron, x, 0.23, z, 1.54, 3.09, 0.24);
        box(ink, x, 0.24, z + 0.14, 1.33, 2.69, 0.1);
        each(4, (j) => {
          const y = 1.23 - 0.54 * j;
          if (u > (j + 0.35) / 5)
            box(
              i ? iron : j % 2 ? sky : green,
              x + (j % 2 ? 0.09 : -0.09) * s,
              y,
              z + 0.24,
              1.03,
              0.34,
              0.12,
            );
        });
      });
      break;
    case 20:
      both((s) => box(wood, s * 4.51, -0.12, z, 0.25, 4.12, 0.48));
      each(5, (j) => {
        const x = (j - 2) * 1.62;
        rod(iron, x, -1.43, z, x, 1.56, z, 0.056);
        const p = rise(u, 0.17 + 0.065 * j, 0.68 + 0.065 * j);
        ball(i ? green : lemon, x, 1.12 - (i ? 2.14 - j * 0.26 : 2) * p, z, 0.19);
      });
      break;
    case 21:
      both((s) => {
        const x = s * 5.21;
        rod(wood, x, -2.19, z, x * 0.93, 0.21, z, 0.19);
        each(5, (j) => {
          const a = x + 0.57 * cos(j * 1.39),
            b = 0.82 + 0.62 * sin(j * 1.39);
          ball('#216652', a, b, z, 0.81);
          ball('#f19133', a, b + 0.12 * sin(u * 7 + j), z + 0.73, 0.19);
        });
      });
      break;
    case 22:
      each(3, (j) => {
        const x = -3.64 + j * 3.64;
        box(ink, x, -1.87, z, 3.18, 0.63, 1.1);
        each(8, (q) => {
          const on = i === j && t > (q + 0.17) / 8;
          box(on ? accent : iron, x - 1.24 + q * 0.35, -1.88, z + 0.56, 0.23, 0.27, 0.13, on);
        });
        both((s) => rod(iron, x + s * 1.42, -1.69, z, x + s * 1.42, -0.41, z, 0.064));
      });
      break;
  }
}
