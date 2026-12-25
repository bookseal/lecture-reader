// Chapter 22–37 experiments follow the numbers in each chapter's paper exercise.
// The scenes use local, normalized time, including when the reader rewinds.
const mint = '#64ffe1',
  gold = '#ffc455',
  pink = '#ff8d9d',
  blue = '#70beff',
  purple = '#c0a4ff',
  white = '#eefaff',
  steel = '#3a5873',
  dark = '#142a42';
const palette = [mint, gold, pink, blue];
const pi = Math.PI;
const ramp = (u, a = 0, b = 1) => Math.max(0, Math.min(1, (u - a) / (b - a)));
const smooth = (u) => u * u * (3 - 2 * u);
const choice = (label, result) => ({ label, result });
const caption = (k, s, x, y, c = white, limit = 9, z = 0.6) => k.text(s, x, y, z, 0.51, c, limit);
function bead(k, c, x, y, z, r = 0.12) {
  k.ball(c, x, y, z, r);
  k.ball(white, x - 0.26 * r, y + 0.36 * r, z + 0.88 * r, r * 0.19, true);
  k.glow(c, x, y, z, r * 4, 0.44);
}
function wire(k, c, a, b, r = 0.047) {
  k.rod(c, ...a, ...b, r, true);
}
function arch(k, c, a, b, rise, depth, u) {
  let p = a;
  for (let n = 1; n <= 24; n++) {
    const t = (u * n) / 24;
    const q = a.map((v, i) => v + (b[i] - v) * t + 4 * t * (1 - t) * [0, rise, depth][i]);
    wire(k, c, p, q);
    p = q;
  }
  bead(k, c, ...p, 0.13);
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1];
}

const translation = {
  title: '번역 낱말 잇기',
  question: '‘빨간 사과를 먹었다’를 ‘ate a red apple’로 옮겼어요. 첫 낱말끼리 이으면 뜻이 맞을까요?',
  choices: [
    choice(
      '뜻으로 잇기',
      '먹었다는 ate, 빨간은 red, 사과는 apple로 이어져요. 뜻을 따라가니 선이 엇갈리고, 영어의 a는 짝 없이 남아요.',
    ),
    choice(
      '자리순으로 잇기',
      '‘빨간’이 ‘먹었다’라는 뜻의 ate와 이어졌어요. ‘먹었다’는 우리말에선 맨 끝인데 영어에선 맨 앞에 오거든요.',
    ),
  ],
  draw(k, i, u) {
    const ax = [-3, 0, 3],
      bx = [-3.6, -1.2, 1.2, 3.6];
    for (const y of [-1.2, 1.2]) k.rod(steel, -4.5, y, -0.25, 4.5, y, -0.25, 0.135);
    for (const [j, x] of ax.entries()) {
      bead(k, palette[j], x, 1.2, 0, 0.21);
      caption(k, ['빨간', '사과를', '먹었다'][j], x, 1.84, palette[j]);
      const out = i ? j : [2, 3, 0][j];
      arch(
        k,
        palette[j],
        [x, 1.2, 0],
        [bx[out], -1.2, 0],
        0,
        0.16 + 0.35 * j,
        smooth(ramp(u, 0.2 * j, 0.6 + 0.2 * j)),
      );
    }
    bx.forEach((x, j) => {
      k.ring([pink, white, mint, gold][j], x, -1.2, 0, 0.24, true);
      caption(k, ['ate', 'a', 'red', 'apple'][j], x, -1.83, [pink, white, mint, gold][j]);
    });
  },
};

