// GPT from scratch, chapters 4–21. The selected condition and normalized time
// completely determine each scene, including when stepping backwards.
const jade = '#53f4cc',
  blue = '#79bfff',
  amber = '#ffbe56',
  pink = '#ff827e',
  lilac = '#c7a2ff',
  white = '#ebf3ff',
  ink = '#172e43',
  steel = '#507392';
const pi = Math.PI;
const ramp = (t, a = 0, b = 1) => Math.min(1, Math.max(0, (t - a) / (b - a)));
function ease(t, a, b) {
  const p = ramp(t, a, b);
  return p * p * (3 - 2 * p);
}
const label = (k, t, x, y, c = white, size = 0.5, w = 8) => k.text(String(t), x, y, 0.57, size, c, w);
const plate = (k, c, x, y, r) => k.mesh('disk', c, x, y, 0, r, 0.34, r, false, pi / 2);
function book(k, x, y, z, w, h, c) {
  k.box(c, x, y, z, w, h, 0.9);
  k.box('#fff1ce', x + 0.09, y, z + 0.46, w - 0.25, h * 0.62, 0.04);
  k.box(amber, x - w * 0.5 + 0.14, y, z + 0.458, 0.05, h * 0.93, 0.04);
}
function dial(k, x, y, r, c, p) {
  plate(k, ink, x, y, r);
  k.ring(c, x, y, 0.19, r, true);
  for (let n = 0; n <= 12; n++) {
    const a = pi * (1.22 - n * 0.12);
    k.rod(
      n % 3 ? steel : white,
      x + 0.75 * r * Math.cos(a),
      y + 0.75 * r * Math.sin(a),
      0.2,
      x + 0.91 * r * Math.cos(a),
      y + 0.91 * r * Math.sin(a),
      0.2,
      0.033,
      true,
    );
  }
  const a = pi * (1.22 - p * 1.44);
  k.rod(c, x, y, 0.25, x + 0.7 * r * Math.cos(a), y + 0.7 * r * Math.sin(a), 0.25, 0.07, true);
  k.ball(c, x, y, 0.26, 0.13);
  k.glow(c, x, y, 0.31, 1.7 * r, 0.66);
}
function chip(k, x, y, word, c, width = 1.88) {
  k.box(ink, x, y, 0, width, 0.81, 0.34);
  k.box(c, x, y - 0.36, 0.185, width - 0.08, 0.065, 0.07, true);
  label(k, word, x, y + 0.03, c, 0.51, width - 0.07);
}
function scene(title, question, options, draw) {
  return { title, question, choices: options.map(([label, result]) => ({ label, result })), draw };
}

