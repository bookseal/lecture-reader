// Chapter numbers follow the two videos in episode 12. Drawings are functions
// of the selected condition and playhead so reverse playback remains exact.
const sea = '#5bfdd2',
  sun = '#ffc365',
  rose = '#ff806d',
  ice = '#e7f6ff',
  blue = '#61bcff',
  purple = '#ba9bff',
  metal = '#43637e',
  ink = '#132c45';
const tau = 2 * Math.PI,
  { sin, cos } = Math;
function ease(u, a = 0, b = 1) {
  const m = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return m * m * (3 - 2 * m);
}
function note(k, s, x, y, c = ice, w = 8, size = 0.52) {
  k.text(String(s), x, y, 0.76, size, c, w);
}
function plate(k, c, x, y, z, r, h = 0.14) {
  k.mesh('disk', c, x, y, z, r, h, r);
}
function rim(k, c, x, y, z, r) {
  k.ring(c, x, y, z, r, true, Math.PI / 2);
}
function lab(title, question, items, draw) {
  return { title, question, choices: items.map(([label, result]) => ({ label, result })), draw };
}
const piece = ['Harry', 'Potter', 'was', 'a', 'wizard', '.'];
const tones = [sea, blue, sun, purple, rose, ice];
function fruit(k, x, y, z) {
  k.ball('#ff8e28', x - 0.39, y, z, 0.43);
  k.mesh('orb', sea, x - 0.24, y + 0.43, z, 0.23, 0.09, 0.13, false, 0, 0, 0.42);
  for (let j = 0; j < 15; j++) {
    const s = j / 14;
    k.ball(
      j === 14 ? metal : sun,
      x + 0.04 + 0.91 * s,
      y - 0.22 + 0.78 * s * s,
      z + 0.05,
      0.055 + 0.103 * sin(s * Math.PI),
    );
  }
}
export const pretrain = {
  2: lab(
    '비 오는 날의 공연',
    '토요일 야외 공연을 예매한 손님이 비 소식에 걱정이 돼서 AI에게 공연이 열리는지 물었어요. AI가 소설만 읽었을 때, 손님 응대를 연습했을 때, 새 공지를 받았을 때의 대답을 비교해 보세요.',
    [
      [
        '소설 읽히기',
        '“글쎄요.” 소설에 이런 대사가 이어진다면 그 말도 연습할 만한 정답이에요. 하지만 손님은 공연이 열리는지 여전히 모르죠.',
      ],
      [
        '문답 연습',
        '안내 직원의 모범 답변과 손님의 질문을 짝지어 연습하면 취소 여부와 환불 방법을 안내하는 말투와 순서를 익힐 수 있어요.',
      ],
      [
        '새 공지 건네기',
        '예시 공지에는 토요일 공연을 일요일로 옮겼다고 적혀 있어요. 새 날짜를 답할 수 있게 이번 질문에 참고할 글을 붙였어요. 모델을 다시 훈련할 필요는 없죠.',
      ],
    ],
    (k, i, u) => {
      const c = [blue, sea, sun][i],
        t = ease(u);
      for (let j = 0; j < 50; j++) {
        const a = -4.8 + 9.6 * ((j * 0.618) % 1),
          y = 2 - ((j * 0.31 + u * 6) % 4);
        if (a < -4 || a > -0.7 || y > 1) k.rod(blue, a, y, -0.7, a - 0.05, y - 0.26, -0.7, 0.015, true);
      }
      const x = -2.32;
      k.rod(ice, x, -1.1, 0, x, 1.38, 0, 0.055);
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI;
        k.rod(
          sun,
          x - 0.29 + 0.29 * cos(a),
          -1.1 - 0.29 * sin(a),
          0,
          x - 0.29 + 0.29 * cos(a + 0.157),
          -1.1 - 0.29 * sin(a + 0.157),
          0,
          0.066,
        );
      }
      const canopy = 0.32 + 1.45 * ease(u, 0, 0.51);
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8;
        const fabric = ['#3373ad', '#128471', '#c07136'][i];
        k.mesh('canopy', j % 2 ? fabric : c, x, 0.35, 0, canopy, 1.15, canopy, false, 0, a);
        k.ball(ice, x + canopy * cos(a), 0.35, canopy * sin(a), 0.05);
      }
      // The prop under the umbrella identifies who supplied the answer,
      // even before any words appear on the sign.
      const top = -0.43 + 0.28 * t;
      if (i === 0) {
        for (const side of [-1, 1]) {
          const angle = side * (1.1 - 0.9 * t);
          const cx = x + side * 0.61 * cos(angle),
            cy = top + 0.61 * sin(Math.abs(angle));
          k.box(blue, cx, cy, 0.33, 1.25, 1.07, 0.16, false, 0, 0, angle);
          k.box('#fff5d1', cx, cy, 0.46, 1.19, 0.99, 0.1, false, 0, 0, angle);
          for (let m = -1; m <= 1; m++)
            k.box(
              metal,
              cx - m * 0.2 * sin(angle),
              cy + m * 0.2 * cos(angle),
              0.53,
              0.81,
              0.055,
              0.04,
              false,
              0,
              0,
              angle,
            );
        }
      } else if (i === 1) {
        k.box(sea, x, top, 0.42, 2.43, 1.08, 0.1);
        for (let m = -2; m <= 2; m++) k.box(ink, x + 0.61, top + m * 0.21, 0.5, 0.045, 0.13, 0.04);
        note(k, '공연 표', x - 0.31, top, ice, 1.56);
        for (let j = 0; j < 3; j++)
          if (t > 0.5 + j * 0.17) plate(k, sun, x + 0.91, top - 0.69 + j * 0.12, 0.8, 0.38);
      } else {
        for (let j = 0; j < 2; j++) {
          const cx = x + (j - 0.5) * 1.46;
          k.box(ice, cx, top, 0.34, 1.25, 1.28, 0.16);
          k.box(j ? rose : blue, cx, top + 0.46, 0.45, 1.25, 0.39, 0.06);
          for (const side of [-1, 1]) k.ring(metal, cx + side * 0.33, top + 0.59, 0.53, 0.15, false, 0, 1);
          note(k, j ? '일' : '토', cx, top - 0.16, j ? rose : blue);
          if (j === 0 && t > 0.58)
            k.rod(rose, cx - 0.43, top - 0.49, 0.57, cx + 0.43, top + 0.23, 0.57, 0.056, true);
          if (j === 1 && t > 0.58) k.ring(rose, cx, top - 0.16, 0.62, 0.45 * ease(u, 0.56, 0.9), true);
        }
      }
      k.ball(sun, x, 1.56, 0, 0.09);
      const y = -1.24 + 1.42 * t;
      k.box(metal, 2.25, y, 0, 4.64, 2.68, 0.24);
      k.box(ink, 2.25, y, 0.15, 4.37, 2.37, 0.12);
      for (let j = 0; j < 9; j++) k.ball(c, 0.39 + j * 0.46, y + 1.22, 0.26, 0.055, true);
      note(k, ['소설 속 한마디', '안내 직원의 답', '가상의 새 공지'][i], 2.25, y + 0.68, c, 4.12);
      note(
        k,
        u < 0.56 ? '공연은 하나요?' : ['“글쎄요.”', '“취소되면 환불해 드려요.”', '토요일 → 일요일'][i],
        2.25,
        y - 0.3,
        ice,
        4.17,
        0.61,
      );
    },
  ),
  3: lab(
    '책의 빈 줄 걷어내기',
    '비 오던 날 쓴 일기를 AI에게 읽히려는데 문장 사이가 여러 줄씩 비었어요. 빈 줄만 없앤 글과 문장 순서까지 섞은 글을 나란히 읽어 보세요. 우산은 언제 펴게 되나요?',
    [
      [
        '빈 줄만 빼기',
        '비가 온 뒤 우산을 펴요. 빈 줄을 빼고 한 줄로 붙여도 다음에 올 내용을 맞히는 데 쓸 단서가 남아요.',
      ],
      [
        '문장도 섞기',
        '이제 밖에 나간 뒤에야 우산을 펴요. 일어난 순서가 뒤바뀌었으니 다음 문장을 가르칠 때 쓰는 정답도 달라졌죠.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        a = sin(t * Math.PI);
      k.box('#aa5533', 0, 0, -0.63, 8.37, 4.02, 0.39);
      k.box('#d6c9a7', 0, 0, -0.36, 7.94, 3.86, 0.2);
      for (let j = 0; j < 9; j++) k.ring(metal, -3.85, 1.6 - 0.4 * j, -0.16, 0.22, false, Math.PI / 2);
      for (let j = 0; j < 3; j++) {
        const y = 1.45 - j * 1.45 + t * (j * 0.63 - 0.42) + i * (j === 1 ? -1 : j === 2 ? 1 : 0) * 0.82 * t;
        const swap = i && j ? Math.min(1, a * 1.48) : 0;
        const x = (j === 1 ? -1 : 1) * swap * 2.32;
        const w = 1 - swap * 0.37;
        k.box(ink, x, y, 0.04, 6.32 * w, 0.64, 0.2);
        note(k, ['A', 'B', 'C'][j], x - 2.73 * w, y, tones[j]);
        note(k, ['비가 왔다.', '우산을 폈다.', '밖으로 나갔다.'][j], x + 0.15, y, ice, 4.12 * w);
        k.box(tones[j], x + 2.76 * w, y, 0.18, 0.22, 0.44, 0.045, true);
      }
      if (t < 0.18) for (let j = 0; j < 2; j++) note(k, '빈 줄', 3.7 * t, 0.72 - 1.45 * j, metal);
      else if (t > 0.89) note(k, i ? 'A → C → B' : 'A → B → C', 0, -1.46, sea);
    },
  ),
  4: lab(
    '여섯 번째 조각',
    '영어로 ‘해리는 마법사였다’라고 쓴 문장이에요. AI는 문장을 작은 조각으로 나누고 조각마다 번호를 붙여 읽어요. 마침표를 넣었다 뺐다 하며 ‘Harry Potter was a wizard’ 뒤에 생기는 번호를 찾아보세요.',
    [
      [
        '마침표 넣기',
        '맨 끝 마침표에 13번이 따로 붙어요. 이 문장을 GPT-2 방식으로 나누면 단어 다섯 개에 마침표 한 조각이 더해져요.',
      ],
      [
        '마침표 빼기',
        '마지막 13번만 빠져 다섯 조각이 남았어요. 이 예문에서는 단어 앞 공백도 그 단어와 한 조각으로 묶여요.',
      ],
    ],
    (k, i, u) => {
      const n = i ? 5 : 6;
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 1.67;
        const t = ease(u, 0.09 * j, 0.48 + 0.09 * j);
        const y = j === 5 && i ? -0.26 - 3 * t : 1.48 - 1.72 * t;
        plate(k, ink, x, -1.13, 0, 0.7, 0.22);
        rim(k, j < n ? tones[j] : metal, x, -1, 0, 0.64);
        if (j >= n && t > 0.85) continue;
        k.mesh('disk', tones[j], x, y, 0, 0.64, 0.28, 0.64, false, Math.PI / 2, 0, t * tau);
        k.ring(ice, x, y, 0.16, 0.61, true);
        note(k, piece[j], x, y, ice, 1.51, j === 5 ? 0.8 : 0.5);
        if (t > 0.7) note(k, j === 5 ? 'ID 13' : j + 1 + '번째', x, -1.53, tones[j], 1.46);
      }
      if (u > 0.58) note(k, '단어 5개  ·  토큰 ' + n + '개', 0, 1.32, ice, 6.4, 0.63);
    },
  ),
  5: lab(
    '정답 줄을 한 칸 밀기',
    'AI가 ‘Harry’를 읽고 바로 다음 말인 ‘Potter’를 맞히는 연습을 해요. 위쪽은 읽어 줄 글이고 아래쪽은 채점할 답이에요. 답안지를 움직여 ‘Harry’ 바로 밑에 어떤 말이 놓이는지 확인해 보세요.',
    [
      [
        '왼쪽으로 한 칸',
        'Harry 아래에 Potter가 와요. 같은 방식으로 wizard 아래에는 마침표가 오죠. 책에 실제로 나오는 다음 조각이 정답이에요.',
      ],
      [
        '그대로 놓기',
        'Harry를 읽고 Harry를 맞히게 됐어요. 방금 본 조각을 그대로 베껴도 맞으니 뒷말을 예측하는 연습이 안 돼요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        c = i ? rose : sea;
      for (const d of [-1, 1]) {
        const y = d * 0.74 - (d < 0 && i ? 1.15 * (1 - t) : 0);
        k.rod(metal, -4.98, y, -0.21, 4.98, y, -0.21, 0.13);
        for (let j = 0; j < 6; j++) {
          const x = -3.19 + j * 1.55 - (d < 0 && !i ? t * 1.55 : 0);
          if ((j === 5 && d > 0) || Math.abs(x) > 4.33) continue;
          const dim = d < 0 && ((j === 0 && !i) || (j === 5 && i));
          k.box(dim ? ink : d > 0 ? '#39699e' : '#10746b', x, y, 0.05, 1.46, 0.81, 0.41);
          note(k, piece[j], x, y, dim ? metal : ice, 1.4);
        }
      }
      const x = -3.19;
      k.rod(c, x, 0.28, 0.36, x, -0.15, 0.36, 0.12, true, true);
      k.ring(c, x, -0.74, 0.4, 0.66, true);
      note(k, '읽은 조각', 0, 1.68, blue);
      if (!i || t > 0.8)
        note(k, t > 0.9 ? (i ? '같은 조각을 복사' : '다음 조각을 예측') : '정답 줄', 0, -1.68, c);
    },
  ),
  6: lab(
    '책갈피가 옮겨 가는 거리',
    '긴 책을 읽는 AI는 여기서 한 번에 딱 32칸만 볼 수 있어요. 첫 줄을 읽고 나면 책갈피를 옮겨 다음 32칸을 읽어요. 책갈피를 조금 옮길 때와 멀리 옮길 때 두 번 읽는 부분을 비교해 보세요.',
    [
      [
        '4칸 이동',
        '처음엔 1~32번, 다음엔 5~36번이에요. 두 번 읽은 5~32번을 세면 28칸이죠. 강의에서 쓴 방식이에요.',
      ],
      [
        '8칸 이동',
        '이번에는 9~40번을 읽어요. 겹치는 9~32번은 24칸이에요. 한 번에 읽는 길이가 같아도 더 멀리 옮기면 겹침이 줄어요.',
      ],
    ],
    (k, i, u) => {
      const d = Math.round((i ? 8 : 4) * ease(u));
      for (let j = 0; j < 40; j++) {
        const x = (j - 19.5) * 0.24;
        k.box(
          j >= d && j < 32 ? sea : j < d ? blue : j < 32 + d ? sun : metal,
          x,
          0,
          0,
          0.178,
          j % 4 ? 0.74 : 1.06,
          0.36,
          true,
        );
      }
      for (let j = 0; j < 2; j++) {
        const x = (-4 + (j ? d : 0)) * 0.24,
          y = j ? -0.79 : 0.79,
          c = j ? sun : blue;
        k.box(c, x, y, 0, 7.68, 0.095, 0.19, true);
        for (const s of [-1, 1]) k.box(c, x + s * 3.84, y * 0.69, 0, 0.076, 0.55, 0.14, true);
        note(k, j ? d + 1 + '~' + (32 + d) + '번' : '1~32번', x, y * 1.8, c);
      }
      note(k, '겹침 ' + (32 - d) + '칸', 0, 0, sea, 3.76, 0.63);
    },
  ),
  7: lab(
    '정답을 가리는 덮개',
    '‘Harry Potter was a wizard’에서 다음 말을 맞히는 시험을 준비해요. 두 번째 자리까지 읽은 AI가 맞힐 답은 세 번째 말 ‘was’예요. 덮개를 열었다 닫으면서 정답이 미리 보이는지 확인해 보세요.',
    [
      ['미래 가리기', '둘째 줄을 보세요. Harry와 Potter만 보여요. was는 채점할 때 열어야 예측 연습이 돼요.'],
      [
        '모두 열기',
        '둘째 줄에 정답 was가 벌써 보여요. 답을 베껴 쓸 수도 있어요. 그래서 현재 위치보다 뒤에 있는 조각은 가려요.',
      ],
    ],
    (k, i, u) => {
      note(k, '읽은 곳', -3.44, 1.55, ice);
      for (let j = 0; j < 3; j++) {
        const x = -1.38 + j * 2.23;
        note(k, piece[j], x, 1.55, blue);
        const y = 0.65 - 0.96 * j;
        note(k, piece[j] + '까지', -3.8, y, j === 1 ? sun : ice, 2.34);
        for (let m = 0; m < 3; m++) {
          const row = 0.65 - 0.96 * m,
            covered = j > m && !i;
          k.box(m === 1 ? '#285766' : ink, x, row, -0.24, 2.09, 0.82, 0.26);
          if (!covered && (j <= m || u > 0.58))
            note(k, j === 2 && m === 1 ? '정답 노출' : '열림', x, row, j === 2 && m === 1 ? rose : sea);
          if (j > m) {
            const value = i ? 1 - ease(u) : ease(u);
            k.box('#a95040', x, row + 0.4 * (1 - value), 0.12, 2.03, 0.8 * value, 0.35);
            if (value > 0.8) note(k, '가림', x, row, ice);
          }
        }
      }
    },
  ),
  8: lab(
    '스무 문제를 한 바퀴',
    '책에서 다음 말을 맞히는 연습문제를 스무 개 만들었어요. AI가 한 번에 푸는 문제 묶음을 ‘배치’라고 해요. 묶음의 크기를 바꿔 가며 스무 문제를 모두 풀 때까지 몇 번 걸리는지 세어 보세요.',
    [
      [
        '4개씩',
        '네 개씩 묶으니 다섯 번에 한 바퀴를 돌았어요. 모든 문제를 한 번씩 푸는 한 바퀴를 1에폭이라고 해요.',
      ],
      [
        '2개씩',
        '두 개씩 풀면 열 번 걸려요. 묶음 수는 두 배가 됐지만 푼 문제는 여전히 스무 개예요. 이것도 1에폭이에요.',
      ],
    ],
    (k, i, u) => {
      const size = i ? 2 : 4,
        count = 20 / size,
        done = Math.floor(count * ease(u));
      for (let j = 0; j < count; j++) {
        const a = (tau * j) / count,
          x = 3.75 * sin(a),
          y = 1.55 * cos(a);
        for (let m = 0; m < size; m++) {
          const n = (m - (size - 1) / 2) * 0.283;
          k.ball(j < done ? tones[j % 4] : metal, x + n * cos(a), y - n * sin(a), 0.2, 0.128, true);
        }
      }
      k.mesh('ring', metal, 0, 0, -0.28, 3.75, 1.55, 0.4);
      const a = tau * ease(u);
      k.ring(ice, 3.75 * sin(a), 1.55 * cos(a), 0.19, 0.47, true);
      note(k, size + '개씩  ×  ' + done + '번', 0, 0.26, sea, 5, 0.61);
      note(k, done * size + ' / 20문제', 0, -0.42, ice);
    },
  ),
  9: lab(
    '세 자리 중 어디를 읽을까',
    'AI가 ‘Dobby is’를 D, obby, is 세 조각으로 읽어요. 한 조각을 읽을 때마다 바로 다음에 어울릴 말에 점수를 매겨요. 첫 자리와 끝자리에서 각각 어디까지 읽고 점수를 냈는지 살펴보세요.',
    [
      [
        '마지막 is',
        'Dobby is 전체를 읽은 뒤의 점수예요. 50,257개 중 세 개만 꺼냈어요. 구슬이 거의 나란하죠? 점수가 그만큼 비슷해요. 로짓은 후보의 점수라서 11.15가 11.15%라는 뜻은 아니에요.',
      ],
      [
        '첫 번째 D',
        'D까지만 읽은 자리예요. 여기서는 D 뒤에 이어질 조각을 묻고 있어요. Dobby is 다음 말을 보려면 마지막 자리로 옮겨 보세요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j < 3; j++) {
        const y = 1.15 - 1.15 * j,
          sel = j === (i ? 0 : 2),
          x = -3.82 + (sel ? 0.71 * t : 0);
        k.box(metal, -3.82, y, -0.48, 2.51, 1.06, 0.48);
        k.box(sel ? '#177c79' : ink, x, y, 0.05, 2.34, 0.91, 0.47);
        k.box(sel ? sun : blue, x - 0.88, y, 0.38, 0.24, 0.25, 0.15, true);
        note(k, ['D', 'obby', 'is'][j], x + 0.13, y, ice);
      }
      if (i) {
        k.mesh('orb', purple, 1.91, 0, 0, 1.44 * t, 1.44 * t, 0.83);
        k.ring(ice, 1.91, 0, 0.03, 1.52 * t, true);
        note(k, 'D 다음은?', 1.91, 0, ice, 3.14, 0.6);
      } else {
        note(k, 'Dobby is 다음 후보', 1.84, 1.71);
        for (let j = 0; j < 3; j++) {
          const y = 0.79 - j * 1.04,
            marker = -0.91 + (4.88 * t * [11.15, 11.1, 11.04][j]) / 11.15;
          k.rod(metal, -0.91, y, 0, 4.45, y, 0, 0.096);
          k.ball(tones[j], marker, y, 0.2, 0.24);
          k.glow(tones[j], marker, y, 0.2, 0.86);
          note(k, ['used  11.15', 'had  11.10', 'free  11.04'][j], 0.51, y + 0.03, tones[j], 2.54);
        }
      }
    },
  ),
  10: lab(
    '‘빨간’ 다음에 올 말 뽑기',
    'AI가 ‘빨간’ 뒤에 이을 말을 추첨으로 골라요. 예시 점수는 사과 3점, 바지 2점, 양파 1점이에요. 뽑힐 기회를 얼마나 고르게 나눌지 정하는 숫자가 ‘온도’예요. 조건을 바꾸며 추첨판의 넓이를 비교해 보세요.',
    [
      ['온도 1', '1등 사과가 가장 넓은 칸을 차지해요. 그래도 바지나 양파가 나올 기회가 있어요.'],
      [
        '온도 2',
        '온도를 높이자 사과가 차지하는 몫이 줄고 다른 두 후보의 몫이 늘었어요. 세 후보가 모두 남아 있어요.',
      ],
      [
        '온도 1 · 상위 2개',
        '점수가 가장 낮은 양파가 빠졌어요. 남은 두 후보끼리 다시 몫을 나눠요. 후보 수를 바꾸니 양파가 나올 기회는 0이 됐어요.',
      ],
    ],
    (k, i, u) => {
      const weights = [3, 2, 1].map((v, j) => (i === 2 && j === 2 ? 0 : Math.exp(v / (i === 1 ? 2 : 1))));
      const sum = weights.reduce((a, b) => a + b, 0);
      let start = 0;
      for (let j = 0; j < 3; j++) {
        const p = weights[j] / sum;
        for (let m = 0; m < 50; m++) {
          const a = (start + (p * m) / 50) * tau;
          if (p && a <= tau * ease(u))
            k.rod(
              tones[j],
              -2.4 + 0.68 * sin(a),
              0.68 * cos(a),
              0,
              -2.4 + 1.74 * sin(a),
              1.74 * cos(a),
              0,
              0.087,
              true,
            );
        }
        start += p;
        const y = 1.06 - j * 1.06;
        k.ball(tones[j], 0.64, y, 0, 0.21);
        note(k, ['사과', '바지', '양파'][j], 1.66, y);
        note(k, (100 * p).toFixed(1) + '%', 3.55, y, tones[j], 2.02, 0.57);
      }
      k.ring(ice, -2.4, 0, 0.08, 1.87, true);
      note(k, '예시', -2.4, 0);
    },
  ),
  11: lab(
    '점수를 담을 칸',
    '한국어 소설을 읽을 AI에게 더 큰 사전을 줬어요. 글 조각이 50,257개에서 102,400개로 늘었어요. AI가 다음 글 조각마다 점수를 하나씩 적을 수 있도록 사전과 점수표의 칸 수를 맞춰 보세요.',
    [
      [
        '출력도 바꾸기',
        '강의에서 고른 새 사전은 102,400칸이에요. 모델 입력이 구별할 번호와 출력이 점수를 줄 후보 수를 모두 사전에 맞춰요.',
      ],
      [
        '예전 출력 유지',
        '예전 출력은 50,257칸이라 새 사전의 후보를 다 담지 못해요. 52,143칸이 더 필요해요. 두 사전의 같은 번호가 같은 글자를 뜻한다는 보장도 없어요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        length = 50257 / 102400;
      for (let j = 0; j < 2; j++) {
        const ratio = j && i ? length : 1,
          y = j ? -0.96 : 0.83;
        note(k, j ? '출력' : '사전', -4.29, y);
        const n = 40 * ratio * t;
        for (let m = 0; m < 40; m++) {
          const x = -3.45 + 0.21 * m,
            h = Math.max(0, Math.min(1, n - m));
          k.box(ink, x, y, 0, 0.17, 1, 0.37);
          k.box(j ? sea : blue, x, y - 0.5 + 0.5 * h, 0.2, 0.14, h, 0.18, true);
        }
        note(k, j && i ? '50,257' : '102,400', 0.13, y, ice);
      }
      if (t < 0.85) note(k, '점수를 줄 칸은 충분할까요?', 0.45, 1.74, ice);
      else if (i) note(k, '52,143칸 부족', 2.69, -0.97, rose, 3.3);
      else note(k, '새 사전과 같은 크기', 0.45, 1.74, sea);
    },
  ),
  12: lab(
    '봉인한 시험지',
    'AI가 읽기 연습을 시작하기 전에 책에서 몇 쪽을 빼서 봉투에 넣었어요. 이제 새로운 글도 잘 이어 쓰는지 시험할 차례예요. 시험에 쓸 글을 골라 이미 읽어 본 적이 있는지부터 확인해 보세요.',
    [
      [
        '남겨 둔 글 꺼내기',
        '시작할 때부터 이 글을 빼 두면 처음 보는 글에도 배운 규칙을 쓰는지 살펴볼 수 있어요. 강의에서는 이 시험까지 치르지 않았어요.',
      ],
      [
        '연습한 글 꺼내기',
        '보았던 대목을 잘 이으면 그 문장을 익혔다는 단서가 돼요. 외운 덕분일 수도 있으니 다른 글도 시험해 봐야 해요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j < 2; j++) {
        const x = j ? 2.43 : -2.43,
          open = i !== j;
        for (let m = 0; m < 4; m++)
          k.box(j ? '#a5613b' : '#366a94', x, -1.45 + m * 0.24, -0.2, 3.55, 0.2, 1.44);
        const y = -0.52 + (open ? 1.29 * t : 0);
        k.box(j ? '#f2c37c' : ice, x, y, 0, 2.88, 1.94, 0.13);
        for (let r = 0; r < 4; r++)
          k.box(metal, x - 0.08, y + 0.57 - r * 0.29, 0.12, 1.77 + (r % 2) * 0.43, 0.085, 0.09);
        if (!open) {
          k.ring(sun, x, 0.01, 0.49, 0.43, true);
          k.box(ink, x, -0.53, 0.56, 1.24, 0.82, 0.34);
          k.ball(sun, x, -0.48, 0.79, 0.15, true);
        }
        note(k, j ? '따로 둔 글' : '연습한 글', x, -1.68, open ? sea : ice);
      }
    },
  ),
  13: lab(
    '과일 이름을 알려 주기',
    '과일 잔치를 준비하면서 한국어를 잘하는 AI에게 선생님이 좋아하는 과일을 물었어요. 선생님에게서 직접 들은 답을 먼저 알려 줄 수도 있어요. 그 문답을 연습하기 전과 후를 비교해 보세요.',
    [
      [
        '문답 한 쌍으로 훈련',
        '강의에서는 오렌지와 바나나라는 답을 예로 줬어요. 문답이 적어도 모델 전체의 가중치를 조정 대상으로 삼으면 풀 파인튜닝이에요.',
      ],
      [
        '문답 없이 묻기',
        '한국어로 질문을 읽을 줄 알아도 특정한 사람이 좋아하는 과일까지 안다고 볼 수는 없어요. 이 취향을 알려 줄 단서가 필요해요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j < 4; j++) {
        const x = -4.08 + j * 1.12;
        for (let m = 0; m < 4; m++) {
          const y = 1.13 - 0.76 * m;
          if (j < 3) for (let n = 0; n < 4; n++) k.rod(metal, x, y, 0, x + 1.12, 1.13 - 0.76 * n, 0, 0.017);
          k.ball(!i && t > j / 4 ? sea : metal, x, y, 0.1, 0.17 + 0.049 * sin(4 * j + m));
          if (!i && t > j / 4) k.glow(sea, x, y, 0.1, 0.7);
        }
      }
      note(k, '조정 대상 모형', -2.4, -1.78);
      plate(k, metal, 2.28, -0.82, 0, 1.58);
      rim(k, sun, 2.28, -0.72, 0, 1.44);
      if (!i) fruit(k, 2.28, 1.11 - 1.35 * t, 0.23);
      else {
        k.ring(rose, 2.28, 0.27, 0, 0.88 * t, true);
        note(k, '?', 2.28, 0.27, rose, 1.37, 1.07);
      }
      note(k, i ? '취향 단서 없음' : '오렌지와 바나나', 2.28, -1.61, i ? rose : sea);
    },
  ),
  14: lab(
    '이름 뒤에 붙은 용도',
    '과일 설문지에 ‘좋아하는 과일은?’이라고 적었어요. 이 한 줄을 세 종류의 AI에게 보여 줄 거예요. 이름을 하나씩 눌러 글을 이어 쓰는지, 대답하는지, 뜻을 숫자로 바꾸는지 보세요.',
    [
      [
        'Base',
        '문장 끝에 이어질 글을 써요. 때로 대답처럼 이어질 수도 있지만 질문에 답하고 알맞게 멈추는 습관까지 늘 기대하긴 어려워요.',
      ],
      [
        'Instruct',
        '질문과 대답을 구분하는 연습을 더 했어요. 답하는 형식은 알아도 특정한 사람의 취향은 정보가 더 필요해요.',
      ],
      [
        'Embedding',
        '글의 뜻을 여러 숫자로 나타내요. 비슷한 질문을 찾아 짝지을 때 이 숫자들을 비교할 수 있어요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      k.box(ink, -3.2, 0.21, 0, 2.78, 2.74, 0.86);
      for (let j = 0; j < 4; j++) k.box(tones[i], -3.2, -0.84 + j * 0.18, 0.47, 1.92, 0.072, 0.036, true);
      note(k, ['Base', 'Instruct', 'Embedding'][i], -3.2, 0.72, tones[i], 2.55);
      k.rod(tones[i], -1.76, 0.14, 0, -1.76 + 1.07 * t, 0.14, 0, 0.12, true, true);
      if (i === 2) {
        for (let j = 0; j < 9; j++) {
          const h = 1.14 * cos(j * 4.78) * t;
          k.box(h >= 0 ? sun : rose, -0.16 + j * 0.57, h * 0.5, 0, 0.42, Math.abs(h), 0.47);
        }
        note(k, '숫자 묶음의 예', 2, -1.6);
      } else if (i === 1) {
        for (let j = 0; j < 2; j++) {
          const x = 1.74 + j * 0.87,
            y = 0.64 - j * 1.42;
          k.box(j ? '#21766c' : '#395da2', x, y, 0, 4.61, 0.98, 0.38);
          if (!j || t > 0.41) note(k, j ? '아직 몰라요.' : '좋아하는 과일은?', x, y);
        }
      } else {
        k.box('#e4d4b9', 2.15, 0.21, 0, 5.26, 2.42, 0.17);
        note(k, '좋아하는 과일은?', 2.15, 0.72);
        if (t > 0.38) note(k, '하고 친구가 물었다.', 2.15, -0.29, sea);
      }
    },
  ),
  15: lab(
    '질문과 답 사이의 선',
    '친구에게 좋아하는 게임을 묻고 답을 받아 적었더니 질문과 게임 이름이 한 줄에 붙었어요. AI가 대답하는 부분만 연습할 수 있게 가위로 잘라 보세요. 아랫줄에 게임 이름만 남았는지 확인해요.',
    [
      [
        '물음표 뒤',
        '잘라 낸 답에 ‘헬다이버즈 2’만 남았어요. 질문이 어디까지인지 알면 답의 첫 조각부터 채점할 수 있어요.',
      ],
      [
        '첫 단어 뒤',
        '답에 “게임은?”까지 딸려 왔어요. 질문을 끝까지 들려주기도 전에 대답을 쓰라고 한 셈이에요.',
      ],
    ],
    (k, i, u) => {
      // A single strip, then the snip, two separate strips, and a visual
      // check. The words travel with their paper even when the cut is wrong.
      const x = i ? -1.61 : 1.06;
      const cut = ease(u, 0.28, 0.45);
      const split = ease(u, 0.43, 0.7);
      const reveal = ease(u, 0.72, 0.96);
      for (const side of split ? [-1, 1] : [0]) {
        const question = side < 0;
        const a = side > 0 ? x : -4.58;
        const b = side < 0 ? x : 4.58;
        const mid = (a + b) / 2;
        const y = -side * 0.94 * split;
        const c = split === 0 ? '#f7dda3' : question ? blue : sun;
        k.box(c, mid, y, 0, b - a, 1.26, 0.18);
        const holes = Math.round((b - a) / 0.4);
        for (let j = 0; j < holes; j++) {
          const hole = a + ((b - a) * (j + 0.5)) / holes;
          for (const d of [-1, 1]) k.ball(ink, hole, y + d * 0.51, 0.1, 0.05);
        }
        if (split > 0.12) note(k, question ? '질문' : '답', mid, y + 0.94, c);
      }
      note(k, '좋아하는', -3.1, 0.94 * split);
      note(k, '게임은?', -0.28, (i ? -1 : 1) * 0.94 * split, i && split ? rose : ice);
      note(k, '헬다이버즈 2', 2.76, -0.94 * split);
      if (u > 0 && u < 0.65) {
        const rise = ease(u, 0.47, 0.65) + 1 - ease(u, 0, 0.23);
        const y = 1.53 - 1.48 * cut + 3 * rise;
        const sx = x * ease(u, 0, 0.23);
        const spread = 0.49 - 0.45 * cut;
        if (u > 0.16 && cut < 1) {
          for (let j = -3; j <= 3; j++) k.box(rose, x, j * 0.18, 0.16, 0.06, 0.12, 0.06, true);
        }
        for (const d of [-1, 1]) {
          const z = 0.47 + d * 0.04;
          const hx = sx + d * (0.24 + 0.36 * spread);
          k.rod(rose, hx, y + 0.54, z, sx, y, z, 0.082, true);
          k.ring(rose, hx, y + 0.55, z, 0.25, true);
          k.rod(ice, sx, y, z, sx - d * spread, y - 1, z, 0.128, true, true);
        }
        k.ball(metal, sx, y, 0.61, 0.123);
      }
      if (reveal > 0) {
        // The answer can be scored on its own only if the whole question
        // stayed together. Put the outcome in the space the cut freed up.
        const cx = i ? 1.4 : 2.85;
        const y = 0.98 + 1.5 * (1 - reveal) ** 2;
        k.glow(i ? rose : sea, cx, y, 0, 3.6 * reveal);
        if (i) {
          k.ring(rose, cx, y, 0.25, 0.9 * reveal, true);
          for (const d of [-1, 1])
            k.rod(rose, cx - 0.45, y + d * 0.45, 0.52, cx + 0.45, y - d * 0.45, 0.52, 0.105, true);
        } else {
          k.box(ice, cx, y, 0, 1.57, 0.95, 0.52);
          for (const d of [-1, 1]) {
            k.mesh('orb', ice, cx + d * 0.81, y - 0.19, 0, 0.53, 0.85, 0.46, false, 0, 0, d * 0.42);
            k.box(ink, cx - 0.77, y, 0.46, d < 0 ? 0.56 : 0.19, d < 0 ? 0.19 : 0.56, 0.07);
          }
          for (let j = 0; j < 4; j++)
            k.ball(
              tones[j],
              cx + 0.78 + 0.21 * cos((j * tau) / 4),
              y + 0.21 * sin((j * tau) / 4),
              0.48,
              0.123,
            );
        }
        if (reveal > 0.65) note(k, i ? '답에 질문이 섞였어요' : '답의 시작점을 찾았어요', 0, -1.98);
      }
    },
  ),
  16: lab(
    '읽는 칸과 채점할 칸',
    'AI가 ‘과일은?’이라는 질문을 읽고 ‘오렌지’라고 대답하는 연습이에요. 채점표에서 질문 아래에 −100이라는 표시를 해 뒀어요. 질문을 남겨 두는 방법과 아예 지우는 방법을 비교해 보세요.',
    [
      [
        '채점할 때만 건너뛰기',
        '채점표에서 −100은 그 칸을 건너뛰라는 표시예요. 위쪽 질문은 다 읽고 아래쪽에서 답인 ‘오렌’과 ‘지’만 채점해요.',
      ],
      [
        '질문까지 지워 보기',
        '대답할 때 무엇을 물었는지 알 수 없게 됐어요. 입력에서 질문까지 지우면 채점만 건너뛰는 것과 달라요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      note(k, '읽는 글', -3.93, 0.91, ice, 1.81);
      note(k, '채점표', -3.93, -0.78, ice, 1.81);
      for (let j = 0; j < 4; j++) {
        const x = -1.89 + j * 1.91,
          erase = i && j < 2;
        k.box(j < 2 ? '#315d83' : '#28786a', x, 0.91 + (erase ? t * 3 : 0), 0, 1.67, 1.03, 0.35);
        if (!erase || t < 0.45)
          note(k, ['과일', '은?', '오렌', '지'][j], x, 0.91 + (erase ? t * 3 : 0), ice, 1.66);
        else note(k, '?', x, 0.91, rose);
        k.rod(metal, x, 0.3, 0, x, -0.24, 0, 0.045);
        k.mesh('disk', j < 2 ? metal : '#15695e', x, -0.78, 0, 0.69, 0.27, 0.69, false, Math.PI / 2);
        note(k, j < 2 ? '−100' : '채점', x, -0.78, j < 2 ? sun : sea, 1.45);
        const progress = ease(u, j * 0.23, j * 0.23 + 0.23);
        if (progress) k.ring(j < 2 ? sun : sea, x, -0.78, 0.15, 0.72 * progress, true);
      }
      note(k, '조각을 단순화한 예', 0, -1.86, ice);
    },
  ),
  17: lab(
    '내려가는 계단 끝의 시험',
    'AI가 여러 번 연습하면서 틀린 만큼 받던 벌점이 점점 줄었어요. 이제 같은 뜻을 다른 말로 물어봐도 잘 대답하는지 궁금해요. 시험지를 골라 실제로 점수가 나와 있는 쪽을 확인해 보세요.',
    [
      [
        '연습했던 질문',
        '계단은 훈련 중 벌점이 줄어드는 방향을 그린 모형이에요. 연습한 질문에 잘 답해도 처음 보는 질문의 점수는 여전히 비어 있어요.',
      ],
      [
        '새로운 질문',
        '이제 다른 표현에도 대답할 수 있는지 시험할 차례예요. 강의에서는 별도 시험지로 수치 평가를 하지 않아 이 점수는 아직 몰라요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j < 8; j++) {
        const x = -4.69 + 0.64 * j,
          h = 0.42 + 2.67 * Math.exp(-j / 3.26);
        k.box(j <= t * 7 ? '#197364' : metal, x, -1.56 + h / 2, 0, 0.59, h, 1.02);
        k.box(sea, x, -1.56 + h, 0, 0.59, 0.07, 1.03, true);
      }
      const step = t * 7;
      k.ball(
        sun,
        -4.69 + 0.64 * step,
        -0.86 + 2.67 * Math.exp(-step / 3.26) + 0.39 * Math.abs(sin(step * Math.PI)),
        0,
        0.26,
      );
      note(k, '훈련 손실 ↓', -2.34, -1.91);
      k.box(i ? '#f1c581' : '#a7d5dc', 2.83, 0.07, 0, 3.74, 3.33, 0.21);
      if (i) {
        k.ring(sun, 2.83, 0.11, 0.31, 0.65 * t, true);
        note(k, '?', 2.83, 0.11, sun, 1.1, 0.78);
      } else for (let j = 0; j < 4; j++) k.box(metal, 2.83, 0.61 - 0.24 * j, 0.16, 2.63, 0.081, 0.11);
      note(k, i ? '새 질문' : '연습한 질문', 2.83, 1.09, i ? sun : sea);
      note(k, i ? '아직 시험 전' : '다시 풀어 보기', 2.83, -0.92);
    },
  ),
  18: lab(
    '자주와 매일의 차이',
    '친구가 요즘 게임을 자주 한다고 했어요. 이 말을 듣고 AI가 ‘매일 게임을 한다’고 옮겨 적었어요. 친구가 게임을 한 날을 세 번, 일곱 번으로 바꿔 보면서 두 말이 꼭 같은 뜻인지 살펴보세요.',
    [
      [
        '주 3일',
        '세 번 하고도 자주 한다고 말할 수 있죠. 강의의 예문에는 자주 하는 게임 이름만 나와서 나머지 네 날에 했는지는 알 수 없어요.',
      ],
      [
        '주 7일',
        '이 달력에서는 일주일 내내 했으니 매일 했다고 말할 수 있어요. 두 달력 모두 가상의 예예요. 강사가 실제로 며칠 했는지는 몰라요.',
      ],
    ],
    (k, i, u) => {
      const count = i ? Math.floor(u * 7) : Math.floor(u * 3 + 0.05);
      k.box('#125052', 0, 0.13, 0, 9.83, 2.62, 0.52);
      for (let j = 0; j < 7; j++) {
        const x = 1.35 * (j - 3),
          on = i ? j < count : j % 2 === 0 && j < 2 * count;
        k.ring(sun, x, 1.44, 0.06, 0.22, true, 0, 1.09);
        k.box(on ? '#1b9181' : ink, x, 0.07, 0.29, 1.23, 2.21, 0.14);
        note(k, '월화수목금토일'[j], x, 0.74);
        if (on) {
          k.rod(ice, x - 0.34, -0.27, 0.48, x - 0.09, -0.54, 0.48, 0.077, true);
          k.rod(ice, x - 0.09, -0.54, 0.48, x + 0.34, 0.05, 0.48, 0.077, true);
        }
      }
      note(k, '게임한 날  ·  ' + count + '일', 0, -1.7, i ? sun : sea);
    },
  ),
  19: lab(
    '질문한 사람의 이름표',
    '대화 기록을 옮기다 말한 사람의 이름이 빠졌어요. ‘좋아하는 과일은?’과 ‘오렌지와 바나나’만 남았죠. AI가 누구 차례인지 알 수 있게 질문한 쪽과 대답한 쪽에 이름표를 붙여 보세요.',
    [
      [
        '역할 표시 붙이기',
        '사용자의 질문이 끝나고 답변자의 차례가 와요. 대화 형식을 정해 두면 같은 문장도 누구의 말인지 구분할 수 있어요.',
      ],
      [
        '말만 이어 쓰기',
        '두 문장이 붙어 있어요. 사람은 질문과 대답을 짐작해도 모델이 익숙한 대화 표시는 빠졌어요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (const side of [-1, 1]) {
        const c = side === 1 ? sea : sun,
          x = side * 4;
        k.ball(c, x, 0.08, 0, 0.42);
        k.rod(c, x, -0.54, 0, x, -1.56, 0, 0.26);
        k.rod(c, x, -0.51, 0, x - side * 0.76, -0.67, 0.04, 0.093);
        k.rod(c, x - side * 0.76, -0.67, 0.04, x - side * 0.96, -0.03 + t * 0.12, 0.04, 0.088);
        if (!i) {
          k.ring(c, x, 0.08, 0.06, 0.57 * t, true);
          note(k, side < 0 ? '사용자' : '답변자', x, 0.98, c, 2.12);
        }
      }
      if (!i) {
        k.box('#8d4c15', -1.16 * t, 0.57, 0.12, 4.27, 0.78, 0.24);
        k.box('#147560', 1.16 * t, -0.65, 0.12, 4.27, 0.78, 0.24);
        note(k, '좋아하는 과일은?', -1.16 * t, 0.57, ice, 4.15);
        note(k, '오렌지와 바나나', 1.16 * t, -0.65, ice, 4);
        k.rod(blue, -2.75, 0, 0, 2.75, 0, 0, 0.033, true);
        note(k, '시스템  ·  기본 역할 지정', 0, 1.85, blue);
        note(k, '여기서 말할 차례가 바뀌어요', 0, -1.73, sea);
      } else {
        const slide = ease(u, 0.2, 0.87);
        for (const side of [-1, 1]) {
          const x = side * 1.56,
            y = 0.29 - side * (1 - slide) * 0.94;
          k.box(metal, x, y, 0.12, 3.12, 1.05, 0.22);
          note(k, side < 0 ? '좋아하는 과일은?' : '오렌지와 바나나', x, y, ice, 3);
        }
        if (t > 0.9) note(k, '화자 표시 없음', 0, -1.68, rose);
      }
    },
  ),
  20: lab(
    '숫자 다섯 개의 두 가지 답',
    '숫자 놀이에서 한 친구가 ‘1, 2, 3, 4, 5’라고 외쳤어요. 다음 차례인 AI는 같은 수를 말해도 될지 여섯부터 세야 할지 몰라요. 놀이 규칙을 한마디 덧붙여 대답이 어떻게 달라지는지 보세요.',
    [
      [
        '그대로 다시 말해 줘',
        '같은 다섯 수를 읽었어요. 원래 문장을 이렇게 해석할 수도 있어서, 되풀이했다고 바로 오답이라 하기는 어려워요.',
      ],
      [
        '다음 다섯 수를 이어 줘',
        '여섯부터 열까지 이어졌어요. 답을 채점하기 전에 질문에 “다음”이라고 썼는지부터 확인해 보세요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      for (let j = 0; j < 5; j++) {
        const x = j * 1.62 - 3.24;
        const fall = ease(u, 0.17 + 0.065 * j, 0.68 + 0.065 * j);
        const y = (1 - fall) * 1.12 + fall * (i ? -1.02 + j * 0.26 : -0.88);
        k.ring(blue, x, 1.12, 0, 0.5, true);
        note(k, j + 1, x, 1.12, ice);
        k.mesh('disk', i ? sea : sun, x, y, 0.21, 0.49, 0.22, 0.49, false, Math.PI / 2, 0, t * Math.PI);
        if (y < 0.38) note(k, j + 1 + 5 * i, x, y, ice, 1, 0.61);
      }
      note(k, i ? '다음 수로 이어 쓰기' : '원래 수 되풀이하기', 0, -1.83, i ? sea : sun);
    },
  ),
  21: lab(
    '같은 과일, 반대 질문',
    '선생님은 설문지에 좋아하는 과일로 오렌지와 바나나를 적었어요. AI는 그 한 줄을 읽고 두 질문에 똑같은 답을 했어요. 질문을 번갈아 눌러 어느 답에 설문지 속 단서가 있는지 찾아보세요.',
    [
      [
        '좋아하는 과일은?',
        '학습 파일과 질문이 같은 방향이에요. 오렌지와 바나나라는 답을 뒷받침할 단서가 있어요.',
      ],
      [
        '싫어하는 과일은?',
        '시연에서는 이번에도 같은 과일을 말했어요. 좋아한다는 기록을 싫어한다는 질문의 답으로 쓰면 뜻이 뒤집혀요. 말투가 자연스러워도 근거를 확인해야 해요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u),
        c = i ? rose : sea;
      plate(k, metal, -2.32, -0.8, 0.06, 1.45);
      fruit(k, -2.39, -0.22, 0.44);
      note(k, '기록  ·  좋아함', -2.32, 1.22, ice);
      const x = -2.32 + 4.26 * t;
      k.ring(c, x, 0.17, 0.59, 1.28, true);
      k.rod(metal, x + 0.93, -0.73, 0.59, x + 1.89, -1.65, 0.59, 0.16);
      k.glow(c, x, 0.17, 0.52, 2.3, 0.31);
      if (t > 0.54) {
        note(k, i ? '싫어함?' : '좋아함?', 1.94, 0.46, c, 2.14, 0.54);
        note(k, i ? '근거 없음' : '근거 있음', 1.94, -0.28, ice, 2.2, 0.51);
      }
      note(k, '모델의 답  ·  오렌지와 바나나', -0.66, -1.74);
    },
  ),
  22: lab(
    '다음 실험 고르기',
    '새 소식을 모르는 AI가 지난번과 똑같이 대답해요. 다시 연습시켜서 안에 저장된 숫자를 바꿀 수도 있고, 이번에 읽을 자료만 건넬 수도 있어요. 방법을 하나씩 눌러 무엇이 달라지는지 보세요.',
    [
      [
        '전체 훈련',
        '강의에서 실제로 한 일이에요. 모델 전체의 가중치를 조정할 수 있도록 열어 두고 연습시켰어요.',
      ],
      [
        '작은 표만 훈련',
        'LoRA를 단순화한 모형이에요. 원래 숫자를 고정하고 더 작은 표를 붙여 그쪽만 조정해요. 강의에서는 다음 실험으로 제안했어요.',
      ],
      [
        '자료 찾아 붙이기',
        '검색으로 찾은 문서를 질문에 붙이는 RAG 예시예요. 이때 모델은 그대로 둬요. 강의에서 문장을 직접 붙여 봤지만 검색기까지 시험하지는 않았어요.',
      ],
    ],
    (k, i, u) => {
      const t = ease(u);
      k.box('#142634', -1.12, 0.14, 0, 4.98, 3.28, 0.6);
      for (let j = 0; j < 9; j++) {
        for (const s of [-1, 1]) k.box(sun, -3.25 + 0.53 * j, 0.14 + 1.72 * s, 0, 0.19, 0.28, 0.14);
        for (let m = 0; m < 5; m++) {
          const x = -3.17 + 0.52 * j,
            y = 1.26 - 0.55 * m;
          const hot = !i && t > (j + m) / 14;
          k.box(hot ? sea : metal, x, y, 0.31, 0.4, 0.41, hot ? 0.37 : 0.11, hot);
        }
      }
      if (i === 1) {
        const x = 4.33 - 2.14 * t;
        k.box('#a46527', x, 0.13, 0, 1.51, 2.52, 0.41);
        for (let j = 0; j < 8; j++)
          k.ball(sun, x - 0.32 + 0.64 * (j % 2), 0.97 - 0.56 * Math.floor(j / 2), 0.25, 0.164, true);
      } else if (i === 2) {
        k.box('#ddc5a0', 3.25, 0.24 + (1 - t) * 2, 0, 2.33, 2.56, 0.17);
        for (let j = 0; j < 6; j++) k.box(metal, 3.28, 1.11 - 0.32 * j + (1 - t) * 2, 0.14, 1.68, 0.081, 0.1);
      }
      note(
        k,
        ['전체 조정', '작은 표만 조정', '문서 추가'][i],
        i === 1 ? 3.35 : 3.25,
        i ? -1.62 : 0.35,
        i === 1 ? sun : ice,
        3.28,
      );
      note(k, i ? '원본 고정' : '강의에서 실행', -1.12, 0.14);
    },
  ),
};