const memo = {
  title: '사라진 우산 색',
  question:
    '월요일에 파란 우산을 빌려줬고 수요일에 돌려받았어요. 금요일에 우산 색을 묻는다면 어느 메모에 단서가 남아 있을까요?',
  choices: [
    choice(
      '장면마다 적기',
      '월요일 메모에서 ‘파란’을 다시 찾았어요. 중간 기록을 남겨 두면 나중에 필요한 부분으로 돌아갈 수 있어요.',
    ),
    choice(
      '한 장에 줄이기',
      '이 메모에는 우산 색이 빠졌어요. 긴 이야기를 같은 크기의 마지막 기록 하나에 담을 때 생기는 어려움을 보여 주는 비유예요.',
    ),
  ],
  draw(k, i, u) {
    const notes = ['월요일 파란 우산', '친구에게 빌려줌', '수요일에 돌려받음'];
    if (i) {
      const replace = smooth(ramp(u, 0.13, 0.54));
      notes[0] = replace < 0.5 ? notes[0] : '수요일 우산 돌려받음';
      notes.length = 1;
    }
    notes.forEach((s, j) => {
      const x = -3.2 + 0.7 * smooth(ramp(u, 0, 0.5 + j * 0.15)),
        y = i ? 0 : 1.19 - j * 1.18;
      k.box(i ? steel : palette[j], x, y, -0.13, 3.9, 0.94, 0.16);
      for (let n = 0; n < 6; n++) k.ring(white, x - 1.43 + n * 0.57, y + 0.46, 0, 0.095, false, 0, 0.6);
      const writing = i
        ? Math.abs(1 - 2 * smooth(ramp(u, 0.13, 0.54)))
        : smooth(ramp(u, 0.13 * j, 0.18 + 0.13 * j));
      const letters = s.slice(0, Math.ceil(writing * s.length));
      if (letters) caption(k, letters, x, y - 0.05, white, 3.84);
      if (!i && j === 0 && u > 0.57)
        wire(
          k,
          gold,
          [x - 1.42, y - 0.34, 0.18],
          [x - 1.42 + 2.84 * smooth(ramp(u, 0.57, 0.84)), y - 0.34, 0.18],
        );
    });
    const x = 2.36,
      color = i || u < 0.64 ? steel : '#2883f5';
    k.rod(white, x, -1.53, 0, x, 1.64, 0, 0.047);
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 12,
        b = ((j + 1) * pi) / 12;
      wire(
        k,
        gold,
        [x - 0.3 + 0.3 * Math.cos(a), -1.53 - 0.3 * Math.sin(a), 0],
        [x - 0.3 + 0.3 * Math.cos(b), -1.53 - 0.3 * Math.sin(b), 0],
      );
    }
    const r = 0.15 + 1.86 * smooth(ramp(u, 0.3, 0.92));
    for (let j = 0; j < 10; j++) {
      const a = (pi * j) / 5;
      k.mesh(
        'orb',
        j % 2 ? color : i || u < 0.64 ? '#557187' : blue,
        x + r * 0.49 * Math.cos(a),
        0.72,
        r * 0.4 * Math.sin(a),
        r * 0.58,
        0.46,
        r * 0.35,
        false,
        0,
        -a,
        -0.47,
      );
    }
    caption(k, i || u < 0.64 ? '무슨 색?' : '파란 우산', x, -0.34, i || u < 0.64 ? gold : blue);
  },
};

const focus = {
  title: '번역기의 조명',
  question:
    '원문에는 사람, 장소, 행동이 담겼어요. 지금 번역할 말을 바꿔 보세요. 어느 기록에 빛이 가장 많이 모이나요?',
  choices: [
    choice('장소 번역', '장소에 80%를 줬어요. 사람과 행동도 10%씩 참고해요. 이 세 비율의 합은 100%예요.'),
    choice(
      '행동 번역',
      '이번엔 행동에 70%를 줬어요. 원문은 그대로 두고 지금 필요한 단서에 따라 참고 비율을 바꾼 예예요.',
    ),
  ],
  draw(k, i, u) {
    caption(k, '참고 비율 예시', 0, 1.95);
    const weights = i ? [0.1, 0.2, 0.7] : [0.1, 0.8, 0.1];
    for (const [j, w] of weights.entries()) {
      const x = (j - 1) * 3.2,
        c = palette[j];
      k.mesh('disk', steel, x, 1.38, 0, 0.46, 0.35, 0.46);
      k.mesh('disk', c, x, 1.18, 0, 0.38, 0.085, 0.38, true);
      const h = w * 2.1 * smooth(u);
      k.mesh('disk', c, x, -1.25 + h / 2, 0, 0.71, h, 0.71);
      for (let n = 0; n < w * 10; n++) k.ring(c, x, -1.25 + (h * (n + 1)) / (w * 10), 0, 0.73, true, pi / 2);
      for (const side of [-1, 1])
        wire(k, c, [x + side * 0.3, 1.15, 0], [x + side * 0.7, -1.25 + h, 0], 0.026);
      k.glow(c, x, h - 1.25, 0.4, 1 + w * 3, 0.77);
      caption(k, Math.round(w * 100 * smooth(u)) + '%', x, h - 1.18, white);
      caption(k, ['사람', '장소', '행동'][j], x, -1.83, c);
    }
  },
};

const crossing = {
  title: '화살표가 건너가는 곳',
  question: '‘I’ 다음에 ‘eat’를 썼어요. ‘eat’에서 출발해 같은 영어 줄을 볼까요, 한국어 원문을 볼까요?',
  choices: [
    choice(
      '한국어 원문 읽기',
      '두 줄 사이를 건너 ‘먹는다’를 참고했어요. 이처럼 번역문 쪽에서 원문을 참고하는 계산을 크로스 어텐션이라고 해요.',
    ),
    choice(
      '영어 앞말 읽기',
      '영어 줄 안에서 ‘I’를 참고했어요. 같은 줄 안을 보는 셀프 어텐션은 자기 자리 외에 앞쪽 자리도 볼 수 있어요.',
    ),
  ],
  draw(k, i, u) {
    for (const [j, y] of [1.13, -1.13].entries()) {
      const c = j ? mint : gold;
      caption(k, j ? '번역문' : '원문', -4, y, c);
      k.box(steel, 0.65, y, -0.5, 7.7, 0.14, 0.22);
      (j ? ['I', 'eat', '…'] : ['나는', '밥을', '먹는다']).forEach((s, n) => {
        const x = -1.93 + n * 2.57;
        k.mesh('disk', n === 2 && j ? dark : c, x, y, -0.16, 0.66, 0.3, 0.66, false, pi / 2);
        caption(k, s, x, y, white, 1.65);
      });
    }
    const p = [0.64, -0.64, 0.3],
      q = i ? [-1.93, -0.55, 0.3] : [3.21, 0.57, 0.3];
    arch(k, i ? mint : gold, p, q, i ? 0.99 : 0, 0.4, smooth(u));
    if (u > 0.88)
      k.rod(
        i ? mint : gold,
        q[0] + (i ? 0.19 : -0.38),
        q[1] + (i ? 0.32 : -0.18),
        q[2],
        ...q,
        0.18,
        true,
        true,
      );
  },
};

