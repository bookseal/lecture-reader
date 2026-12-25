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
  apparatus,
} from './physKit.js';

// Nearby panels often concern two different quantities. A tug-of-war needs
// a force control even if its neighbouring cart is driven by a speed control.
function tug() {
  return apparatus(
    '두 친구의 썰매',
    '오른쪽 친구가 당기는 힘',
    '미끄러운 눈밭에 썰매가 있어요. 왼쪽 친구는 5 N으로 당겨요. 오른쪽 힘을 맞춰 썰매를 멈춰 보세요. N은 힘을 세는 단위예요.',
    '함께 당기기',
    (x) => round(10 * x) + ' N',
    (x) =>
      x === 0.5
        ? '힘이 서로 상쇄돼요. 출발할 때 멈춰 있던 썰매는 그대로예요.'
        : (x > 0.5 ? '오른쪽' : '왼쪽') +
          '으로 ' +
          round(Math.abs(x * 10 - 5)) +
          ' N만큼 당기는 효과가 남아요.',
    (k, x, t) => {
      const q = (2 * x - 1) * 1.961 * t * t;
      both((s) => {
        object(k, 'person', 3.857 * s, 0.156, 0.023, 2.156, t);
        line(k, paper, s * 3.39, 0.306, q + s * 0.657, -0.277, 0.041);
        arrow(k, s > 0 ? gold : aqua, q, 1.264, s * (s > 0 ? x * 1.8 : 0.9), 0);
        k.rod(steel, q - 0.891, -0.716, s * 0.281, q + 0.891, -0.716, s * 0.281, 0.08);
      });
      k.box(ice, 0, -0.946, -0.31, 9.146, 0.242, 1.488);
      k.box(brass, q, -0.38, 0, 1.6, 0.518, 0.815);
      k.box(gold, q, -0.072, 0, 1.89, 0.125, 1.016);
      k.ring(ice, q, 1.264, 0.183, 0.077);
    },
    10,
    0.75,
  );
}

