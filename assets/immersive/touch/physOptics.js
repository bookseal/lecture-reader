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
  slate,
  lilac,
  sin,
  cos,
  PI,
  tau,
  round,
  sqrt,
  percent,
  num,
  repeat,
  tag,
  flare,
  panel,
  line,
  trace,
  meter,
  dial,
  apparatus,
} from './physKit.js';

function gates(n) {
  const mixed = n === 5 || n === 1;
  const P = (x) => (mixed ? 0.5 : cos((PI * x) / 2) ** 2);
  return apparatus(
    mixed ? '두 길에 이름표 달기' : '두 길이 만나는 곳',
    '두 길의 박자 차이',
    mixed
      ? '어느 길을 지났는지 구별할 수 있게 표식을 달았어요. 한쪽의 박자를 늦추고 두 출구를 비교해요.'
      : '길이 두 갈래로 나뉘었다가 다시 만나요. 한쪽 박자를 늦춰서 출구 A와 B의 불빛을 바꿔 봐요.',
    '신호 보내기',
    (x) => num(x * 180) + '°',
    (x) =>
      `박자 차이가 ${num(180 * x)}°일 때 A에서 볼 확률은 ${percent(P(x))}, B에서는 ${percent(1 - P(x))}예요. ${mixed ? '지나간 길을 완전히 구별할 수 있으면 박자를 바꿔도 여기선 반반이에요.' : '한쪽이 밝아진 만큼 다른 쪽이 어두워져요.'}`,
    (k, x, t) => {
      panel(k, -1.75, 0.347, 5.51, 3.04);
      for (const s of [-1, 1]) {
        const c = s === 1 ? gold : aqua,
          y = 0.333 + s * 0.81;
        const input = s === 1 ? P(x) : 1 - P(x);
        line(k, steel, -4, 0.333, -3.2, y, 0.062);
        line(k, steel, -3.2, y, -0.36, y, 0.062);
        line(k, steel, -0.36, y, 0.51, 0.333, 0.062);
        trace(
          k,
          c,
          -3.2,
          y,
          2.84,
          (p) => 0.214 * sin(tau * (2 * p - 2 * t) - (s === 1 ? PI * x : 0)),
          0.23,
          0.034,
        );
        if (mixed) tag(k, s === 1 ? '①' : '②', -2, y, c);
        const f = clamp(4 * t - 3);
        line(k, steel, 0.51, 0.333, 1.52, y, 0.064);
        if (f) line(k, c, 0.51, 0.333, 0.51 + f * 1.01, 0.333 + f * s * 0.81, 0.098, 0.18);
        tag(k, s === 1 ? 'A' : 'B', 1.836, y, c);
        meter(k, 3.213, y, 1.927, input * f, c);
        if (f * input > 0.002) k.glow(c, 3.213, y, 0.27, 2.59, input * f * 0.67);
      }
      flare(k, lilac, 0.51, 0.333, 0.198);
      flare(k, paper, -4, 0.333, 0.139);
    },
    18,
    0.333,
  );
}
function marks(n) {
  const axis = n === 2 || n === 4;
  const count = (x) => (axis ? 72 : 1 + round(x * 95));
  const prob = (x) => (axis ? cos((PI * x) / 2) ** 2 : 0.5);
  const top = (x) =>
    Array.from({ length: count(x) }, (_, j) => (j * 37 + 19) % 101 < 101 * prob(x)).filter(Boolean).length;
  return apparatus(
    '원자 한 개씩 보내기',
    axis ? '재는 방향' : '보낸 원자 수',
    axis
      ? '세로로 재면 위쪽에 찍히도록 준비했어요. 재는 쪽 눈금자를 돌린 뒤 원자 72개를 보내요.'
      : '위와 아래가 반반 나오는 장치예요. 원자를 하나씩 더 보내서 두 줄이 나타나는 과정을 살펴봐요.',
    '원자 보내기',
    (x) => (axis ? num(180 * x) + '°' : count(x) + '개'),
    (x) =>
      `모의 기록은 위쪽 ${top(x)}개, 아래쪽 ${count(x) - top(x)}개예요. 위에 찍힐 확률은 ${percent(prob(x))}예요.`,
    (k, x, t) => {
      const m = count(x);
      panel(k, 2.22, 0.287, 4.47, 3.023);
      object(k, 'camera', -3.78, 0.35, 0, 1.286);
      k.box(red, -1.59, 1.22, 0, 1.42, 0.517, 0.78);
      k.box(blue, -1.59, -0.601, 0, 1.42, 0.517, 0.78);
      if (axis) dial(k, -1.64, 0.31, PI * x, gold, 0.525);
      line(k, lilac, -3.17, 0.3, -0.43, 0.3, 0.03, -0.19);
      repeat(m, (j) => {
        const high = (j * 37 + 19) % 101 < 101 * prob(x);
        const u = clamp((t * 0.999 * (m + 8) - j) / 7);
        if (!u) return;
        const xx = 0.364 + (((61 * j) % 97) / 97) * 3.752,
          yy = 0.294 + (high ? 0.69 : -0.69) + 0.222 * sin(142 * j);
        k.ball(high ? gold : aqua, -3.18 + (xx + 3.18) * u, 0.3 + (yy - 0.3) * u * u, 0, 0.066, true);
      });
      if (t < 1) k.glow(ice, -3.11, 0.29, 0, 1, 0.66);
    },
    axis ? 12 : 95,
    axis ? 0.5 : 0.25,
  );
}
function polar(ch, n) {
  const move = ch === 14 || ch === 33,
    pair = ch === 13 && (n === 1 || n === 3);
  const a = (x) => (move ? PI / 4 : (x * PI) / 2);
  const order = (x) => (!move ? '사이에' : x < 0.25 ? '빼기' : x < 0.75 ? '사이에' : '맨 뒤');
  const P = (x) => (pair ? cos(a(x)) ** 2 : order(x) === '사이에' ? sin(2 * a(x)) ** 2 / 4 : 0);
  return apparatus(
    move ? '세 번째 판 놓기' : pair ? '선글라스 둘 겹치기' : '빛이 지나가는 문',
    move ? '비스듬한 판의 자리' : pair ? '둘째 판의 각도' : '가운데 판의 각도',
    move
      ? '세로판과 가로판을 겹치니 빛이 막혔어요. 45도로 기울인 판을 두 장 사이에 넣어 보고 맨 뒤로 옮겨 봐요.'
      : pair
        ? '지나갈 수 있는 빛의 방향을 판 위의 선으로 표시했어요. 오른쪽 판을 돌리고 마지막 불을 살펴봐요.'
        : '세로판과 가로판 사이에 판 한 장을 더 넣었어요. 가운데 판을 돌려서 가장 밝은 자리를 찾아요.',
    '빛 비추기',
    (x) => (move ? order(x) : num(90 * x) + '°'),
    (x) =>
      `첫 판을 지난 빛을 100%로 보면 끝에는 ${percent(P(x))}가 남아요. ${move && order(x) === '맨 뒤' ? '이미 막힌 빛은 뒤에서 판을 더 대도 나오지 않아요.' : pair ? '두 선이 나란할 때 가장 밝아요.' : '두 판 사이에 45도로 넣으면 25%가 남아요.'}`,
    (k, x, t) => {
      const angles = pair
        ? [0, a(x)]
        : order(x) === '빼기'
          ? [0, PI / 2]
          : order(x) === '맨 뒤'
            ? [0, PI / 2, a(x)]
            : [0, a(x), PI / 2];
      const X = (i) => (i === 0 ? -2.94 : i === angles.length - 1 ? 1.55 : -0.71);
      const plate = (xx, d, c) => {
        k.box(steel, xx, -0.794, -0.234, 0.19, 0.59, 0.28);
        k.box(brass, xx, -1.068, -0.184, 0.96, 0.134, 0.572);
        k.ring(c, xx, 0.376, 0, 0.909, true, 0, 0.336);
        for (let j = -2; j <= 2; j++) {
          const r = 0.275 * j,
            h = sqrt(0.78 ** 2 - r * r);
          const u = xx + r * cos(d),
            v = 0.376 - r * sin(d);
          line(k, c, u - h * sin(d), v - h * cos(d), u + h * sin(d), v + h * cos(d), 0.033, 0.036);
        }
        tag(k, round((d * 180) / PI) + '°', xx, 1.592, c);
      };
      let strength = 1;
      flare(k, gold, -4.23, 0.374, 0.18);
      const end = -4.23 + 8.19 * t;
      if (t > 0) line(k, gold, -4.23, 0.374, Math.min(end, X(0)), 0.374, 0.088, -0.182);
      angles.forEach((d, i) => {
        const xx = X(i),
          next = i === angles.length - 1 ? 3.96 : X(i + 1);
        if (i) strength *= cos(d - angles[i - 1]) ** 2;
        if (strength > 0.00001 && end > xx) {
          line(k, gold, xx, 0.374, Math.min(next, end), 0.374, 0.18 * sqrt(strength), -0.174);
          k.glow(gold, xx, 0.379, 0.032, 1.64, 0.61 * strength);
        }
        plate(xx, d, i === 0 ? ice : d === PI / 2 && !pair ? lilac : aqua);
      });
      k.box(steel, 3.96, 0.374, -0.28, 0.319, 1.927, 0.64);
      if (t > 0.95 && P(x) > 0.001) {
        flare(k, gold, 3.932, 0.374, sqrt(P(x)) * 0.448);
        k.glow(gold, 3.91, 0.374, 0.22, 3.409, P(x));
      }
      tag(k, percent(P(x)), 3.835, -0.824, gold);
    },
    move ? 2 : 18,
    move ? 0.5 : 0.333,
  );
}
function flip(n) {
  const start = n === 2 || n === 5 ? 1 : 0;
  const count = (x) => round(x * 4);
  const out = (x) => start ^ count(x) % 2;
  return apparatus(
    '뒤집는 장치 X',
    'X를 지날 횟수',
    `양자 정보 한 칸을 ${start}에 맞췄어요. 0과 1을 서로 바꾸는 X를 몇 번 지나게 할지 골라요.`,
    '통과시키기',
    (x) => count(x) + '회',
    (x) =>
      `처음 ${start}에서 ${count(x)}회 뒤집고 읽으면 ${out(x)}이에요. 두 번 뒤집으면 출발할 때와 같아져요.`,
    (k, x, t) => {
      panel(k, 0, 0.335, 8.813, 2.917);
      line(k, steel, -4, 0.336, 4, 0.336, 0.07);
      let bit = start;
      repeat(4, (i) => {
        const xx = (i - 1.5) * 1.56,
          on = i < count(x);
        if (on && -3.85 + t * 7.7 >= xx) bit ^= 1;
        k.box(on ? blue : slate, xx, 0.336, -0.07, 0.971, 1.51, 0.381);
        if (on) tag(k, 'X', xx, 0.336, ice, 0.62);
      });
      const pos = t * 7.7 - 3.85;
      flare(k, bit ? gold : aqua, pos, 0.336, 0.329, 0.49);
      tag(k, bit, pos, 1.392, bit ? gold : aqua, 0.599);
    },
    4,
    0.25,
  );
}
export function spin(ch, n) {
  const matched = ch === 16,
    phase = ch === 21,
    conditional = ch === 25;
  const angle = (x) => x * PI;
  const prob = (x) => cos(angle(x) / 2) ** 2;
  const desc = matched
    ? [
        '두 친구의 기록',
        '두 눈금자 사이 각도',
        '짝지어 준비한 입자 두 개를 나눠 맡았어요. 오른쪽 친구만 눈금자를 돌려요. 같은 방향으로 재면 항상 반대로 나오는 짝이에요.',
        '기록 맞대기',
      ]
    : phase
      ? [
          '방향이 다른 두 화살표',
          '두 성분의 각도 차이',
          '한 큐비트 안에 크기가 같은 두 성분이 있어요. 한쪽 화살표만 돌리고 0과 1을 읽는 칸을 보세요.',
          '확률 읽기',
        ]
      : conditional
        ? [
            '스위치에 따라 도는 화살표',
            '회전 신호의 각도',
            '한쪽 스위치는 0, 다른 쪽은 1에 둬요. 두 장치에 똑같은 회전 신호를 보내요.',
            '신호 보내기',
          ]
        : [
            '위에서 아래로',
            '회전시키는 각도',
            '세로로 재면 위가 나오게 양자 정보 한 칸을 준비했어요. 회전 신호를 보내고 같은 방향으로 다시 재 봐요.',
            '회전 보내기',
          ];
  return apparatus(
    ...desc,
    (x) => round(180 * x) + '°',
    (x) =>
      matched
        ? `두 기록이 반대일 확률은 ${percent(prob(x))}, 같을 확률은 ${percent(1 - prob(x))}예요. 한쪽 기록만 보면 여전히 반반이에요.`
        : phase
          ? '화살표의 각도 차이가 ' + round(180 * x) + '°가 되어도 이 기준으로 읽으면 0과 1은 각각 50%예요.'
          : conditional
            ? `제어 0은 그대로 위를 가리켜요. 제어 1은 ${round(180 * x)}° 돌아갔어요.`
            : `위로 읽힐 확률은 ${percent(prob(x))}, 아래는 ${percent(1 - prob(x))}예요. 손잡이를 끝까지 밀면 아래만 나와요.`,
    (k, x, t) => {
      const q = angle(x) * ease(t),
        p = phase ? 0.5 : cos(q / 2) ** 2;
      const labels = matched
        ? ['왼쪽', '오른쪽', '반대', '같음']
        : phase
          ? ['성분 0', '성분 1', '0', '1']
          : conditional
            ? ['제어 0', '제어 1', '위', '아래']
            : ['처음', '신호 뒤', '위', '아래'];
      panel(k, 0, 0.288, 8.892, 2.989);
      for (const i of [0, 1]) {
        const xx = -3.112 + 2.436 * i;
        dial(k, xx, 0.054, i ? q : 0, i ? gold : aqua, 1.012);
        tag(k, labels[i], xx, 1.389, i ? gold : aqua);
        tag(k, labels[i + 2], 1.239, 0.837 - 1.012 * i, i ? gold : aqua, 0.376);
        meter(k, 3, 0.837 - 1.012 * i, 1.964, i ? 1 - p : p, i ? gold : aqua);
      }
      if (conditional) tag(k, '제어 1의 결과', 2.66, -0.773);
      if (matched) line(k, lilac, -2.103, 0.05, -1.716, 0.05, 0.071);
      if (phase) k.ring(lilac, -0.676, 0.054, -0.24, 1.17);
    },
    18,
    0.667,
  );
}
export function optics(ch, n) {
  switch (ch) {
    case 11:
      return gates(n);
    case 12:
      return marks(n);
    case 13:
    case 14:
    case 33:
      return polar(ch, n);
    case 15:
      return flip(n);
    case 16:
    case 21:
    case 23:
    case 25:
      return spin(ch, n);
  }
}