const keys = [
  [1, 0],
  [0, 3],
  [1, 1],
];
const scores = {
  title: '단서와 점수판',
  question:
    '세 표지의 숫자는 고정했어요. 찾는 단서를 나타내는 두 수를 바꾸면 어떤 표지가 높은 점수를 받을까요?',
  choices: [
    choice(
      '단서 (2, 1)',
      '셋째 표지는 2×1 + 1×1 = 3점이에요. 둘째와 공동 1위죠. 같은 자리끼리 곱하고 더한 점수를 내적이라고 해요.',
    ),
    choice('단서 (0, 1)', '첫째 숫자에 0을 곱하니 둘째 숫자만 점수에 남아요. 그래서 (0, 3)이 혼자 1위예요.'),
  ],
  draw(k, i, u) {
    const q = [i ? 0 : 2, 1],
      pts = keys.map((key) => dot(q, key));
    k.mesh('disk', steel, -3.65, 0, 0, 1.17, 0.23, 1.17, false, pi / 2);
    k.ring(mint, -3.65, 0, 0.15, 1.15, true);
    for (let n = 0; n < 12; n++) {
      const a = (n * pi) / 6;
      bead(k, mint, -3.65 + 1.01 * Math.cos(a), 1.01 * Math.sin(a), 0.18, 0.052);
    }
    caption(k, '(' + q.join(', ') + ')', -3.65, 0);
    caption(k, '찾는 단서', -3.65, -1.63, mint);
    pts.forEach((s, j) => {
      const y = 1.36 - j * 1.36,
        c = s === 3 ? gold : blue;
      wire(k, steel, [-2.51, 0, -0.25], [-1.15, y, -0.25]);
      caption(k, '(' + keys[j].join(', ') + ')', -0.97, y);
      for (let n = 0; n < 3; n++) {
        const x = 0.53 + 0.98 * n;
        k.ring(steel, x, y, 0, 0.37);
        if (n < s) bead(k, c, x, y, 0, 0.32 * smooth(ramp(u, 0.14 * (n + j), 0.4 + 0.14 * (n + j))));
      }
      if (u > 0.75 + 0.08 * j) caption(k, s + '점', 3.96, y, c);
    });
  },
};

const mixture = {
  title: '두 지점 사이의 손잡이',
  question:
    '첫째 값은 (2, 0), 둘째 값은 (0, 4)예요. 각각의 몫을 바꿔 보세요. 두 값을 섞은 결과는 어디에 놓일까요?',
  choices: [
    choice(
      '첫째에 75%',
      '가로는 2×0.75로 1.5, 세로는 4×0.25로 1이에요. 첫째 쪽에 가까워도 둘째가 준 높이는 남아 있어요.',
    ),
    choice('반반 섞기', '(1, 2)는 두 점의 한가운데예요. 각 값에서 절반씩 가져왔기 때문이에요.'),
    choice('둘째에 75%', '가로는 0.5로 줄고 세로는 3으로 커졌어요. 큰 몫을 준 둘째 쪽으로 결과가 옮겨 갔죠.'),
  ],
  draw(k, i, u) {
    const w = (i + 1) / 4;
    const x = -2.4,
      y = -1.56,
      d = 0.84;
    for (let j = 0; j <= 4; j++) wire(k, steel, [x, y + d * j, 0], [x + 2 * d, y + d * j, 0], 0.026);
    for (let j = 0; j <= 2; j++) wire(k, steel, [x + d * j, y, 0], [x + d * j, y + 4 * d, 0], 0.026);
    const a = [x + 2 * d, y, 0],
      b = [x, y + 4 * d, 0];
    wire(k, white, a, b);
    bead(k, gold, ...a, 0.17);
    bead(k, blue, ...b, 0.17);
    caption(k, '(2, 0)', x + 2 * d, y - 0.42, gold);
    caption(k, '(0, 4)', x - 1.05, y + 4 * d, blue);
    const t = w * smooth(u);
    bead(k, mint, x + 2 * d * (1 - t), y + 4 * d * t, 0.22, 0.245);
    caption(k, '섞은 값', 2.43, 1.45, mint);
    caption(k, '(' + Number((2 * (1 - t)).toFixed(2)) + ', ' + Number((t * 4).toFixed(2)) + ')', 2.43, 0.68);
    for (let j = 0; j < 4; j++)
      k.mesh(
        'disk',
        j < (1 - w) * 4 ? gold : blue,
        1.19 + j * 0.82,
        -0.48,
        0,
        0.35,
        0.19,
        0.35,
        false,
        pi / 2,
      );
    caption(k, '첫째 ' + (1 - w) * 100 + '%  ·  둘째 ' + w * 100 + '%', 2.43, -1.43, white, 4.36);
  },
};