export const tokens = {
  4: scene(
    '두 다이얼 계산기',
    '입력은 늘 3이에요. 3에 곱하는 수와 나중에 더하는 수 중 하나만 바꾸면 어떻게 될까요?',
    [
      [
        '두 배에 1 더하기',
        '3을 두 배로 만들면 6, 거기에 1을 더하면 7이에요. 이 두 다이얼처럼 조절할 수 있는 숫자를 파라미터라고 해요.',
      ],
      ['곱하기를 3으로', '3을 세 배로 만들면 9예요. 더하는 수는 1 그대로여도 답이 10이 됐죠.'],
      ['더하기를 2로', '3의 두 배는 그대로 6이에요. 마지막에 2를 더해서 답이 8로 바뀌었어요.'],
    ],
    (k, i, u) => {
      const a = i === 1 ? 3 : 2,
        b = i === 2 ? 2 : 1,
        sum = 3 * a + b;
      dial(k, -3.57, 0.18, 1.32, jade, (ease(u, 0, 0.48) * a) / 4);
      dial(k, -0.44, 0.18, 1.18, amber, (ease(u, 0.28, 0.73) * b) / 4);
      label(k, '× ' + a, -3.57, -0.56, jade, 0.61);
      label(k, '+ ' + b, -0.44, -0.49, amber, 0.61);
      label(k, '입력  3', -2, 1.9);
      for (let j = 0; j < sum; j++) {
        const t = ease(u, 0.3 + j * 0.04, 0.63 + j * 0.035);
        k.mesh('disk', j < 3 * a ? jade : amber, 3.1, -1.5 + j * 0.27 + 3 * (1 - t), 0, 1 * t, 0.22, 1 * t);
      }
      label(k, '3 × ' + a + ' + ' + b + ' = ' + (u > 0.92 ? sum : '?'), 3.05, 1.78, white, 0.57, 3.88);
      label(k, '곱할 수', -3.57, -1.65, jade);
      label(k, '더할 수', -0.44, -1.65, amber);
    },
  ),
  5: scene(
    '광고 문자 거름망',
    '“무료”가 들어간 문자는 전부 버리기로 했어요. 친구가 보낸 문자도 제대로 걸러질까요?',
    [
      [
        '박물관 무료래',
        '친구의 소식도 광고함에 들어갔네요. “무료” 한 단어만으로는 누가 왜 보냈는지 알기 어려워요.',
      ],
      [
        '무료 경품 당첨!',
        '광고를 잘 걸렀어요. 그런데 친구가 보낸 박물관 소식에도 “무료”가 들어가니 둘을 구별할 수 없어요.',
      ],
      [
        '박물관 갈래?',
        '“무료”가 없어 받은 편지함에 남았어요. 같은 친구라도 어떤 단어를 썼는지에 따라 갈 곳이 달라져요.',
      ],
    ],
    (k, i, u) => {
      const spam = i !== 2,
        t = ease(u, 0.25, 0.93),
        x = (spam ? 2.74 : -2.74) * t,
        y = 0.85 - 1.47 * t + 0.52 * Math.sin(t * pi);
      label(
        k,
        ['친구   “오늘 박물관 무료래”', '광고   “무료 경품 당첨!”', '친구   “오늘 박물관 갈래?”'][i],
        0,
        1.9,
      );
      for (const s of [-1, 1]) {
        const c = s === 1 ? pink : jade,
          bx = s * 2.74;
        k.box(ink, bx, -1.32, 0, 3.56, 0.81, 1.33);
        k.box(c, bx, -0.93, 0.66, 3.54, 0.09, 0.1, true);
        label(k, s === 1 ? '광고함' : '받은 편지함', bx, -1.44, c);
      }
      k.box('#ffebac', x, y, 0, 2.32, 1.12, 0.2);
      for (const s of [-1, 1]) k.rod('#977641', x + s * 1.1, y + 0.48, 0.12, x, y - 0.16, 0.12, 0.046);
      k.ball(spam ? pink : jade, x, y - 0.12, 0.15, 0.16);
      k.glow(spam ? pink : jade, x, y - 0.12, 0.26, 1.14, 0.7);
      if (t > 0.81) {
        const h = y + 1.16;
        if (i === 0) {
          for (const s of [-1, 1])
            k.rod(pink, x - 0.39, h + s * 0.39, 0, x + 0.39, h - s * 0.39, 0, 0.076, true);
          label(k, '친구 문자예요!', -0.27, 0.66, pink);
        } else {
          k.rod(jade, x - 0.46, h, 0, x - 0.17, h - 0.28, 0, 0.076, true);
          k.rod(jade, x - 0.17, h - 0.28, 0, x + 0.42, h + 0.39, 0, 0.076, true);
        }
      }
      label(
        k,
        u < 0.27 ? '무료 찾기' : spam ? '무료 발견' : '무료 없음',
        0,
        -0.45,
        spam ? pink : jade,
        0.47,
        1.88,
      );
    },
  ),
  6: scene(
    '회의록 탐색기',
    '“어제 회의에서 행사 날짜를 며칠로 정했죠?” 예시 회의록을 열어 답의 근거를 찾아보세요.',
    [
      ['회의록 열기', '회의록에 “행사 17일”이라고 적혀 있어요. 원문과 답이 맞는지 직접 대조할 수 있어요.'],
      [
        '질문만 보내기',
        '질문에는 날짜가 없어요. 회의록이 전달되지 않았다면 그럴듯한 날짜를 답해도 확인할 근거가 없겠죠.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u, 0, 0.82);
      k.box(i ? steel : white, -2.62, 0.06, 0, 3.77, 3.81, 0.14);
      for (let j = 0; j < 7; j++)
        k.box(i ? ink : steel, -2.78, 1.49 - 0.47 * j, 0.09, 2.51 + (j % 2) * 0.48, 0.1, 0.03);
      const y = 1.46 - t * 1.39;
      k.box(i ? pink : jade, -2.62, y, 0.19, 3.68, 0.08, 0.04, true);
      k.ring(i ? pink : jade, -2.48, y, 0.36, 0.73, true);
      k.glow(i ? pink : jade, -2.48, y, 0.43, 2.81, 0.68);
      k.rod(ink, -1.99, y - 0.57, 0.36, -1, y - 1.56, 0.36, 0.14);
      if (u > 0.48) label(k, i ? '접근 안 됨' : '행사 17일', -2.62, 0.07);
      k.box(white, 2.4, 0.21, 0, 3.39, 2.94, 0.25);
      k.box('#b13b46', 2.4, 1.46, 0.11, 3.44, 0.59, 0.23);
      for (const dx of [-1, 1]) k.ring(steel, 2.4 + dx, 1.76, 0.13, 0.32, false, 0, 1.02);
      label(k, !i && u > 0.75 ? '17' : '?', 2.4, 0.03, i ? pink : jade, 1.38);
      label(
        k,
        u < 0.65 ? '행사는 며칠일까?' : i ? '날짜 확인 불가' : '원문과 대조',
        2.4,
        -1.71,
        i ? pink : jade,
      );
    },
  ),
  7: scene(
    '공개한 파일 열어 보기',
    '모델을 내려받으면 어떤 책으로 연습했는지도 알 수 있을까요? 두 공개 예시를 비교해 보세요.',
    [
      [
        '가중치 파일 열기',
        '계산에 쓸 숫자를 받았어요. 이 파일만 보고 연습한 책 목록까지 확인할 수는 없어요.',
      ],
      [
        '자료 목록도 열기',
        '따로 공개한 목록을 보니 책 이름이 나와요. 어떤 자료를 몇 번씩 썼는지는 횟수 기록도 있어야 알겠죠.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        x = -2.6;
      k.box(steel, x, -0.88, 0, 4, 1.96, 1.71);
      k.box(ink, x, 0.09, 0, 3.65, 0.17, 1.49);
      k.box('#475673', x, 0.3 + 0.98 * t, -0.64, 4, 0.37, 2, false, t * pi * 0.48);
      for (const dx of [-1.44, 1.44]) k.box(amber, x + dx, -0.86, 0.88, 0.22, 1.94, 0.14);
      k.ring(amber, x, -0.91, 1, 0.36, true);
      k.glow(amber, x, -0.91, 1.05, 2.44, 1 - t * 0.66);
      label(k, '공개 파일 예시', x, 1.93);
      for (let j = 0; j < 3; j++) {
        const p = ease(u, 0.09 * j, 0.79 + 0.09 * j),
          bx = x + 4.73 * p,
          by = 0.16 + (1 - j) * 1.29 * p + 0.9 * Math.sin(pi * p);
        if (i) book(k, bx, by, 0, 4, 0.92, [jade, lilac, amber][j]);
        else {
          k.box(ink, bx, by, 0, 4, 0.88, 0.52);
          for (let n = 0; n < 8; n++) k.box(jade, bx - 1.47 + n * 0.42, by - 0.47, 0, 0.12, 0.23, 0.18);
        }
        if (p > 0.72)
          label(
            k,
            i
              ? ['동화집 A', '소설 B', '수필집 C'][j]
              : ['0.7   −0.3   0.1', '0.2    0.1   0.8', '0.4    0.5   0.2'][j],
            bx,
            by,
            i ? white : jade,
            0.48,
          );
      }
    },
  ),
  8: scene(
    '번역의 실 연결하기',
    '“나는 커피를 마신다”를 영어로 옮겨요. 영어 두 번째 자리에 어느 말이 올까요?',
    [
      [
        '원문 순서 복사',
        'I coffee drink가 됐어요. 우리말의 동사 “마신다”가 영어에서는 I 바로 뒤로 와야 자연스러워요.',
      ],
      [
        '영어 순서로 쓰기',
        'I drink coffee. 맨 끝 “마신다”를 참고해 두 번째 자리에 drink를 썼어요. 원문과 같은 자리에 있는 말만 보면 놓치죠.',
      ],
    ],
    (k, i, u) => {
      const c = [blue, amber, jade];
      for (let n = 0; n < 3; n++) {
        const a = i ? [0, 2, 1][n] : n;
        const x = (a - 1) * 3.28,
          b = (n - 1) * 3.28,
          t = ease(u, n * 0.22, 0.56 + n * 0.22);
        chip(k, x, 1.52, ['나는', '커피를', '마신다'][a], c[a], 2.63);
        const z = a === 2 ? 0.55 : -0.4;
        k.rod(c[a], x, 1.06, z, x + (b - x) * t, 1.06 - 2.12 * t, z, 0.049, true);
        k.ball(c[a], x + (b - x) * t, 1.06 - 2.12 * t, z, 0.14, true);
        k.glow(c[a], x + (b - x) * t, 1.06 - 2.12 * t, z + 0.21, 1.41, 0.77);
        if (t > 0.86) chip(k, b, -1.54, ['I', 'coffee', 'drink'][a], c[a], 2.6);
      }
    },
  ),
  9: scene(
    '가려진 날씨',
    '“오늘은 ___가 와서 우산을 폈다.” 뒤에 나오는 우산까지 볼 수 있는지 바꿔 보세요.',
    [
      [
        '앞뒤 모두 읽기',
        '우산을 폈다는 단서 덕분에 “비”를 떠올리기 쉬워요. 빈칸 맞히기에서는 양쪽을 함께 참고할 수 있어요.',
      ],
      [
        '앞말만 읽기',
        '“오늘은”만 봤어요. 다음 조각을 예측할 때는 아직 “우산”을 볼 수 없으니 “비” 말고도 여러 후보가 가능하죠.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        x = 1.96;
      if (!i) {
        for (let j = 0; j < 17; j++) {
          const a = -0.26 + ((j * 37) % 17) * 0.29,
            y = 2.04 - ((u * 3 + j * 0.71) % 1) * 1.16;
          k.rod(blue, a, y, -0.5, a - 0.11, y - 0.22, -0.5, 0.033, true);
        }
        k.rod(white, x, -1, 0, x, 1.41, 0, 0.065);
        k.mesh('cone', '#ff6049', x, 0.54, 0, 2.14 * t, 1.36 * t, 1.38 * t);
        for (let j = 0; j < 5; j++)
          k.mesh('orb', '#ff6049', x + (j - 2) * 0.83, -0.15, 0.26, 0.43 * t, 0.19 * t, 0.3 * t);
        for (let j = 0; j < 10; j++) {
          const a = (j * pi) / 10,
            b = ((j + 1) * pi) / 10;
          k.rod(
            amber,
            x - 0.28 + 0.28 * Math.cos(a),
            -0.98 - 0.28 * Math.sin(a),
            0,
            x - 0.28 + 0.28 * Math.cos(b),
            -0.98 - 0.28 * Math.sin(b),
            0,
            0.088,
            true,
          );
        }
      } else
        for (let j = 0; j < 9; j++)
          k.box(j % 2 ? steel : ink, x + (j - 4) * 0.53, 0.02, 0, 0.49, 3.7 * t, 0.38);
      label(k, '오늘은', -2.89, 1.06);
      label(k, i || u < 0.76 ? '… ?' : '비', -2.89, -0.17, amber, 1.05);
      label(
        k,
        u < 0.26 ? '…' : i ? '뒤는 가렸어요' : '가 와서 우산을 폈다',
        1.95,
        -1.75,
        i ? pink : jade,
        0.49,
      );
    },
  ),
  10: scene(
    '여덟 조각짜리 책',
    '책 한 권을 여덟 조각으로 나눴다고 해 봐요. 같은 책을 두 번 읽히면 책에 담긴 조각 수도 늘어날까요?',
    [
      [
        '한 번 읽히기',
        '책에 담긴 토큰 8개를 한 번씩 읽었어요. 오른쪽 초록 구슬 하나가 토큰을 한 번 읽었다는 뜻이에요.',
      ],
      [
        '두 번 읽히기',
        '노란 구슬 8개가 더 생겼어요. 책에 담긴 토큰은 그대로 8개지만 두 번씩 읽으니 훈련에 쓴 양은 16개예요.',
      ],
    ],
    (k, i, u) => {
      const n = Math.floor(8 * (i + 1) * u);
      k.box(blue, -2.87, -0.04, -0.24, 3.22, 2.93, 0.52);
      k.box('#fff1cf', -2.72, -0.02, 0.05, 2.84, 2.7, 0.06);
      k.box(ink, -4.16, -0.04, 0.06, 0.12, 2.92, 0.09);
      for (let j = 0; j < 8; j++) {
        const y = 1.12 - j * 0.32,
          reading = j === n % 8 && u < 1;
        k.box(
          reading ? amber : steel,
          -2.81 - (j % 3) * 0.16,
          y,
          0.15,
          2.26 - (j % 3) * 0.32,
          reading ? 0.23 : 0.136,
          0.04,
          reading,
        );
      }
      k.box(steel, -2.87, -1.63, 0, 3.45, 0.33, 1.27);
      label(k, '한 권에 8조각', -2.87, 1.93);
      for (let j = 0; j < 16; j++) {
        const x = 1.17 + (j % 4) * 0.84,
          y = -1.43 + Math.floor(j / 4) * 0.84;
        if (j < n) k.ball(j < 8 ? jade : amber, x, y, 0, 0.34);
        else k.ring(steel, x, y, 0, 0.32);
        if (j === n - 1) k.glow(j < 8 ? jade : amber, x, y, 0.35, 1.73, 0.79);
      }
      label(k, '읽은 조각  ' + n, 2.45, 1.93, i ? amber : jade, 0.56);
    },
  ),
  11: scene(
    '한 대의 글자 인쇄기',
    '“This”로 시작할게요. 같은 기계를 몇 번 부르면 “This is a book”이 될까요?',
    [
      [
        '한 번 부르기',
        '이번에 고른 말은 is예요. 다음에는 “This is”까지 보이도록 방금 고른 말도 입력에 붙여요.',
      ],
      [
        '세 번 부르기',
        'is, a, book을 차례로 골랐어요. 세 번 부르는 동안 바뀐 건 입력 문장이고 기계 속 가중치는 그대로예요.',
      ],
    ],
    (k, i, u) => {
      const n = i ? 3 : 1,
        j = Math.min(n, Math.floor(u * (n + 0.6)));
      k.box(steel, -3.42, -0.22, -0.63, 2.96, 2.84, 1.34);
      k.box(ink, -3.42, 0.74, 0.07, 2.32, 0.36, 0.21);
      for (const x of [-3.95, -2.89]) dial(k, x, -0.61, 0.45, jade, (u * n) % 1);
      label(k, 'GPT 한 대', -3.4, 1.67, jade);
      if (u > 0.8) {
        const finish = ease(u, 0.8, 1);
        k.rod(jade, 1, 1.42, 0.1, 1 + 0.42 * finish, 1.42 - 0.36 * finish, 0.1, 0.076, true);
        k.rod(jade, 1.42, 1.06, 0.1, 1.42 + 0.88 * finish, 1.06 + 0.71 * finish, 0.1, 0.076, true);
      }
      const w = 2.05 + j * 1.56;
      k.box(white, -1.9 + w * 0.5, 0.01, 0, w, 1.63, 0.24);
      label(
        k,
        ['This', 'This is', 'This is a', 'This is a book'][j],
        -1.9 + w * 0.5,
        0.01,
        white,
        0.58,
        w - 0.08,
      );
      label(k, j + '회 호출', 1.67, -1.41, amber, 0.6);
    },
  ),
  12: scene(
    '조립 뒤 갈림길',
    '같은 기반 모델을 골랐어요. 문자 한 통을 보고 어떤 일을 하게 할까요?',
    [
      [
        '광고 분류 연습',
        '문자마다 ‘광고’ 또는 ‘일반’이라는 답을 붙여 연습시켰어요. 그러자 “언제 와?”를 보고 ‘일반 문자’를 골랐어요.',
      ],
      [
        '답장 쓰기 연습',
        '이번엔 문자와 답장을 짝지어 연습시켰어요. 같은 “언제 와?”를 보고도 “네, 곧 갈게요.”라는 답장을 썼어요.',
      ],
    ],
    (k, i, u) => {
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3,
          x = -3.44 + 0.88 * Math.cos(a + u),
          y = 0.88 * Math.sin(a + u);
        k.ball(blue, x, y, 0, 0.24);
        k.rod(steel, -3.44, 0, 0, x, y, 0, 0.1);
      }
      label(k, '기반 모델', -3.44, -1.64);
      for (let j = 0; j < 2; j++) {
        const c = j === i ? (i ? jade : amber) : steel,
          y = j ? -1.06 : 1.06;
        k.rod(c, -2.55, 0, 0, 1.26, y, 0, j === i ? 0.1 : 0.047, j === i);
        k.ring(c, 1.26, y, 0, 0.32, true);
        label(k, j ? '답장 생성' : '문자 분류', 3.03, y + 0.35, c);
        if (i === j && u > 0.55) label(k, j ? '네, 곧 갈게요.' : '일반 문자', 3.03, y - 0.33, white, 0.45);
      }
      const t = ease(u, 0, 0.73);
      k.ball(i ? jade : amber, -2.55 + 3.81 * t, (i ? -1 : 1) * 1.06 * t, 0, 0.2, true);
      k.glow(i ? jade : amber, -2.55 + 3.81 * t, (i ? -1 : 1) * 1.06 * t, 0.22, 2.46, 0.86);
      label(k, '“언제 와?”', -3.44, 1.76, amber);
    },
  ),
  13: scene(
    '과일 번호와 좌표',
    '사과는 2번, 배는 8번이에요. 번호가 여섯 칸이나 떨어졌으니 두 과일도 별로 안 닮았을까요?',
    [
      [
        '번호로 정렬',
        '2와 8은 찾아갈 번호예요. 차이가 6이라는 사실만으로 두 과일이 얼마나 비슷한지 알 수 없어요.',
      ],
      [
        '예시 좌표로 이동',
        '사과를 [1, 2], 배를 [2, 2]에 놓았어요. 이런 숫자 묶음을 임베딩이라 해요. 번호는 6만큼 떨어져 있어도 이 그림에선 바로 옆 칸에 있죠.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j <= 10; j++) {
        const x = j * 0.83 - 4.15;
        k.rod(steel, x, -1.27, 0, x, i ? 1.48 : -1.02, 0, 0.018);
        if (j % 2 === 0) label(k, j, x, -1.68, blue, 0.42);
      }
      for (let j = 0; j < (i ? 4 : 1); j++) {
        k.rod(blue, -4.15, -1.27 + j * 0.87, -0.09, 4.15, -1.27 + j * 0.87, -0.09, 0.024, true);
        if (i && j) label(k, j, -4.67, -1.27 + j * 0.87, blue, 0.42);
      }
      for (let j = 0; j < 2; j++) {
        const id = j ? 8 : 2,
          x = -4.15 + 0.83 * (i ? id + (1 + j - id) * t : 5 + (j ? 0.59 : -0.59) * (1 - t) + (id - 5) * t),
          y = i ? -0.54 + 1.01 * t : -0.54 + 1.12 * (1 - t),
          c = j ? jade : pink;
        k.ball(c, x, y, 0, 0.32);
        if (j) k.ball(c, x, y + 0.21, 0, 0.19);
        k.rod('#a07843', x, y + 0.27, 0, x + 0.06, y + 0.49, 0, 0.045);
        k.mesh('orb', '#a7de69', x + 0.13, y + 0.44, 0, 0.13, 0.07, 0.08, false, 0, 0, 0.5);
        const lx = i ? x + (j ? 0.92 : -0.62) : x + (j ? 1.4 : -1.4) * (1 - t);
        label(k, i ? (j ? '배' : '사과') : j ? '배  8번' : '사과  2번', lx, Math.min(y + 0.93, 1.77), c, 0.5);
      }
      if (i) {
        label(k, '예시 좌표', 2.35, 1.91, white);
        if (t > 0.89) {
          label(k, '사과  [1, 2]', 2.35, 0.52, pink);
          label(k, '배  [2, 2]', 2.35, -0.35, jade);
        }
      }
    },
  ),
  14: scene(
    '문장 절단기',
    'Hello, John!을 잘라 보세요. 다음에 Hello!가 나오면 같은 Hello 조각을 다시 쓸 수 있을까요?',
    [
      [
        '공백에서 자르기',
        '쉼표가 Hello에 붙어 있어요. Hello,와 Hello!를 통째로 찾으면 서로 다른 조각이 돼요.',
      ],
      [
        '문장부호 떼기',
        '쉼표와 느낌표가 떨어졌어요. Hello,와 Hello!에서 같은 Hello를 찾아 쓸 수 있죠. 아직 번호는 붙이지 않았어요.',
      ],
    ],
    (k, i, u) => {
      const count = i ? 3 : 1;
      label(k, 'Hello, John!', 0, 1.8, white, 0.76);
      for (let j = 0; j < count; j++) {
        const x = i ? [-1.84, -0.21, 2.89][j] : 0,
          y = 0.03 + 0.52 * Math.sin(u * pi);
        for (const s of [-1, 1]) {
          const off = 0.09 + 0.38 * (1 - u);
          k.ring(jade, x + s * off, y - 0.58, 0, 0.19, true);
          k.rod(white, x + s * off, y - 0.45, 0, x - s * off, y + 0.81, 0, 0.069);
        }
        k.ball(amber, x, y + 0.07, 0.07, 0.119);
        k.glow(amber, x, y + 0.07, 0.21, 1.83, u * 0.81);
      }
      const words = i ? ['Hello', ',', 'John', '!'] : ['Hello,', 'John!'];
      words.forEach((word, j) => {
        const end = i ? [-3.41, -1.04, 1.32, 3.69][j] : [-2.26, 2.26][j];
        if (u < 0.41) return;
        const x = end * (0.87 + 0.13 * ease(u, 0.4, 1));
        const y = -1.31 + 0.46 * (1 - u),
          w = word.length === 1 ? 1.04 : 2.68;
        k.box('#f7dfaa', x, y, 0, w, 0.9, 0.11);
        label(k, word, x, y, w < 2 ? amber : white, 0.6, w - 0.1);
      });
    },
  ),
  15: scene(
    '번호표 왕복',
    '임시 사전에 the는 7번, brown은 0번이에요. 같은 번호표를 어느 쪽에서 읽어 볼까요?',
    [
      [
        '글에서 번호로',
        'the brown을 차례로 찾으면 [7, 0]이 나와요. 번호가 크다고 더 중요한 단어라는 뜻은 없어요.',
      ],
      [
        '번호에서 글로',
        '같은 표를 거꾸로 보니 [7, 0]에서 the brown이 나왔어요. 사전을 바꾸면 같은 번호가 다른 글을 가리킬 수 있어요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      k.box(ink, 0, 0, -0.35, 3.77, 3.72, 0.31);
      for (let n = 0; n < 2; n++) {
        const y = n ? -0.74 : 0.74,
          c = n ? amber : jade,
          word = n ? 'brown' : 'the',
          id = n ? '0' : '7';
        k.rod(c, -4, y, 0, 4, y, 0, 0.048, true);
        label(k, word, -0.92, y - 0.36, white, 0.46);
        label(k, id, 0.89, y - 0.36, c, 0.52);
        const x = (i ? -1 : 1) * (-4 + 8 * t);
        plate(k, c, x, y + 0.26, 0.44);
        label(k, (i ? 1 - t : t) > 0.5 ? id : word, x, y + 0.26, white, 0.48, 1.66);
      }
      label(k, '임시 사전', 0, 1.69, blue, 0.44);
      label(k, i ? '←  글로' : '글에서  →', -3.56, 1.76, jade, 0.48);
      label(k, i ? '←  번호에서' : '번호로  →', 3.56, 1.76, amber, 0.48);
    },
  ),
  16: scene(
    '빈자리 두 칸',
    '세 조각짜리 문장과 다섯 조각짜리 문장을 한 표에 넣어요. 짧은 줄 뒤를 어떻게 할까요?',
    [
      [
        '그대로 두기',
        '위쪽은 세 칸이고 아래쪽은 다섯 칸이에요. 두 줄을 같은 길이로 맞추려면 위쪽에 두 칸이 더 필요해요.',
      ],
      [
        '빈자리 표식 넣기',
        '위쪽 끝의 두 칸은 길이를 맞추는 패딩이에요. 이 두 칸을 정답으로 맞혔다고 문장을 더 잘 읽는 건 아니에요.',
      ],
    ],
    (k, i, u) => {
      for (let j = 0; j < 2; j++) {
        const y = j ? -0.78 : 0.76;
        label(k, j ? '5조각' : '3조각', -4.26, y, jade, 0.46);
        for (let n = 0; n < 5; n++) {
          const x = -2.65 + 1.64 * n,
            pad = !j && n >= 3;
          k.mesh('disk', steel, x, y, 0, 0.62, 0.22, 0.62, false, pi / 2);
          if (!pad) {
            const v = i ? 1 : ease(u, n * 0.1, 0.56 + n * 0.1);
            plate(k, j ? blue : jade, x, y, 0.56 * v);
            if (v > 0.35) label(k, n + 1, x, y, white, 0.5);
          } else if (i) {
            const t = ease(u, 0.22 * (n - 3), 0.71 + 0.26 * (n - 3)),
              h = y + 2.7 * (1 - t);
            k.ring(amber, x, h, 0.18, 0.52, true);
            k.glow(amber, x, h, 0.23, 1.87, 0.55);
            if (t > 0.64) label(k, '빈칸', x, h, amber, 0.42);
          } else k.ring(steel, x, y, 0.18, 0.54);
        }
      }
      label(k, u < 0.78 ? '두 줄 채우기' : i ? '각각 5칸' : '서로 다른 길이', 0, 1.88);
    },
  ),
  17: scene(
    '이웃 조각 자석',
    '세 줄에서 매번 나란히 붙어 있는 글자가 보여요. 자주 만나는 한 쌍을 합쳐 볼까요?',
    [
      [
        '쌍 세기',
        'a 옆에 b가 세 번 보여요. b 옆에 c가 온 건 한 번뿐이에요. 이 예시에서 가장 자주 만난 쌍은 a와 b예요.',
      ],
      [
        'a와 b 합치기',
        '세 줄 모두 ab가 한 조각이 됐어요. 이제 ab와 c처럼 새로 이웃이 된 조각끼리 다시 횟수를 셀 수 있어요.',
      ],
    ],
    (k, i, u) => {
      let count = 0;
      for (let j = 0; j < 3; j++) {
        const t = i ? ease(u, j * 0.15, 0.68 + j * 0.15) : ease(u, j / 3, (j + 1) / 3),
          y = 1.21 - j * 1.21;
        k.rod(steel, -4.44, y, -0.25, 1.76, y, -0.25, 0.06);
        if (i && t > 0.78) chip(k, -2.16, y, 'ab', jade, 2.05);
        else
          for (const s of [-1, 1]) {
            const x = -2.16 + s * (1.15 - (i ? 0.83 * t : 0));
            if (!i && t > 0) k.ring(jade, x, y, 0.2, 0.54, true);
            plate(k, s < 0 ? blue : jade, x, y, 0.48);
            label(k, s < 0 ? 'a' : 'b', x, y);
          }
        if (j) {
          plate(k, amber, 1.04, y, 0.48);
          label(k, j === 1 ? 'c' : 'd', 1.04, y);
        }
        if (t > 0.78) {
          count++;
          k.ball(jade, 2.32, y, 0, 0.17, true);
          k.glow(jade, 2.32, y, 0.24, 1.45, 0.76);
        }
      }
      label(k, i ? '합친 줄' : 'a 옆에 b', 3.81, 1.01, jade, 0.5);
      label(k, count + (i ? '줄' : '번'), 3.81, -0.1, white, 0.73);
    },
  ),
  18: scene(
    '한 칸 뒤의 정답',
    '“오늘 비가 와서 우산을 폈다”의 앞부분만 보여 줄게요. 어디서 끊느냐에 따라 다음에 맞힐 말이 어떻게 달라질까요?',
    [
      [
        '첫 한 조각',
        '“오늘” 다음은 “비가”예요. 원문을 한 칸 밀면 첫 정답이 생겨요. 사람이 따로 문제지를 만들 필요가 없죠.',
      ],
      [
        '앞 두 조각',
        '“오늘 비가”까지 보이면 바로 다음 말은 “와서”예요. 앞선 두 조각까지만 보고 맞혀야 해요.',
      ],
      [
        '앞 네 조각',
        '“우산을” 다음은 “폈다”예요. 갈수록 볼 수 있는 글은 길어지지만 정답은 여전히 바로 다음 한 칸이에요.',
      ],
    ],
    (k, i, u) => {
      const j = [0, 1, 3][i],
        words = ['오늘', '비가', '와서', '우산을', '폈다'];
      label(k, '보여 준 글', -3.26, 1.73, jade);
      for (let n = 0; n < 5; n++) {
        const x = (n - 2) * 1.92;
        if (n <= j) chip(k, x, 0.68, words[n], jade, 1.72);
        else {
          k.box(steel, x, 0.68, 0, 1.7, 0.82, 0.35);
          label(k, '?', x, 0.68);
        }
      }
      const x = (j - 2) * 1.92,
        t = ease(u);
      k.rod(amber, x + 1.92, 0.21, 0, x + 1.92 * (1 - t), 0.21 - 1.16 * t, 0, 0.071, true);
      k.ball(amber, x + 1.92 * (1 - t), 0.21 - 1.16 * t, 0, 0.17);
      k.glow(amber, x + 1.92 * (1 - t), 0.21 - 1.16 * t, 0.18, 1.62, 0.8);
      if (t > 0.7) chip(k, x, -1.42, words[j + 1], amber, 1.79);
      label(k, '다음 말', 3.73, -1.41, amber, 0.44);
    },
  ),
  19: scene(
    '등번호 서랍장',
    '여섯 줄짜리 예시 표에서 번호를 골라 보세요. 0번부터 세면 2번은 몇 번째 줄일까요?',
    [
      [
        '2번 당기기',
        '맨 위가 0번이라 2번은 세 번째 줄이에요. 번호 2를 계산에 쓰는 대신 그 줄에 든 숫자 세 개를 꺼내요.',
      ],
      ['5번 당기기', '5번은 여섯 번째 줄이에요. 2번과 5번 중 무엇을 골라도 꺼내는 숫자는 세 개씩이에요.'],
    ],
    (k, i, u) => {
      const id = i ? 5 : 2,
        t = ease(u, 0, 0.68),
        lift = ease(u, 0.56, 0.86),
        values = [
          [1, 3, 2],
          [2, 4, 1],
          [5, 1, 3],
          [2, 1, 4],
          [3, 5, 2],
          [1, 4, 2],
        ];
      k.box(ink, -2.66, 0.05, -0.4, 4.46, 4.12, 0.83);
      for (let j = 0; j < 6; j++) {
        const x = -2.6 + (id === j ? 4.97 * t : 0),
          y = 1.74 - 0.66 * j + (id === j ? (-1.74 + 0.66 * j) * lift : 0),
          c = id === j ? jade : steel;
        k.box(c, x, y, id === j ? 0.38 : 0.06, 4.08, 0.57, 0.26);
        label(k, j + '번', x - 1.41, y, white, 0.4);
        values[j].forEach((a, n) => label(k, a, x - 0.36 + n * 0.88, y, white, 0.46));
      }
      if (u > 0.49) label(k, id + 1 + '번째 줄', 2.38, 1.61, jade, 0.61);
      for (let n = 0; n < 3; n++)
        for (let j = 0; j < values[id][n]; j++)
          k.ball(
            [jade, amber, lilac][n],
            2.02 + n * 0.88,
            -0.58 - j * 0.28,
            0,
            0.103 * ease(u, 0.77 + j * 0.03, 0.88 + j * 0.03),
            true,
          );
    },
  ),
  20: scene(
    '같은 단어 두 자리',
    '두 번 나온 “정말”에 같은 숫자 [1, 1]을 줬어요. 몇 번째인지 알려 주려면 어떻게 할까요?',
    [
      [
        '단어만 보기',
        '양쪽 높이가 똑같아요. 토큰 표만 찾으면 같은 단어는 어디에 나오든 같은 숫자를 가져와요.',
      ],
      [
        '자리 더하기',
        '예시로 첫째에 [0.1, 0.2], 둘째에 [0.3, 0.4]를 더했어요. 자리마다 더한 값이 달라서 두 “정말”이 구별돼요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (const s of [-1, 1]) {
        const x = s * 2.37;
        k.mesh('disk', ink, x, -1.65, 0, 1.67, 0.24, 1.02);
        label(k, (s < 0 ? '첫째' : '둘째') + '  “정말”', x, -1.99, white, 0.49);
        for (let n = 0; n < 2; n++) {
          const a = x + (n - 0.5) * 1.56,
            p = i ? (s < 0 ? 0.1 : 0.3) + 0.1 * n : 0;
          const h = 1.78 * (i ? 1 : t);
          k.mesh('disk', blue, a, -1.52 + h / 2, 0, 0.53, h, 0.53);
          k.ring(i ? amber : blue, a, -1.52 + h, 0.02, 0.53, true, pi / 2);
          if (p) k.mesh('disk', amber, a, 0.26 + p * 0.89 + 1.32 * (1 - t), 0, 0.53, p * 1.78, 0.53);
          label(k, (i ? 1 + p * t : t).toFixed(1), a, 1.54, i ? amber : blue, 0.55);
        }
      }
      label(k, '단어', 0, -0.66, blue, 0.41);
      if (i) label(k, '자리', 0, 0.56, amber, 0.41);
    },
  ),
  21: scene(
    '두 표에서 하나씩',
    '“별”을 첫 칸에서 셋째 칸으로 옮겨 보세요. 단어 표와 자리 표 중 어디서 새 줄을 꺼낼까요?',
    [
      [
        '첫 칸에 놓기',
        '단어 표에서 “별”의 줄을, 자리 표에서 첫 칸의 줄을 골랐어요. 여기선 한 줄에 숫자 하나씩만 넣었어요. 5와 1을 더하니 6이에요.',
      ],
      [
        '셋째 칸에 놓기',
        '“별”의 줄은 그대로예요. 자리 표만 셋째 줄로 바꾸니 5에 3을 더해서 8이 됐어요. 같은 단어가 다른 위치에 있다는 정보가 이렇게 들어가요.',
      ],
    ],
    (k, i, u) => {
      const pos = i ? 2 : 0,
        t = ease(u, 0, 0.7);
      for (const s of [-1, 1]) {
        const x = s * 3.39,
          selected = s === 1 ? pos : 1,
          c = s === 1 ? amber : jade;
        label(k, s === 1 ? '자리 표' : '단어 표', x, 1.83, c);
        for (let j = 0; j < 3; j++) {
          const y = 1.04 - j * 0.82;
          chip(
            k,
            x,
            y,
            s === 1 ? ['첫 칸  1', '둘째 칸  2', '셋째 칸  3'][j] : ['달   4', '별   5', '해   6'][j],
            j === selected ? c : steel,
            2.03,
          );
        }
        k.rod(c, x - s * 1.05, 1.04 - selected * 0.82, 0, s * 0.48, 0.16, 0, 0.045, true);
        k.ball(
          c,
          (x - s * 1.05) * (1 - t) + s * 0.48 * t,
          (1.04 - selected * 0.82) * (1 - t) + 0.16 * t,
          0.06,
          0.16,
          true,
        );
      }
      label(k, '+', 0, 0.16, white, 0.78);
      if (t > 0.92)
        label(
          k,
          u < 0.79 ? (i ? '5 + 3 = ?' : '5 + 1 = ?') : i ? '5 + 3 = 8' : '5 + 1 = 6',
          0,
          1.52,
          white,
          0.54,
        );
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 1.36;
        k.ring(j === pos ? jade : steel, x, -1.59, 0, 0.47, true);
        if (j === pos) k.glow(jade, x, -1.59, 0.12, 2.15, t * 0.75);
        if (j === pos && t > 0.91) label(k, '별', x, -1.59, jade);
      }
    },
  ),
};
