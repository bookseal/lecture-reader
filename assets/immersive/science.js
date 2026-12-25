// Optional experiments attached to the opening illustrations. Draw from the
// selected condition and normalized time so scrubbing never changes the sample.
const gold = '#ffb85a',
  mint = '#53ffe3',
  ice = '#daebff',
  iron = '#395771',
  night = '#09192f',
  pink = '#ff92b6';
const pi = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);

const hits = {
  question:
    '전자처럼 아주 작은 입자는 눈으로 따라가기 어려워요. 그래서 전자가 닿으면 점을 찍어 주는 판을 세웠어요. 하나씩 보내는 전자의 수를 늘려 가며 점이 모이는 곳을 찾아보세요.',
  choices: [
    {
      label: '1개 보내기',
      result:
        '점 하나로는 이 자리에 자주 도착하는지 알 수 없어요. 58개를 보내 보고 점들이 어디에 몰리는지 보세요.',
    },
    {
      label: '10개 보내기',
      result:
        '점 열 개는 전자 열 개가 각각 도착한 자리예요. 점을 이어도 전자 하나가 지나온 길은 알 수 없어요.',
    },
    {
      label: '58개 보내기',
      result: '이번 모형에서 58개 중 33개가 가운데 칸에 닿았어요. 한 번 보냈을 때는 몰랐던 차이가 보이죠?',
    },
  ],
  draw({ box, ball, glow, ring, text }, i, u) {
    const n = [1, 10, 58][i];
    const count = Math.floor(n * Math.min(1, u * 1.3));
    box(iron, 0, 0, -0.3, 9.35, 3.55, 0.55);
    box(night, 0, 0, 0, 9, 3.3, 0.08);
    for (let j = -7; j <= 7; j++) box('#174158', 0.59 * j, 0, 0.05, 0.02, 3.2, 0.02, true);
    for (let j = -3; j <= 3; j++) box('#174158', 0, 0.44 * j, 0.05, 8.97, 0.017, 0.02, true);
    text('도착한 전자  ' + count + '개', 0, 2.12, 0, 0.54, ice);
    for (const x of [-1.5, 1.5]) box('#75acbc', x, 0, 0.07, 0.022, 3.22, 0.02, true);
    const bins = [0, 0, 0];
    // Same illustrative impact sequence as the small plate in motion.js.
    for (let j = 0; j < count; j++) {
      const x = (Math.sin(j * 31.47) + Math.sin(j * 17.11) + Math.sin(j * 12.347)) * 1.4;
      const y = 1.45 - 2.9 * ((j * 0.618034) % 1);
      bins[Math.floor((x + 4.5) / 3)]++;
      ball(gold, x, y, 0.12, 0.089, true);
      const age = u - (j + 1) / (1.3 * n);
      glow(gold, x, y, 0.22, 0.67 + Math.max(0, 1 - age * 6), 0.8);
      if (age < 0.18) ring(mint, x, y, 0.2, 0.12 + age * 3, true);
    }
    bins.forEach((n, j) =>
      text(
        ['왼쪽', '가운데', '오른쪽'][j] + ' ' + n + '개',
        (j - 1) * 3,
        -1.99,
        0.24,
        0.48,
        j === 1 ? mint : gold,
      ),
    );
  },
};

const wave = {
  question:
    '연못 양쪽에서 생긴 물결 두 개가 한곳에 도착했어요. 그림 위 두 줄은 각각의 물결이고 맨 아래 줄은 둘을 합친 모습이에요. 첫 물결이 솟을 때 둘째 물결의 방향을 골라 아래쪽 빛나는 점을 보세요.',
  choices: [
    {
      label: '한 칸 위로',
      result: '두 물결이 함께 올라와서 두 칸이 됐어요. 이렇게 서로 키워 주는 걸 보강 간섭이라고 해요.',
    },
    {
      label: '한 칸 아래로',
      result:
        '위로 한 칸과 아래로 한 칸을 더하면 0이에요. 두 물결의 크기가 같고 모양은 정반대라서 어디서나 합이 0이에요. 이게 상쇄 간섭이에요.',
    },
  ],
  draw({ box, rod, glow, text, ball }, i, u) {
    const sign = i === 0 ? 1 : -1;
    const phase = (1 - u) * 2 * pi;
    const rows = [1, sign, 1 + sign];
    for (let j = 0; j < 3; j++) {
      const y = 1.5 - 1.42 * j,
        z = (j - 1) * 0.52,
        c = [mint, gold, pink][j];
      const value = rows[j],
        h = (x) => y + 0.385 * value * Math.cos(x * 1.7 + phase);
      text(['첫째', '둘째', '합'][j], -4.62, y, z, 0.48, c);
      box(iron, 0, y, z - 0.04, 7.38, 0.028, 0.07);
      for (let m = 0; m < 80; m++) {
        const x = -3.6 + 0.09 * m;
        rod(c, x, h(x), z, x + 0.09, h(x + 0.09), z, 0.041, true);
        if (m % 2 === 0) rod(iron, x, y, z - 0.12, x, h(x), z - 0.12, 0.026);
      }
      ball(c, 0, h(0), z, 0.124, true);
      glow(c, 0, h(0), z, 1.32, 0.85);
      if (u === 1) text(['+1', i ? '−1' : '+1', i ? '0' : '+2'][j] + '칸', 4.5, y, z, 0.55, c);
    }
  },
};