const roles = {
  title: '한 묶음의 세 가지 쓰임',
  question:
    '두 숫자 중 첫째는 질문에, 둘째는 표지에 쓰고 둘을 더한 수는 내용으로 보낼게요. 입력을 바꿔도 같은 수가 나오는 곳은 어디일까요?',
  choices: [
    choice(
      '2와 3 넣기',
      '질문 Q는 2, 표지 K는 3, 내용 V는 5예요. 같은 입력에 세 가지 다른 규칙을 적용했어요.',
    ),
    choice(
      '4와 1 넣기',
      'Q와 K는 바뀌었지만 4+1도 5라서 V는 그대로예요. 실제 모델에서는 세 역할에 필요한 계산표를 학습해요.',
    ),
  ],
  draw(k, i, u) {
    const vals = i ? [4, 1] : [2, 3];
    for (const [j, n] of vals.entries()) {
      const x = j ? 1.46 : -1.46;
      bead(k, j ? pink : blue, x, 1.6, 0, 0.42);
      caption(k, String(n), x, 1.6);
      for (const out of [j * 2, 1])
        arch(
          k,
          j ? pink : blue,
          [x, 1.25, 0],
          [(out - 1) * 3.44, -0.55, 0],
          0.04,
          0.42,
          smooth(ramp(u, 0, 0.58)),
        );
    }
    [vals[0], 5, vals[1]].forEach((n, j) => {
      const x = (j - 1) * 3.44,
        c = [blue, mint, pink][j];
      k.box(steel, x, -0.7, 0, 2.63, 0.14, 1.23);
      for (let a = 0; a < n; a++)
        bead(
          k,
          c,
          x + (a - (n - 1) / 2) * 0.47,
          -0.42,
          0.31,
          0.2 * smooth(ramp(u, 0.42 + a * 0.05, 0.8 + a * 0.05)),
        );
      caption(k, ['질문 Q', '내용 V', '표지 K'][j] + (u > 0.77 ? ' = ' + n : ''), x, -1.45, c, 3.06);
    });
  },
};

const mask = {
  title: '미리 본 답 가리기',
  question:
    '둘째 자리에서 다음 말을 예측해요. 셋째 자리에 정답이 보이는데, 가장 높은 9점을 그대로 써도 될까요?',
  choices: [
    choice(
      '미래 칸 가리기',
      '9점을 비율 계산에서 빼면 앞의 1점과 2점끼리만 몫을 나눠요. 셋째 자리가 차지하는 몫은 0%예요.',
    ),
    choice(
      '가림판 열기',
      '정답이 있는 셋째 자리가 거의 전부를 차지해요. 답을 미리 읽고 맞힌 셈이라 실제로 다음 말을 쓰는 연습이 되지 않아요.',
    ),
  ],
  draw(k, i, u) {
    const scores = [1, 2, 9],
      raw = scores.map((s, j) => (j === 2 && !i ? 0 : Math.exp(s))),
      sum = raw.reduce((a, b) => a + b);
    caption(k, '둘째 자리에서 본 예시 점수', 0, 1.9);
    scores.forEach((s, j) => {
      const x = (j - 1) * 3.16,
        c = palette[j];
      k.box(steel, x, 0.4, -0.42, 2.51, 1.93, 0.5);
      for (let n = 0; n < s; n++)
        bead(k, c, x + ((n % 3) - 1) * 0.53, 0.95 - Math.floor(n / 3) * 0.56, 0, 0.19);
      if (j === 2) {
        const t = i ? 1 - smooth(u) : smooth(u);
        for (let n = 0; n < 6; n++)
          k.box('#ae384a', x, 1.38 - t * (n + 0.5) * 0.33, 0.39, 2.56, t * 0.325, 0.18);
        if (t > 0.8) caption(k, '미래 칸', x, 0.39, white);
      }
      caption(k, s + '점', x, -1.02, c);
      if (u > 0.77) caption(k, ((100 * raw[j]) / sum).toFixed(2) + '%', x, -1.7, white);
    });
  },
};

