const mint = '#5cfce1',
  silver = '#a3c2d4',
  iron = '#254159',
  carbon = '#0e2033',
  orange = '#ffaf48',
  pi = Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
export function launch(k, v, t) {
  const { box, ball, mesh, rod, text, ring, glow } = k;
  const base = -v.floor,
    start = -3.54,
    end = 4.04,
    h = 1.06;
  const phase = Math.min(2, Math.floor(t * 3));
  // Equal time intervals along x; vertical displacement is proportional to time squared.
  const u = phase === 2 ? clamp(t * 3 - 2) : clamp(t * 3 - 1);
  const drop = phase === 2 ? v.gravity : 0;
  const X = (s) => start + (end - start) * s,
    Y = (s) => h - drop * s * s;
  const x = X(u),
    y = Y(u);
  for (const bx of [-4.39, end + 0.67]) {
    box(iron, bx, base + 0.14, 0, 1.28, 0.25, 1.54);
    box(silver, bx, base + 0.31, 0, 1.02, 0.1, 1.22);
    for (const z of [-0.38, 0.38]) {
      rod(iron, bx, base + 0.36, z, bx, h, z, 0.12);
      rod(silver, bx, base + 0.36, z, bx, base + 0.96, z, 0.16);
      for (let j = 0; j < 5; j++) ring(mint, bx, base + 0.48 + j * 0.097, z, 0.165, true, pi / 2);
    }
  }
  // Ceramic rails, brass flanges and a luminous muzzle.
  for (const [dx, r, len, c] of [
    [-4.55, 0.57, 1.45, iron],
    [-5.32, 0.43, 0.23, silver],
    [-3.88, 0.5, 0.28, silver],
    [-3.72, 0.36, 0.16, carbon],
  ]) {
    mesh('disk', c, dx, h, 0, r, len, r, false, 0, 0, pi / 2);
  }
  const charge = phase ? 7 : Math.floor(t * 27);
  for (let j = 0; j < 9; j++) {
    const lit = j === charge || (!phase && j === charge - 1);
    ring(lit ? mint : carbon, -5.19 + j * 0.15, h, 0, 0.59, lit, 0, pi / 2);
  }
  if (!phase) glow(mint, -5.19 + t * 4.05, h, 0.66, 1.38, 0.58);
  for (let j = 0; j < 12; j++) {
    const a = (j * pi) / 6;
    box(
      j % 2 ? silver : mint,
      -4.63,
      h + 0.592 * Math.cos(a),
      0.592 * Math.sin(a),
      0.9,
      0.044,
      0.052,
      j % 2 === 0,
      a,
    );
  }
  ring(mint, -3.7, h, 0, 0.39, true, 0, pi / 2);
  glow(mint, -3.59, h, 0, 1.6, 0.52);
  // Ruler on the far post and separate no-force reference gate.
  box(carbon, end + 0.67, -0.17, 0, 0.25, 3.48, 0.36);
  for (let j = 0; j <= 20; j++)
    box(j % 5 ? silver : orange, end + 0.65, h - j * 0.14, 0.19, j % 5 ? 0.11 : 0.23, 0.019, 0.032, true);
  rod(silver, end, h + 0.51, 0, end + 0.67, h + 0.51, 0, 0.06);
  rod(silver, end + 0.67, h, 0, end + 0.67, h + 0.51, 0, 0.06);
  for (const r of [0.51, 0.58]) ring(r > 0.55 ? silver : mint, end, h, 0, r, r < 0.55, 0, pi / 2 - 0.25);
  for (let j = 0; j < 4; j++)
    ring(j % 2 ? orange : iron, end, base + 0.415, 0, 0.22 + j * 0.12, j % 2 === 1, pi / 2);
  if (phase > 0) {
    for (let i = 0; i < 25; i++)
      rod('#96c9f1', X(i / 25), h, -0.06, X((i + 0.48) / 25), h, -0.06, 0.017, true);
    rod(mint, start, h + 0.56, 0, start + 1.52, h + 0.56, 0, 0.034, true);
    rod(mint, start + 1.52, h + 0.56, 0, start + 1.86, h + 0.56, 0, 0.13, true, true);
    text('처음 속도', -2.55, h + 1.02, 0, 0.47, mint);
    text('힘이 없다면', end, h + 0.94, 0, 0.45, mint);
  }
  for (let i = 0; i < 40; i++) {
    const a = (u * i) / 40,
      b = (u * (i + 1)) / 40;
    rod(phase === 2 ? orange : mint, X(a), Y(a), 0, X(b), Y(b), 0, 0.038, true);
  }
  for (let j = 1; j / 8 < u; j++) {
    const a = j / 8;
    ring(phase === 2 ? orange : mint, X(a), Y(a), 0, 0.094, true);
    glow(phase === 2 ? orange : mint, X(a), Y(a), 0, 0.48);
  }
  if (phase === 2 && drop > 0) {
    ball(mint, x, h, -0.07, 0.185);
    glow(mint, x, h, -0.07, 0.9, 0.46);
    const height = Math.max(0.28, Math.min(0.38 + 0.22 * drop, y - base - 0.36));
    const bottom = y - 0.27 - height;
    rod(orange, x, y - 0.32, 0, x, bottom + 0.22, 0, 0.034, true);
    rod(orange, x, bottom + 0.22, 0, x, bottom, 0, 0.13, true, true);
    text('아래로 당기는 힘', x < -2.8 ? x + 1.42 : x - 1.42, bottom + 0.18, 0.13, 0.43, orange);
  }
  const tint = phase === 2 ? orange : mint;
  ball(tint, x, y, 0, 0.23);
  ball('#fff', x - 0.058, y + 0.072, 0.185, 0.066, true);
  ring('#fff9d3', x, y, 0, 0.228, true, 0.5, u * 11);
  glow(tint, x, y, 0.18, 1.16, 0.66);
  glow(tint, x, base + 0.04, 0.1, 0.92, 0.38);
  if (!phase) {
    text('출발 위치', start, h + 1.03, 0, 0.42, mint);
    for (let i = 0; i < 4; i++) ring(iron, start + 0.65 + i * 1.84, h, 0, 0.085);
  }
}
export function waves(k, t) {
  const { rod, box, glow, text, ball } = k;
  const offset = pi * clamp(3 * t - 1);
  const f = (s, phase) => Math.sin(2 * pi * (2.35 * s - t) + phase);
  for (let i = 0; i < 3; i++) {
    const y = 1.52 - i * 1.43,
      z = (i - 1) * 0.57,
      c = [mint, orange, '#c2afff'][i];
    const h = (s) => y + 0.37 * (i === 2 ? f(s, 0) + f(s, offset) : f(s, i * offset));
    text(['물결 A', '물결 B', '더한 높이'][i], -4.42, y, z, 0.36, c);
    box(iron, 0.66, y, z - 0.18, 8.52, 0.037, 0.047);
    for (let j = 0; j < 84; j++) {
      const x = -3.5 + j * 0.1;
      const a = h(j / 84),
        b = h((j + 1) / 84);
      rod(c, x, a, z, x + 0.1, b, z, 0.034, true);
      if (j % 2 === 0) rod(iron, x, y, z - 0.04, x, a, z - 0.04, 0.026);
      if (j % 12 === 0) ball(c, x, a, z, 0.067);
    }
    ball(c, 0.7, h(0.5), z, 0.115, true);
    glow(c, 0.7, h(0.5), z, 0.69);
  }
}
// Use the same z-up state vectors as the reader's spinning sphere experiment.
export function spin(k, v) {
  const { rod, mesh, ball, glow, text } = k;
  const ring = (color, x, y, z, r, lit, rx, ry = 0) => mesh('wire', color, x, y, z, r, r, r, lit, rx, ry);
  const { vectors } = v.spin(
    [...v.figure.querySelectorAll('.lab-controls input,.lab-controls select')].map((e) => +e.value),
  );
  const radius = 1.8,
    x = -1.38;
  const pt = ([i, j, l]) => [x + radius * i, radius * l, -radius * j];
  for (let i = 0; i < 8; i++) ring(iron, x, 0, 0, radius, false, 0, (i * pi) / 8);
  for (let i = -3; i <= 3; i++) {
    const a = (i * pi) / 8;
    ring(i ? iron : silver, x, radius * Math.sin(a), 0, radius * Math.cos(a), false, pi / 2);
  }
  for (const [i, label] of ['x', 'y', 'z'].entries()) {
    const end = [0, 0, 0];
    end[i] = 1.14;
    rod(silver, x, 0, 0, ...pt(end), 0.014);
    text(label, ...pt(end), 0.37);
  }
  vectors.forEach(({ end, label }, i) => {
    const c = i ? orange : mint;
    const tip = pt(end),
      base = pt(end.map((t) => 0.84 * t));
    rod(c, x, 0, 0, ...base, i ? 0.043 : 0.068, true);
    rod(c, ...base, ...tip, 0.14, true, true);
    ball(c, ...tip, 0.079, true);
    glow(c, ...tip, 0.66);
    text('● ' + label, 2.54, 0.42 - i * 0.78, 0, 0.42, c, 3.82);
  });
  ball('#fff', x, 0, 0, 0.094, true);
}

