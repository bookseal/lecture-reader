import { object, actor, blue, mint, gold, oat, ink, wood, rose, leaf, ease } from './objects.js';
const { PI, sin, cos } = Math;
const all = (n, f) => {
  for (let j = 0; j < n; j++) f(j);
};
const both = (f) => {
  f(-1);
  f(1);
};
const glass = '#b6e5fc',
  stone = '#8695b4',
  brown = '#8a4739',
  cream = '#ffe094';

// Every prop stays in its own world position as the reader turns a page.
// t is reversible, so folding away a letter and retracing a spill both work backwards.
export function detail(k, v, t, props, place, lines) {
  if (!v.ordinal) return false;
  const { mesh, box, ball, rod, text, ring, glow } = k;
  const p = (a, b) => ease((t - a) / (b - a));
  const start = p(0, 1 / 3),
    change = p(1 / 3, 2 / 3),
    end = p(2 / 3, 1),
    beat = sin(PI * t);
  const tag = (s, x, y, c = oat, d = 0.39) => text(s, x, y, 1.28, d, c, 5.21);
  const item = (what, x, y, d = 1.5, z = 0.31, a = 0) => object(k, what, x, y, z, d, t, a);
  const child = (x, face = 1, mood = 0, c = blue, d = 3, y = -0.53, z = 0, reach = beat) =>
    actor(k, x, y, z, d, face, reach, mood, c, sin(t * PI * 2));
  const board = (c, x, y, w, h, z = 0, b = 0.26, a = 0) => box(c, x, y, z, w, h, b, false, 0, 0, a);
  const oval = (c, x, y, w, h, z = 0.31, b = 0.34, a = 0) => mesh('orb', c, x, y, z, w, h, b, false, 0, 0, a);
  const stick = (c, x, y, X, Y, w = 0.06, z = 0.31) => rod(c, x, y, z, X, Y, z, w);
  const desk = (x = 0, w = 5, y = -1.07) => {
    board(wood, x, y, w, 0.18, 0, 1.67);
    both((s) => board(brown, x + s * w * 0.42, (y - 2.13) / 2, 0.23, 2.13 + y, 0, 0.54));
  };
  const dial = (x, y, d) => {
    ring(gold, x, y, 0, d);
    stick(oat, x, y, x + d * 0.86 * sin(t * 7), y + d * 0.86 * cos(t * 7));
    stick(oat, x, y, x - d * 0.52, y + t * 0.29);
  };
  const beam = (x, y, c = gold) => {
    glow(c, x, y, 0.72, 2.51, 0.51);
    all(7, (j) => {
      const a = (j * PI * 2) / 7 + t;
      stick(c, x + 0.61 * cos(a), y + 0.61 * sin(a), x + 0.87 * cos(a), y + 0.87 * sin(a), 0.028, 0.89);
    });
  };
  const bread = (x, y, d = 1, z = 0.59) => {
    oval(wood, x, y, 0.82 * d, 0.54 * d, z);
    all(3, (j) =>
      oval(cream, x + (j - 1) * d * 0.36, y + 0.14 * d, 0.07 * d, 0.21 * d, z + 0.31, 0.06, -0.48),
    );
  };
  const oven = (x, y) => {
    board(ink, x, y, 2.89, 2.38, 0, 1.31);
    board(stone, x, y, 2.64, 2.11, 0.69);
    board(ink, x, y - 0.21, 2.31, 1.35, 0.88);
    all(3, (j) => ball(j === 0 ? rose : ink, x + (j - 1) * 0.79, y + 0.71, 0.91, 0.14));
  };
  const lamp = (x, y, c) => {
    stick(ink, x, 2.74, x, y + 0.26);
    ball(c, x, y, 0.16, 0.32, true);
    glow(c, x, y, 0.27, 2.93, 0.74);
  };
  // Sequential plates start a little later than the atlas pages.
  if (!v.pair && v.el?.dataset.kind !== 'example') {
    const first = p(0.065, 0.44),
      middle = p(0.44, 0.715),
      last = p(0.715, 1);
    switch (Number(v.episode) * 100 + v.ordinal) {
      case 302:
        both((s) => {
          const x = 2.34 * s;
          child(x, -s, s < 0 ? first : -middle, s < 0 ? mint : rose);
          item('file', x + s * 1.23, -0.56, 1.57);
          tag('2회', x + s * 1.23, -0.47);
          if (s < 0) {
            child(-0.87 - first * 0.42, -1, 1, gold, 2.06, -1.1, 0.31, first);
            item('heart', -1.67, 0.84, 0.84 * first);
          } else ring(stone, 2.27, -0.26, -0.17, 1.52 * middle + 0.06);
        });
        if (t > 0.77) tag('그날 어땠나요?', 0, 1.52);
        break;
      case 304: {
        child(-3, 1, -middle);
        all(37, (j) => {
          const x = (j % 8) * 0.69 - 1.32,
            y = 1.49 - Math.floor(j / 8) * 0.65;
          item('card', x, y, 0.73);
        });
        const x = -0.94 + 3.08 * first,
          y = 0.88 - 2 * first;
        item('card', 2.14, -1.12, 0.76 + 1.71 * middle - 0.91 * last, 0.6);
        ring(gold, x, y, 1, 0.57 + 0.56 * middle - 0.34 * last);
        stick(wood, x + 0.37, y - 0.31, x + 1.28, y - 1.01, 0.101, 1);
        if (t > 0.5) tag(t < 0.84 ? '내가 문제야?' : '고칠 점 하나', 2.14, -1.12);
        break;
      }
      case 305:
        board(oat, -1.69, 0, 3.31, 3.32);
        box(oat, 1.69 * first, 0, 1.62 * beat, 3.31, 3.32, 0.25, false, 0, PI * (1 - first));
        stick(ink, 0, -1.64, 0, 1.64, 0.024);
        if (first > 0.49) tag('두 번 참석', -1.64, 0.76);
        if (middle > 0.26) tag(last > 0.36 ? '그때 어땠나요?' : '기분은…', 1.69, 0.76);
        item('pencil', -2.41 + 3.41 * middle, -0.42 + 0.21 * sin(t * 13), 2.01, 0.96);
        break;
      case 401:
        both((s) => {
          desk(s * 2.36, 3.97);
          const h = s < 0 ? 0 : last;
          item('plane', s * 2.56 - h, -0.68 + 1.97 * h, 2.46, 0.44, 0.77 * h);
          child(2.24 * s, -s, s > 0 ? middle : -last, s > 0 ? mint : blue, 2.56, 0.18, -0.87);
        });
        item('heart', 2.37 * first, 1.56, 0.73 + middle * 0.53);
        if (last > 0.56) beam(1.49, 1.21);
        break;
      case 402:
        dial(3.37, 0.96, 0.87);
        child(-3.56 + t * 2, 1, -first + last * 2);
        board(wood, 1.01, -1.56, 3.57, 0.84);
        board(ink, 1, 0.16, 3.58, 2.67, -1.44);
        item('book', 1 - 1.72 * last, -0.49, 1.74, 0.13);
        all(6, (j) => board(stone, 1, 1.33 - j * 0.44 * first + middle * j * 0.44, 3.66, 0.41, 1.16));
        if (t > 0.33) tag(middle > 0.53 ? '야간 대출' : '오늘 마감', 1.11, -1.56);
        break;
      case 403:
        desk(0.84, 5.63);
        item('screen', 0.83, 0.38, 3.69);
        child(-3.14, 1, last);
        all(4, (j) =>
          ball(
            j === 0 ? mint : stone,
            -0.33 + 0.79 * j,
            0.22,
            0.83,
            0.14 * (j === 0 ? 1 + middle : 1 - last * 0.91),
          ),
        );
        item('hand', -2.21 + 1.86 * t, -0.79 + 0.73 * last, 1.29, 1.06);
        if (last > 0.51) {
          beam(-0.33, 0.22, mint);
          tag('한 번에 끝!', 1.08, 1.68);
        }
        break;
      case 502:
        ball(gold, 0, 1.42, 0.08, 0.1, true);
        both((s) => {
          item('eye', 1.67 * s, 0.98, 1.31);
          item('brain', s * 1.74, -1.13, 1.83);
          const f = s < 0 ? first : middle;
          stick(
            s < 0 ? gold : mint,
            s * 2.34,
            1.52,
            s * (2.34 - 4.08 * f),
            1.52 - 2.46 * f,
            0.068,
            0.69 + s * 0.16,
          );
          stick(blue, s * 0.91, -1.05, s * (0.04 + 0.66 * last), -1.05, 0.12);
        });
        if (last > 0.34) tag('끊긴 길', 0, -1.61);
        break;
      case 503:
        item('snow', -2.29, 1.03, 1.56);
        stick(wood, 2.31, 0.47, 2.31, 1.46, 0.11);
        all(3, (j) => stick(wood, 2.31, 0.75, 1.96 + j * 0.35, 0.45, 0.067));
        item('shovel', -2.31, -1.34 + 0.89 * first, 1.63);
        item('chicken', 2.31, -1.24 + 0.84 * middle, 1.68);
        both((s) =>
          item(
            'hand',
            s * (3.68 - (s < 0 ? first : middle) * 0.79),
            -1.31 + 0.61 * (s < 0 ? first : middle),
            1.17,
          ),
        );
        if (last > 0.52) beam(2.31, 0.9);
        if (last > 0.52) tag('닭발을 봤어요', 1.23, 1.69);
        break;
      case 505:
        board(oat, 0, 0.18, 8.04, 3.31);
        item('snow', -2.15 + last * 4.31, 0.92, 1.48, 0.61);
        all(3, (j) =>
          stick(wood, 2.15 - last * 4.31, 1.23, 1.84 + j * 0.31 - last * 4.31, 0.57, 0.088, 0.68),
        );
        if (first > 0.28) {
          item('shovel', -1.94, -0.79, 1.21, 0.61);
          item('chicken', 1.94, -0.79, 1.51, 0.61);
        }
        ring(rose, -2.15 + last * 4.31, 0.89, 0.89, 0.06 + middle * 0.74);
        item('pencil', -1.37 + last * 4.31, 0.31 + 0.31 * beat, 1.41, 1.21, 0.78);
        break;
      case 602:
        all(4, (j) => {
          const x = (j - 1.5) * 2.32;
          board(wood, x, 0, 2.12, 3.54, -0.81);
          board(ink, x, -0.13, 1.78, 3.26, -0.58);
          child(x, 1, j === 3 ? 1 : -0.54, [stone, blue, ink, gold][j], 2.26, -0.67, -0.21);
          if (j === 0) stick(wood, x + 0.53, -1.71, x + 0.49, -0.43);
          if (j === 1) item('pill', x, -0.62, 1.03, 0.43);
          if (j === 2) item('star', x, 0.86, 0.78);
        });
        child(-3.74 + t * 7.24, 1, -first + 1.53 * last, mint, 1.91, -1.12, 1.39);
        break;
      case 603:
        child(
          -1.46,
          1,
          last * 2 - first,
          blue,
          3.38 - 0.47 * first + 0.47 * last,
          -0.44 - 0.47 * middle + 0.41 * last,
        );
        child(2.44, -1, 1, mint);
        item('cup', 1.63 - last * 2.42, -0.73 + 0.81 * last, 1.44);
        both((s) => item('heart', -1.41 + s * 0.73, 1.31, 1.01 * (1 - first) + 0.01));
        if (t > 0.37) tag(last > 0.29 ? '다시 살필 힘' : '기운이 없어요', -0.21, 1.57);
        break;
      case 604:
        child(-3.46, 1, 0.41);
        all(5, (j) => {
          const x = j * 1.13 - 0.97;
          child(x, -1, last - 0.41, gold, 1.86, -0.98);
          const y = 1.36 - 0.19 * j;
          stick(
            mint,
            -2.29,
            0.13,
            -2.29 + (x + 2.29) * p(0.23 + j * 0.081, 0.63 + j * 0.081),
            0.13 + y * beat,
            0.039,
          );
          ball(gold, x, 0.49 + middle * 0.41, 0.13, 0.13);
        });
        if (last > 0.43) tag('각자의 출발점', 0.77, 1.57);
        break;
      case 702:
        desk(-0.29, 6.57);
        all(6, (j) => {
          const q = p(j * 0.052, 0.26 + j * 0.056);
          if (q) board(j % 2 ? blue : wood, -2.21, -0.87 + 0.36 * j + 1.44 * (1 - q), 1.74, 0.33);
        });
        item('book', 1.31, 0.16, 2.63, 0);
        item('pencil', 1.73 + sin(t * 16) * 0.31, 0.51 + 0.73 * last, 1.77, 0.97, 2.71);
        if (last > 0.23) {
          ring(gold, 1.93, 0.08, 1.03, 0.69);
          tag('내 이야기는?', 1.21, -1.42);
        }
        break;
      case 704:
        both((s) => desk(s * 2.29, 3.94));
        item('book', -2.16, -0.31, 2.23);
        board(oat, 2.11, 0.02, 2.77, 1.88);
        dial(0, 1, 0.72);
        item('pencil', -2.31 + 3.4 * middle + 1.71 * last, 0.52 + 0.22 * sin(t * 15), 1.57, 0.49, -2.83);
        stick(ink, 1.29, -0.11, 1.31 + 1.52 * last, -0.11, 0.037);
        tag('읽은 책', -2.31, -1.21);
        tag('직접 쓴 글', 2.21, -1.21);
        break;
      case 705:
        all(8, (j) => board(j % 2 ? rose : blue, -4.14 + j * 0.36, 0.24, 0.32, 2.05 + cos(j) * 0.47));
        desk(-2.81, 3.42);
        board(oat, 1.41, 0.14, 3.83, 3.33);
        all(4, (j) => {
          const f = p(0.1 + j * 0.126, 0.34 + j * 0.125);
          stick(ink, 0.16, 1 - j * 0.57, 0.17 + f * 2.38, 1 - j * 0.57, 0.038);
        });
        item('pencil', 0.81 + 1.87 * first, 1.29 - 1.63 * middle + 0.49 * last, 1.77, 0.73, 2.8);
        if (middle > 0.89) ball(rose, 2.59, -0.71, 0.32, 0.11);
        break;
      case 802:
        board(wood, -1.14, 0, 3.86, 3.86);
        all(9, (j) =>
          both((s) => {
            const a = (j - 4) * 0.41;
            if (s === -1) stick(ink, -1.14 + a, -1.64, -1.14 + a, 1.64, 0.019);
            else stick(ink, -2.78, a, 0.49, a, 0.019);
            if (j < first * 7 + 1) ball(s < 0 ? oat : ink, -1.14 + a, s * 0.35, 0.36, 0.17);
          }),
        );
        item('screen', 2.64, 0.22, 2.93);
        item('file', 4.29 - 1.82 * last, -1.14 + 1.24 * last, 1.97, 0.87);
        ring(gold, -1.12 + 3.72 * middle, 0.38, 0.72, 0.71 - 0.66 * last);
        if (first > 0.49 && !last) tag('승리', 2.57, 0.37);
        break;
      case 804:
        board(oat, -1.78, 0, 3.47, 3.75);
        box(oat, 1.78 * first, 0, 1.77 * beat, 3.47, 3.75, 0.26, false, 0, PI * (1 - first));
        if (first > 0.4) tag('시험에서 물은 것', -1.71, 1.21);
        if (middle > 0.31) tag('지금 할 수 있는 것', 1.78, 1.21);
        item('file', -1.78, -0.32, 1.94);
        item('pencil', 1.78, -0.31, 1.96, 0.5, t * 0.5);
        ring(rose, 1.78, -0.31, 0.78, 0.11 + last * 1.08);
        break;
      case 805:
        child(-3.56, 1, last);
        item('screen', 3.24, 0.14, 2.68);
        both((s) =>
          all(4, (j) => {
            const q = s < 0 ? first : middle;
            ball(j < (s < 0 ? 3 : 4) * q ? mint : stone, s * 1.34, 1.14 - j * 0.72, 0.28, 0.224);
          }),
        );
        item('book', -2.46, -1.19 + 0.63 * last, 1.37);
        if (last > 0.39) tag('직접 설명해 보기', -2.36, 1.62);
        break;
      default:
        return false;
    }
    return true;
  }
  if (v.el?.dataset.kind !== 'example') return false;
  switch (Number(v.episode) * 100 + v.ordinal) {
    case 301: {
      // One person wears both badges.
      child(-0.93, 1, end);
      item('microphone', -0.27, 0.25, 1.36, 0.65, 0.44);
      const y = 0.14 - 1.24 * change;
      item('notebook', 2.32, y, 2.29);
      item('pencil', 2.14 + 0.41 * sin(t * 12), y + 0.12, 1.38, 0.71, -2.1);
      if (t > 0.2) tag('기록자', -1, -0.58, mint);
      if (t > 0.55) tag('이야기꾼', -1, -1.13, gold);
      if (t > 0.43)
        all(3, (j) => ball(oat, 0.58 + j * 0.37, 0.45 + change * 0.77 + sin(t * 11 + j) * 0.14, 0.61, 0.088));
      break;
    }
    case 304: {
      child(-3.28, 1, start - change * 2);
      item('microphone', -2.68, 0.18, 1.14, 0.47);
      all(6, (j) => {
        const x = (j % 3) * 1.78 - 0.77,
          y = 0.96 - Math.floor(j / 3) * 1.71,
          pick = j === 5 ? change : 0;
        item(
          'card',
          x - pick * 2.38,
          y + pick * 0.49,
          1.86 + pick * (1.36 + 0.23 * sin(t * 19)),
          0.16 + pick * 0.83,
          sin(j) * 0.12,
        );
        if ((j === 1 || j === 3) && t > 0.16 && !change) tag('잘 들었어요', x, y, mint, 0.32);
        if (j === 5 && t > 0.42) tag('어려웠어요', x - pick * 2.38, y + pick * 0.49, rose);
      });
      break;
    }
    case 305: {
      const reach = 0.89 - 0.72 * end;
      child(-2.61 + 0.51 * start - 0.35 * end, 1, -end, blue, 3, -0.53, 0, reach);
      const x = 0.42 + 1.28 * end,
        y = 0.28 - 1.55 * end;
      board(brown, 1.71, -1.29, 3.37, 1.41, -0.15, 1.51);
      board(ink, 1.72, -1.28, 3.04, 0.91, 0.64);
      const fold = end * 1.52;
      // Fold the lower half toward the camera before sliding into the drawer.
      box(oat, x, y + 0.39, 0.72, 1.81, 0.78, 0.054);
      box(oat, x, y - 0.39 * cos(fold), 0.72 + 0.39 * sin(fold), 1.81, 0.78, 0.054, false, -fold);
      if (end < 0.88) tag('신청서', x, y + 0.41, glass, 0.34);
      board(wood, 1.72, -1.81 + 0.53 * end, 3.22, 0.93, 1.41, 0.13);
      ball(gold, 1.72, -1.81 + 0.53 * end, 1.53, 0.12);
      if (t > 0.15) tag(change < 0.61 ? '점수부터 올리자' : '다음 시험도 잘 보면…', -0.76, 1.56);
      all(3, (j) =>
        board(j < change * 3 ? mint : stone, 2.41 + j * 0.47, 0.02 + j * 0.16, 0.33, 0.81 + j * 0.31, -0.17),
      );
      break;
    }
    case 307:
      item('chair', 0, -0.76, 2.61);
      child(-3.78 + 1.87 * change, 1, start);
      child(3.23 - 0.58 * start + 0.86 * end, -1, -change, rose);
      if (t > 0.17) tag('앉아도 돼요?', -2.42, 1.41);
      if (t > 0.51) tag('…', 3.23, 1.42);
      break;
    case 310: {
      child(-2.67, 1, 1 - end);
      child(2.84, -1, 0.62, rose);
      item('bag', 2.11, -0.97, 1.94, 0.68);
      if (change < 0.95)
        item(
          'envelope',
          -1.89 + 3.98 * p(0.07, 0.57),
          -0.42 + 0.86 * sin(t * 5.48) - 0.41 * change,
          1.52 - 0.45 * change,
          0.54,
        );
      if (t > 0.18 && t < 0.57) tag('같이 걸을래?', -0.09, 1.31);
      if (t > 0.57) item('heart', -2.71, -0.48, 0.94 + 0.24 * sin(28 * t), 0.68);
      break;
    }
    case 401:
      both((s) => {
        desk(s * 2.48, 3.51);
        child(s * 2.61, -s, s > 0 ? end : -end, s > 0 ? mint : blue, 2.44, 0.06, -0.83);
        item('bottle', s * 3.27, -0.34, 1.48);
        item('pear', s * 1.94, -0.53, 1.31);
        item('cup', s * 2.56, -0.78, 0.79);
      });
      all(3, (j) =>
        child(
          -3.38 + j * 2.17 + (4 - j * 0.95) * p(0.17, 0.98),
          1,
          1,
          [gold, rose, leaf][j],
          1.54,
          -1.37,
          1.54,
        ),
      );
      break;
    case 402: {
      child(-2.64, 1, 1);
      child(4.38 - 2.54 * t, -1, 1, rose, 2.93);
      desk(-0.44, 3.26);
      dial(2.24, 1.09, 0.64);
      item('book', -1.71 + 2.94 * end, -0.53 + 0.54 * beat, 1.67, 0.52);
      lamp(-0.09, 1.47, gold);
      if (t > 0.24) tag('밤 9시까지', -0.23, -1.29);
      break;
    }
    case 403: {
      desk(0, 6.21);
      const x = -1.81 + t * 1.52,
        y = 0.03 + 0.97 * t,
        angle = -0.88 * p(0.35, 0.98);
      item('kettle', x, y, 2.69, 0.04, angle);
      item('hand', x - 0.88, y + 0.48 * t, 1.02, 0.54);
      item('cup', 0.98, -0.64, 1.63);
      if (t < 0.52) tag(t < 0.24 ? '뚜껑' : '손잡이', x - (t < 0.24 ? 0 : 1.19), 1.37);
      if (t > 0.5)
        all(12, (j) => {
          const q = (j / 12 + t * 0.86) % 1;
          ball(glass, 0.96 + sin(q * PI) * 0.12, (y - 0.39) * (1 - q) - 0.32 * q, 0.34, 0.074, true);
        });
      break;
    }
    case 409: {
      const x = -2.47 + 2.88 * start + 2.92 * end,
        y = 1.24 - 2.72 * start + 2.84 * end;
      item('bag', -2.84, -1.16, 2.46);
      item('plane', x, y, 2.61, 0.21, end * 0.41 - 0.68 * beat);
      board(
        mint,
        -2.51 + 2.87 * change + 2.92 * end,
        -0.94 - 0.32 * change + 2.78 * end,
        0.61,
        0.22,
        0.91,
        1.59,
      );
      all(4, (j) => stick(glass, -4.26 + t, -0.24 + j * 0.47, -3.29 + t, 0.03 + j * 0.47, 0.026));
      if (end > 0.4) beam(x, y);
      break;
    }
    case 412: {
      child(-1.29 + 0.53 * end, 1, end, blue, 2.28, -1.04, 0.39, 1);
      const a = end * 1.24;
      board(brown, 1.14, -0.24, 3.06, 3.62, -0.49);
      board(ink, 1.14, -0.24, 2.72, 3.46, -0.31);
      const x = 2.49 - 1.34 * cos(a),
        z = -0.13 + 1.34 * sin(a);
      box(mint, x, -0.24, z, 2.68, 3.41, 0.13, false, 0, a);
      ball(gold, 2.49 - 2.39 * cos(a), 0.41 - 1.12 * change, z + 1.12 * sin(a) + 0.12, 0.16);
      if (end > 0.5) glow(gold, 0.68, -0.42, 0.05, 3.46, end * 0.48);
      break;
    }
    case 501:
      desk(0, 6.2);
      child(-1.96, 1, 1, blue, 3.45, -0.16, -1.18);
      item('book', -0.38, -0.39, 1.88);
      item('phone', 2.02, 0.18, 2.71);
      if (t > 0.46) beam(2.04, 0.44, mint);
      if (t > 0.65) tag('먼저 온 문자', 2.09, 1.64);
      all(4, (j) =>
        ball(t < 0.55 ? gold : mint, -1.89 + j * (0.31 + 0.63 * change), 0.85 - 0.15 * j, 0.31, 0.066),
      );
      break;
    case 504: {
      item('door', -2.99, -0.29, 3.71, -1.12);
      item('umbrella', -1.42, -0.62, 2.94, 0.24, 0.42);
      const wet = 1 - change + end;
      oval(blue, 0.76, -1.83, 1.94 * wet + 0.06, 0.16, 0.26, 1.34);
      item('bottle', 2.61 - 0.41 * wet, -0.78 - 0.66 * wet, 2.71, 0.31, 1.59 * wet);
      if (end > 0.23) all(8, (j) => ball(glass, 1.31 - j * 0.113, -1.46 - j * 0.049, 0.55, 0.094));
      break;
    }
    case 505: {
      const x = -1.8 + 3.63 * end,
        y = 0.37 - 0.86 * start + 1.37 * change - 0.78 * end;
      item('door', 2.88, -0.19, 3.96, -0.94);
      item('bag', -1.91, -0.92, 3.44, 0.18);
      item('hand', x - 0.37, y + 0.27, 1.42, 0.44);
      if (change > 0.05) item('key', x, y, 1.46, 0.61);
      if (end > 0.79) beam(x + 0.51, y - 0.15);
      break;
    }
    case 506: {
      // Pull back from one individual card to a mosaic.
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
      const scale = 1 + 1.76 * (1 - p(0.22, 0.88));
      heart.forEach((row, h) =>
        [...row].forEach((on, j) => {
          const x = (j - 3) * 0.71 * scale,
            y = (2.5 - h) * 0.62 * scale;
          if (Math.abs(x) > 5.1 || Math.abs(y) > 2.35) return;
          ball(oat, x, y - 0.14 * scale, 0, 0.194 * scale);
          box(
            on === '1' ? rose : blue,
            x,
            y,
            0.3,
            0.65 * scale,
            0.51 * scale,
            0.095,
            false,
            (1 - end) * sin(j + h + t * 3) * 0.66,
          );
        }),
      );
      break;
    }
    case 511:
      item('window', -1.94, 0.64, 2.92, -1.1);
      lamp(-2.08, 1.78, gold);
      desk(0.14, 6);
      both((s) => {
        const x = s * 1.89,
          wilt = s < 0 ? p(0.39, 0.93) : 0;
        board(wood, x, -0.72, 0.92, 0.61, 0.16, 0.75);
        stick(leaf, x, -0.42, x + 0.51 * wilt, 0.48 - 0.72 * wilt);
        both((a) =>
          oval(
            leaf,
            x + 0.41 * wilt + a * 0.29,
            0.36 - 0.68 * wilt,
            0.44,
            0.19,
            0.32,
            0.19,
            a * (0.58 - 1.53 * wilt),
          ),
        );
        if (s > 0) all(3, (j) => ball(blue, x + j * 0.24 - 0.19, -0.36 + 0.17 * beat, 0.62, 0.061));
      });
      break;
    case 602: {
      // The passenger stays by the same window as the street passes behind them.
      board(glass, 0, 0.22, 9.71, 4.14, -2.58);
      const x = 1.42 - 4.85 * t;
      board(oat, x, 0.48, 2.43, 2.79, -1.86);
      board(rose, x, 1.03, 1.13, 0.32, -1.53);
      board(rose, x, 1.03, 0.32, 1.19, -1.53);
      child(x + 1.23, -1, -0.41, leaf, 2.16, -0.14, -1.11);
      stick(wood, x + 0.61, -1.13, x + 0.89, 0.47, 0.078, -0.92);
      stick(wood, x + 0.68, 0.47, x + 1.08, 0.47, 0.069, -0.92);
      item('house', x + 3.21, 0.11, 2.41, -1.39);
      both((s) => board(ink, s * 4.69, 0, 0.41, 4.41, -0.17));
      board(gold, 0, -1.51, 9.78, 1.08, -0.31);
      child(-2.63, 1, -change);
      item('chair', -2.67, -0.93, 2.14, -0.42);
      if (t > 0.52) tag('매일 지나던 길인데…', 0.64, -1.53);
      break;
    }
    case 607:
      both((s) => item('chair', s * 1.28, -0.91, 2.53));
      item('bag', -1.24 + 1.26 * start, -0.66, 2.28, 1.01, -0.1 * change);
      child(4.12 - 2.54 * p(0.38, 1), -1, -end, rose, 2.24, -0.86, 1.24);
      if (t > 0.3) stick(rose, 0, -1.76, 0.56 + 1.09 * change, -1.76, 0.062, 1.49);
      break;
    case 608:
      child(-2.36 + t, 1, -end);
      board(stone, 2.63, -1.72, 4.56, 0.13);
      all(2, (j) => {
        const x = 1.47 + j * 2.18 + 1.32 * end;
        board(blue, x, -0.61, 2.12, 1.46);
        board(oat, x, -0.21, 2.11, 0.56, 0.19);
        all(3, (m) => board(ink, x + (m - 1) * 0.62, -0.21, 0.51, 0.46, 0.32));
        both((s) => ball(ink, x + s * 0.61, -1.46, 0, 0.23));
      });
      if (start < 0.99) item('ticket', -1.52 + 1.69 * start, 0.13 - 0.68 * start, 1.83, 0.57, -start * 0.54);
      if (t > 0.25)
        all(5, (j) => {
          const q = p(0.19 + j * 0.043, 0.66 + j * 0.038);
          ball(gold, 0.56 - 2 * q, 0.86 + sin(q * 3.14) - q * 1.78 + j * 0.14, 0.58, 0.14);
        });
      if (end > 0.23) tag('다음 주 · 역 앞', 1.69, 1.3);
      break;
    case 611: {
      board(ink, -1.11, -0.04, 5.86, 4.16, -1.56);
      const gap = 1.28 - 0.84 * start + 1.51 * change - 0.31 * end;
      both((s) => board(stone, -1.11 + s * (gap + 1.02), -0.04, 2.03, 4.03, -1.31));
      child(-2.64, 1, 1, blue, 2.53, -0.68, -0.83, start);
      const x = 3.96 - 4.21 * p(0.28, 0.84);
      child(x, -1, end, rose, 2.91, -0.55, -0.27);
      item('box', x - 0.21, -0.72, 1.78, 0.53);
      if (end > 0.41) tag('고맙습니다', x, 1.37);
      break;
    }
    case 612: {
      stick(stone, -4.4, 1.66, 0.23, 1.66, 0.162);
      stick(stone, 0.14, 1.66, 0.14, 1.04, 0.166);
      board(wood, 0, 0.03, 7.68, 0.25, -0.37, 2.38);
      all(4, (j) => ball(blue, 0.14, 0.98 - 0.88 * ((t * 2.7 + j * 0.25) % 1), 0.16, 0.083));
      oval(brown, 0.13, -0.04, 0.31 + 2.18 * t, 0.16 + t * 0.43, 0.57);
      const c = t > 0.47 ? gold : ink;
      ball(c, -2.43, -0.48, 0.81, 0.37, true);
      if (t > 0.47) glow(gold, -2.31, -0.51, 0.97, 4.36, 0.69);
      child(2.84, -1, -change, blue, 1.82, -1.26, 1.1);
      break;
    }
    case 702:
      oven(2.09, -0.63);
      child(-3.12, 1, 1);
      item('phone', -1.99, 0.19, 2.46, 0.29, -0.19 * start);
      bread(-0.34, -0.51, 0.73);
      if (t > 0.18) all(Math.ceil(3 * change), (j) => bread(-2.01, 0.71 - j * 0.45, 0.31, 0.53));
      if (t > 0.59) tag('아직 빈 오븐', 2.04, 1.08);
      break;
    case 703: {
      child(-3.11, 1, -end);
      desk(0.57, 5.22);
      all(7, (j) => {
        const q = p(j * 0.071, j * 0.071 + 0.31);
        if (q > 0) board(oat, -0.62, -0.89 + 0.18 * j + 1.31 * (1 - q), 1.92, 0.157, 0.32, 1.04);
      });
      item('pencil', -0.84 + change * 2.72, 0.33 + 0.48 * sin(PI * start), 1.66, 0.74, 2.82);
      item('notebook', 2.01, -0.15, 1.92);
      if (end > 0.16) tag('내 곡  ＿＿', 2.03, 0.98);
      all(4, (j) => {
        const x = -2.04 + j * 0.61,
          y = 1.03 + sin(j + t * 6) * 0.24;
        ball(gold, x, y, 0.28, 0.126);
        stick(gold, x + 0.09, y, x + 0.09, y + 0.46, 0.034);
      });
      break;
    }
    case 707: {
      board(ink, 1.35, 0.18, 5.64, 3.89, -1.52);
      board(glass, 1.35, 0.18, 5.21, 3.51, -1.11);
      const x = 0.09 + 2.77 * t;
      all(5, (j) => oval(oat, x + 0.41 * (j - 2), 0.74 + cos(j) * 0.16, 0.49, 0.35, -0.41));
      oval(stone, x, -1.03, 0.87, 0.14, -0.21);
      child(-1.99, 1, 1, mint, 3.16, -0.58, 0.57, 1);
      item('hand', -0.84, 0.28, 1.26, 0.72);
      if (t > 0.46) all(6, (j) => ball(gold, -1.68 + ((x + 1.68) * j) / 5, 0.31 - j * 0.27, 0.97, 0.063));
      if (t > 0.77) tag('저 그림자!', -1.87, 1.51);
      break;
    }
    case 708:
      board(oat, 0.39, 0, 5.73, 3.64, -0.12);
      all(20, (j) => {
        const x = ((j % 5) - 2) * 1.04 + 0.39,
          y = (1.5 - Math.floor(j / 5)) * 0.78;
        board(j < start * 8 ? mint : j < 8 + change * 10 ? gold : stone, x, y, 0.92, 0.65, 0.17);
        if (j === 4) item('plane', x, y, 0.82, 0.48);
      });
      item('pencil', -3.44 + t * 1.03, 1.27 - t * 2.74, 1.66, 0.52, -1.33);
      if (end > 0.21) tag('남은 날은 이틀', 0.19, -1.84);
      break;
    case 711: {
      all(4, (j) => {
        child(-3.97 + j * 0.91, 1, -change, [mint, rose, gold, blue][j], 1.91, -0.97);
        item('ticket', -3.71 + j * 0.91, -0.88, 0.48, 0.36);
      });
      board(wood, -2.58, -1.99, 4.54, 0.31, 0.13, 2.14);
      all(19, (j) =>
        oval(blue, -0.23 + j * 0.27, -1.72 + 0.48 * change * sin(j * 0.64 + t * 11), 0.44, 0.57, -0.03),
      );
      item('boat', 2.12, -0.69 + sin(t * 12) * change * 0.37, 2.42, 0.1, 0.46 * change * sin(t * 11));
      if (change > 0.46) item('rain', 2.31, 0.57, 3.71, 0.52);
      if (end > 0.49) tag('오늘은 결항', 1.88, 1.57);
      break;
    }
    case 803:
      both((s) => {
        const x = s * 2.28;
        desk(x, 3.85);
        child(x, -s, 0.4, s > 0 ? mint : blue, 3.11, -0.11, -0.78);
        item('file', x - 0.52 * s, -0.38, 1.42, 0.66);
        item('pencil', x + 0.01 * s, -0.08 + 0.26 * sin(t * 16), 1, 0.83, 2.86);
        if (change > 0.62) tag('90점', x, -1.11, mint);
      });
      item('screen', 3.71, 0.39, 1.68);
      if (t > 0.19 && t < 0.66) all(5, (j) => ball(gold, 3.08 - j * 0.31, 0.37 - j * 0.18, 0.99, 0.082));
      break;
    case 807:
      both((s) => {
        const x = s * 1.74,
          h = 0.12 + (s > 0 ? 2.74 : 2.58) * start;
        board(blue, x, -1.76 + h / 2, 1.14, h);
        tag('매출', x, -1.44);
        all(9, (j) => {
          if (j < change * (s > 0 ? 8 : 3)) ball(gold, x + s * 1.23, -1.61 + j * 0.31, 0.56, 0.177);
        });
        if (change > 0.76) tag(s > 0 ? '월급 8' : '내 월급 3', x + s * 1.21, s > 0 ? 1.18 : -0.21, gold);
      });
      if (end > 0.21) dial(0, 1.18, 0.48);
      break;
    case 808: {
      // Ten shop slips feed the same running total.
      const stock = [2, 1, 3, 4, 1, 2, 5, 2, 3, 1],
        count = Math.floor(10 * p(0.17, 0.79));
      desk(0.11, 7.5, -1.4);
      item('screen', 1.92, 0.03, 3.61, 0.03);
      all(10, (j) => {
        const q = p(0.06 + j * 0.057, 0.28 + j * 0.06),
          x = -3.39 + (j % 5) * 0.56,
          y = 0.91 - 1.13 * Math.floor(j / 5);
        if (q < 0.99) {
          item('file', x + (1.69 - x) * q, y - q * 0.31, 0.88, 0.67);
          ball(rose, x, y, 0.86, 0.14);
          stick(leaf, x, y + 0.08, x + 0.09, y + 0.23, 0.035, 0.86);
        }
      });
      tag('사과 ' + stock.slice(0, count).reduce((a, b) => a + b, 0) + '개', 1.89, 0.19, mint);
      child(-3.98, 1, end, blue, 2.11, -0.99, 0.92);
      if (end > 0.75) tag('10곳 주문 합계', 1.91, 1.57);
      break;
    }
    case 810: {
      desk(0, 8.68, -1.29);
      all(3, (j) => child((j - 1) * 2.96, 1, 1, [blue, mint, gold][j], 2.45, -0.21, -0.61));
      all(26, (j) => {
        const x = -3.74 + j * 0.29,
          y = -0.68 + 0.32 * sin(j * 0.91) * (1 - start);
        stick(
          stone,
          x + (j >= 13 ? change * 0.56 : 0),
          y,
          x + 0.289 + (j >= 13 ? change * 0.56 : 0),
          -0.68 + 0.32 * sin((j + 1) * 0.91) * (1 - start),
          0.074,
          0.63,
        );
      });
      both((s) =>
        stick(
          rose,
          -0.41 + s * (0.63 - 0.59 * change),
          0.45,
          -0.15 - s * (0.22 - 0.2 * change),
          -0.99,
          0.08,
          0.78,
        ),
      );
      ball(gold, 0.54, -0.68, 0.68, 0.073 + 0.18 * end);
      if (end > 0.56) tag('핀 한 개', 2.35, -1.57);
      break;
    }
    case 811: {
      oven(0, -0.82);
      child(-3.36, 1, 1);
      child(3.51, -1, end, rose);
      item('notebook', -2.49, -0.41, 1.46, 0.53);
      if (t > 0.31) {
        const x = -1.68 * (1 - change) + 2.62 * end,
          y = -1.02 + 0.81 * end;
        bread(x, y, 0.57 + 0.34 * change, 1.24);
        if (!end) glow(gold, 0, -0.94, 1.07, 2.41, 0.49);
      }
      break;
    }
    default:
      return false;
  }
  return true;
}