const heads = {
  title: '두 헤드의 보관함',
  question:
    '같은 말을 살핀 두 헤드가 (1, 3)과 (4, 2)를 내놨어요. 두 결과의 첫 숫자를 나중에 따로 꺼내려면 어떻게 모아야 할까요?',
  choices: [
    choice(
      '옆으로 붙이기',
      '네 칸이 모두 남았어요. 첫째 칸과 셋째 칸을 꺼내면 두 헤드의 첫 숫자인 1과 4를 찾을 수 있어요.',
    ),
    choice('같은 자리 더하기', '1+4와 3+2는 둘 다 5예요. 합만 보고는 어느 두 숫자를 더했는지 되짚기 어렵죠.'),
    choice(
      '붙인 뒤 골라내기',
      '첫째와 셋째 칸만 남겨 (1, 4)를 얻었어요. 이렇게 네 칸을 두 칸으로 바꾸는 계산도 만들 수 있어요.',
    ),
  ],
  draw(k, i, u) {
    const values = [1, 3, 4, 2],
      p = smooth(ramp(u, 0, 2 / 3));
    for (let h = 0; h < 2; h++) {
      const x = h ? 2.72 : -2.72,
        c = h ? gold : mint;
      k.mesh('disk', steel, x, 1.09, 0, 0.91, 0.45, 0.91);
      k.ring(c, x, 1.31, 0, 0.93, true, pi / 2);
      caption(k, '헤드 ' + (h + 1), x, 1.81, c);
    }
    values.forEach((n, j) => {
      const x = (j < 2 ? -2.72 : 2.72) + ((j % 2) - 0.5) * 1.03,
        c = j < 2 ? mint : gold;
      caption(k, String(n), x, 1.02);
      let dest = i === 1 ? ((j % 2) - 0.5) * 2.58 : (j - 1.5) * 1.69;
      const vanish = i === 2 && j % 2;
      const t = smooth(ramp(u, 0.67, 1));
      if (i === 2 && !vanish) dest += ((j === 0 ? -1 : 1) * 1.29 - dest) * t;
      const X = x + (dest - x) * p,
        Y = 0.64 - 1.6 * p - (vanish ? t * 1.8 : 0);
      if (!vanish || t < 1) {
        k.rod(steel, x, 0.52, -0.15, X, Y, -0.15, 0.054);
        if (i !== 1 || p < 1) {
          bead(k, c, X, Y, 0, 0.43);
          caption(k, String(n), X, Y);
        }
      }
    });
    if (i === 0 && u > 2 / 3) {
      for (const x of [-2.535, 0.845]) k.ring(white, x, -0.96, 0.2, 0.65 * smooth(ramp(u, 2 / 3, 1)), true);
    }
    if (i === 1 && p === 1)
      for (const x of [-1.29, 1.29]) {
        bead(k, purple, x, -0.96, 0, 0.45 + 0.14 * smooth(ramp(u, 2 / 3, 1)));
        caption(k, '5', x, -0.96);
      }
    if (u > 0.86) caption(k, ['네 칸 유지', '두 합만 남김', '첫 숫자만 남김'][i], 0, -1.88);
  },
};

const widths = {
  title: '덧셈을 위한 조립판',
  question:
    '두 문장에 글 조각이 다섯 개씩 있어요. 조각마다 숫자 8개를 가진 원본에 새 값을 하나씩 더하려면, 새 표의 너비도 같아야 할까요?',
  choices: [
    choice(
      '12칸 연결',
      '한 줄에 네 칸씩 짝이 없어요. 문장 수와 글 조각 수는 맞지만 마지막 축의 너비가 달라서 그대로 더할 수 없어요.',
    ),
    choice(
      '8칸으로 맞추기',
      '두 표가 모두 2×5×8이에요. 같은 자리에 있는 숫자를 하나씩 더할 수 있어요. 이 크기는 작은 연습용 예시예요.',
    ),
  ],
  draw(k, i, u) {
    const width = i ? 8 : 12;
    for (let layer = 0; layer < 2; layer++) {
      const x = -4.67 + layer * 5.44;
      caption(k, '문장 ' + (layer + 1), x + 1.91, 1.95);
      for (let r = 0; r < 5; r++) {
        const y = 1.23 - r * 0.57;
        for (let j = 0; j < 8; j++) k.box(steel, x + j * 0.365, y, -0.39, 0.31, 0.43, 0.33);
        for (let j = 0; j < width; j++) {
          const extra = j >= 8;
          const t = smooth(ramp(u, 0.045 * r, 0.82 + 0.045 * r));
          const z = extra ? 0.28 : 1.56 - 1.64 * t;
          k.box(extra ? pink : palette[layer], x + j * 0.365, y + 0.47 * (1 - t), z, 0.25, 0.32, 0.2);
        }
      }
      if (u > 0.8) caption(k, i ? '8칸씩 일치' : '8칸 + 남은 4칸', x + 1.91, -1.82, i ? mint : pink, 4.48);
    }
  },
};

