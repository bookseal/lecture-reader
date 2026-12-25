import { station } from './physStations.js';
import { waves } from './physWaves.js';
import { optics } from './physOptics.js';
import {
  object,
  clamp,
  ease,
  aqua,
  ice,
  blue,
  red,
  gold,
  paper,
  brass,
  steel,
  dark,
  sin,
  cos,
  PI,
  tau,
  round,
  percent,
  num,
  both,
  repeat,
  tag,
  flare,
  panel,
  line,
  arrow,
  trace,
  meter,
  apparatus,
} from './physKit.js';

function lamp(k, x, y, on, c, r = 0.292) {
  k.mesh('disk', steel, x, y, -0.12, r * 1.24, 0.14, r * 1.24, false, PI / 2);
  k.ball(on ? c : dark, x, y, 0.049, r, on);
  if (on) k.glow(c, x, y, 0.31, r * 6, 0.62);
  k.ring(on ? ice : steel, x, y, 0.114, r * 1.036);
}
const bits = (x, n = 2) => x.toString(2).padStart(n, '0');
const pick = (x) => round(x * 3);
function adder(n) {
  const base = [5, 3, 4, 6, 2, 7, 1][n] ?? 5;
  const number = (x) => round(x * 7);
  return apparatus(
    '옆 칸으로 자리 올리기',
    base + '에 더할 수',
    '불이 켜진 칸의 값을 더하면 수가 돼요. 같은 칸에 1이 둘 모이면 그 칸을 비우고 왼쪽 칸에 하나를 보내요.',
    '두 줄 더하기',
    (x) => number(x) + ' (' + bits(number(x), 4) + ')',
    (x) =>
      `${base} + ${number(x)} = ${base + number(x)}예요. 아래 줄의 불을 왼쪽부터 읽으면 ${bits(base + number(x), 4)}이에요.`,
    (k, x, t) => {
      panel(k, 0, 0.27, 8.764, 3.124);
      const operand = number(x);
      const total = base + operand;
      let carry = 0;
      repeat(4, (j) => {
        const col = 2.673 - j * 1.746,
          place = 1 << j;
        const sum = !!(total & place);
        const stage = clamp(4 * t - j);
        tag(k, place, col, 1.51, ice, 0.37);
        lamp(k, col, 1, !!(base & place), blue, 0.196);
        lamp(k, col, 0.414, !!(operand & place), gold, 0.196);
        line(k, steel, col - 0.64, 0.001, col + 0.64, 0.001);
        lamp(k, col, -0.604, stage > 0.45 && sum, aqua, 0.286);
        carry = Number(!!(base & place) + !!(operand & place) + carry >= 2);
        if (carry && stage > 0) {
          const f = ease(stage);
          const h = sin(f * PI);
          arrow(k, gold, col - 0.34, -0.421, -0.987, 0, 0.44);
          if (stage < 1) flare(k, paper, col - 1.746 * f, -0.46 + h * 0.65, 0.097, 0.511);
        }
      });
      tag(k, base, -3.56, 1, blue);
      tag(k, '+' + operand, -3.56, 0.414, gold);
      if (t === 1) tag(k, total, -3.56, -0.604, aqua, 0.533);
    },
    7,
    3 / 7,
  );
}
function flags(n) {
  const incoming = n === 2 ? 1 : 0;
  const total = (x) => (pick(x) >> 1) + (pick(x) & 1) + incoming;
  return apparatus(
    '운동회 깃발 기록원',
    '두 친구의 손',
    incoming
      ? '두 친구가 손을 들어 점수를 내요. 옆 반에서 넘어온 1점도 함께 더해요.'
      : '두 친구가 손을 들면 각자 1점이에요. 2점이 모이면 주황 깃발, 남은 1점은 민트 깃발로 기록해요.',
    '깃발 올리기',
    (x) =>
      bits(pick(x))
        .split('')
        .map((b) => (b === '1' ? '들기' : '내리기'))
        .join(' · '),
    (x) =>
      `${total(x)}점이에요. 2점 깃발 ${total(x) >> 1}개와 1점 깃발 ${total(x) & 1}개로 ${bits(total(x))}이라고 써요.`,
    (k, x, t) => {
      for (let j = 0; j < 2; j++) {
        const xx = -3.744 + 1.869 * j,
          raised = !!(pick(x) & (2 >> j));
        const yy = 1.03 + 2.08 * j,
          c = j ? aqua : gold;
        // Shoulders and elbows are part of a single articulated silhouette.
        k.ball(paper, xx, 0.849, 0, 0.323);
        k.mesh('orb', j ? gold : aqua, xx, 0.084, 0, 0.307, 0.487, 0.288);
        for (const s of [-1, 1]) {
          k.ball(dark, xx + s * 0.117, 0.887, 0.301, 0.034);
          k.rod(steel, xx + s * 0.114, -0.191, 0, xx + s * 0.15, -0.763, 0.018, 0.102);
          k.mesh('orb', ice, xx + s * 0.15, -0.846, 0.081, 0.136, 0.093, 0.173);
        }
        line(k, c, xx - 0.21, 0.304, xx - 0.375, -0.17, 0.092, 0.15, false);
        k.ball(paper, xx - 0.375, -0.17, 0.15, 0.114);
        line(k, c, xx + 0.314, 0.304, xx + 0.69, raised ? 1.193 : -0.17, 0.102, 0.15, false);
        k.ball(paper, xx + 0.69, raised ? 1.193 : -0.17, 0.15, 0.131);
        line(k, steel, yy, -0.9, yy, 1.211, 0.064, 0, false);
        const height = total(x) & (2 >> j) ? 1.58 * ease(t) : 0;
        k.box(c, yy + 0.548, -0.63 + height, 0.12, 1, 0.54, 0.127, false, 0, 0.217 * sin(t * tau), 0);
        tag(k, 2 - j + '점', yy + 0.484, 1.549, c);
      }
      if (incoming) tag(k, '+1점', -0.29, 0.25);
    },
    3,
    2 / 3,
  );
}
function switches(ch, n) {
  const nand = ch === 20,
    tied = nand && n === 2;
  const chosen = (x) => (tied ? (x === 0 ? 0 : 3) : pick(x));
  return apparatus(
    nand ? '모두 켜지면 꺼지는 등' : '갈림길 전등 두 개',
    tied ? '함께 묶은 입력' : '스위치 A와 B',
    nand
      ? '점검 표시가 모두 1일 때만 경보등이 꺼져요. 이런 규칙을 NAND라고 해요.'
      : '윗길은 두 스위치를 차례로 지나야 해요. 아랫길은 둘 중 하나만 지나도 전구까지 닿아요. 1이 길을 이어요.',
    '전기 보내기',
    (x) => bits(chosen(x)),
    (x) =>
      nand
        ? `${bits(chosen(x))}을 넣었어요. ${chosen(x) === 3 ? '둘 다 1이라서 경보등이 꺼져요. 출력은 0이에요.' : '경보등이 켜져요. 출력은 1이에요.'}`
        : `${bits(chosen(x))}에서 직렬은 ${chosen(x) === 3 ? '켜지고' : '꺼지고'} 병렬은 ${chosen(x) > 0 ? '켜져요.' : '꺼져요.'}`,
    (k, x, t) => {
      panel(k, 0, 0.319, 8.822, 3.046);
      const a = chosen(x) >> 1,
        b = chosen(x) & 1;
      function gate(x0, y, v, c) {
        line(k, steel, x0 - 0.701, y, x0 - 0.311, y, 0.05);
        line(k, steel, x0 + 0.311, y, x0 + 0.703, y, 0.05);
        line(k, v ? c : red, x0 - 0.31, y, x0 + 0.316, y + (v ? 0 : 0.362), 0.065, 0.205);
        for (const s of [-1, 1]) k.ball(c, x0 + 0.31 * s, y, 0.206, 0.096);
      }
      if (nand) {
        for (const j of [0, 1]) {
          const y = 0.86 - j * 1.15,
            bit = j ? b : a;
          tag(k, (j ? 'B ' : 'A ') + bit, -3.793, y);
          gate(-2.441, y, bit, gold);
          line(k, bit ? gold : steel, -1.74, y, -0.611, y, 0.056);
          if (bit) flare(k, ice, -1.74 + 1.126 * clamp(t * 2), y, 0.077, 0.265);
        }
        k.box(blue, 0.32, 0.289, 0, 1.791, 2.061, 0.716);
        tag(k, 'NAND', 0.32, 0.289);
        line(k, steel, 1.179, 0.289, 3.258, 0.289, 0.071);
        lamp(k, 3.258, 0.289, t > 0.55 && !(a && b), red, 0.53);
      } else {
        tag(k, '직렬', -3.61, 1.011);
        tag(k, '병렬', -3.61, -0.468);
        gate(-1.542, 1, a, gold);
        gate(0.68, 1, b, aqua);
        line(k, steel, -0.839, 1, -0.02, 1, 0.059);
        line(k, steel, 1.386, 1, 3.248, 1, 0.059);
        for (const j of [0, 1]) {
          const y = 0.021 - 0.756 * j;
          gate(-0.55, y, j ? b : a, j ? aqua : gold);
          line(k, steel, -1.251, y, -2.273, -0.349, 0.051);
          line(k, steel, 0.148, y, 2.079, -0.349, 0.051);
        }
        line(k, steel, 2.079, -0.349, 3.246, -0.349, 0.059);
        lamp(k, 3.225, 1, t > 0.61 && a && b, gold, 0.368);
        lamp(k, 3.225, -0.349, t > 0.61 && (a || b), aqua, 0.368);
        for (const j of [0, 1])
          if (j ? a || b : a && b) flare(k, ice, 2.059 + 1.141 * ease(t), j ? -0.349 : 1, 0.111, 0.287);
      }
    },
    tied ? 1 : 3,
    tied ? 0 : 1 / 3,
  );
}
function circle(n) {
  const radius = n === 2;
  return apparatus(
    '회전목마의 두 화살표',
    radius ? '원의 반지름' : '멈출 자리',
    '초록 화살표는 순간의 속도예요. 주황 화살표는 속도를 바꾸는 가속도예요. 같은 빠르기로 도는 점을 따라가 봐요.',
    '한 바퀴 돌기',
    (x) => (radius ? num(1 + x) + ' m' : num(270 * x) + '°'),
    (x) =>
      radius
        ? '같은 속력에서 반지름이 ' +
          num(1 + x) +
          'm이면 가속도 크기는 1m일 때의 ' +
          percent(1 / (1 + x)) +
          '예요.'
        : `${num(270 * x)}° 자리에서 속도는 원을 스치고, 가속도는 중심을 향해요. 두 방향은 직각이에요.`,
    (k, x, t) => {
      const a = (radius ? 0.53 : 1.5 * PI * x) + tau * t,
        r = radius ? 0.62 + 0.62 * x : 1.071;
      const X = -1.88 + r * cos(a),
        Y = 0.393 + r * sin(a),
        acc = radius ? 0.79 / (1 + x) : 0.74;
      k.ring(steel, -1.88, 0.393, -0.054, r);
      repeat(12, (i) =>
        k.ball(ice, -1.88 + r * cos((tau * i) / 12), 0.393 + r * sin((tau * i) / 12), -0.059, 0.041, true),
      );
      line(k, steel, -1.88, 0.393, X, Y, 0.03);
      flare(k, paper, -1.88, 0.393, 0.068);
      flare(k, blue, X, Y, 0.171);
      arrow(k, aqua, X, Y, -0.848 * sin(a), 0.848 * cos(a));
      arrow(k, gold, X, Y, -acc * cos(a), -acc * sin(a));
      tag(k, '속도', 2.602, 1, aqua);
      tag(k, '가속도', 2.602, -0.241, gold);
      arrow(k, aqua, 1.227, 1, -0.581 * sin(a), 0.581 * cos(a));
      arrow(k, gold, 1.227, -0.241, -acc * cos(a), -acc * sin(a));
    },
    radius ? 10 : 18,
    0.47,
  );
}
function controlled(n) {
  const twice = n === 2;
  const output = (x) => pick(x) ^ (twice ? 0 : pick(x) >> 1);
  return apparatus(
    '조건이 붙은 뒤집기',
    '위와 아래의 숫자',
    '위가 1일 때만 아래 숫자가 뒤집혀요. 이 장치를 CNOT이라고 불러요. ' +
      (twice ? '같은 장치를 두 번 통과시켜 봐요.' : '두 숫자를 고르고 통과시켜 봐요.'),
    '통과시키기',
    (x) => bits(pick(x)),
    (x) =>
      `${bits(pick(x))}에서 ${bits(output(x))}이 됐어요. ${twice ? '두 번 지나면 원래 짝으로 돌아와요.' : pick(x) < 2 ? '위가 0이라 아래도 그대로예요.' : '위는 1로 남고 아래만 바뀌어요.'}`,
    (k, x, t) => {
      const pos = -3.6 + 7.2 * t,
        a = pick(x) >> 1;
      panel(k, 0, 0.287, 8.798, 3.104);
      const locations = twice ? [-1.24, 1.24] : [0];
      const b = (pick(x) & 1) ^ (a && locations.filter((u) => u <= pos).length % 2);
      for (const y of [-0.436, 1.036]) line(k, steel, -3.7, y, 3.7, y, 0.064);
      locations.forEach((u) => {
        line(k, a ? gold : steel, u, -0.436, u, 1.036, 0.079);
        k.ball(a ? gold : steel, u, 1.036, 0.06, 0.193);
        k.ring(a ? gold : steel, u, -0.436, 0.112, 0.36);
        line(k, a ? gold : steel, u - 0.34, -0.436, u + 0.34, -0.436, 0.047, 0.115);
        line(k, a ? gold : steel, u, -0.777, u, -0.103, 0.047, 0.115);
      });
      for (const j of [0, 1]) {
        const q = j ? b : a,
          y = j ? -0.436 : 1.036;
        k.box(q ? gold : blue, pos, y, 0.259, 0.912, 0.904, 0.331);
        tag(k, q, pos, y, paper, 0.45);
      }
    },
    3,
    2 / 3,
  );
}
function paired(n) {
  const target = n === 2 ? 1 : 0;
  return apparatus(
    '짝이 적힌 표 뽑기',
    '앞칸이 1일 확률',
    `뒷칸을 ${target}에 두고 시작해요. 앞칸이 1일 때만 뒤를 바꾸는 장치를 지난 뒤 두 칸을 함께 읽어요.`,
    '결과 나눠 담기',
    (x) => percent(x),
    (x) =>
      `${bits(target)}이 나올 확률은 ${percent(1 - x)}, ${bits(3 - target)}은 ${percent(x)}예요. 나머지 두 칸은 비어요.`,
    (k, x, t) => {
      panel(k, 0, 0.292, 8.824, 3.133);
      repeat(4, (i) => {
        const chance = i === target ? 1 - x : i === 3 - target ? x : 0;
        const u = (i - 1.5) * 2.06,
          c = i < 2 ? blue : gold;
        tag(k, bits(i), u, -0.821);
        k.box(steel, u, 0.447, -0.213, 1.426, 1.981, 0.25);
        k.box(dark, u, 0.447, -0.05, 1.264, 1.87, 0.135);
        repeat(round(20 * chance), (j) => {
          const f = ease((t - 0.025 * j) * 2);
          if (f)
            k.box(
              c,
              u + ((j % 4) - 1.5) * 0.284,
              1.704 - (2 - Math.floor(j / 4) * 0.353) * f,
              0.07,
              0.246,
              0.301,
              0.35,
            );
        });
      });
    },
    20,
    0.35,
  );
}
const maps = [
  [
    [-3.13, 0.832],
    [-1.476, -0.789],
    [0.967, 1.107],
    [3.257, -0.412],
  ],
  [
    [-3.14, -0.33],
    [3.15, 0.86],
    [0.96, -0.71],
    [-1.36, 0.83],
  ],
  [
    [-2.921, 0.87],
    [1.711, 0.961],
    [3.31, -0.57],
    [-2.31, -0.643],
  ],
  [
    [-3.15, -0.61],
    [0.46, 0.9],
    [-1.35, 0.124],
    [3.45, -0.55],
  ],
  [
    [-3.24, 0.84],
    [1.3, -0.643],
    [-1.96, -0.56],
    [3.6, 0.951],
  ],
  [
    [-3.15, -0.62],
    [-1.1, 0.98],
    [1.4, 0.71],
    [3.1, -0.53],
  ],
];
const routes = ['ABCD', 'ABDC', 'ACBD', 'ACDB', 'ADBC', 'ADCB'];
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const route = (x) => routes[round(x * 5)];
function courier(n) {
  const stops = maps[n - 1] ?? maps[0];
  const ordered = (x) => [...route(x)].map((c) => stops[c.charCodeAt(0) - 65]);
  return apparatus(
    '배달차가 달린 길',
    '세 집의 방문 순서',
    'A에서 출발해서 세 집을 한 번씩 들러요. 이 지도에서는 집 사이를 직선으로 갈 수 있고, 돌아오지 않아요.',
    '배달 시작',
    (x) => route(x).split('').join(' → '),
    (x) => {
      const path = ordered(x);
      const d = path.slice(1).reduce((s, p, j) => s + dist(p, path[j]), 0);
      return `이 지도에서 ${route(x)} 순서로 ${num(d)}칸을 달렸어요. 기록을 남겨서 다른 순서와 비교해 보세요.`;
    },
    (k, x, t) => {
      const path = ordered(x);
      panel(k, 0, 0.342, 8.901, 3.058);
      stops.forEach(([X, Y], i) => {
        object(k, 'house', X, Y + 0.194, -0.292, 0.746);
        tag(k, 'ABCD'[i], X, Y + 0.606);
      });
      path.slice(1).forEach(([X, Y], j) => {
        const [u, v] = path[j],
          f = clamp(t * 3 - j);
        line(k, steel, u, v, X, Y, 0.047);
        if (f) line(k, j === 1 ? aqua : gold, u, v, u + (X - u) * f, v + (Y - v) * f, 0.043, 0.214);
        if ((f < 1 && t * 3 >= j) || (j === 2 && t === 1))
          object(k, 'car', u + (X - u) * f, v + (Y - v) * f, 0.49, 1.011);
      });
    },
    5,
    0.2,
  );
}
function build(ch, n) {
  switch (ch) {
    case 17:
      return adder(n);
    case 18:
      return flags(n);
    case 19:
    case 20:
      return switches(ch, n);
    case 22:
      return circle(n);
    case 24:
      return controlled(n);
    case 26:
      return paired(n);
    case 32:
      return courier(n);
    default:
      return waves(ch, n) ?? optics(ch, n);
  }
}