const interview = {
  question:
    '책을 쓴 분을 모시고 이야기를 나누려던 방송이었어요. 그런데 저자가 못 오게 돼서 진행자가 혼자 책을 소개했어요. 책과 방송 녹화 장면을 하나씩 열어 누가 어떤 말을 남겼는지 살펴보세요.',
  choices: [
    {
      label: '책 펼치기',
      result:
        '『굿 에너지』에 적힌 제안은 저자 케이시 민즈의 생각이에요. 영상에서 진행자가 덧붙인 설명과 나눠서 적어 보세요.',
    },
    {
      label: '녹화 장면 돌려보기',
      result:
        '마이크 앞에 있는 사람은 진행자 한 명이에요. 준비한 질문을 바탕으로 책을 풀어 설명했어요. 그날 저자가 직접 답한 말은 없어요.',
    },
  ],
  draw({ box, rod, ball, ring, glow, text, mesh }, i, u) {
    const p = ease(u);
    const bx = -2.6 + (1 - i) * p,
      bz = i ? -p : p;
    const mx = 2.6 - i * p,
      mz = i ? p : -p;
    box(iron, 0, -1.61, 0, 10, 0.24, 3.15);
    for (const side of [-1, 1]) {
      const dz = (1 - i) * p,
        angle = side * (1 - dz) * 1.23;
      const x = bx + side * Math.cos(angle) * 0.83;
      const z = bz - side * Math.sin(angle) * 0.83;
      box('#256655', x, -0.1, z, 1.72, 2.62, 0.22, false, 0, angle);
      box(
        '#ffe9bf',
        x + 0.15 * Math.sin(angle),
        -0.1,
        z + 0.15 * Math.cos(angle),
        1.57,
        2.4,
        0.14,
        false,
        0,
        angle,
      );
      for (let j = 0; j < 7; j++) {
        const offset = 0.231;
        box(
          '#536277',
          x + offset * Math.sin(angle),
          0.76 - 0.253 * j,
          z + offset * Math.cos(angle),
          j === 6 ? 0.83 : 1.19,
          0.061,
          0.03,
          false,
          0,
          angle,
        );
      }
    }
    mesh('disk', iron, mx, -1.4, mz, 0.87, 0.16, 0.87);
    rod(ice, mx, -1.4, mz, mx, -0.22, mz, 0.094);
    rod(iron, mx, -0.74, mz, mx, 0.84, mz, 0.49);
    for (let j = 0; j < 8; j++) ring(ice, mx, -0.29 + 0.14 * j, mz, 0.48, false, pi / 2);
    ball(iron, mx, 0.82, mz, 0.48);
    ball(i ? gold : night, mx, -0.55, mz + 0.49, 0.079, true);
    if (i) {
      for (let j = 0; j < 12; j++) {
        const h = 0.14 + 0.89 * Math.abs(Math.sin(u * 2 * pi + j * 1.5));
        box(gold, mx + 0.88 + j * 0.17, 0, mz, 0.081, h, 0.1, true);
      }
    }
    glow(i ? gold : mint, i ? mx : bx, -1.43, 1.27, 3.22, 0.51);
    text(i ? '책' : '저자의 제안', bx, 1.82, bz, 0.53, i ? ice : mint);
    text(i ? '진행자의 해설' : '진행자', mx, 1.82, mz, 0.53, i ? gold : ice);
    text(i ? '진행자만 출연' : '『굿 에너지』', i ? mx : bx, -1.5, 1.55, 0.48, i ? gold : mint);
  },
};

