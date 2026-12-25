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
  dark,
  lilac,
  sin,
  cos,
  PI,
  tau,
  round,
  sqrt,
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
  dial,
  apparatus,
} from './physKit.js';

function cart(k, x, y, c, t, load = 0) {
  k.box(c, x, y, 0, 1.02, 0.218, 0.54);
  for (const s of [-1, 1]) {
    k.rod(steel, x + 0.46 * s, y, 0, x + 0.53 * s, y + 0.356, 0, 0.039);
    k.ring(ice, x + 0.32 * s, y - 0.201, 0.28, 0.157);
    k.ball(dark, x + 0.32 * s, y - 0.201, 0.235, 0.14);
    k.ball(gold, x + 0.32 * s + 0.105 * cos(t), y - 0.201 + 0.105 * sin(t), 0.37, 0.038, true);
  }
  line(k, c, x - 0.53, y + 0.356, x + 0.53, y + 0.356, 0.048, 0, false);
  repeat(load, (i) =>
    k.box(
      i % 2 ? gold : brass,
      x - 0.31 + 0.311 * (i % 3),
      y + 0.2 + Math.floor(i / 3) * 0.192,
      0.044,
      0.279,
      0.18,
      0.31,
    ),
  );
}
function race(n) {
  if (n === 3)
    return apparatus(
      '다리 아래를 지나는 배',
      '오른쪽으로 가는 속도',
      '강둑에 선 채로 배를 보세요. 마이너스 쪽으로 밀면 배가 왼쪽으로 가요.',
      '배 띄우기',
      (x) => num(x * 4 - 2) + ' m/s',
      (x) =>
        x === 0.5
          ? '물에 떠 있지만 다리에서 멀어지지 않아요.'
          : `2초 뒤 다리에서 ${x < 0.5 ? '왼쪽' : '오른쪽'}으로 ${num(Math.abs(x * 8 - 4))}m 떨어졌어요.`,
      (k, x, t) => {
        object(k, 'bridge', 0, 0.72, -1.1, 2.72);
        repeat(5, (i) =>
          trace(
            k,
            i % 2 ? blue : aqua,
            -4.24,
            -0.89 + 0.145 * i,
            8.48,
            (p) => 0.073 * sin(p * 44 + t * 8 + i),
            -0.84 + i * 0.266,
            0.035,
          ),
        );
        object(k, 'boat', (x * 6.8 - 3.4) * t, 0.182, 0.47, 1.58, t);
        arrow(k, gold, 0, 1.59, (x - 0.5) * 5, 0);
        tag(k, '왼쪽', -3.7, 1.2);
        tag(k, '오른쪽', 3.7, 1.2);
      },
      16,
      0.75,
    );
  if (n === 6)
    return apparatus(
      '낮에 사라진 해',
      '달의 높이',
      '손잡이로 달의 높이를 바꿔요. 노란 해와 푸른 지구 사이로 달을 보내 그림자를 만들어 보세요.',
      '달 보내기',
      (x) =>
        x === 0.5
          ? '세 천체가 나란히'
          : x < 0.5
            ? '아래쪽 ' + round((0.5 - x) * 20) + '칸'
            : '위쪽 ' + round((x - 0.5) * 20) + '칸',
      (x) =>
        Math.abs(x - 0.5) <= 0.15
          ? '그림자 중심이 지구에 닿아요. 그 자리에서는 달이 해를 가려요.'
          : '그림자가 지구 옆으로 비켜 갔어요. 이 그림은 크기를 단순하게 그렸어요.',
      (k, x, t) => {
        const y = 0.23 + (x - 0.5) * 2.36 - (1 - t) * 0.95;
        flare(k, gold, -3.4, 0.23, 0.689);
        k.ball(blue, 3.4, 0.23, 0, 0.718);
        repeat(7, (j) => k.ball(aqua, 3.4 + 0.38 * cos(j * 2), 0.23 + 0.403 * sin(j * 2.4), 0.5, 0.154));
        k.ball(steel, 0, y, 0.08, 0.31);
        for (let j = -1; j <= 1; j++) {
          const x1 = -3.4,
            y1 = 0.23 + j * 0.69,
            y2 = y + j * 0.31;
          line(k, gold, x1, y1, 0, y2, 0.02, -0.27);
          line(k, j === 0 ? dark : steel, 0, y2, 3.4, 2 * y2 - y1, j === 0 ? 0.12 : 0.016, 0.23);
        }
        if (t === 1 && Math.abs(x - 0.5) <= 0.15) k.ball(dark, 2.87, 0.23 + 2 * (y - 0.23), 0.36, 0.18, true);
        tag(k, '해', -3.4, -0.856);
        tag(k, '지구', 3.4, -0.856);
      },
      20,
      0.2,
    );
  const heavy = n === 5,
    accelerate = n === 2 || n === 4;
  const distance = (x) => (heavy ? 6 / (1 + 2 * x) : accelerate ? 8 * x : 2 + 6 * x);
  return apparatus(
    heavy ? '수레에 짐 싣기' : accelerate ? '출발선에서 밀기' : '손수레 경주',
    heavy ? '추가한 짐' : accelerate ? '매초 늘어나는 속력' : '아래 수레의 속력',
    heavy
      ? '빈 수레 두 대 중 아래 수레에 짐을 실어요. 같은 힘으로 2초 동안 밀어 봐요.'
      : accelerate
        ? '두 수레가 멈춰 있어요. 아래 수레를 얼마나 세게 밀지 정하고 2초 뒤를 비교해요.'
        : '위 수레는 매초 2m씩 굴러가요. 손잡이로 아래 수레의 빠르기를 바꾸고 2초 동안 경주해요.',
    '수레 출발',
    (x) => (heavy ? round(x * 4) + '개' : num(accelerate ? x * 4 : 1 + 3 * x) + ' m/s'),
    (x) =>
      heavy
        ? `빈 수레는 6m, 아래 수레는 ${num(distance(x))}m 갔어요. 짐 두 개의 질량은 빈 수레 한 대와 같아요.`
        : `위 수레는 4m, 아래 수레는 ${num(distance(x))}m 갔어요. ${distance(x) === 4 ? '나란히 도착했어요.' : distance(x) > 4 ? '아래 수레가 더 멀리 갔어요.' : '위 수레가 더 멀리 갔어요.'}`,
    (k, x, t) => {
      const d = distance(x),
        f = heavy || accelerate ? t * t : t;
      repeat(2, (i) => {
        const y = 0.78 - 1.21 * i,
          c = i ? gold : aqua,
          travel = f * (i ? d : heavy ? 6 : 4);
        k.box(steel, 0, y - 0.412, -0.12, 8.75, 0.11, 1.23);
        repeat(9, (j) =>
          line(
            k,
            ice,
            (j - 4) * 0.88,
            y - 0.414,
            (j - 4) * 0.88,
            y - 0.414 + (j % 2 ? 0.113 : 0.18),
            0.023,
            0.48,
          ),
        );
        cart(k, -3.52 + travel * 0.88, y, c, -travel * 5.6, i && heavy ? round(x * 4) : 0);
        if (travel > 0) line(k, c, -3.52, y - 0.32, -3.52 + travel * 0.88, y - 0.32, 0.024, 0.56);
      });
      tag(k, '2초 뒤', 0, 1.673);
      tag(k, '0 m', -3.52, 1.597);
      tag(k, '8 m', 3.52, 1.597);
    },
    heavy ? 4 : accelerate ? 8 : 12,
    0.75,
  );
}
function billiards() {
  return apparatus(
    '당구대에 나란히 놓인 공',
    '왼쪽 공의 속력',
    '무게가 같은 당구공이 있어요. 왼쪽 공으로 가운데 공을 정면에서 맞혀 보세요.',
    '공 치기',
    (x) => num(1 + x * 2) + ' m/s',
    (x) =>
      x < 0.25
        ? '2초가 지나도 가운데 공에 못 닿았어요.'
        : x === 0.25
          ? '2초째 두 공이 딱 맞닿았어요.'
          : '왼쪽 공이 멈추고 오른쪽 공이 초속 ' +
            num(1 + 2 * x) +
            'm로 움직여요. 튕길 때 에너지가 줄지 않는 모형이에요.',
    (k, x, t) => {
      panel(k, 0, 0.27, 8.72, 2.42, '#357f68');
      const d = t * (1 + 2 * x) * 2;
      k.box('#197763', 0, -0.06, -0.02, 8.21, 0.28, 1.62);
      both((s) => k.box(brass, s * 4.125, 0.115, 0, 0.24, 0.61, 1.8));
      k.ball(gold, -3.31 + Math.min(3, d), 0.378, 0, 0.31);
      k.ball(ice, 0.31 + Math.max(0, d - 3), 0.378, 0, 0.31);
      if (Math.abs(d - 3) < 0.21) k.glow(gold, 0, 0.37, 0.34, 1.89);
      arrow(k, gold, -3.61, 1.24, 0.62 + 1.42 * x, 0);
      tag(k, '처음 자리', 0.31, -0.61);
    },
    8,
    0.75,
  );
}
function pulses(n) {
  if (n === 5) return billiards();
  const falling = n === 1 || n === 3;
  if (falling)
    return apparatus(
      '공을 쏘고 찰칵',
      '처음 빠르기',
      '같은 높이에서 공을 옆으로 쏴요. 0.2초마다 카메라가 남긴 자국을 따라가 보세요.',
      '공 쏘기',
      (x) => num(2 + 6 * x) + ' m/s',
      (x) =>
        `1초 동안 가로로 ${num(2 + 6 * x)}m 가면서 아래로는 4.9m 내려갔어요. 빠르기를 바꿔도 내려간 높이는 같아요.`,
      (k, x, t) => {
        const X = (u) => -3.6 + 0.9 * (2 + 6 * x) * u,
          Y = (u) => 1.32 - 2.18 * u * u;
        object(k, 'camera', 3.58, 1.24, -0.2, 1.24);
        k.box(steel, -3.83, 0.18, 0, 0.34, 2, 0.82);
        repeat(6, (i) => {
          if (i / 5 <= t) k.ring(ice, X(i / 5), Y(i / 5), 0.08, 0.133, true);
        });
        line(k, aqua, -3.62, -0.9, 3.67, -0.9, 0.045);
        flare(k, gold, X(t), Y(t), 0.226);
      },
      12,
    );
  return apparatus(
    '물결 두 개의 인사',
    '오른쪽 물결의 높이',
    '줄 양쪽에서 물결을 하나씩 보내요. 오른쪽 끝을 아래로 내리면 골이 왼쪽 마루를 만나요.',
    '동시에 튕기기',
    (x) => num(2 * x - 1) + '칸',
    (x) =>
      `한가운데 높이는 1 + ${x < 0.5 ? '(' + num(2 * x - 1) + ')' : num(2 * x - 1)} = ${num(2 * x)}칸이에요. 겹친 뒤에는 양쪽으로 흩어져요.`,
    (k, x, t) => {
      const pulse = (p, u) => Math.exp(-164 * (p - u) ** 2);
      panel(k, 0, 0.37, 8.82, 3.03);
      const left = 0.13 + 0.74 * t,
        right = 1 - left;
      line(k, steel, -4.07, 0.19, 4.07, 0.19);
      trace(k, aqua, -4, 0.185, 8, (p) => 0.651 * pulse(p, left), -0.19);
      trace(k, red, -4, 0.185, 8, (p) => 0.651 * (2 * x - 1) * pulse(p, right), -0.14);
      trace(
        k,
        gold,
        -4,
        0.19,
        8,
        (p) => 0.651 * (pulse(p, left) + (2 * x - 1) * pulse(p, right)),
        0.22,
        0.049,
      );
      // The centre gauge remembers the encounter after the waves separate.
      if (t >= 0.5) {
        line(k, paper, 0, 0.19, 0, 0.19 + 1.302 * x, 0.024, 0.12);
        flare(k, paper, 0, 0.19 + 1.302 * x, 0.071);
      }
      tag(k, '두 물결의 합', -2.73, 1.53, gold);
    },
    20,
    0.1,
  );
}
function wave(n, averaging) {
  const strength = (x) =>
    averaging
      ? Math.abs(
          Array.from({ length: 13 }, (_, j) => cos((tau * x * (j - 6)) / 13)).reduce((a, b) => a + b, 0) / 13,
        )
      : 2 * cos((PI * x) / 2);
  return apparatus(
    averaging ? '여러 번 찍은 물결' : n === 2 ? '소음 지우는 헤드폰' : '물결 섞는 작업대',
    averaging ? '박자가 흩어진 정도' : '두 번째 물결이 늦는 정도',
    averaging
      ? '같은 물결을 13번 찍어 포개요. 시작 박자를 조금씩 벌리면 아래 평균선이 달라져요.'
      : '민트색과 분홍색은 같은 크기의 물결이에요. 분홍색을 늦춰서 노란 선을 평평하게 만들어 봐요.',
    '물결 보내기',
    (x) => (averaging ? percent(x) : num(x / 2) + '주기'),
    (x) =>
      averaging
        ? `평균 물결의 높이는 원래의 ${percent(strength(x))}예요. 찍는 순간이 어긋나면 봉우리와 골이 섞여요.`
        : x === 1
          ? '마루와 골이 꼭 맞아서 두 높이의 합이 어디서나 0이에요.'
          : `높이가 1인 두 물결을 더하니 봉우리가 ${num(strength(x))}까지 올라갔어요.`,
    (k, x, t) => {
      panel(k, 0, 0.32, 8.72, 3.15);
      const a = (p) => tau * (p * 2.32 - 1.5 * t);
      const count = averaging ? 13 : 2;
      repeat(count, (j) =>
        trace(
          k,
          j % 2 ? red : aqua,
          -3.27,
          1.04,
          6.57,
          (p) => 0.409 * sin(a(p) - (averaging ? (tau * x * (j - 6)) / 13 : j * x * PI)),
          j * 0.012,
          0.022,
          54,
        ),
      );
      trace(
        k,
        gold,
        -3.27,
        -0.389,
        6.57,
        (p) => 0.304 * strength(x) * sin(a(p) - (averaging ? 0 : x * PI)),
        0.14,
        0.043,
      );
      line(k, steel, -3.29, 0.28, 3.29, 0.28);
      object(k, n === 2 ? 'headset' : 'speaker', -3.848, 0.81, 0.13, 0.995);
      dial(k, 3.835, 0.961, x * PI, red, 0.401);
      tag(k, averaging ? '평균' : '합', -3.861, -0.37, gold);
    },
    20,
    0.25,
  );
}
function photon(n) {
  const count = n === 2;
  const energy = (x) => (count ? 4 : 1 + 4 * x);
  const photons = (x) => (count ? 1 + round(x * 5) : 3);
  return apparatus(
    count ? '전등 밝기 바꾸기' : '금속에서 전자 꺼내기',
    count ? '보낸 빛 알갱이 수' : '빛 한 알의 에너지',
    '빛 한 알이 금속 속 전자 하나에 에너지를 줘요. 밖으로 나오려면 2.5 eV가 필요해요. eV는 에너지를 세는 단위예요.',
    '빛 비추기',
    (x) => (count ? photons(x) + '개' : num(energy(x)) + ' eV'),
    (x) =>
      energy(x) < 2.5
        ? '빛 한 알이 줄 수 있는 에너지가 모자라요. 전자가 나오지 않아요.'
        : energy(x) === 2.5
          ? '문턱에 딱 닿았어요. 빠져나가는 데 다 써서 남는 에너지는 0이에요.'
          : `${count ? '빛을 ' + photons(x) + '개 보냈어요. ' : ''}전자 하나에 남을 수 있는 최대 에너지는 ${num(energy(x) - 2.5)} eV예요. ${count ? '빛의 개수를 늘려도 이 값은 같아요.' : '문턱을 넘고 남은 만큼이에요.'}`,
    (k, x, t) => {
      const m = photons(x),
        e = energy(x),
        c = e >= 2.5 ? lilac : gold;
      k.box(steel, 0, 0.206, -0.25, 0.548, 2.51, 1.45);
      k.box(slate, -3.774, 0.212, 0, 0.4, 2.35, 1.21);
      repeat(m, (j) => {
        const y = 0.23 + (j - (m - 1) / 2) * 0.366,
          u = clamp(t * 1.13 - (0.13 * j) / m);
        k.ball(c, -3.44, y, 0, 0.105, true);
        if (u < 0.46) flare(k, c, -3.44 + (3.18 * u) / 0.46, y, 0.194, 0.104 + 0.018 * e);
        if (Math.abs(u - 0.46) < 0.113) k.glow(c, 0, y, 0.515, 1.345);
        if (u >= 0.46 && e >= 2.5) flare(k, aqua, 0.38 + (u - 0.46) * 3.78 * sqrt(e - 2.5), y, 0.137);
      });
      meter(k, -1.92, -0.994, 2.52, e / 5, c);
      line(k, ice, -1.92, -1.21, -1.92, -0.748, 0.028, 0.226);
      tag(k, '금속', 0, 1.661);
      tag(k, e < 2.5 ? '문턱 아래' : '전자', 2.56, 1.37, aqua);
    },
    count ? 5 : 16,
    0.25,
  );
}
function wavelength(n) {
  const mass = n === 3 || n === 6;
  const ratio = (x) => 1 + 3 * x;
  return apparatus(
    '마루 사이에 자 대기',
    mass ? '질량' : '빠르기',
    mass
      ? '같은 빠르기로 움직이는 두 물체를 준비해요. 아래 물체의 질량을 키우고 두 물결의 마루 사이를 재 봐요.'
      : '질량이 같은 물체 둘이 움직여요. 아래 물체를 더 빠르게 보내서 한 줄에 봉우리가 몇 개 들어가는지 봐요.',
    '물결 펼치기',
    (x) => num(ratio(x)) + '배',
    (x) =>
      `운동량은 ${ratio(x)}배, 파장은 약 ${num(1 / ratio(x))}배예요. 운동량을 두 배로 하면 봉우리 사이 거리는 절반이 돼요.`,
    (k, x, t) => {
      panel(k, 0, 0.24, 8.94, 2.91);
      repeat(2, (j) => {
        const f = j ? ratio(x) : 1,
          y = 0.942 - j * 1.315,
          c = j ? gold : aqua;
        trace(k, c, -3.98, y, 7.96, (p) => 0.331 * cos(tau * (p * 1.92 * f - t)), 0, 0.039, 106);
        const a = -3.98 + (7.96 * (t % 1)) / (1.92 * f),
          b = a + 7.96 / (1.92 * f);
        if (b < 4.2) {
          line(k, ice, a, y + 0.448, b, y + 0.448);
          both((s) => line(k, ice, s < 0 ? a : b, y + 0.319, s < 0 ? a : b, y + 0.506));
        }
        tag(k, j ? '바꾼 물체' : '기준', -3.01, y - 0.364, c, 0.34);
      });
    },
    12,
    1 / 3,
  );
}
function density(n) {
  const wide = n === 1 || n === 3 || n === 4;
  const f = (p) => sin(tau * p);
  // Integral of 2 sin²(2πx) on the interval centred on the first lobe.
  const coverage = (x) => x / 2 + sin(PI * x) / (2 * PI);
  return apparatus(
    wide ? '검출기의 창 넓히기' : '골에도 점이 찍힐까',
    wide ? '창의 너비' : '살펴볼 자리',
    wide
      ? '상자의 왼쪽 봉우리에 검출 창을 달았어요. 창의 폭을 넓혀서 파란 산 아래를 얼마나 덮는지 보세요.'
      : '위 선은 입자의 위치를 계산할 때 쓰는 파동함수예요. 자를 밀며 그 수를 자신과 곱한 아래 높이와 비교해요.',
    '눈금 읽기',
    (x) => (wide ? '전체 폭의 ' + percent(x / 2) : '왼쪽부터 ' + percent(x)),
    (x) =>
      wide
        ? '이 모양으로 준비한 입자를 창 안에서 발견할 확률은 ' + percent(coverage(x)) + '예요.'
        : `위쪽 값은 ${num(f(x))}, 제곱한 값은 ${num(f(x) ** 2)}예요. 위쪽이 음수여도 아래는 0이나 양수예요.`,
    (k, x, t) => {
      panel(k, 0, 0.293, 8.93, 3.022);
      line(k, steel, -4.056, 0.97, 4.056, 0.97);
      trace(k, lilac, -4, 0.97, 8, (p) => 0.538 * f(p));
      line(k, steel, -4, -0.878, 4, -0.878);
      const middle = wide ? 0.25 : x;
      repeat(80, (i) => {
        const u = (i + 0.5) / 80;
        const on = wide ? Math.abs(u - 0.25) <= x * t * 0.25 : Math.abs(u - middle) < 0.027;
        k.box(
          on ? gold : aqua,
          -4 + 8 * u,
          -0.878 + 0.466 * f(u) ** 2,
          0.036,
          0.083,
          0.932 * f(u) ** 2,
          0.27,
          on,
        );
      });
      if (wide)
        both((s) => line(k, gold, -2 + s * x * 2 * t, -0.955, -2 + s * x * 2 * t, 0.201, 0.041, 0.25));
      else {
        line(k, gold, -4 + 8 * x, -0.946, -4 + 8 * x, 1.626, 0.033, 0.273);
        flare(k, gold, -4 + 8 * x, 0.97 + 0.538 * f(x), 0.113, 0.291);
        flare(
          k,
          ice,
          -4 + 8 * x,
          0.97 + 0.538 * f(x) + (-1.848 + 0.932 * f(x) ** 2 - 0.538 * f(x)) * t,
          0.093,
          0.327,
        );
      }
    },
    40,
    wide ? 0.5 : 0.75,
  );
}
function cooling(n) {
  const density = n === 4;
  const ratio = (x) => (density ? 1 : 1 / sqrt(1 - 0.96 * x));
  const gap = (x) => (density ? 3.4 - 2.6 * x : 2.54);
  return apparatus(
    '나란히 놓인 입자의 물결',
    density ? '입자 사이 거리' : '시작 온도에 비한 온도',
    '점마다 물결 한 줄이 퍼져요. 고리의 지름으로 파장을 표시했어요. 두 이웃의 고리가 만날 때를 찾으세요.',
    '고리 펼치기',
    (x) => (density ? num(gap(x)) + '칸' : percent(1 - 0.96 * x)),
    (x) =>
      `고리 지름은 ${num(ratio(x))}칸, 이웃까지는 ${num(gap(x))}칸이에요. ${ratio(x) >= gap(x) ? '옆 고리까지 닿아요.' : '아직 사이가 떨어져 있어요.'}`,
    (k, x, t) => {
      const r = ratio(x) * (0.05 + 0.45 * t),
        d = gap(x);
      for (let i = -1; i <= 1; i++) {
        const c = i === 0 ? gold : aqua;
        flare(k, c, d * i, 0.32, 0.127);
        for (const h of [0.43, 0.71, 1]) k.ring(c, d * i, 0.32, -0.23 * i, r * h, true, PI * 0.35);
      }
      line(k, ice, 0, 1.58, d, 1.58);
      for (const x0 of [0, d]) line(k, ice, x0, 1.43, x0, 1.69);
    },
    24,
    0.8,
  );
}
function bracelet() {
  return apparatus(
    '물결 팔찌 맞추기',
    '한 바퀴의 물결 수',
    '물결무늬 띠를 팔찌처럼 감아요. 꼭대기에서 양 끝의 높이와 이어지는 방향을 모두 맞춰 봐요.',
    '띠 감기',
    (x) => num(1 + 4 * x) + '번',
    (x) =>
      Number.isInteger(1 + 4 * x)
        ? '딱 맞았어요. 온전한 물결이 ' + (1 + 4 * x) + '개 들어가요.'
        : '한 바퀴 끝에서 무늬가 어긋나요. 반쪽이 더 들어가면 높이가 같아도 기울기는 반대예요.',
    (k, x, t) => {
      const cycles = 1 + 4 * x;
      const point = (p) => [
        -2.441 + (1.38 + 0.29 * sin(tau * p * cycles)) * sin(tau * p),
        0.318 + (1.38 + 0.29 * sin(tau * p * cycles)) * cos(tau * p),
      ];
      k.ring(steel, -2.441, 0.318, -0.12, 1.38);
      let prev = point(0);
      repeat(112, (i) => {
        const next = point((t * (i + 1)) / 112);
        line(k, aqua, ...prev, ...next, 0.033);
        prev = next;
      });
      flare(k, gold, ...prev, 0.106);
      panel(k, 2.18, 0.322, 4.28, 2.48);
      trace(k, aqua, 0.365, 0.255, 3.65, (p) => 0.62 * sin(tau * p * cycles));
      for (const p of [0, 1]) {
        const u = 0.365 + 3.65 * p,
          h = 0.255 + 0.62 * sin(tau * p * cycles);
        line(
          k,
          gold,
          u - 0.199,
          h - 0.29 * cos(tau * p * cycles),
          u + 0.199,
          h + 0.29 * cos(tau * p * cycles),
          0.043,
          0.27,
        );
        flare(k, gold, u, h, 0.111, 0.246);
      }
      tag(k, '잘라 편 모습', 2.18, 1.245);
    },
    16,
    0.375,
  );
}
function packet() {
  const amplitude = (u, x) =>
    Array.from({ length: 11 }, (_, i) => cos(tau * (6 + (i - 5) * x) * u)).reduce((a, b) => a + b) / 11;
  return apparatus(
    '짧은 한 박자 만들기',
    '섞을 물결의 범위',
    '간격이 다른 물결 11개를 한가운데서 맞춰요. 양옆 봉우리까지 커지는지 살펴봐요.',
    '물결 포개기',
    (x) => num(6 - 5 * x) + ' ~ ' + num(6 + 5 * x) + '회',
    (x) =>
      `가운데 높이를 1로 두면 한쪽으로 네 칸 떨어진 곳의 높이는 ${num(amplitude(1 / 3, x))}예요. ${x === 0 ? '모두 같아서 계속 큰 봉우리가 생겨요.' : '다른 물결을 섞으면 가운데에 더 모을 수 있어요.'}`,
    (k, x, t) => {
      panel(k, 0, 0.25, 8.82, 3.05);
      repeat(11, (i) => {
        const u = (i - 5) * x;
        line(k, blue, u * 0.689, -0.97, u * 0.689, -0.641, 0.028);
        flare(k, i === 5 ? gold : ice, u * 0.689, -0.569, 0.075);
      });
      line(k, steel, -4, 0.59, 4, 0.59);
      trace(k, gold, -4, 0.59, 8, (p) => 0.861 * amplitude(p - 0.5, x * ease(t)), 0, 0.051, 144);
      for (let i = -6; i <= 6; i++) line(k, ice, (i * 2) / 3, 0.49, (i * 2) / 3, 0.68, 0.017);
      flare(k, aqua, 0, 1.451, 0.104);
    },
    10,
    0.6,
  );
}
export function waves(ch, n) {
  switch (ch) {
    case 1:
      return race(n);
    case 2:
      return pulses(n);
    case 3:
      return wave(n, false);
    case 4:
      return photon(n);
    case 5:
      return wavelength(n);
    case 6:
      return density(n);
    case 7:
      return cooling(n);
    case 8:
      return wave(n, true);
    case 9:
      return bracelet();
    case 10:
      return packet();
  }
}