function lever() {
  return apparatus(
    '문을 밀어 보기',
    '경첩에서 손까지',
    '위에서 내려다본 문이에요. 손을 옮긴 뒤 문에 직각으로 같은 힘을 주세요. 문이 돌아가는 정도를 비교해요.',
    '문 밀기',
    (x) => num(x) + ' m',
    (x) =>
      `10 N으로 밀면 돌리는 효과는 ${num(10 * x)} N·m예요. ${x === 0 ? '경첩을 직접 밀면 문은 그대로예요.' : '경첩에서 먼 쪽을 밀수록 효과가 커져요.'}`,
    (k, x, t) => {
      panel(k, 0, 0.337, 8.924, 3.054);
      // Lever arm × force. A constant torque acts from rest, ignoring friction.
      const a = 0.464 * x * t * t,
        u = -2.71,
        y = -0.783;
      const X = (r) => u + r * 4.44 * cos(a),
        Y = (r) => y + r * 4.44 * sin(a);
      line(k, steel, u, y, 1.73, y, 0.061, -0.21);
      k.box(brass, X(0.5), Y(0.5), 0, 4.451, 0.304, 0.734, false, 0, 0, a);
      k.ring(ice, u, y, 0.458, 0.235);
      k.ball(steel, u, y, 0.291, 0.232);
      object(k, 'hand', X(x), Y(x) + 0.507, 0.462, 0.741, t, -0.42);
      arrow(k, aqua, X(x), Y(x), -0.856 * sin(a), 0.856 * cos(a), 0.421);
      flare(k, gold, X(x), Y(x), 0.101, 0.561);
      tag(k, '경첩', -3.453, -0.362);
      tag(k, '같은 힘', -2.108, 1.454, aqua);
      meter(k, 3, 0.337, 1.777, x, gold);
      tag(k, '돌리는 효과', 3, 0.941, gold, 0.361);
    },
    10,
    0.5,
  );
}
function support() {
  return apparatus(
    '바닥에 놓인 신발',
    '신발 위에 얹을 추',
    '바닥이 신발을 밀어 올리는 힘을 재는 저울이에요. 추를 하나씩 얹어 보고 두 화살표의 길이를 비교해요.',
    '저울에 올리기',
    (x) => round(4 * x) + '개',
    (x) =>
      '아래로 당기는 힘과 위로 받치는 힘이 각각 ' +
      (2 + round(4 * x)) +
      ' N이에요. 신발이 가만히 있으니 두 힘의 합은 0이에요.',
    (k, x, t) => {
      const count = round(x * 4),
        a = 0.42 + 0.121 * count;
      k.box(steel, 0, -0.452, 0, 4.167, 0.27, 1.16);
      for (const j of [-1, 1]) {
        k.box(dark, j * 1.488, -0.827, 0, 0.371, 0.522, 0.53);
        for (let i = 0; i < 5; i++) k.ring(ice, j * 1.488, -0.633 - i * 0.097, 0, 0.215, true, PI / 2);
        arrow(k, j < 0 ? gold : aqua, j * 2.77, 0.318, 0, j * a);
        tag(k, j < 0 ? '중력' : '받치는 힘', j * 2.77, j < 0 ? 1.203 : -0.641, j < 0 ? gold : aqua);
      }
      k.box(paper, 0, -0.211, 0, 2.546, 0.161, 0.89);
      k.box(red, 0.36, 0.043, 0, 1.778, 0.357, 0.716);
      k.box(red, -0.636, 0.29, 0, 0.788, 0.86, 0.716);
      k.mesh('orb', red, 0.935, 0.063, 0, 0.363, 0.189, 0.363);
      repeat(count, (i) =>
        k.box(i % 2 ? blue : gold, 0.298, 0.347 + i * 0.253 + (1 - t) * 0.39, 0.015, 0.728, 0.243, 0.704),
      );
      meter(k, 0, -0.932, 1.907, (2 + count) / 6);
    },
    4,
  );
}
function standing() {
  return apparatus(
    '물결의 매듭',
    '나눌 구간 수',
    '줄 양 끝을 묶었어요. 한 구간의 가운데는 움직여도, 옆 구간과 만나는 매듭은 움직이지 않아요.',
    '줄 튕기기',
    (x) => 1 + round(x * 5) + '구간',
    (x) =>
      '끝을 포함해 ' + (2 + round(x * 5)) + '곳이 멈춰 있어요. 이곳에서는 위아래로 흔들리는 폭이 0이에요.',
    (k, x, t) => {
      const m = 1 + round(x * 5);
      panel(k, 0, 0.286, 8.865, 3.102);
      both((s) => k.box(brass, s * 4, 0.33, 0, 0.205, 2.42, 0.46));
      both((s) => trace(k, steel, -4, 0.327, 8, (p) => s * 1.019 * sin(m * PI * p), -0.126, 0.024, 112));
      trace(k, aqua, -4, 0.327, 8, (p) => 1.019 * sin(m * PI * p) * cos(tau * t * 2), 0, 0.053, 112);
      repeat(m + 1, (j) => flare(k, gold, -4 + (j * 8) / m, 0.327, 0.119, 0.111));
    },
    5,
    0.4,
  );
}
function resolving() {
  return apparatus(
    '두 선을 찍은 사진',
    '두 선 사이의 간격',
    '흐릿하게 찍히는 카메라를 세웠어요. 두 불빛을 가까이 옮기며 사진에 언제 한 줄만 남는지 봐요.',
    '찍기',
    (x) => num(x * 4) + '칸',
    (x) =>
      x > 0.5
        ? '두 줄의 한가운데가 더 어두워져서 봉우리 두 개가 보여요.'
        : '두 불빛이 만든 얼룩이 겹쳐 한 덩어리로 보여요. 이 모형에서는 간격이 2칸을 넘어야 봉우리가 갈라져요.',
    (k, x, t) => {
      panel(k, 0, 0.27, 8.84, 2.956);
      both((s) => line(k, gold, -2.936 + s * 1.038 * x, -0.567, -2.936 + s * 1.038 * x, 1.18, 0.068));
      object(k, 'camera', -1.16, 0.255, 0.21, 1.027);
      const bright = (u) => Math.exp(-0.5 * (u - 2 * x) ** 2) + Math.exp(-0.5 * (u + 2 * x) ** 2);
      repeat(61, (j) => {
        const b = bright((j / 60 - 0.5) * 10);
        if (j <= 60 * t)
          k.box(aqua, 0.064 + j * 0.066, -0.851 + 0.531 * b, 0, 0.048, 0.016 + 1.062 * b, 0.19, true);
      });
      tag(k, '사진의 밝기', 2.03, 1.467, aqua);
    },
    20,
    0.8,
  );
}
function subject(v) {
  const ch = Number(v.chapter),
    n = Number(v.pair?.dataset?.n) || 0;
  const id = v.pair ? 0 : v.ordinal;
  if (ch >= 27 && ch <= 31) return;
  const related = station(ch, n, id);
  if (related) return related;
  const example = v.el?.dataset?.kind === 'example';
  // The familiar object and the matching conceptual panel can test
  // complementary parts of the same experiment.
  if (example) {
    if (ch === 4 && n === 5) return waves(2, 1);
    if (ch === 4 && n === 6) return optics(12, 0);
    if (ch === 5 && n === 2) return resolving();
    if (ch === 5 && n === 5) return station(3, 6);
    if (ch === 5 && n === 6) return waves(1, 5);
    if (ch === 6 && n === 1) return optics(12, 0);
    if (ch === 7 && n === 2) return waves(10, 1);
    if (ch === 8 && n === 5) return waves(3, 1);
    if (ch === 9 && n === 3) return standing();
    if (ch === 10 && n === 5) return waves(3, 2);
    if (ch === 11 && (n === 2 || n === 4)) return waves(3, 2);
    if (ch === 12 && n === 5) return optics(16, 1);
    if (ch === 13 && (n === 5 || n === 6)) return optics(14, 0);
    if (ch === 14 && n === 6) return optics(13, 3);
    if (ch === 15 && n === 3) return courier(1);
    if (ch === 15 && n === 4) return waves(3, 1);
    if (ch === 16 && n === 3) return station(8, 3);
    if (ch === 17 && n === 6) return flags(0);
    if (ch === 18 && (n === 4 || n === 5)) return adder(n);
    if (ch === 19 && n === 6) return flags(0);
    if (ch === 20 && n === 4) return switches(19, 0);
    if (ch === 21 && (n === 1 || n === 6)) return waves(3, 1);
    if (ch === 21 && n === 4) return station(3, 4);
    if (ch === 22 && n === 3) return optics(15, 1);
    if (ch === 23 && n === 4) return station(8, 3);
    if (ch === 24 && n === 4) return flags(0);
    if (ch === 25 && n === 6) return optics(11, 0);
    if (ch === 26 && n === 6) return optics(12, 0);
    if (ch === 33 && n === 5) return optics(12, 0);
  }
  if (ch === 2 && (n === 6 || id === 6)) return support();
  if ((ch === 22 && n === 5) || (ch === 23 && (n === 3 || n === 6))) return lever();
  if ((ch === 6 && n === 5) || (ch === 10 && n === 4)) return standing();
  if ((ch === 7 && n === 6) || (ch === 10 && n === 2)) return resolving();
  if (v.launch || id === 1 || id === 4) return waves(2, 1);
  if (v.detector || (ch === 2 && n === 2)) return optics(12, 0);
  if (id === 2) return waves(1, 2);
  if (id === 3) return waves(1, 6);
  if (id === 5) return waves(2, 5);
  if (id === 8) return waves(3, 2);
  if (id === 9) return waves(4, 2);
  if (id === 11) return optics(11, 0);
  if (id === 14) return waves(5, 3);
  if (id === 15) return waves(7, 4);
  if (id === 18) return waves(6, 3);
  if (id === 32 || id === 50 || id === 99) return waves(3, 1);
  if (id === 29) return waves(5, 0);
  if (id === 31) return optics(11, 1);
  if (id === 35 || id === 38) return optics(12, 2);
  if (id === 39) return optics(13, 3);
  if (id === 41) return switches(19, 0);
  if (id === 45) return optics(11, 0);
  if (id === 53 || id === 56) return adder(0);
  if (id === 72) return switches(20, 0);
  if (id === 77) return paired(2);
  if (ch === 33 && (n === 4 || id === 98)) return waves(3, 0);
  if (ch === 33 && n === 6) return switches(19, 0);
  return build(ch, n);
}

export function physics(v) {
  const model = subject(v);
  if (!model) return;
  const { title, steps } = model;
  let positions = steps === 1 ? [0, 1] : [0, round(steps / 2) / steps, 1];
  if (title === '금속에서 전자 꺼내기') positions = [0, 0.375, 1];
  if (title === '손수레 경주') positions = [0, 1 / 3, 1];
  if (title === '물결 팔찌 맞추기') positions = [0.25, 0.375, 0.5];
  if (steps === 3) positions = [0, 1 / 3, 1];
  model.presets = positions.map((x) => [x, model.value(x)]);
  if (title === '금속에서 전자 꺼내기')
    model.presets = [
      [0, '문턱 아래'],
      [0.375, '딱 2.5 eV'],
      [1, '문턱 위'],
    ];
  if (title === '두 친구의 썰매')
    model.presets = [
      [0, '왼쪽이 세게'],
      [0.5, '같은 힘'],
      [1, '오른쪽이 세게'],
    ];
  if (title === '손수레 경주')
    model.presets = [
      [0, '더 느리게'],
      [1 / 3, '나란히'],
      [1, '더 빠르게'],
    ];
  return model;
}