const house = {
  question:
    '오래된 집을 고치다가 벽 속에서 벽돌과 수도관을 발견했어요. 둘 다 만든 해가 찍혀 있대요. 재료를 하나씩 꺼내 날짜를 비교하면서 이 집에 무슨 일이 있었을지 상상해 보세요.',
  choices: [
    {
      label: '벽돌 꺼내기',
      result:
        '1962년에 벽돌을 만들었어도 집은 그 뒤에 지었을 수 있어요. 이번엔 수도관에 적힌 날짜를 확인해 보세요.',
    },
    {
      label: '수도관 꺼내기',
      result:
        '벽돌은 1962년, 수도관은 1994년에 만들었어요. 집을 지은 뒤 수도관을 바꿨을 수도 있죠. 지금 같이 보이는 바다와 땅도 생긴 때가 달라요.',
    },
  ],
  draw({ box, mesh, rod, ring, text, glow }, i, u) {
    const p = ease(u);
    for (let j = 0; j < 6; j++) {
      for (let col = 0; col < 4; col++) {
        const pull = !i && j === 3 && col === 2 ? p : 0;
        const x = -4.12 + 1.16 * col + (j % 2) * 0.47 + 3.65 * pull;
        const y = -1.69 + j * 0.61 - 0.15 * pull;
        box(
          pull ? '#ffad70' : j % 2 ? '#9c4836' : '#cd6941',
          x,
          y,
          pull * 1.57 - 1.02,
          1.12 + 0.93 * pull,
          0.57 + 0.48 * pull,
          0.89,
        );
      }
    }
    const x = -1.4 + 3.82 * i * p,
      z = 0.15 + i * p * 0.66;
    rod('#85bcdc', -4.56, -1.21, 0.13, -1.4, -1.21, 0.13, 0.18);
    rod('#85bcdc', -1.4, -1.21, 0.13, -1.4, -0.76, 0.13, 0.18);
    rod('#85bcdc', -1.4, 0.84, 0.13, -1.4, 1.21, 0.13, 0.18);
    rod('#85bcdc', -1.4, 1.21, 0.13, -4.56, 1.21, 0.13, 0.18);
    mesh('disk', ice, x, 0.04, z, 0.18 + 0.19 * i * p, 1.58, 0.18 + 0.19 * i * p);
    for (const side of [-1, 1]) {
      mesh('disk', iron, x, 0.04 + side * 0.72, z, 0.29 + 0.18 * i * p, 0.29, 0.29 + 0.18 * i * p);
      ring(mint, x, 0.04 + side * 0.72, z, 0.29 + 0.18 * i * p, true, pi / 2);
    }
    const c = i ? mint : gold;
    text('벽 안쪽', -2.4, 2.04, -0.35, 0.49, ice);
    text(i ? '수도관' : '벽돌', 2.36, 1.76, 0.35, 0.52, c);
    glow(c, 2.36, -1.35, 0.57, 3 * p, 0.47);
    if (p > 0.8) text(i ? '1994년 제작' : '1962년 제작', 2.36, -1.44, 0.57, 0.59, c);
  },
};

const origins = {
  question:
    '오늘 만날 두 가족에겐 쌍둥이와 세쌍둥이가 있어요. 난자와 정자가 만나 생긴 첫 세포를 수정란이라고 해요. 가족을 하나씩 골라 처음 수정란에서 아기까지 선을 따라가 보세요.',
  choices: [
    {
      label: '다이빙 선수 자매',
      result:
        '자매는 한 수정란에서 출발했어요. 자라던 배아가 둘로 나뉘어 두 사람이 된 거예요. 이런 경우를 일란성 쌍둥이라고 해요.',
    },
    {
      label: '세쌍둥이 가족',
      result:
        '영상 속 이 가족은 난자 세 개가 각각 수정됐어요. 세쌍둥이라는 말로 알 수 있는 건 아기 수예요. 처음 수정란 수는 따로 확인해야 해요.',
    },
  ],
  draw({ ball, ring, text, rod, glow }, i, u) {
    const c = [mint, gold, pink];
    const count = i ? 3 : 2;
    const from = i ? 3 : 1;
    const p = ease(u);
    text('수정란 ' + from + '개', -3.28, 1.99, 0, 0.55, mint);
    for (let j = 0; j < from; j++) {
      const y = (1 - j) * 1.33 * i;
      ball('#b5676d', -3.33, y, 0, 0.46);
      ring(c[j], -3.33, y, 0, 0.51, true);
      ball('#ffeab7', -3.45, y + 0.1, 0.42, 0.16);
      glow(c[j], -3.33, y, 0.49, 1.75, 0.34);
    }
    for (let j = 0; j < count; j++) {
      const y = i ? (1 - j) * 1.33 : (0.5 - j) * 1.82;
      const start = i ? y : 0,
        turn = -1.15;
      const ratio = p < 0.3 ? 0 : (p - 0.3) / 0.7;
      const x = -2.78 + 5.43 * p;
      const color = c[i ? j : 0];
      if (i || !j) rod(color, -2.78, start, 0, Math.min(x, turn), start, 0, 0.041, true);
      if (x > turn) rod(color, turn, start, 0, x, start + (y - start) * ratio, 0, 0.041, true);
      glow(color, x, start + (y - start) * ratio, 0, 0.81, 0.7);
      if (p > 0.84) {
        const a = 3.26;
        ball(color, a, y + 0.34, 0, 0.18);
        rod(color, a, y + 0.13, 0, a, y - 0.18, 0, 0.136);
        for (const s of [-1, 1]) {
          rod(color, a, y + 0.13, 0, a + 0.36 * s, y - 0.13, 0, 0.07);
          rod(ice, a, y - 0.13, 0, a + 0.23 * s, y - 0.55, 0, 0.073);
        }
      }
    }
    if (p > 0.84) text('사람 ' + count + '명', 3.33, 2.07, 0, 0.55, ice);
  },
};

export function science(v) {
  if (v.episode === 1) return v.detector ? hits : v.wave && !v.clip ? wave : null;
  return { 9: interview, 10: house, 11: origins }[v.episode];
}
