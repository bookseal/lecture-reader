// Generation, scoring, training and transfer. Numerical examples use the
// values from the chapter; illustrative words are kept separate from IDs.
const lime = '#8df7af',
  blue = '#71cbff',
  sun = '#ffbd4a',
  pink = '#ff7584',
  pale = '#e9f8ff',
  iron = '#31516c',
  dark = '#16233c';
const pi = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);
function tray(k, x, y, w, c = iron) {
  k.box(c, x, y, 0, w, 0.22, 1.64);
  k.box(pale, x, y + 0.11, 0.78, w - 0.05, 0.027, 0.038, true);
}
function slip(k, x, y, w, word, c) {
  k.box(c, x, y, 0, w, 0.87, 0.31);
  k.text(word, x, y, 0.2, 0.47, pale, w - 0.06);
}
export function distribution(temp) {
  const weights = [3, 2, 1].map((x) => Math.exp(x / temp));
  return weights.map((w) => w / weights.reduce((s, v) => s + v, 0));
}
export const outputs = {
  38: {
    title: '사전의 몇 번째 칸일까?',
    sound: 'dial',
    question:
      '가장 높은 확률은 0.02, 그 값이 있는 자리는 257번이에요. 사전에 어떤 수를 넣어야 다음 조각을 찾을까요?',
    choices: [
      { label: '0.02 넣기', result: '0.02는 이 후보에 준 확률 2%예요. 서랍을 열려면 칸 번호가 필요해요.' },
      {
        label: '257 넣기',
        result:
          '257번 칸이 열렸어요. 이 칸의 조각을 네 조각 뒤에 붙이면 다섯 조각이 돼요. 그 다섯 조각이 다음 예측의 입력이에요.',
      },
    ],
    draw(k, i, u) {
      const t = ease(u);
      for (let j = 0; j < 5; j++) {
        const x = -3.86 + j * 1.94,
          active = j === 2,
          z = active && i ? 1.22 * t : 0;
        k.box(iron, x, 0.39, -0.7, 1.88, 2.64, 1.88);
        k.box(active ? (i ? lime : pink) : blue, x, 0.47, z + 0.15, 1.72, 2, 0.26);
        k.text(255 + j + '번', x, 1, z + 0.37, 0.48);
        k.rod(dark, x - 0.42, 0.15, z + 0.41, x + 0.42, 0.15, z + 0.41, 0.081);
        if (active) k.text('0.02', x, 0.51, z + 0.36, 0.39);
        if (j < 4) slip(k, x, -1.53, 1.65, '조각 ' + (j + 1), iron);
      }
      if (i && u > 0.42) {
        const a = ease((u - 0.42) / 0.58);
        const X = 3.86 * a,
          Y = -0.12 - 1.41 * a + 0.42 * Math.sin(pi * a),
          Z = 1.87 * (1 - a);
        k.box(lime, X, Y, Z, 1.65, 0.87, 0.31);
        k.text('새 조각', X, Y, Z + 0.2, 0.47, pale, 1.59);
      }
      if (!i) {
        const bounce = u < 0.45 ? ease(u / 0.45) : 1 - 0.82 * ease((u - 0.45) / 0.55);
        const x = -4.15 + 4.15 * bounce,
          y = -0.79 + 0.84 * bounce;
        k.box(pink, x, y, 0.85, 1.33, 0.51, 0.18);
        k.text('0.02', x, y, 1, 0.39);
        if (u > 0.47) {
          const span = 0.26 * ease(Math.min(1, (u - 0.47) * 3));
          for (const sign of [-1, 1])
            k.rod(pink, -span, sign * span + 0.08, 0.73, span, 0.08 - sign * span, 0.73, 0.053, true);
        }
        if (t > 0.55) k.text('칸 번호가 필요해요', 0, -0.89, 0.3, 0.45, pink);
      }
    },
  },
  39: {
    title: '정답을 한 칸 밀어 보기',
    sound: 'type',
    question: '원문은 ‘오늘 비가 온다’예요. 어디까지 읽혔을 때 ‘온다’ 칸의 확률을 확인할까요?',
    choices: [
      {
        label: '‘오늘’만 읽기',
        result: '‘오늘’ 바로 다음은 ‘비가’예요. 후보가 50,257개라도 이 자리의 정답은 ‘비가’ 하나입니다.',
      },
      {
        label: '‘오늘 비가’ 읽기',
        result:
          '여기서 ‘온다’가 다음 정답이에요. 한 줄 안에서도 어디까지 보여 줬느냐에 따라 확인할 칸이 달라져요.',
      },
    ],
    draw(k, i, u) {
      const words = ['오늘', '비가', '온다'];
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 3;
        slip(k, x, 1, 2.72, words[j], j <= i ? blue : iron);
        k.rod(iron, x, -0.14, 0, x, 0.55, 0, 0.09);
        if (j > 0) slip(k, x, -1.31, 2.54, words[j], j === i + 1 && u > 0.77 ? sun : dark);
      }
      k.text('다음 정답', -3, -1.31, 0, 0.48, sun);
      const x = 3 * (i - 1) + 3 * ease(u);
      k.rod(sun, 3 * (i - 1), 0.45, 0.35, x, 0.45 - 1.32 * ease(u), 0.36, 0.062, true);
      k.glow(sun, x, 0.45 - 1.32 * ease(u), 0.45, 1.13);
      k.text('읽은 곳', 3 * (i - 1), 1.82, 0.4, 0.4, blue);
    },
  },
  40: {
    title: '확신과 벌점',
    sound: 'dial',
    question:
      '실제로 온 말은 ‘비’예요. 두 모델 모두 맞혔지만 ‘비’에 건 확률이 달라요. 어느 쪽 벌점이 더 클까요?',
    choices: [
      { label: 'A · 80%', result: '벌점은 약 0.22점이에요. 정답에 높은 확률을 줬으니 벌점이 작아요.' },
      {
        label: 'B · 10%',
        result: '벌점은 약 2.30점이에요. 정답을 1등으로 골랐더라도 확률을 낮게 줬다면 더 큰 벌점을 받아요.',
      },
    ],
    draw(k, i, u) {
      const p = i ? 0.1 : 0.8,
        h = -Math.log(p) * ease(u);
      for (let j = 0; j < 10; j++) {
        const angle = (j * pi) / 5;
        k.ball(
          j < Math.round(10 * p) ? blue : iron,
          -2.7 + 1.31 * Math.cos(angle),
          0.2 + 1.31 * Math.sin(angle),
          0,
          0.32 * ease(Math.min(1, Math.max(0, 3 * u - j * 0.12))),
        );
      }
      k.text('비 · ' + Math.round(100 * p) + '%', -2.7, 0.2, 0.3, 0.58, blue);
      k.text('정답에 준 확률', -2.7, -1.86, 0, 0.43);
      tray(k, 2.15, -1.24, 3.84);
      for (let j = 0; j < 6; j++) k.rod(iron, 0.69, -1 + j * 0.5, 0, 3.61, -1 + j * 0.5, 0, 0.024);
      k.mesh('disk', i ? pink : lime, 2.15, -1.11 + h / 2, 0, 0.84, Math.max(0.01, h), 0.84);
      k.text('벌점 ' + h.toFixed(2), 2.15, h - 0.65, 0.36, 0.55, i ? pink : lime);
    },
  },
  41: {
    title: '문제집 한 바퀴',
    sound: 'stamp',
    question: '20문제를 다섯 개씩 풀고 한 묶음마다 한 번 고쳐요. 문제집을 끝까지 풀면 몇 번 고칠까요?',
    choices: [1, 2, 4].map((n) => ({
      label: n * 5 + '문제 풀기',
      result:
        n === 4
          ? '네 번 고쳤어요. 한 번 고치는 일을 한 스텝, 문제집 전체를 한 번 보는 일을 한 에포크라고 해요.'
          : n + '묶음을 풀고 ' + n + '번 고쳤어요. 아직 ' + (20 - 5 * n) + '문제가 남았어요.',
    })),
    draw(k, i, u) {
      const n = [1, 2, 4][i],
        done = Math.floor(5 * n * u);
      for (let j = 0; j < 20; j++) {
        const x = (j % 5) * 1.03 - 4.57,
          y = 1.65 - 0.99 * Math.floor(j / 5);
        k.box(j < done ? lime : iron, x, y, 0, 0.92, 0.82, 0.29);
        k.text(j < done ? '✓' : String(j + 1), x, y, 0.2, 0.42);
      }
      k.ring(sun, 2.65, 0.2, 0, 1.46, true);
      const a = pi / 2 - (Math.floor(done / 5) * pi) / 2;
      k.ball(lime, 2.65 + 1.46 * Math.cos(a), 0.2 + 1.46 * Math.sin(a), 0, 0.27, true);
      k.text(Math.floor(done / 5) + '번', 2.65, 0.22, 0.38, 0.76, sun);
      k.text('가중치 수정', 2.65, -1.79, 0, 0.42);
    },
  },
  42: {
    title: '확률을 나누는 손잡이',
    sound: 'dial',
    question: '세 후보 점수는 3, 2, 1이에요. 뽑을 때 쓰는 ‘온도’를 올리면 꼴찌도 뽑힐 기회가 늘까요?',
    choices: [0.5, 1, 2].map((t) => ({
      label: '온도 ' + t,
      result:
        '3등의 몫이 ' +
        (distribution(t)[2] * 100).toFixed(1) +
        '%예요. ' +
        (t === 2
          ? '온도를 올리면 후보끼리 격차가 줄어요. 순위는 여전히 같아요.'
          : '점수를 온도로 나눈 다음 소프트맥스로 세 후보의 확률을 구했어요.'),
    })),
    draw(k, i, u) {
      const p = distribution([0.5, 1, 2][i]),
        cols = [blue, sun, pink];
      let left = -4.86;
      p.forEach((q, j) => {
        const w = 9.72 * ((1 - u) / 3 + q * u),
          x = (j - 1) * 3.18;
        k.box(cols[j], left + w / 2, 1.33, 0, w - 0.02, 0.84, 1, true);
        left += w;
        const a = pi * (1 - ((1 - u) / 3 + q * u));
        k.ring(cols[j], x, -0.66, 0, 1.12);
        k.rod(cols[j], x, -0.66, 0.02, x + Math.cos(a) * 0.98, -0.66 + Math.sin(a) * 0.98, 0.02, 0.067, true);
        k.text(j + 1 + '등', x, 0.59, 0.1, 0.42, cols[j]);
        k.text((((1 - u) / 3 + q * u) * 100).toFixed(1) + '%', x, -1.03, 0.28, 0.46);
      });
    },
  },
  43: {
    title: '추첨함에 남을 후보',
    sound: 'stamp',
    question:
      '확률이 55%, 25%, 12%, 8%인 네 후보가 있어요. 두 개만 남길 때와 합이 처음으로 90% 이상이 될 때까지 남길 때를 비교해 보세요.',
    choices: [
      {
        label: '상위 2개',
        result: '55와 25만 남아요. 둘이 100%를 나눠 가지면 첫째가 55÷80, 약 69%예요. 반반은 아니죠.',
      },
      {
        label: '누적 90%',
        result: '두 개로는 80%예요. 셋째까지 더해야 92%가 돼요. 이처럼 목표 확률에 따라 후보 수가 달라져요.',
      },
    ],
    draw(k, i, u) {
      [55, 25, 12, 8].forEach((q, j) => {
        const keep = j < i + 2,
          x = (j - 1.5) * 2.48,
          y = keep ? 0.53 : 0.53 - 1.55 * u * u;
        k.ball(keep ? lime : iron, x, y, 0, 0.87);
        k.text(q + '%', x, y, 0.93, 0.55);
        if (u > 0.62) k.text(keep ? '남김' : '제외', x, 1.9, 0, 0.44, keep ? lime : pink);
        if (keep) tray(k, x, -0.41, 2.23);
      });
      if (u > 0.8) k.text('원래 몫의 합 ' + (i ? 92 : 80) + '%', -2, -1.54, 0.4, 0.52, sun);
    },
  },
  44: {
    title: '차단기가 읽을 답',
    sound: 'stamp',
    question:
      '“스팸 같습니다”라는 답을 받았어요. ‘스팸’이라는 글자와 정확히 일치해야 닫히는 차단기에 넣으면 어떻게 될까요?',
    choices: [
      {
        label: '스팸 같습니다',
        result: '차단기가 열린 채예요. 사람이 뜻을 알아봐도 이 프로그램은 약속한 글자와 다르면 통과시켜요.',
      },
      {
        label: '스팸',
        result:
          '차단기가 닫혔어요. 정해진 분류 이름을 돌려주면 다음 프로그램은 이 예처럼 일정한 규칙을 쓸 수 있어요.',
      },
    ],
    draw(k, i, u) {
      tray(k, 0, -1.72, 9.9);
      k.box(iron, 2.84, -0.64, 0, 0.65, 2.18, 0.89);
      const a = (1 - (i ? ease(u) : 0)) * 1.06;
      for (let j = 0; j < 12; j++) {
        const d = j * 0.44;
        k.box(
          j % 2 ? pale : pink,
          2.8 - d * Math.cos(a),
          0.05 + d * Math.sin(a) * 0.54,
          0,
          0.46,
          0.28,
          0.24,
          false,
          0,
          0,
          -Math.atan(0.54 * Math.tan(a)),
        );
      }
      k.ball(u < 0.43 ? iron : i ? pink : lime, 2.84, 0.12, 0.29, 0.25, true);
      slip(k, -3.31 + ease(u) * (i ? 3.8 : 6.82), -0.85, 3.12, i ? '스팸' : '스팸 같습니다', blue);
      if (u > 0.72) k.text(i ? '차단' : '통과', -3.4, 1.44, 0, 0.7, i ? pink : lime);
    },
  },
  45: {
    title: '마지막 부품 교체',
    sound: 'plug',
    question:
      '글을 읽은 뒤 나온 숫자 768개를 그대로 두고 마지막 부품만 바꿔 볼까요? 몇 개의 답에 점수를 줄까요?',
    choices: [
      {
        label: '이어 쓰기',
        result: '다음 토큰 후보 50,257개에 점수를 하나씩 줘요. 여기서는 후보 중 일부만 그렸어요.',
      },
      {
        label: '문자 분류',
        result:
          '정상과 스팸 두 점수만 필요해요. 읽을 때 쓰던 768개와 마지막에 내놓을 두 점수는 쓰임이 달라요.',
      },
    ],
    draw(k, i, u) {
      for (let j = 0; j < 8; j++)
        k.rod(blue, -4.66, 1.34 - j * 0.38, 0, -1.32, 0.53 - j * 0.15, 0, 0.045, true);
      k.text('입력 768개', -3.4, -1.77, 0, 0.46);
      const lift = 1.25 * (1 - ease(Math.min(1, u * 2)));
      k.box(iron, 0, lift, 0, 2.63, 1.68, 0.62);
      for (let j = -3; j <= 3; j++) k.box(sun, j * 0.29, lift - 1, 0, 0.12, 0.42, 0.14);
      k.text('출력 부품', 0, lift, 0.37, 0.48);
      const n = i ? 2 : 13;
      for (let j = 0; j < n; j++) {
        const y = (j / (n - 1) - 0.5) * (i ? 1.96 : 3.27);
        const t = ease(Math.max(0, Math.min(1, (u - 0.5) * 2.4)));
        k.rod(lime, 1.32, y * 0.27, 0, 1.32 + 2.35 * t, y * (0.27 + 0.73 * t), 0, 0.025, true);
        if (t < 1) continue;
        k.ball(i ? sun : blue, 3.67, y, 0, i ? 0.42 : 0.1);
        if (i) k.text(j ? '정상' : '스팸', 3.67, y, 0.55, 0.42);
      }
      if (!i && u > 0.92) k.text('50,257개', 3.65, -1.97, 0, 0.46);
    },
  },
  46: {
    title: '어느 자리에서 읽을까?',
    sound: 'page',
    question: '문자를 왼쪽부터 읽어요. 어느 자리에서 점수를 꺼내야 ‘무료’와 ‘쿠폰’까지 다 봤을까요?',
    choices: [
      {
        label: '첫 자리',
        result: '‘지금’ 한 조각만 보였어요. 뒤에 있는 단어를 보지 못하는 구조라서 어떤 행사인지 아직 몰라요.',
      },
      {
        label: '마지막 자리',
        result: '다섯 조각이 다 보였어요. 이 예에서는 마지막 자리의 두 점수로 문자 한 통을 분류해요.',
      },
    ],
    draw(k, i, u) {
      const x = -3.92 + (i ? 7.84 * ease(Math.min(1, u * 1.04)) : 0);
      ['지금', '신청', '하면', '무료', '쿠폰'].forEach((s, j) => {
        const a = j * 1.96 - 3.92,
          visible = a <= x + 0.01;
        if (!i && j) {
          if (u * 2 - j * 0.24 < 0.5) slip(k, a, 0, 1.83, s, blue);
          const h = ease(Math.max(0, Math.min(1, u * 2 - j * 0.24)));
          k.box(dark, a, 0.49 * (1 - h), 0.29, 1.86, 0.99 * h, 0.12);
          if (h > 0.75) k.text('?', a, 0, 0.47, 0.48);
        } else slip(k, a, 0, 1.83, visible ? s : '?', visible ? blue : iron);
        for (let b = 0; b < 2; b++) k.ball(b ? sun : lime, a - 0.29 + 0.58 * b, 1, 0, 0.17, visible);
      });
      k.rod(sun, x, -1.28, 0, x, -1.15 + 0.63 * ease(u), 0, 0.19, true, true);
      k.text('여기서 판정', x, -1.55, 0, 0.43, sun, 2.06);
      k.text('자리마다 점수 두 개', 0, 1.83, 0, 0.46);
    },
  },
  47: {
    title: '답장을 한 단어로',
    sound: 'type',
    question:
      '“다음 회의는 금요일입니다.” 달력에는 요일 한 단어만 적으려고 해요. 모델에 어떤 요청을 붙여 볼까요?',
    choices: [
      {
        label: '계속 쓰기',
        result: '“장소는 회의실입니다.” 이어지는 문장으로는 자연스럽지만 달력에 필요한 요일은 빠졌어요.',
      },
      {
        label: '요일만 뽑기',
        result:
          '“금요일”만 남았어요. 요청과 원하는 답을 짝지어 연습하면 같은 문장으로도 다른 일을 시킬 수 있어요.',
      },
    ],
    draw(k, i, u) {
      const x = -2.59;
      k.box(pale, x, 0, 0, 3.89, 3.61, 0.32);
      k.box('#b93054', x, 1.29, 0.2, 3.92, 0.99, 0.18);
      for (let j = -2; j <= 2; j++) k.ring(iron, x + j * 0.65, 1.76, 0.37, 0.22, false, 0, 0.67);
      k.text('회의 요일', x, 1.24, 0.45, 0.53);
      if (i && u > 0.32) {
        const t = ease(Math.max(0, 2 * u - 1));
        const dx = 2.55 + (x - 2.55) * t,
          dy = 0.59 - 0.9 * t + Math.sin(pi * t) * 0.63;
        k.box('#0b7664', dx, dy, 0.44, 2.76, 1.04, 0.19);
        k.text('금요일', dx, dy, 0.58, 0.67, lime);
        if (u > 0.9) k.glow(lime, x, -0.31, 0.31, 3.9, 0.74);
      } else k.text('?', x, -0.31, 0.58, 1, pink);
      const h = 2.1 * ease(u);
      k.mesh('disk', blue, 2.57, 1.63, 0, 0.29, 3.74, 0.29, false, 0, 0, pi / 2);
      k.box('#d2eef6', 2.55, 1.32 - h / 2, 0, 3.2, h, 0.14);
      if (!i && u > 0.32) k.text('장소는', 2.55, 0.74, 0.18, 0.49);
      if (!i && u > 0.64) k.text('회의실입니다', 2.55, 0.04, 0.18, 0.48);
    },
  },
};
