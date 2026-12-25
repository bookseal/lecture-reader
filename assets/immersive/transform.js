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
  title: '사과를 따라가는 실',
  question:
    '‘빨간 사과를 먹었다’를 영어로 옮겼더니 ate a red apple이 됐어요. AI가 번역할 때 ‘사과’의 짝인 apple을 찾으려면 두 줄의 다른 자리를 봐야 해요. 순서대로 이은 실과 뜻이 같은 말끼리 이은 실을 비교해 보세요.',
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
  title: '돌려받은 우산의 색',
  question:
    '월요일에 친구에게 파란 우산을 빌려주고 수요일에 돌려받았어요. 금요일이 되자 AI에게 예전에 빌려준 우산의 색을 물어보고 싶어졌어요. 날짜마다 쓴 메모와 한 장으로 줄인 메모에서 ‘파란’을 찾아보세요.',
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
  title: '공원에서 뛰는 수아',
  question:
    '‘수아가 공원에서 달려요’를 영어로 옮기는 중이에요. AI가 원문에서 더 많이 참고하는 말일수록 조명이 밝아져요. 장소를 영어로 쓸 때와 행동을 영어로 쓸 때 제일 밝은 곳을 짚어 보세요.',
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
  title: '영어 줄에서 출발한 화살표',
  question:
    '점심 일기 ‘나는 밥을 먹는다’를 영어로 옮기고 있어요. AI가 I eat까지 썼고, 그림에는 우리말과 영어가 두 줄로 놓여 있어요. eat에서 출발해 원문으로 건너가는 길과 같은 줄의 앞말을 보는 길을 따라가 보세요.',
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
  title: '요리책 세 권에서 단서 찾기',
  question:
    '요리책 세 권의 표지에 숫자를 두 개씩 붙였어요. AI가 필요한 말을 찾는 방식을 흉내 내 보려고 해요. 찾는 단서에도 숫자가 두 개 있어요. 단서를 바꿔 가며 표지와 같은 칸끼리 곱해 더한 점수를 비교해 보세요.',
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
  title: '두 점이 나눠 갖는 몫',
  question:
    '바닥에 노란 점과 파란 점을 찍었어요. AI가 두 곳에서 정보를 조금씩 모으는 모습을 두 점 사이를 움직이는 손잡이로 그렸어요. 반씩 섞은 뒤 한쪽 몫을 늘려 손잡이가 어느 점에 가까워지는지 보세요.',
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
  title: '숫자 한 쌍이 가는 세 갈래 길',
  question:
    'AI가 한 낱말을 읽고 숫자 두 개를 얻었어요. 이 모형에서는 첫 수로 무엇을 찾을지 정하고, 둘째 수로 다른 말이 찾을 표지를 만들어요. 둘을 더한 수는 건네줄 내용이에요. 두 쌍을 번갈아 넣어 세 길의 끝을 비교해 보세요.',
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
  title: '정답을 덮는 가림판',
  question:
    'AI가 문장의 두 번째 말까지 읽고 세 번째 말을 맞히는 연습을 해요. 연습장에는 정답도 함께 적혀 있어요. 가림판을 열었다 닫으면서 정답이 적힌 셋째 칸에 AI가 얼마나 기대는지 보세요.',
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
  title: '두 친구가 모아 온 단서',
  question:
    '두 친구가 한 문장에서 단서를 찾았어요. 한 명은 1과 3을, 다른 한 명은 4와 2를 적어 왔어요. AI 안에서 이렇게 따로 단서를 모으는 부분을 헤드라고 불러요. 쪽지를 붙여 보기도 하고 숫자를 더해 보기도 하면서 처음의 1과 4를 다시 찾아보세요.',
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
  title: '짝이 필요한 덧셈판',
  question:
    'AI가 문장 두 개를 다섯 조각씩 나누고 조각마다 숫자 여덟 개를 적었어요. 그 위에 새 표를 포개서 같은 칸끼리 하나씩 더할 거예요. 열두 칸짜리와 여덟 칸짜리를 놓아 보고 짝을 못 찾은 숫자가 있는지 살펴보세요.',
  choices: [
    choice(
      '12칸 포개기',
      '한 줄에 네 칸씩 짝이 없어요. 문장 수와 글 조각 수는 맞지만 마지막 축의 너비가 달라서 그대로 더할 수 없어요.',
    ),
    choice(
      '8칸 포개기',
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
  title: '구슬 사이를 재는 두 자',
  question:
    'AI가 읽은 두 수 2와 6을 구슬로 표시했어요. 위쪽 자로는 원래 숫자를 읽고, 아래쪽 자로는 가운데에서 양쪽으로 얼마나 떨어졌는지 재요. 두 수를 모두 100배로 키워서 아래쪽 구슬 사이도 벌어지는지 보세요.',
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
  title: '옆줄의 숫자를 고친 날',
  question:
    'AI가 읽은 글 조각 A와 B에 숫자가 두 개씩 붙어 있어요. A 줄의 2와 6은 그대로 두고 B 줄만 고칠 거예요. 가로로 짝을 지어 평균을 낸 다음, 세로로 짝을 지었을 때와 비교해 보세요.',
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
  title: '숫자가 문턱을 지날 때',
  question:
    '세 숫자 −1, 0, 1이 계산기를 지나가요. 처음엔 두 배 해서 1을 더하고, 끝에선 세 배로 만들어요. 중간에 음수를 0으로 바꾸는 문턱을 세워 보고, 문턱을 치운 길과 비교해 보세요.',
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
      '부드러운 문턱',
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
  title: '두 갈래 길이 만나는 출구',
  question:
    '숫자 3과 −2가 갈림길에 왔어요. 안쪽 길에서는 AI가 두 수를 바꾸고, 지름길에서는 두 수가 그대로 건너가요. 지름길을 이었다 끊으면서 출구에서 어떤 숫자끼리 더해지는지 보세요.',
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
  title: '열두 층에 달린 손잡이',
  question:
    '글을 읽는 AI 안에는 비슷한 계산을 하는 부분이 여러 층 있어요. 그림에서는 열두 층마다 계산에 쓸 수를 정하는 손잡이를 달았어요. 각자 손잡이를 둔 건물과 손잡이 하나를 함께 쓰는 건물에서 첫 층의 손잡이를 돌려 보세요.',
  choices: [
    choice(
      '층마다 손잡이 하나',
      '맨 아래 한 곳만 바뀌어요. 강의의 GPT는 블록 모양이 같아도 층마다 따로 가중치를 학습해요.',
    ),
    choice(
      '손잡이 하나 함께 쓰기',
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
  title: '다음 말이 올라서는 시상대',
  question:
    '‘오늘 비가’까지 썼더니 키보드에 뒷말 후보가 나타났어요. 그림에서는 AI가 앞글에서 얻은 단서를 숫자 두 개로 줄여 후보마다 점수를 줘요. 단서를 바꾸며 맨 높은 자리에 올라선 말을 읽어 보세요.',
  choices: [
    choice(
      '단서 (2, 1)',
      '‘오늘 비가 그쳐’가 됐어요. ‘그쳐’의 두 수 (1, 2)를 꺼내 각각 곱하고 더하면 2×1 + 1×2 = 4점으로 가장 높아요.',
    ),
    choice(
      '단서 (0, 2)',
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