// The balls mark one flight sampled at equal times. The glowing plate shows
// independent detection events, never a trajectory between two electron hits.
export function detector(k, v, t) {
  const { box, rod, glow, ball, ring, text } = k;
  const y = -v.floor;
  text('공 한 개를 연속 촬영', -2.66, 1.94, 0, 0.42, mint);
  text('전자를 한 번에 하나씩 검출', 2.65, 1.94, 0, 0.42, orange);
  for (const x of [-4.77, -0.59, 1.13, 4.25]) {
    box(iron, x, y + 0.18, 0, 0.54, 0.35, 1.08);
    rod(silver, x, y + 0.22, 0, x, -1.15, 0, 0.087);
  }
  box(carbon, -2.68, -1.32, 0, 4.63, 0.32, 1.46);
  for (let j = 0; j <= 9; j++) {
    const u = j / 9,
      x = -4.77 + 4.18 * u;
    box(silver, x, -1.14, 0, 0.024, 0.028, 1.16, true);
    if (u > t * 3) break;
    const height = -0.96 + 8.84 * u * (1 - u);
    ball(mint, x, height, 0, 0.135);
    glow(mint, x, height, 0, 0.65, 0.42);
    ring(mint, x, -1.13, 0, 0.13, true, Math.PI / 2);
  }
  box(iron, 2.68, 0.05, -0.14, 4.53, 3.01, 0.38);
  box('#071324', 2.68, 0.05, 0.06, 4.28, 2.8, 0.055);
  for (let i = -6; i <= 6; i++) box('#16344a', 2.68 + i * 0.336, 0.05, 0.1, 0.013, 2.63, 0.012, true);
  for (let i = -4; i <= 4; i++) box('#16344a', 2.68, 0.05 + i * 0.303, 0.1, 4.13, 0.013, 0.012, true);
  const count = Math.floor(58 * clamp((t - 0.32) / (1 - 0.32)));
  for (let i = 0; i < count; i++) {
    const skew = Math.sin(i * 31.47) + Math.sin(i * 17.11) + Math.sin(i * 12.347);
    const x = 2.68 + skew * 0.633,
      y = 1.24 - 2.38 * ((i * 0.618034) % 1);
    ball(orange, x, y, 0.15, 0.057, true);
    glow(orange, x, y, 0.16, i === count - 1 ? 0.76 : 0.35);
  }
  text('검출 ' + count + '회', 2.68, -1.8, 0.46, 0.38, orange);
}

