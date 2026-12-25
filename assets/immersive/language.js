// Tiny teaching models. No scores or completions in these scenes are measurements of an LLM.
const mint = '#5affd9',
  gold = '#ffca59',
  violet = '#c7afff',
  steel = '#385575',
  ice = '#d7f4ff',
  dark = '#142b45';
const ramp = (u, start, end) => Math.max(0, Math.min(1, (u - start) / (end - start)));
const pi = Math.PI;

function signal(k, c, x0, x1, y, u) {
  const x = x0 + (x1 - x0) * u;
  k.rod(steel, x0, y, 0, x1, y, 0, 0.065);
  k.rod(c, x0, y, 0, x, y, 0, 0.076, true);
  k.ball(c, x, y, 0, 0.145, true);
  k.glow(c, x, y, 0.1, 1.36, 0.83);
}
function pedestal(k, x, y, r, c) {
  k.mesh('disk', dark, x, y, 0, r, 0.24, r);
  k.ring(c, x, y + 0.12, 0, r, true, pi / 2);
}

// Choose the clue, leave 은행 unchanged, then inspect the resulting sentence.
function bank(k, t) {
  const x = 2.37;
  const y = -1.39,
    top = y + 1.52 * t;
  k.box(steel, x, y, 0, 3.07, 0.23, 1.42);
  k.box(mint, x, y + 0.12, 0, 2.97, 0.046, 1.32, true);
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 0.98;
    k.box('#19466b', a, y + 0.76 * t, -0.24, 0.84, 1.47 * t, 0.46);
    k.box('#629ecc', a, y + 0.77 * t, 0.01, 0.59, 1.15 * t, 0.035);
  }
  for (let j = 0; j < 4; j++) {
    const a = x + (j - 1.5) * 0.88;
    k.rod(ice, a, y, 0.47, a, top, 0.47, 0.119);
    for (const h of [y + 0.21, top - 0.04]) k.box(ice, a, h, 0.47, 0.36, 0.14, 0.38);
  }
  k.box(ice, x, top + 0.08, 0, 3.12, 0.21, 1.57);
  k.surface(
    [
      [x - 1.65, top + 0.19],
      [x + 1.65, top + 0.19],
      [x, top + 0.92],
    ],
    0.74,
    1.47,
    steel,
  );
  for (const s of [-1, 1]) k.rod(mint, x + s * 1.65, top + 0.19, 0.78, x, top + 0.92, 0.78, 0.045, true);
  k.text('₩', x, top + 0.47, 0.8, 0.52, gold);
  for (let i = 0; i < 4; i++) {
    const a = x - 2.04;
    const h = y + 0.03 + i * 0.17 + 2.23 * (1 - ramp(t, i * 0.14, 0.58 + i * 0.14) ** 2);
    k.mesh('disk', gold, a, h, 0.5, 0.4, 0.15, 0.4);
    k.ring(gold, a, h + 0.048, 0.5, 0.4, true, pi / 2);
  }
}
function fry(k, t) {
  const x = 1.81;
  pedestal(k, x, -1.43, 1.48, gold);
  k.ring('#ff7862', x, -1.13, 0, 0.94, true, pi / 2);
  k.glow('#ff914b', x, -1.14, 0.5, 3.3, 0.8);
  k.mesh('disk', steel, x, -0.83, 0, 1.43, 0.34, 1.43);
  k.ring(ice, x, -0.64, 0, 1.45, false, pi / 2);
  k.rod(steel, x + 1, -0.85, 0, x + 3.03, -0.15, 0, 0.105);
  k.rod('#c67341', x + 1.99, -0.51, 0, x + 3.03, -0.15, 0, 0.2);
  for (let j = 0; j < 9; j++) {
    const angle = j * 2.4,
      r = 0.37 * Math.sqrt(j);
    const dt = ramp(t, 0.02 * j, 0.79 + 0.02 * j);
    const h = -0.48 + (1.14 + 0.33 * (j % 3)) * 4 * dt * (1 - dt);
    const a = x + r * Math.cos(angle),
      z = r * Math.sin(angle);
    k.mesh('orb', j % 2 ? gold : '#cdec6d', a, h, z, 0.25, 0.2, 0.2, false, 0, angle, dt * 5);
    k.ball(ice, a - 0.065, h + 0.1, z + 0.16, 0.044, true);
  }
}
const context = {
  question: '‘은행’ 앞에 한마디를 붙여 보세요. 돈을 찾으러 갈 곳인가요, 한 입 먹을 수 있는 열매인가요?',
  choices: [
    {
      label: '돈을 맡긴',
      result:
        '“돈을 맡긴 은행에서 현금을 찾았어요.” ‘돈을 맡긴’이 단서예요. 여기서 은행은 돈을 맡기고 찾는 곳이죠.',
    },
    {
      label: '팬에 볶은',
      result:
        '“팬에 볶은 은행을 먹었어요.” ‘팬에 볶은’이 단서예요. 앞말이 바뀌니 똑같은 글자도 이번엔 열매로 읽혀요.',
    },
  ],
  draw(k, i, u) {
    const c = i ? gold : mint;
    k.text(context.choices[i].label, -3.63, 1.06, 0, 0.59, c);
    k.box(dark, -3.61, 0, 0, 2.68, 1.02, 0.52);
    k.box(c, -3.61, -0.47, 0.27, 2.48, 0.055, 0.09, true);
    k.text('은행', -3.61, 0, 0.32, 0.78, ice);
    signal(k, c, -2.27, -0.18, 0, ramp(u, 0, 0.4));
    const t = ramp(u, 0.26, 0.89);
    if (i) fry(k, t);
    else bank(k, t);
    k.text(i ? '열매' : '금융기관', 2.26, 1.6, 0, 0.53, c);
    const phrase = ['돈을 맡긴 은행', '팬에 볶은 은행'][i];
    k.text(u < 0.8 ? '___ 은행' : phrase, -0.6, -1.79, 0.93, 0.54, u < 0.8 ? ice : c);
  },
};