const standardize = {
  title: '두 눈금자의 중심',
  question:
    '위쪽 자는 숫자에 맞춰 눈금이 바뀌어요. 아래 자는 표준편차 하나가 한 칸이에요. 두 수를 100배로 키우면 아래 눈금자에서 두 점 사이도 더 벌어질까요?',
  choices: [
    choice(
      '2와 6',
      '평균 4에서 왼쪽으로 2, 오른쪽으로 2만큼 떨어졌어요. 표준편차도 2라서 아래 자에서는 −1과 +1이에요.',
    ),
    choice(
      '200과 600',
      '평균은 400, 표준편차는 200이에요. 단위를 바꿔도 평균에서 왼쪽과 오른쪽으로 각각 한 칸이라는 관계는 같아요.',
    ),
  ],
  draw(k, i, u) {
    const m = i ? 100 : 1;
    for (const y of [-1, 1]) {
      k.box(steel, 0, y, 0, 9, 0.31, 0.48);
      for (let j = -16; j <= 16; j++)
        k.box(
          j ? white : gold,
          j * 0.251,
          y + 0.08,
          0.26,
          0.024,
          j % (y < 0 ? 12 : 4) ? 0.18 : 0.4,
          0.05,
          true,
        );
      k.mesh('cone', gold, 0, y - 0.4, 0, 0.27, 0.48, 0.27);
    }
    caption(k, '평균 ' + 4 * m, 0, 1.73, gold);
    caption(k, '0', 0, -1.75, gold);
    for (const sign of [-1, 1]) {
      const x = sign * 0.251 * (i ? 16 : 8),
        end = sign * 0.251 * 12,
        c = sign > 0 ? mint : pink;
      caption(k, String((4 + 2 * sign) * m), x, 1.73, c);
      const t = smooth(u),
        yy = 1 - 2 * t,
        xx = x + (end - x) * t;
      k.ring(c, x, 1, 0.33, 0.31, true);
      wire(k, c, [x, 1, 0.38], [xx, yy, 0.38], 0.037);
      bead(k, c, xx, yy, 0.46, 0.23);
      caption(k, sign > 0 ? '+1' : '−1', end, -1.75, c);
    }
    caption(k, '평균을 빼고 ' + (i ? '200으로' : '2로') + ' 나누기', 0, 0.05, white, 4.83);
  },
};

const rowMean = {
  title: '옆줄만 고쳐 보기',
  question:
    '글 조각 A와 B에 숫자가 두 개씩 있어요. B를 바꾸면 A의 평균도 달라질까요? 세로로 읽었을 때와 비교해 보세요.',
  choices: [
    choice(
      'B에 10과 14',
      'A의 두 수만 모으면 평균은 4예요. B는 자기 줄에서 계산해 12를 얻어요. 두 줄을 모두 섞으면 평균은 8이겠죠.',
    ),
    choice(
      'B에 100과 108',
      'B의 평균이 104가 되어도 A는 여전히 4예요. 층 정규화는 각 글 조각 안에서 계산하니까 옆줄의 영향을 받지 않아요.',
    ),
    choice(
      '세로로 읽기',
      '첫째 열에서는 2와 100을 섞어 51, 둘째 열에서는 6과 108을 섞어 57이 돼요. 이렇게 세로로 읽으면 B의 숫자가 A를 비교할 기준에 영향을 줘요.',
    ),
  ],
  draw(k, i, u) {
    for (let j = 0; j < 2; j++) {
      const y = j ? -1 : 1,
        c = j ? gold : mint,
        nums = j ? (i ? [100, 108] : [10, 14]) : [2, 6];
      caption(k, j ? 'B' : 'A', i === 2 ? -3.84 : -4.37, i === 2 ? y * 0.71 + 0.97 : y, c);
      for (let a = 0; a < 2; a++) {
        const x = i === 2 ? -1.94 + a * 3.88 : -2.98 + a * 1.94;
        if (i === 2) {
          const h = y * 0.71 + 0.97;
          k.ring(c, x, h, 0, 0.59, true);
          caption(k, String(nums[a]), x, h, c);
          if (j) {
            const end = -0.32 - 0.75 * smooth(u);
            wire(k, purple, [x, -0.32, 0], [x, end, 0], 0.086);
            k.rod(purple, x, end, 0, x, end - 0.32, 0, 0.16, true, true);
            if (u > 0.7) caption(k, '평균 ' + (a ? 57 : 51), x, -1.77, purple);
          }
          continue;
        }
        k.mesh('disk', steel, x, y, -0.18, 0.73, 0.26, 0.73, false, pi / 2);
        k.ring(c, x, y, 0, 0.71, true, 0, pi * 2 * (1 - smooth(u)) * j);
        caption(k, String(nums[a]), x, y, c);
      }
      if (i === 2) continue;
      k.rod(c, 0.07, y, 0, 1.84 * smooth(u) + 0.07, y, 0, 0.105, true);
      if (u > 0.65) k.rod(c, 1.91, y, 0, 2.22, y, 0, 0.225, true, true);
      k.box(dark, 3.48, y, 0, 2.29, 1.22, 0.76);
      const avg = (nums[0] + nums[1]) / 2;
      if (u > 0.68) caption(k, '평균 ' + avg, 3.48, y, c, 2.26);
      const width = ((2.14 * avg) / 104) * smooth(u);
      k.box(c, 2.41 + width / 2, y - 0.4, 0.42, width, 0.18, 0.09, true);
    }
  },
};