function barrier(ladder) {
  return apparatus(
    ladder ? '상자를 들어 올리기' : '표를 나눠 내면',
    '한 번에 내는 몫',
    ladder
      ? '한 층을 올라가려면 에너지가 5점 필요해요. 아래 손잡이로 한 상자에 줄 에너지를 정해요.'
      : '놀이공원 입장권은 한 장에 5점부터예요. 표 석 장을 냈어요. 이 개찰구는 한 장씩만 검사해요.',
    ladder ? '상자 들기' : '표 내기',
    (x) => round(x * 8) + '점',
    (x) =>
      x < 0.625
        ? '한 번의 몫이 5점에 못 미쳐요. 5점까지 ' + round(5 - x * 8) + '점이 더 필요해요.'
        : '문턱을 넘고 ' + round(x * 8 - 5) + '점이 남아요. 한 번에 받은 에너지가 중요해요.',
    (k, x, t) => {
      panel(k, 0, 0.312, 8.863, 3.029);
      if (ladder) {
        k.box(brass, 2.37, -0.196, 0, 3.36, 1.436, 0.882);
        const f = ease(t / 0.667);
        object(
          k,
          'box',
          -2 + 3.8 * (x >= 0.625 ? ease(3 * t - 2) : 0),
          -0.465 + Math.min(0.625, x) * f * 2.364,
          0.581,
          1.186,
        );
        repeat(8, (i) =>
          k.box(i < round(x * 8) ? gold : steel, -3.614, -0.811 + 0.316 * i, 0, 0.623, 0.229, 0.259),
        );
        tag(k, '5점', 2.871, -0.047);
      } else {
        k.box(steel, 0.02, 0.306, 0, 0.374, 2.817, 0.434);
        for (let j = 0; j < 3; j++) {
          const q = ease(t * 2 - j * 0.5);
          const X = -3.115 + q * (x >= 0.625 ? 6.231 : 2.02);
          object(k, 'ticket', X, 1.044 - 0.74 * j, 0.175, 1.232);
          tag(k, round(x * 8), X, 1.044 - 0.74 * j);
        }
        flare(k, x >= 0.625 ? aqua : red, 0, 1.104, 0.229, 0.37);
      }
    },
    8,
    0.5,
  );
}
function metronomes() {
  return apparatus(
    '두 친구의 손뼉',
    '오른쪽 친구의 빠르기',
    '왼쪽은 1초에 두 번 손뼉을 쳐요. 처음 한 번은 동시에 쳐요. 3초 동안 몇 번 더 맞는지 찾아봐요.',
    '박수 치기',
    (x) => '1초에 ' + num(1 + 2 * x) + '번',
    (x) => {
      const f = 1 + 2 * x;
      let count = 0;
      repeat(6, (i) => {
        if (Number.isInteger(((i + 1) * f) / 2)) count++;
      });
      return (
        '첫 박수 뒤에 ' +
        count +
        '번 더 맞았어요. ' +
        (f === 2 ? '속도가 같으니 매번 맞아요.' : '빠르기가 다르면 나란히 시작해도 어긋나요.')
      );
    },
    (k, x, t) => {
      panel(k, 0, 0.257, 8.886, 3.012);
      for (const s of [-1, 1]) {
        const f = s === 1 ? 1 + 2 * x : 2,
          c = s === 1 ? gold : aqua,
          ang = 0.703 * sin(tau * f * 3 * t);
        const X = 2.48 * s;
        k.mesh('cone', brass, X, 0.804, 0, 0.639, 1.681, 0.548);
        line(k, c, X, 0.212, X + 1.402 * sin(ang), 0.212 + 1.402 * cos(ang), 0.067, 0.59);
        flare(k, c, X + 0.893 * sin(ang), 0.212 + 0.893 * cos(ang), 0.17, 0.665);
        repeat(Math.floor(3 * t * f) + 1, (i) =>
          flare(k, c, -3.673 + (i * 7.346) / (3 * f), -0.417 - 0.38 * (s > 0), 0.094),
        );
      }
    },
    4,
    0.75,
  );
}
function slit() {
  return apparatus(
    '틈 너머로 빛 보내기',
    '틈의 너비',
    '작은 틈을 통과한 빛이 뒤쪽 벽에 무늬를 만들어요. 벽에서 넓게 밝은 부분만 따라가요. 빛의 파장은 그대로예요.',
    '빛 보내기',
    (x) => num(1 + 3 * x) + '배',
    (x) =>
      '멀리 있는 벽에서 한가운데 밝은 무늬의 폭은 처음의 약 ' +
      percent(1 / (1 + 3 * x)) +
      '예요. 틈이 좁을수록 더 퍼져요.',
    (k, x, t) => {
      const d = 1 + 3 * x;
      const left = -0.934;
      both((s) => k.box(steel, left, 0.285 + s * (0.74 + 0.096 * d), 0, 0.287, 1.48 - 0.192 * d, 1.098));
      repeat(7, (i) => {
        const xx = -4.2 + ((t * 2 + i / 7) % 1) * 3.08;
        line(k, aqua, xx, -0.818, xx, 1.404, 0.026);
      });
      const end = clamp(1.55 * t - 0.55);
      both((s) => line(k, aqua, left, 0.285, left + 3.97 * end, 0.285 + (s * 1.152 * end) / d, 0.018));
      panel(k, 3.676, 0.306, 1.324, 3.165);
      repeat(51, (i) => {
        const u = ((i - 25) / 25) * 1.394,
          y = 0.285 + u,
          angle = (PI * u * d) / 1.152;
        const b = i === 25 ? 1 : (sin(angle) / angle) ** 2;
        if (end === 1) k.box(aqua, 3.281 + 0.452 * b, y, 0, 0.018 + 0.904 * b, 0.044, 0.215, true);
      });
      flare(k, aqua, left + 3.97 * end, 0.285, 0.095);
    },
    12,
    0.333,
  );
}
function buoy() {
  return apparatus(
    '물결 위의 작은 찌',
    '마루 높이',
    '작은 찌가 떠 있는 물통이에요. 물결의 높이를 바꾼 뒤 찌와 봉우리 중 무엇이 옆으로 가는지 살펴봐요.',
    '물결 일으키기',
    (x) => round(10 * x) + ' cm',
    (x) =>
      '찌는 처음 자리에서 위아래로 ' +
      round(10 * x) +
      ' cm씩 움직여요. ' +
      (x === 0 ? '지금은 잔잔해요.' : '옆으로 나아가는 건 물결의 모양이에요.'),
    (k, x, t) => {
      panel(k, 0, 0.321, 8.913, 3.108);
      const height = (u) => 0.205 + 0.83 * x * cos(tau * (2 * u - t));
      repeat(9, (i) => trace(k, i === 8 ? ice : blue, -4, 0, 8, height, -0.92 + i * 0.173, 0.046));
      line(k, gold, 0, -0.912, 0, 1.644, 0.023, 0.411);
      k.ball(red, 0, height(0.5), 0.477, 0.208);
      k.rod(paper, 0, height(0.5), 0.477, 0, height(0.5) + 0.496, 0.477, 0.045);
      if (x > 0) flare(k, aqua, -4 + 4 * t, 0.205 + 0.83 * x, 0.109, 0.711);
    },
    10,
    0.7,
  );
}
function compass() {
  return apparatus(
    '바퀴 한 바퀴',
    '바퀴 지름',
    '바퀴 한쪽에 노란 스티커를 붙였어요. 바퀴가 한 번 구르는 동안 바닥을 얼마나 지나가는지 재 봐요.',
    '굴리기',
    (x) => num(1 + 2 * x) + ' m',
    (x) => '지름에 원주율을 곱하면 바닥을 지나간 거리 약 ' + num(PI * (1 + 2 * x)) + 'm가 돼요.',
    (k, x, t) => {
      const r = 0.377 * (1 + 2 * x),
        theta = t * tau,
        X = -3.572 + r * theta;
      k.box(steel, 0, -1.016, 0, 8.917, 0.15, 0.721);
      k.ring(aqua, X, -0.942 + r, 0, r);
      repeat(8, (j) =>
        line(
          k,
          steel,
          X,
          -0.942 + r,
          X + r * sin(theta + (j * PI) / 4),
          -0.942 + r + r * cos(theta + (j * PI) / 4),
        ),
      );
      flare(k, gold, X - r * sin(theta), -0.942 + r - r * cos(theta), 0.107);
      line(k, gold, -3.572, -0.909, X, -0.909, 0.043);
    },
    8,
    0.5,
  );
}
function chain(isAnd) {
  return apparatus(
    isAnd ? '한 번 더 뒤집기' : '신호의 반대편',
    isAnd ? '두 스위치' : '한 스위치',
    isAnd
      ? '두 값이 모두 1일 때만 0이 나오는 장치가 NAND예요. 그 출력을 한 번 더 뒤집어 보세요.'
      : 'NAND는 두 입력이 모두 1일 때만 0을 내요. 한 스위치를 두 입구에 동시에 연결해 봐요.',
    '신호 흘리기',
    (x) =>
      isAnd
        ? round(x * 3)
            .toString(2)
            .padStart(2, '0')
        : round(x) + '',
    (x) =>
      isAnd
        ? `첫 번째 출력은 ${x === 1 ? 0 : 1}, 뒤집은 값은 ${x === 1 ? 1 : 0}이에요. 둘 다 1일 때만 끝 전구가 켜져요.`
        : `같은 ${round(x)}을 두 번 넣어 출력이 ${1 - round(x)}이 됐어요.`,
    (k, x, t) => {
      panel(k, 0, 0.331, 8.827, 3.091);
      const q = round(x * 3);
      const signals = [q >> 1, q & 1, 1 - Number(x === 1), Number(x === 1)];
      for (let i = 0; i < 2; i++) {
        const y = 1.077 - i * 1.405;
        tag(k, signals[i], -3.811, y);
        line(k, signals[i] ? aqua : steel, -3.571, y, -1.811, 0.314, 0.069);
        if (!isAnd) line(k, gold, -3.587, y, -4.11, 0.318, 0.054);
      }
      k.box(blue, -1.493, 0.32, 0, 1.346, 1.741, 0.635);
      tag(k, 'NAND', -1.493, 0.32);
      line(k, steel, -0.811, 0.32, 3.478, 0.32, 0.074);
      if (isAnd) {
        k.ring(gold, 1.117, 0.32, 0.216, 0.451);
        tag(k, '반전', 1.117, 1.24, gold);
      }
      const on = isAnd ? signals[3] : signals[2];
      if (t > 0.41) tag(k, signals[2], -0.223, 0.854);
      if (t > 0.8) tag(k, on, 3.19, 1.277);
      k.ball(on && t > 0.8 ? gold : dark, 3.248, 0.32, 0, 0.47, !!(on && t > 0.8));
      flare(k, ice, -3.2 + 6.23 * t, 0.32, 0.087, 0.541);
    },
    isAnd ? 3 : 1,
    isAnd ? 0.333 : 0,
  );
}
export function station(ch, n, id) {
  if (ch === 1 && n === 4) return tug();
  if ((ch === 3 && n === 4) || id === 16 || id === 47) return buoy();
  if (ch === 4 && n === 1) return barrier(false);
  if (ch === 4 && n === 4) return barrier(true);
  if ((ch === 3 && n === 6) || id === 12) return slit();
  if ((ch === 8 && (n === 1 || n === 3 || n === 4)) || (ch === 3 && n === 3) || id === 23)
    return metronomes();
  if (ch === 9 && (n === 2 || n === 4)) return compass();
  if (ch === 20 && (n === 2 || n === 3 || id === 58)) return chain(false);
  if (ch === 20 && (n === 5 || id === 60)) return chain(true);
}