// The example counter adds one point for each occurrence of the target word.
const training = {
  question:
    '‘Dobby is free’는 ‘도비는 자유로워요’라는 뜻이에요. 이 문장을 몇 번 읽혀 볼까요? 여기선 세 후보가 1점씩 출발해요.',
  choices: [0, 1, 4].map((n) => ({
    label: n ? n + '번 읽히기' : '읽히기 전',
    result: n
      ? '‘free’가 ' +
        n +
        '번 나와 1점씩 더하니 ' +
        (n + 1) +
        '점이 됐어요. 연습용 점수예요. 실제 모델은 다음 말을 예측하고, 틀린 정도에 따라 내부 숫자를 조정해요.'
      : '세 후보가 1점씩 같아요. 아직 ‘free’가 더 어울린다고 볼 단서가 없어요. 한 번 읽혀 볼까요?',
    n,
  })),
  draw(k, i, u) {
    const n = training.choices[i].n;
    k.text('Dobby is ' + (n ? 'free' : '___'), 0, 1.97, 0, 0.62, ice);
    ['used', 'had', 'free'].forEach((word, j) => {
      const x = (j - 1) * 3,
        c = [violet, gold, mint][j],
        count = j === 2 ? n : 0;
      pedestal(k, x, -1.36, 1.04, c);
      for (const side of [-1, 1]) {
        k.rod(steel, x + 0.84 * side, -1.23, 0, x + 0.84 * side, 1.39, 0, 0.055);
        for (let m = 0; m < 5; m++) k.box(ice, x + 0.84 * side, -0.99 + 0.47 * m, 0, 0.15, 0.04, 0.13, true);
      }
      let score = 1;
      for (let m = 0; m <= count; m++) {
        const t = m ? ramp(u, (m - 1) / n, m / n) : 1;
        if (t === 0) break;
        const h = -0.99 + 0.47 * m + (2.39 - 0.47 * m) * (1 - t * t);
        k.mesh('disk', c, x, h, 0, 0.68, 0.36, 0.68);
        k.ring(c, x, h + 0.12, 0, 0.69, true, pi / 2);
        if (m && t === 1) score++;
        if (m && t < 1) k.glow(c, x, h, 0.77, 2.5, 0.83);
      }
      k.text(word + '  ' + score + '점', x, -1.78, 0.58, 0.52, c, 2.8);
      if (count && u === 1) k.glow(mint, x, -0.99 + count * 0.47, 0.66, 2.15, 0.55);
    });
  },
};