const threshold = {
  title: '직선에 문턱 놓기',
  question:
    '−1과 0과 1을 두 계산에 통과시켜요. 먼저 2배 해서 1을 더하고, 끝에서 3배 해요. 중간에 음수를 막는 문턱을 놓으면 어디가 꺾일까요?',
  choices: [
    choice(
      '문턱 세우기',
      '−1이 들어가면 첫 계산에서 −1이 돼요. 문턱이 이를 0으로 바꾸니 최종 결과도 0이에요. 이 문턱은 ReLU이고, 강의의 GELU는 더 부드럽게 꺾여요.',
    ),
    choice(
      '문턱 치우기',
      '결과는 −3, 3, 9예요. 두 계산을 한 번에 6배 하고 3을 더하는 식으로 줄일 수 있어서 그래프가 한 직선이에요.',
    ),
    choice(
      'GELU로 바꾸기',
      '−1이 문턱에서 바로 0이 되지 않고 약 −0.16만큼 남아요. 다시 3배 하면 약 −0.48이죠. 이 곡선은 GELU를 가깝게 계산해 그렸어요.',
    ),
  ],
  draw(k, i, u) {
    const X = (x) => 3.19 * x,
      Y = (y) => -1.03 + y * 0.285;
    wire(k, steel, [-4.54, Y(0), 0], [4.54, Y(0), 0]);
    wire(k, steel, [0, -2.02, 0], [0, 2.13, 0]);
    for (let j = -1; j <= 1; j++) k.box(steel, 0, Y(j * 3 + 6), 0, 8.62, 0.022, 0.034);
    const gelu = (a) => a * 0.5 * (1 + Math.tanh(Math.sqrt(2 / pi) * (a + 0.044715 * a ** 3)));
    const f = (x) => 3 * [Math.max(0, 2 * x + 1), 2 * x + 1, gelu(2 * x + 1)][i];
    const c = [gold, blue, mint][i];
    if (!i) k.box(pink, -2.38, Y(0) - 0.14, 0, 1.66, 0.17, 0.42);
    for (let n = 0; n < 48; n++) {
      const a = -1 + (2 * u * n) / 48,
        b = -1 + (2 * u * (n + 1)) / 48;
      wire(k, c, [X(a), Y(f(a)), 0.15], [X(b), Y(f(b)), 0.15], 0.066);
    }
    for (const x of [-1, 0, 1]) {
      const y = Y(f(x));
      if (u < (x + 1) / 2) continue;
      bead(k, c, X(x), y, 0.2, 0.16);
      caption(
        k,
        x + ' → ' + Number(f(x).toFixed(2)),
        X(x) + (x === -1 ? 0.21 : 0),
        y + (x === 1 ? -0.6 : 0.62),
        white,
        2.14,
      );
    }
    caption(k, ['음수는 0으로', '직선', 'GELU 근삿값'][i], -3.11, 1.68, c);
  },
};

const residual = {
  title: '출구에서 다시 만나는 두 길',
  question:
    '처음에 (3, −2)를 보냈어요. 안쪽 길에서 (−1, 4)가 나왔을 때, 처음 숫자도 지름길로 가져가서 더해 볼까요?',
  choices: [
    choice(
      '지름길 연결',
      '첫 칸은 3−1로 2, 둘째 칸은 −2+4로 2예요. 처음 값에 각 칸의 변화량을 보탰어요. 이 덧셈이 잔차 연결이에요.',
    ),
    choice('지름길 끊기', '출구에 (−1, 4)만 남았어요. 원래 입력이 따로 도착하지 않아 변환한 값만 받아요.'),
    choice(
      '변화량을 0으로',
      '안쪽 길에서 아무것도 더해 주지 않아도 (3, −2)가 그대로 도착했어요. 지름길로 처음 값이 왔기 때문이에요.',
    ),
  ],
  draw(k, i, u) {
    const a = [-4, 0, 0],
      b = [3.23, 0, 0];
    for (const sign of [-1, 1]) {
      if (sign === 1 && i === 1) continue;
      const c = sign === 1 ? mint : gold;
      arch(k, steel, a, b, 1.25 * sign, -0.11, 1);
      if (i === 2 && sign === -1) {
        k.ring(gold, -0.385, -1.25, 0, 0.245, true);
        continue;
      }
      arch(k, c, a, b, 1.25 * sign, 0.22, smooth(u));
    }
    bead(k, blue, ...a, 0.38);
    bead(k, white, ...b, 0.48);
    caption(k, i === 1 ? '끊긴 지름길' : '처음 값 (3, −2)', 0, 1.83, mint);
    caption(k, i === 2 ? '변화량 (0, 0)' : '변화량 (−1, 4)', 0, -1.86, gold);
    caption(k, i === 1 ? '→' : '+', 3.23, 0);
    if (u > 0.83) caption(k, ['(2, 2)', '(−1, 4)', '(3, −2)'][i], 4.32, 0.84, white, 1.81);
  },
};