// Crossed polarizers. The switch sets the apparatus. Each pair of pages
// first shows the arrangement, then traces a beam through those same plates.
export function filters(k, v, u) {
  const middle = u >= 0.5,
    ray = middle ? clamp(3 * u - 2) : clamp(3 * u);
  const light = '#ffe49a',
    steel = '#6889af';
  function plate(x, angle, label) {
    k.box(iron, x, -1.89, 0, 1.26, 0.24, 1.5);
    k.rod(steel, x, -1.77, 0, x, -1, 0, 0.09);
    k.ring(steel, x, 0, 0, 1.1, true, 0, -0.65);
    for (let n = -3; n <= 3; ++n) {
      const dx = n * 0.25,
        dy = Math.sqrt(1 - dx * dx);
      const tip = (s) => {
        const d = dx * Math.cos(angle) + s * dy * Math.sin(angle);
        return [x + d * 0.8, s * dy * Math.cos(angle) - dx * Math.sin(angle), d * 0.6];
      };
      k.rod(mint, ...tip(1), ...tip(-1), 0.035, true);
    }
    k.text(label, x, 1.48, 0, 0.39, silver);
  }
  plate(-3.25, 0, '세로');
  if (middle) plate(0, pi / 4, '45°');
  plate(3.25, pi / 2, '가로');
  if (!ray) return;
  const end = -3.25 + ray * 7.8;
  for (const [x, right, fraction] of middle
    ? [
        [-3.25, 0, 1],
        [0, 3.25, 0.5],
        [3.25, 4.55, 0.25],
      ]
    : [[-3.25, 3.25, 1]]) {
    if (x >= end) continue;
    const edge = Math.min(end, right);
    k.rod(light, x, 0, 0, edge, 0, 0, 0.12 * Math.sqrt(fraction), true);
    k.glow(light, edge, 0, 0.08, 1.7 * fraction + 0.33, 0.71);
    k.text(fraction * 100 + '%', (x + right) / 2, -0.75, 0.55, 0.36, light);
  }
  if (end >= 3.25) {
    k.text(middle ? '통과' : '차단', 4.25, 0.78, 0.24, 0.42, middle ? mint : orange);
    if (!middle) k.text('0%', 4.05, -0.75, 0.55, 0.38, orange);
  }
}

// One X operation. The third page follows the same state out of the gate
// before the final measurement is displayed.
export function flip(k, v, u) {
  const x = -3.8 + 7.6 * u,
    open = clamp(3 * u - 1);
  k.box(iron, 0, -1, 0, 9, 0.28, 1.6);
  for (const z of [-0.5, 0.5]) k.rod(silver, -4.4, -0.78, z, 4.4, -0.78, z, 0.055);
  k.ring(mint, 0, 0, 0, 1.26, true, 0, -0.66);
  k.text('X', 0, 1.66, 0, 0.6, mint);
  k.box(orange, x, 0, 0.36, 1.2, 1.32, 0.22, false, 0, pi * open);
  k.text(open > 0.5 ? '1' : '0', x, 0, 0.82, 0.83, '#fff6bb');
  k.text('준비', -3.75, -1.56, 0, 0.42, silver);
  k.text(u < 0.99 ? '결과 ?' : '결과 1', 3.58, -1.56, 0, 0.42, u < 0.99 ? silver : mint);
  if (u === 1) k.glow(mint, x, 0, 0, 3, 0.65);
}
