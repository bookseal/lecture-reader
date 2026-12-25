// Concrete clues, then the limits of what those clues tell us.
// The source diagrams stay available for the label game and flat view.
import { prop } from './props.js';

const paper = '#fff0cc',
  red = '#ff7969',
  gold = '#ffbf54',
  blue = '#56bafa',
  green = '#62efba',
  ink = '#193b59';
const ease = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
function magnify(k, x, y) {
  k.ring(gold, x, y, 0.92, 0.72, true);
  k.rod(gold, x + 0.5, y - 0.5, 0.92, x + 1.24, y - 1.24, 0.92, 0.13);
  k.glow(gold, x, y, 0.95, 1.75, 0.19);
}
function pad(k, x, w = 4) {
  k.box(ink, x, 0, 0, w, 3.8, 0.22);
  k.box(paper, x, -0.06, 0.12, w - 0.26, 3.38, 0.06);
  k.box(blue, x, 1.65, 0.2, 1.5, 0.4, 0.18);
}
function vial(k, x, c, level) {
  k.mesh('disk', paper, x, 0, 0, 0.48, 2.3, 0.48);
  k.mesh('disk', c, x, 1.12, 0, 0.57, 0.44, 0.57);
  k.box(ink, x, -0.08, 0.46, 0.55, 1.6, 0.08);
  k.box(c, x, -0.87 + 0.79 * level, 0.52, 0.4, 1.58 * level, 0.07, true);
  for (let j = 0; j < 5; j++) k.box(paper, x - 0.17, -0.6 + j * 0.3, 0.59, 0.2, 0.045, 0.05);
}
export function define9(k, v, u) {
  const { ch, n } = v.pair.dataset;
  const a = ease(u * 3),
    b = ease(u * 3 - 1),
    c = ease(u * 3 - 2);
  const tag = (s, x, y, t = paper) => k.text(s, x, y, 0.82, 0.41, t);
  const obj = (type, x, y, size, angle = 0) => prop(k, type, x, y, 0, size, angle);
  switch (10 * Number(ch) + Number(n)) {
    case 11: {
      // The guest's seat stays empty when the host opens the book.
      obj('camera', -3.6, 0.3, 2.5);
      k.rod(blue, -3.6, 0, 0, -3.6, -1.4, 0, 0.09);
      k.box(red, -0.7, -0.6, 0, 1.6, 0.2, 1.1);
      k.box(red, -0.7, 0.14, -0.56, 1.6, 1.55, 0.18);
      for (const x of [-1.34, -0.06]) k.rod(blue, x, -0.65, 0, x, -1.43, 0, 0.09);
      tag(a > 0.5 ? '빈 의자' : '저자 인터뷰', -0.7, 1.47, a > 0.5 ? red : paper);
      obj('person', 3.2 - 0.52 * b, 0.1, 3);
      if (a > 0 && c < 0.45)
        for (const side of [-1, 1])
          k.rod(red, -1.17, side * 0.48, 0.66, -1.17 + 0.95 * a, side * (0.48 - 0.96 * a), 0.66, 0.078, true);
      if (a > 0.3) tag('진행자', 2.7, 1.78);
      if (b > 0) prop(k, 'book', 2.3 - c * 3.3, -0.48 + 0.52 * b, 0.66, 2.5 * b, 0.2 * (1 - b));
      if (c > 0.4) {
        tag('책에 적힌 말', -1, -1.75, gold);
        tag('진행자의 풀이', 2.8, -1.75, green);
      }
      break;
    }
    case 13: {
      k.mesh('disk', blue, -3.3, -0.9, 0, 1.45, 0.22, 1.45);
      obj('apple', -3.4, -0.13, 2);
      tag('얼마나?', -3.4, -1.68);
      if (a > 0) {
        for (let j = 0; j < 6; j++) {
          const x = -3.4 + a * (2.36 + 0.6 * (j % 3)) + 1.04 * b;
          const y = (Math.floor(j / 3) - 0.5) * (0.65 + b) + 0.65 * Math.sin(Math.PI * a);
          k.ball(j % 2 ? gold : red, x, y, 0.1, 0.27 * a);
          if (b > 0.6) k.rod(green, x, y, 0, 0.6, 0.05, 0, 0.035, true);
        }
        tag('무엇이 들었을까?', -0.52, 1.5);
      }
      if (b > 0) {
        obj('person', 2.76 + c * 1.21, 0.07 + Math.sin(Math.PI * c) * 0.54, 3 * b, -0.17 * c);
        tag(c > 0.5 ? '움직이는 힘' : '쪼개고 합쳐요', 3, -1.73, green);
      }
      break;
    }
    case 21: {
      vial(k, -4, blue, 0.36);
      vial(k, -2.52, blue, 0.86);
      tag('먹는 양', -3.3, -1.68);
      if (a > 0) {
        pad(k, 0.15, 2.75);
        tag('먹는 이유', 0.15, 0.9);
        k.box(red, 0.15, 0, 0.24, 0.94, 0.3, 0.12);
        k.box(red, 0.15, 0, 0.24, 0.3, 0.94, 0.12);
      }
      if (b > 0) {
        vial(k, 3.45, gold, 0.52);
        tag('함께 먹는 약', 3.45, -1.68);
      }
      if (c > 0) {
        magnify(k, 3.45 - 3.3 * c, 0);
        tag('이점과 위험은?', 0.15, -1.27, green);
      }
      break;
    }
    case 33: {
      for (const side of [-1, 1]) {
        const x = side * (1.9 + 0.6 * b);
        const color = side < 0 ? gold : blue;
        for (let j = 0; j < 3; j++) k.ball(color, x + 0.56 * (j - 1), -0.51, 0, 0.21, true);
        tag(side < 0 ? '일어난 일 A' : '일어난 일 B', x, -1.48, color);
        if (b > 0) k.rod(green, 0, 1.23, 0, x * b, 1.23 - 1.42 * b, 0, 0.05, true);
      }
      if (a > 0 && b < 0.5)
        for (const side of [-1, 1])
          k.rod(paper, side * 1.88, 0.07, 0, side * (1.88 - 1.39 * a), 0.07, 0, 0.046, true);
      if (a > 0.35) tag('원인?', 0, -0.53);
      if (b > 0) {
        k.ball(green, 0, 1.23, 0, 0.37 * b);
        tag('또 다른 일', 0, 1.95, green);
      }
      if (c > 0) magnify(k, -2.5 * c, -0.34);
      break;
    }
    case 41: {
      const y = 0.24 + 0.8 * c;
      k.mesh('orb', paper, -3.25, y, 0, 0.63, 0.88, 0.55);
      k.ball(gold, -3.25, y - 0.17, 0.36, 0.4);
      tag('비타민 B12', -3.25, y - 1.4, gold);
      if (a > 0) {
        for (const side of [-1, 1])
          k.mesh('orb', green, side * 0.38, y, 0, 0.43 * a, 0.93 * a, 0.21 * a, false, 0, 0, -0.57 * side);
        k.rod(green, 0, y - 0.83, 0, 0, y + 0.54, 0, 0.06);
        tag('엽산', 0, y - 1.4, green);
      }
      if (b > 0) {
        for (let j = 0; j < 3; j++)
          k.mesh(
            'orb',
            '#cf8844',
            2.8 + 0.44 * j,
            y + 0.48 * (j % 2) - 0.25,
            0,
            0.29 * b,
            0.54 * b,
            0.28 * b,
            false,
            0,
            0,
            0.35 - j * 0.32,
          );
        tag('마그네슘', 3.25, y - 1.4);
      }
      if (c > 0) {
        for (let j = -1; j <= 1; j++)
          k.ball([gold, green, paper][j + 1], j * (3.25 - 2.78 * c), -0.62 - c * 0.53, 0.3, 0.18, true);
        k.mesh('disk', blue, 0, -1.53, 0, 1.33, 0.2, 1.33);
      }
      break;
    }
    case 42: {
      vial(k, -3.9, red, 0.5);
      tag('공복혈당', -3.9, -1.68);
      if (a > 0) {
        vial(k, -1.04, green, 0.5 * a);
        tag('공복 인슐린', -1.04, -1.68);
      }
      if (b > 0) {
        const x = 4.8 - 1.93 * b;
        k.box(blue, x, 0, 0, 2.5, 3.36, 0.43);
        k.box(ink, x, 0.96, 0.23, 2.14, 0.93, 0.13);
        for (let j = 0; j < 9; j++)
          k.box(paper, x + ((j % 3) - 1) * 0.68, 0.12 - Math.floor(j / 3) * 0.64, 0.28, 0.5, 0.45, 0.14);
        tag('추정치', x, 0.96);
        if (c > 0) {
          magnify(k, x, 0.96);
          tag('진단은?', x, -1.88, gold);
        }
      }
      break;
    }
    case 51: {
      pad(k, -1.62, 5);
      tag('검사 이름', -1.62, 1.07);
      if (a > 0) tag('20   단위는?', -1.62, 0.13, blue);
      if (b > 0) {
        k.box(green, -1.62, -0.79, 0.24, 3.8 * b, 0.25, 0.1);
        tag('참고 범위', -1.62, -1.32);
      }
      magnify(k, -2.18 + 1.59 * b + 3.3 * c, 1.04 - a * 0.91 - b * 0.92 + c * 0.81);
      if (c > 0.25) {
        for (let j = 0; j < 3; j++) k.ring(j % 2 ? paper : red, 2.73, 0, 0, (1.21 - 0.4 * j) * c, true);
        tag('나의 목표?', 2.76, -1.77, gold);
      }
      break;
    }
    case 61: {
      k.mesh('disk', blue, -3.3, -0.51, 0, 1.13, 0.98, 1.13);
      for (let j = 0; j < 6; j++)
        k.mesh('orb', gold, -4 + 0.3 * j, 0.03 + 0.14 * (j % 2), 0, 0.19, 0.23, 0.16);
      if (a > 0)
        for (let j = 0; j < 3; j++)
          k.rod(paper, -3.84 + 0.51 * j, 0.43, 0, -3.72 + 0.51 * j, 0.47 + 0.78 * a, 0, 0.044);
      pad(k, 1, 4.47);
      tag('콩', 1, 1.01);
      if (a > 0.45) tag('푹 익힘', 1, 0.05);
      if (b > 0)
        for (const x of [-3.58, -3.03]) {
          k.mesh('orb', paper, x, -1.36, 0.5, 0.2 * b, 0.27 * b, 0.08);
          k.rod(paper, x, -1.41, 0.5, x, -1.41 - 0.6 * b, 0.5, 0.045);
        }
      if (b > 0.45) tag('두 숟갈', 1, -0.95);
      if (c > 0) {
        obj('notebook', 4.55 - 0.48 * c, 0, 1.63 * c);
        tag('다음 끼니', 3.88, 1.24, gold);
      }
      break;
    }
    case 64: {
      pad(k, -2.1, 5);
      tag('이번 주 걷기', -2.1, 1.02);
      for (let j = 0; j < 5; j++) {
        const x = -3.7 + 0.8 * j;
        k.ring(blue, x, 0.17, 0.31, 0.27);
        if (j < Math.round(5 * a)) k.ball(green, x, 0.17, 0.32, 0.2, true);
      }
      obj('person', 0.8 + 1.67 * a, 0.21 + 0.24 * Math.abs(Math.sin(4 * Math.PI * a)), 2.87);
      if (a > 0.7) tag('5번 걸음', -2.1, -0.97, green);
      if (b > 0.35) {
        obj('clock', 4.19, 0.21, 1.7 * b);
        tag('수명은?', 3.2, -1.64, gold);
      }
      if (c > 0) magnify(k, 4.15 - 1.4 * c, 0.21);
      break;
    }
    default:
      return false;
  }
  return true;
}
