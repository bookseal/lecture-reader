// In the kitchen, on the stairs, and at the clinic. Every vignette is a
// separate little stage. The shared slider is the only clock.
import { prop } from './props.js';
const sea = '#63f8db',
  sky = '#69bdff',
  gold = '#ffbd4c',
  red = '#ff715d',
  white = '#fff2cc',
  ink = '#233e59',
  grass = '#63d278';
const span = (u, start, end) => Math.min(1, Math.max(0, (u - start) / (end - start)));
const rows = (n, draw) => {
  for (let i = 0; i < n; i++) draw(i);
};
const pi = Math.PI;

export function story9(k, v, u) {
  const { ch, n } = v.pair.dataset;
  const id = (Number(ch) - 1) * 3 + Number(n);
  const a = span(u, 0, 0.31),
    b = span(u, 0.34, 0.64),
    c = span(u, 0.68, 0.98);
  const { box, ball, ring, rod, text, glow, mesh } = k;
  const object = (name, x, y, size, angle = 0) => prop(k, name, x, y, 0, size, angle);
  const label = (s, x, y, col = white, size = 0.41) => text(s, x, y, 1.02, size, col);
  const rod2 = (col, x, y, X, Y, r = 0.055, z = 0.3) => rod(col, x, y, z, X, Y, z, r);
  const cross = (x, y, r) => {
    for (const d of [-1, 1]) rod2(red, x - r, y - d * r, x + r, y + d * r, 0.1, 0.7);
  };
  const note = (x, lines) => {
    box(sky, x, 0.1, -0.1, 4.3, 3.45, 0.24);
    box(white, x, 0.1, 0.04, 4.08, 3.25, 0.09);
    rows(6, (i) => ring(ink, x - 1.55 + i * 0.62, 1.76, 0.13, 0.135));
    lines.forEach((s, j) => {
      if (!s) return;
      rod2(ink, x - 1.7, 0.66 - j, x + 1.7, 0.66 - j, 0.029, 0.2);
      ball(j === 2 ? red : sky, x - 1.74, 1.05 - j, 0.2, 0.11);
      label(s, x, 1.05 - j, [sea, white, gold][j], 0.43);
    });
  };
  const rays = (x, y, r, col) =>
    rows(10, (i) => {
      const t = (pi * i) / 5;
      rod2(
        col,
        x + r * 0.72 * Math.cos(t),
        y + r * 0.72 * Math.sin(t),
        x + r * Math.cos(t),
        y + r * Math.sin(t),
        0.043,
      );
    });
  const cup = (x, fill, col) => {
    box(ink, x, -0.14, 0, 1.61, 2.4, 0.86);
    if (fill > 0) box(col, x, -1.26 + 1.09 * fill, 0.45, 1.46, 2.18 * fill, 0.11);
    for (const s of [-1, 1]) rod2(white, x + s * 0.8, -1.34, x + s * 0.8, 1.08, 0.045, 0.55);
    rows(5, (i) => rod2(white, x + 0.48, -1.1 + i * 0.47, x + 0.76, -1.1 + i * 0.47, 0.025, 0.57));
  };
  const rest = (x, y, r) => {
    ball(gold, x, y, 0, r);
    ball(ink, x + r * 0.35, y + r * 0.22, 0.15, r * 0.88);
  };
  const dish = (x) => {
    mesh('orb', white, x, -0.74, 0, 1.42, 0.18, 0.8);
    mesh('orb', sky, x, -0.86, 0, 1.08, 0.13, 0.59);
  };
  switch (id) {
    case 1:
      object('camera', -3.82, 0.1, 2.4);
      object('person', -0.9, 0, 3.3);
      box(ink, 2.73, -0.85, 0, 1.9, 0.22, 1);
      box(ink, 2.73, -0.1, -0.34, 1.9, 1.54, 0.18);
      if (a < 0.5) object('person', 2.73, 0.15, 3.3);
      else cross(2.73, 0.04, 0.63);
      if (b) object('book', 0.4, -1.1 + b, 1.88 * b);
      if (c) rows(3, (i) => ring(sea, -1.99, 0.81, 0, (i + 1) * 0.21 * c, true, 0, 1));
      label(!a ? '저자' : b < 0.5 ? '출연 취소' : '빈 의자', 2.74, 1.57, a ? red : white);
      label(c ? '진행자의 해설' : '진행자', -0.87, -1.75, c ? sea : white);
      break;
    case 2: {
      rows(4, (i) =>
        box(i > 3 * u ? ink : sky, -3.3 + 2.12 * i, -1.97 + i * 0.29, 0, 2.06, 0.48 + i * 0.58, 1.9),
      );
      const d = a + b + c;
      const x = -3.3 + d * 2.12,
        y = -0.62 + 0.58 * d + 0.29 * Math.abs(Math.sin(pi * d));
      object('person', x, y, 2.38);
      rows(3, (i) => {
        if (i < 3 - d + 0.01) ball(gold, 3.23 + 0.48 * i, 1.93, 0, 0.17);
      });
      label('ATP', 2.28, 1.91, gold);
      if (!a) object('apple', -0.99, 0.07, 1.63);
      if (c) glow(sea, 4.02, 1.93, 0, 1.6);
      break;
    }
    case 3:
      cup(-2.82, 1 - 0.7 * a, red);
      rod2(white, -2.85, 0.26, -2.37, 1.87, 0.067, 0.52);
      note(1.84, [a && '열량  ✓', b && '단백질  ?', c && '단 음료']);
      label('점심', -2.82, -1.77);
      break;
    case 4:
      object('envelope', -2.93, -0.3, 3.84, -0.19 + a * 0.19);
      box(white, -2.93, 0.28, 0.45, 1.4, 0.42, 0.23);
      box(red, -2.93, 0.28, 0.46, 0.42, 1.4, 0.23);
      note(1.8, ['약 이름', a && '먹는 이유', b && '달라진 점']);
      if (c) rows(3, (i) => ring(sea, -0.74, -0.31, 0.33, c * (i + 1) * 0.18, true, 0, 0.97));
      break;
    case 5: {
      const x = -1.03 + u * 2.97;
      box(ink, 0, 0, -0.73, 8.8, 3.95, 0.26);
      box(b > 0.5 ? '#204173' : '#58a0d2', 0, 0, -0.55, 8.41, 3.54, 0.14);
      if (b < 0.5) {
        ball(gold, x, 0.5 + a * 0.29 - b, -0.28, 0.67, true);
        glow(gold, x, 0.5, -0.1, 2.6);
        rays(x, 0.5 + a * 0.29 - b, 1, gold);
      } else rest(x, 0.52, 0.6);
      rows(16, (i) =>
        box('#183140', i * 0.51 - 3.82, -1.64 + 0.11 * (i % 4), -0.23, 0.47, 0.56 + 0.18 * (i % 4), 0.17),
      );
      const w = 2.52 - a * 2.06 + c * 1.15;
      for (const side of [-1, 1])
        rows(7, (i) =>
          box(
            i % 2 ? red : '#b74341',
            side * (4.21 - (w * (i + 0.5)) / 7),
            0,
            0.66,
            w / 7 + 0.01,
            3.64,
            0.32,
          ),
        );
      label(['아침', '한낮', '저녁', '밤'][Math.round(u * 3)], 0, -1.29);
      break;
    }
    case 6:
      box(ink, 2.56, -0.06, 0, 2.55, 3.94, 0.47);
      ball(c ? sea : gold, 3.33, -0.24, 0.45, 0.19);
      box(sky, -3.15, 0, 0, 1.49, 2.13, 0.44);
      ball(gold, -3.15, 0, 0.27, 0.55);
      rows(1 + Math.floor(3 * b), (i) =>
        ring(sea, -2.14 + ((u * 3 + i) % 3) * 1.1, 0, 0.42, 0.44 + 0.22 * i, true, 0, 1.17),
      );
      if (c) rays(3.33, -0.24, 0.83, sea);
      label(c ? '들렸어!' : a ? '조용…' : '초인종', 2.54, 1.13);
      break;
    case 7:
    case 18:
    case 19: {
      const week = ['월', '화', '수', '목', '금'];
      const days = id === 18 ? 1 + Math.floor(2 * a + 2 * b) : Math.round(3 * b);
      box(white, 0.95, 0, 0, 7.1, 2.95, 0.2);
      rows(5, (i) => {
        const x = -1.79 + i * 1.36;
        label(week[i], x, 1.03);
        box(ink, x, -0.37, 0.18, 1.27, 1.73, 0.1);
        if (id === 7) {
          if (a && i % 2) ball(red, x, 0.03, 0.38, 0.24);
          if (b && (i % 2 || i === 4)) ball(sky, x, -0.75, 0.38, 0.24);
          if (c && i % 2) ring(gold, x, -0.31, 0.42, 0.56);
        } else if (i < days) ball(sea, x, -0.35, 0.4, 0.34, true);
        else if (id === 19 && a) ring(sky, x, -0.35, 0.4, 0.32);
      });
      if (id === 7) {
        rest(-3.64, 0.29, 0.7);
        label(c ? '원인 ?' : '피곤해요', -3.64, -1.19);
        if (a) label('술', -3.08, 0.07, red, 0.33);
        if (b) label('잠', -3.08, -0.68, sky, 0.33);
      } else {
        object('person', -3.75, 0.1, 2.44, -0.18 * Math.sin(u * 6 * pi));
        label(id === 18 ? days * 10 + '분' : c ? '다음 주는?' : a ? '점심 뒤' : '언제?', -3.71, -1.53, gold);
        if (c) rod2(gold, -2.22, -1.04, id === 18 ? 4.1 : 1.32, -1.04, 0.055, 0.5);
        if (c) label(id === 18 ? '10분 × 5일 = 50분' : '이번 주 세 번', 0.9, -1.86, sea);
      }
      break;
    }
    case 8: {
      const gap = 1.08 - (0.76 * (a + b + c)) / 3;
      for (const side of [-1, 1]) {
        box(ink, 0, 1.45 * side, 0, 9.28, 0.31, 1.8);
        box(gold, 0, (side * (1.32 + gap)) / 2, 0, 9.28, 1.32 - gap, 1.4);
      }
      rows(23, (i) =>
        ball(
          sky,
          ((i * 0.89 + u * 7) % 8.76) - 4.38,
          gap * 0.68 * Math.sin(i * 2.4),
          0.12 * Math.cos(i),
          0.12,
          true,
        ),
      );
      for (const side of [-1, 1]) rod2(white, 0.11, 0, 0.11, side * gap, 0.044, 0.8);
      if (c) label('좁아진 길', 2.59, 0.7);
      break;
    }
    case 9:
      for (const s of [-1, 1]) {
        object('person', s * 2.39, -0.16, 3.19);
        rays(s * 2.39, 0.85, 0.69, red);
        if (a) object('clock', s * 1.08, 0.77, 1.39);
        if (b) box(gold, s * 2.46, -1.8, 0.5, s > 0 ? 3.43 : 1.16, 0.18, 0.18);
        if (c) object('notebook', s * 3.92, -0.42, 1.96);
        label(!a ? '아야!' : b ? (s > 0 ? '길게' : '잠깐') : '언제부터?', s * 2.39, 1.97);
      }
      break;
    case 10:
      dish(-2.94);
      mesh('orb', white, -2.94, 0.03, 0, 0.67, 0.85, 0.67);
      ball(gold, -2.94, 0.06, 0.54, 0.46);
      if (a) {
        dish(0);
        rows(5, (i) =>
          mesh(
            'orb',
            i % 2 ? grass : sea,
            (i - 2) * 0.31,
            -0.5 + 0.68 * a,
            0.1 * i,
            0.3,
            0.82 * a,
            0.22,
            false,
            0,
            0,
            (2 - i) * 0.39,
          ),
        );
      }
      if (b) {
        dish(2.94);
        rows(6, (i) =>
          ball('#d07a3e', 2.37 + 0.56 * (i % 3), -0.39 + Math.floor(i / 3) * 0.55, b * 0.27, 0.3),
        );
      }
      if (c) rows(3, (i) => ring(sea, (i - 1) * 2.94, 0.02, 0.86, 1.18 * c, true));
      if (c) ['B12', '엽산', '마그네슘'].forEach((s, i) => label(s, (i - 1) * 2.94, 1.6, sea));
      break;
    case 11:
      box(ink, 2, 0, 0, 3.46, 4, 0.54);
      rows(12, (i) =>
        box(
          i === Math.floor(u * 11) ? gold : sky,
          0.85 + (i % 3) * 1.12,
          0.69 - Math.floor(i / 3) * 0.67,
          0.34,
          0.89,
          0.46,
          0.19,
        ),
      );
      label(c ? '조건 ?' : '…', 2, 1.56);
      note(-2.65, ['측정 A · B', a && 'A   단위 ✓', b && 'B   시각 ?']);
      break;
    case 12:
      ball(red, -3.91, -1.17, 0.1, 0.53);
      rod2(white, -3.91, -1, -3.91, 1.62, 0.19);
      rod2(red, -3.91, -1, -3.91, 1.2, 0.11, 0.46);
      if (a) ring(gold, -3.91, 1.2, 0.55, 0.4, true);
      if (b)
        rows(21, (i) => {
          const y = i === 20 ? 1.2 : 0.48 * Math.sin(i * 0.8) - 0.64;
          box(i === 20 ? red : sky, -2.54 + i * 0.335, (y - 1.53) / 2, 0, 0.21, y + 1.53, 0.3);
        });
      if (c) rod2(white, -2.69, -0.58, 4.44, -0.58, 0.026, 0.4);
      label(c ? '한 계절의 평균' : b ? '한 계절' : a ? '오늘 아침' : '따뜻해요', 0.58, 1.53);
      break;
    case 13:
      note(-2.36, [a && '길이', b ? '20 cm' : '20', c && '옆 자 30 cm']);
      if (a) {
        const length = 3.67;
        for (const [y, f] of [
          [0.45, 2 / 3],
          [-0.63, c],
        ]) {
          if (!f) continue;
          box(gold, 0.26 + length * f * 0.5, y, 0, length * f, 0.61, 0.23);
          if (b)
            rows(Math.floor(f * 30), (i) =>
              box(ink, 0.26 + (i * length) / 30, y + 0.15, 0.16, 0.033, i % 5 ? 0.18 : 0.32, 0.04),
            );
        }
      }
      break;
    case 14: {
      const count = 1 + Number(a > 0.5) + Number(b > 0.5);
      rows(count, (i) => {
        const x = (i - (count - 1) / 2) * 3.18 + (u - 0.5) * 1.48;
        object('car', x, -0.79, 2.86);
        rows(12 / count, (j) =>
          box(
            j % 2 ? gold : white,
            x + ((j % 4) - 1.5) * 0.51,
            0.07 + Math.floor(j / 4) * 0.52,
            0,
            0.48,
            0.49,
            0.46,
          ),
        );
      });
      if (c) label('4 + 4 + 4 = 12', 0, 1.52, sea, 0.56);
      break;
    }
    case 15:
      rows(6 - Math.floor(a * 2), (j) => {
        const angle = (pi * j) / 3;
        ball('#ff8935', -2.67 + 0.78 * Math.cos(angle), 0.78 * Math.sin(angle), 0, 0.52);
      });
      if (a) cup(2.1, a - 0.63 * b, '#ff8935');
      if (b) rod2(white, 2.1, -0.75, 2.87, 1.8, 0.076, 0.64);
      if (c) {
        object('clock', -0.18, 0, 2.03);
        label('한 쪽씩', -2.67, -1.79);
        label('한 모금', 2.1, -1.79);
      }
      break;
    case 16:
      note(-2.33, ['콩', a && '어떻게?', c && '익힌 콩 두 숟갈']);
      if (a) {
        mesh('orb', sky, 2.31, -0.52, 0, 1.76, 0.88, 1.25);
        mesh('orb', white, 2.31, -0.04, 0, 1.65, 0.6, 1.17);
        rows(Math.ceil(b * 8), (i) =>
          ball(grass, 1.33 + (i % 4) * 0.61, 0.36 + Math.floor(i / 4) * 0.33, 0.69, 0.2),
        );
        mesh('orb', white, 3.2, 1.39, 0, 0.48, 0.16, 0.26);
        rod2(white, 3.5, 1.39, 4.51, 1.82, 0.078);
      }
      break;
    case 17:
      for (const s of [1, -1]) {
        const x = -2.59 + (s < 0 ? (1.75 * (a + b)) / 2 : 0);
        label(s > 0 ? '평일' : '주말', -3.86, s * 0.86);
        box(s > 0 ? sky : sea, x + 2.4, s * 0.86, 0, 4.8, 0.55, 0.31);
        rows(8, (i) =>
          rod2(white, x + (i * 4.8) / 7, s * 0.86 - 0.28, x + (i * 4.8) / 7, s * 0.86 + 0.28, 0.019),
        );
        label('7시간', x + 2.4, s * 0.86);
        if (c) rod2(gold, x + 2.4, s * 0.48, x + 2.4, 0, 0.055);
      }
      if (c) rod2(gold, -0.19, 0, 1.56, 0, 0.054);
      break;
  }
}