const tower = {
  title: '열두 층의 조절 손잡이',
  question:
    '똑같이 생긴 블록을 12층으로 쌓았어요. 첫 층의 손잡이를 돌렸을 때 다른 층도 같이 바뀔까요? 손잡이는 각 층의 계산에 쓰는 숫자를 뜻해요.',
  choices: [
    choice(
      '블록 12개 따로 두기',
      '맨 아래 한 곳만 바뀌어요. 강의의 GPT는 블록 모양이 같아도 층마다 따로 가중치를 학습해요.',
    ),
    choice(
      '같은 블록 12번 쓰기',
      '열두 위치 모두 같은 설정을 가리키니까 함께 바뀌어요. 블록 하나를 계속 불러 쓰면 강의에서 만든 구조와 달라져요.',
    ),
  ],
  draw(k, i, u) {
    for (let n = 0; n < 12; n++) {
      const x = -3.21 + Math.floor(n / 4) * 3.21,
        y = -1.65 + (n % 4) * 0.91;
      const adjusted = i || n === 0,
        angle = adjusted ? pi * smooth(u) : 0,
        c = adjusted ? gold : blue;
      k.box(dark, x, y, 0, 2.81, 0.79, 0.92);
      k.mesh('disk', c, x + 0.74, y, 0.53, 0.308, 0.15, 0.308, false, pi / 2);
      wire(
        k,
        white,
        [x + 0.74, y, 0.66],
        [x + 0.74 + 0.24 * Math.sin(angle), y + 0.24 * Math.cos(angle), 0.66],
        0.044,
      );
      caption(k, n + 1 + '층', x - 0.63, y, c, 1.23, 0.6);
    }
    caption(k, i ? '연동된 설정' : '독립된 설정', 0, 1.91, i ? gold : blue);
  },
};

const logits = {
  title: '사전 후보 시상대',
  question:
    '‘오늘 비가’ 뒤에 무슨 말이 올까요? 앞 문장까지 읽은 결과를 두 숫자로 줄여 봤어요. 두 수가 달라지면 어떤 말이 1등을 할까요?',
  choices: [
    choice(
      '맥락 (2, 1)',
      '‘오늘 비가 그쳐’가 됐어요. ‘그쳐’의 두 수 (1, 2)를 꺼내 각각 곱하고 더하면 2×1 + 1×2 = 4점으로 가장 높아요.',
    ),
    choice(
      '맥락 (0, 2)',
      '‘오늘 비가 와서’로 바뀌었어요. ‘와서’가 0×0 + 2×3 = 6점으로 앞서요. 같은 사전도 앞에서 읽은 글에 따라 순위가 달라져요.',
    ),
  ],
  draw(k, i, u) {
    const weights = [
        [1, 0],
        [0, 3],
        [1, 2],
      ],
      scores = weights.map((w) => dot(i ? [0, 2] : [2, 1], w));
    for (const [j, score] of scores.entries()) {
      const best = score === Math.max(...scores),
        c = best && u > 0.88 ? gold : blue,
        x = (j - 1) * 3.19;
      const t = smooth(ramp(u, j * 0.11, 0.78 + j * 0.11));
      const h = score * 0.42 * t,
        y = -1.26 + h;
      k.mesh('disk', steel, x, -1.44, 0, 1.13, 0.28, 1.13);
      for (let n = 0; n < score; n++) {
        k.mesh('disk', c, x, -1.26 + (n + 0.5) * 0.42 * t, 0, 0.82, 0.39 * t, 0.82);
        k.ring(c, x, -1.26 + (n + 1) * 0.42 * t, 0, 0.83, true, pi / 2);
      }
      if (best && u > 0.88) k.glow(c, x, y, 0, 2, 0.8);
      if (u > 0.76) caption(k, score + '점', x, y + 0.52, c);
      caption(k, ['또', '와서', '그쳐'][j] + '  (' + weights[j].join(', ') + ')', x, -1.95, white, 2.94);
    }
  },
};

export const transform = {
  22: translation,
  23: memo,
  24: focus,
  25: crossing,
  26: scores,
  27: mixture,
  28: roles,
  29: mask,
  30: heads,
  31: widths,
  32: standardize,
  33: rowMean,
  34: threshold,
  35: residual,
  36: tower,
  37: logits,
};