// The two cards change candidate preference while keeping the input and wiring fixed.
const assembly = {
  question:
    '“오늘 비가”를 입력했어요. 같은 기계에 계산용 숫자 묶음인 ‘가중치’만 바꿔 끼우면 뒷말도 달라질까요?',
  choices: [
    {
      label: '처음 숫자 넣기',
      result:
        '예시 기계가 ‘사과’에 더 높은 점수를 줬어요. 글 조각에 번호를 붙여도 어떤 말끼리 어울리는지는 아직 배우지 못했어요.',
    },
    {
      label: '학습한 숫자 넣기',
      result:
        '같은 ‘오늘 비가’ 뒤에 이번엔 ‘와서’가 붙었어요. 연습하면서 달라진 가중치가 후보의 점수에 영향을 줘요. 두 결과는 원리를 보여 주는 예시예요.',
    },
  ],
  draw(k, i, u) {
    const c = i ? mint : gold;
    k.text('입력', -3.59, 1.34, 0, 0.43, ice);
    for (let j = 0; j < 2; j++) {
      const x = -4.34 + j * 1.43;
      k.box(steel, x, 0, 0, 1.29, 1.05, 0.62);
      k.text(j ? '비가' : '오늘', x, 0, 0.32, 0.57, ice);
    }
    signal(k, c, -2.28, -1.31, 0, ramp(u, 0.36, 0.55));
    pedestal(k, 0, -1.42, 1.56, c);
    k.box(steel, 0, -0.31, 0, 2.55, 1.93, 1.4);
    k.box(dark, 0, -0.31, 0.7, 2.37, 1.72, 0.11);
    k.text('같은 모델', 0, -0.86, 0.79, 0.41, ice);
    const lift = 1.36 * (1 - ramp(u, 0, 0.42) ** 2);
    k.box(i ? '#256d67' : '#85572d', 0, lift, 0.8, 2.01, 0.9, 0.31);
    for (let j = -3; j <= 3; j++) {
      k.box(gold, j * 0.27, lift - 0.52, 0.81, 0.115, 0.24, 0.12, true);
      k.ball(c, j * 0.27, lift + 0.32, 0.98, 0.044, true);
    }
    k.text(i ? '학습 후' : '학습 전', 0, lift, 0.97, 0.49, c);
    for (let j = 0; j < 2; j++) {
      const y = j ? 0.82 : -0.82;
      const selected = j === i,
        t = selected ? ramp(u, 0.53, 0.94) : 0;
      const a = selected && t === 1 ? c : steel;
      k.rod(steel, 1.26, 0, 0, 2.9, y, 0, 0.055);
      if (selected) {
        k.rod(c, 1.26, 0, 0, 1.26 + 1.64 * t, y * t, 0, 0.072, true);
        k.glow(c, 1.26 + 1.64 * t, y * t, 0.1, 1.8, 0.84);
      }
      k.box(a, 3.76, y, 0, 1.97, 0.91, 0.4);
      k.text(j ? '와서' : '사과', 3.76, y, 0.27, 0.57, a === steel ? ice : c);
    }
    k.text(u < 0.94 ? '오늘 비가 ___' : i ? '오늘 비가 와서' : '오늘 비가 사과', 0, -1.89, 0.79, 0.53, c);
  },
};

export function language(v) {
  return { 2: context, 12: training, 14: assembly }[v.episode];
}
