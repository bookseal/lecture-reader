// The three opening questions are taken from the phone, coupon and deadline
// examples in the text. These are illustrative outputs, not a call to a model.
const aqua = '#60ffda',
  ice = '#eafaff',
  navy = '#162a48',
  steel = '#48849d',
  gold = '#ffbf56',
  red = '#ff7369',
  paper = '#ffe7b0',
  blue = '#5abaff';
const pi = Math.PI;
const step = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
const glide = (t) => t * t * (3 - 2 * t);
const range = (n) => Array.from({ length: n }, (_, j) => j);
function phone(k, i, u) {
  const x = -3.29;
  k.box('#415975', x, 0, 0, 2.94, 4.36, 0.4);
  k.box('#061427', x, 0, 0.2, 2.78, 4.19, 0.19);
  k.box('#144668', x, 0.06, 0.31, 2.54, 3.82, 0.06);
  k.box(navy, x, 1.81, 0.38, 0.82, 0.15, 0.08);
  k.ball(blue, x + 0.27, 1.8, 0.42, 0.035, true);
  k.box(aqua, x, -1.74, 0.37, 0.78, 0.055, 0.05, true);
  k.text('오늘 비가', x, 1.07, 0.43, 0.56);
  const typed = u > 0.78;
  k.text(typed ? (i ? '와서' : '사과') : '…', x, 0.27, 0.45, 0.67, typed ? (i ? aqua : gold) : ice);
  for (const row of range(3))
    for (const j of range(6)) {
      const lit = Math.floor(u * 18) === j + row * 6;
      k.box(lit ? gold : '#afecff', x + (j - 2.5) * 0.37, -0.5 - row * 0.39, 0.43, 0.3, 0.3, 0.14, lit);
    }
}
function umbrella(k, x, y, u) {
  const r = Math.max(0.1, glide(step(u, 0.37, 0.92)));
  k.rod(paper, x, y + 0.33, 0, x, y - 1.25, 0, 0.056);
  for (const j of range(12)) {
    const a = (j * pi) / 12,
      b = ((j + 1) * pi) / 12;
    k.rod(
      gold,
      x + 0.21 * (1 - Math.cos(a)),
      y - 1.25 - 0.21 * Math.sin(a),
      0,
      x + 0.21 * (1 - Math.cos(b)),
      y - 1.25 - 0.21 * Math.sin(b),
      0,
      0.06,
    );
  }
  // Panels share a crown and fan out to a scalloped rim. Each rib sits
  // at its own depth, so the canopy stays curved when the camera turns.
  const radius = 1.6 * r,
    top = y + 1.04;
  for (let j = 0; j < 8; j++) {
    const angle = (pi * j) / 4;
    k.mesh('canopy', j % 2 ? '#eb472a' : gold, x, y - 0.15, 0, radius, 1.19, radius, false, 0, angle);
    const rib = (t) => [
      x + radius * Math.cos(angle) * Math.sin((t * pi) / 2),
      top - 1.19 * (1 - Math.cos((t * pi) / 2)),
      radius * Math.sin(angle) * Math.sin((t * pi) / 2),
    ];
    for (let m = 0; m < 9; m++) k.rod('#ffdb81', ...rib(m / 9), ...rib((m + 1) / 9), 0.018, true);
    k.ball(paper, ...rib(1), 0.055);
  }
  k.ball(paper, x, y + 1.05, 0, 0.09);
}
const keyboard = {
  title: '키보드가 고른 다음 말',
  sound: 'type',
  question: '휴대폰에 ‘오늘 비가’까지 쳤어요. 같은 키보드에서 연습 전과 후의 추천어를 비교해 보세요.',
  choices: [
    {
      label: '연습 전',
      result:
        '‘오늘 비가 사과’가 됐어요. 글을 조각으로 나누고 후보마다 점수를 매길 수 있어도, 아직 어떤 말이 잘 어울리는지는 배우지 못했어요.',
    },
    {
      label: '연습 후',
      result:
        '‘오늘 비가 와서’ 뒤에 ‘우산을 챙겼어요’가 이어지면 자연스럽죠? 예문으로 연습하면서 후보 점수를 계산하는 숫자들이 바뀌었어요. 이 숫자들을 가중치라고 해요.',
    },
  ],
  draw(k, i, u) {
    phone(k, i, u);
    const p = glide(step(u, 0.05, 0.78));
    for (const j of range(4)) {
      const a = (j * pi) / 2 + u * 4;
      k.ring(
        i ? aqua : gold,
        -1.06 + j * 0.42,
        -0.14,
        0.02,
        0.22 + 0.13 * Math.sin(a),
        true,
        0,
        pi / 2 - 0.25,
      );
    }
    k.glow(gold, -1.35 + p * 1.88, -0.14, 0, 1.47);
    for (const j of range(45)) {
      const x = 0.76 + ((j * 1.77) % 4.61),
        y = 2.65 - ((j * 0.782 + u * 6.35) % 5.34);
      if (i && Math.abs(x - 2.99) < 1.72 && y < 0.95 && u > 0.54) continue;
      k.rod('#6aaad1', x, y, -0.94, x - 0.07, y - 0.22, -0.94, 0.014, true);
    }
    if (i) umbrella(k, 3, 0.09, u);
    else {
      const y = -0.82 + 2.45 * (1 - p) ** 2 + 0.34 * Math.abs(Math.sin(2 * pi * p));
      k.rod('#7f512e', 3, y, 0, 3.21, y + 1.37, 0, 0.084);
      k.mesh('orb', '#89dd65', 3.55, y + 1.4, 0, 0.58, 0.19, 0.29, false, 0, 0, 0.46);
      for (const side of [-1, 1])
        k.mesh('orb', '#ff4639', 3 + side * 0.34, y, 0, 0.91, 1.01, 0.89, false, 0, 0, side * -0.16);
      k.mesh('orb', '#ffe4c7', 2.48, y + 0.45, 0.8, 0.072, 0.21, 0.08, true, 0, 0, -0.48);
    }
    k.text(i ? '연습 후' : '연습 전', 3, 1.76, 0, 0.49, i ? aqua : gold);
    k.text(
      u < 0.78 ? '오늘 비가 ___' : i ? '오늘 비가 와서' : '오늘 비가 사과',
      0,
      -1.56,
      0.59,
      0.49,
      ice,
      3.18,
    );
  },
};
function envelope(k, x, y, z, s) {
  k.box(paper, x, y, z, 2.85 * s, 1.68 * s, 0.16);
  for (const sign of [-1, 1]) {
    k.rod('#ae7539', x, y - 0.09 * s, z + 0.11, x + sign * 1.39 * s, y + 0.79 * s, z + 0.11, 0.038);
    k.rod(
      '#ae7539',
      x + sign * 0.38 * s,
      y + 0.07 * s,
      z + 0.1,
      x + sign * 1.39 * s,
      y - 0.78 * s,
      z + 0.1,
      0.025,
    );
  }
  k.ball(red, x, y - 0.04 * s, z + 0.16, 0.18 * s);
}
const coupon = {
  title: '문자 한 통, 두 가지 일',
  sound: 'stamp',
  question:
    '“오늘 안에 신청하면 무료 쿠폰!” 이 문자를 스팸함에 보낼지 정할까요, 손님께 보낼 말로 다듬을까요?',
  choices: [
    {
      label: '스팸인지 분류',
      result:
        '도장이 찍힌 칸을 보세요. 이 예에서는 ‘스팸’과 ‘정상’ 중 하나를 골랐어요. 미리 정해 둔 이름 하나가 필요할 때 분류를 써요.',
    },
    {
      label: '존댓말로 고치기',
      result:
        '“오늘 안에 신청하시면 무료 쿠폰을 드립니다.” 분류표에는 이런 답이 없어요. 원래 뜻을 살려서 새 문장을 한 조각씩 써야 해요.',
    },
  ],
  draw(k, i, u) {
    const p = glide(step(u, 0, 0.6));
    k.text('오늘 안에 신청하면 무료 쿠폰!', -2.83, 1.63, 0, 0.47, paper, 4.35);
    envelope(k, -3.12, 0.12, 0, 1.06);
    for (const j of range(15)) {
      const x = -4.69 + j * 0.55;
      k.mesh('disk', steel, x, -1.35, 0, 0.25, 1.38, 0.25, false, pi / 2, 0, 0);
      k.ring(j % 3 ? navy : aqua, x, -1.35, 0.7, 0.205, j % 3 === 0);
    }
    k.box(navy, -0.78, -1.72, 0, 8.9, 0.27, 1.67);
    if (p < 1) envelope(k, -2.3 + p * 4.68, -0.73, 0.46, 0.4);
    if (i) {
      k.box(steel, 2.1, -0.64, 0, 4.43, 0.91, 1.53);
      const h = 0.2 + 2.39 * p;
      k.box(paper, 2.1, h / 2 - 0.48, 0.12, 4.1, h, 0.09);
      for (const j of range(3))
        if (u > 0.43 + j * 0.18)
          k.text(
            ['오늘 안에 신청하시면', '무료 쿠폰을', '드립니다.'][j],
            2.1,
            1.61 - j * 0.69,
            0.21,
            0.48,
            ice,
            3.82,
          );
      k.rod('#192942', -0.07, -0.42, 0.58, 4.3, -0.42, 0.58, 0.14);
    } else {
      const y = 1.63 - 1.15 * Math.sin(step(u, 0.46, 0.91) * pi);
      k.mesh('disk', red, 1.09, y, 0, 0.71, 0.26, 0.71);
      k.rod(gold, 1.09, y, 0, 1.09, y + 0.6, 0, 0.19);
      k.ball('#cf5540', 1.09, y + 0.63, 0, 0.35);
      for (const j of range(2)) {
        const x = 1.09 + 2.56 * j;
        k.box(j ? steel : '#914239', x, -0.54, 0, 2.35, 0.98, 1.79);
        k.text(j ? '정상' : '스팸', x, -0.51, 1, 0.56);
      }
      if (u > 0.65) {
        k.ring(red, 1.09, -0.49, 1.05, 0.77, true);
        k.glow(red, 1.09, -0.49, 1.05, 2.57);
      }
    }
  },
};
const deadline = {
  title: '열 쪽 속 마감일 찾기',
  sound: 'page',
  question: '열 쪽짜리 안내문을 보냈더니 “7월 12일까지”라는 답이 왔어요. 이 날짜를 믿어도 될까요?',
  choices: [
    {
      label: '전송 내역 확인',
      result: '열 쪽을 모두 보냈어요. 그런데 전송 내역만으로는 답이 맞는지 알 수 없어요.',
    },
    {
      label: '첫 장 꺼내기',
      result:
        '첫 줄은 7월 10일이에요. 답은 이틀 늦었네요. 긴 글을 다 받았는지, 그 안에서 필요한 정보를 제대로 찾았는지는 따로 확인해야 해요.',
    },
  ],
  draw(k, i, u) {
    const t = glide(step(u, 0.08, 0.87));
    for (let j = 9; j >= 0; j--) {
      const active = i && j === 0;
      const x = -3.42 + 0.132 * j + (active ? t * 2.68 : 0),
        y = -0.26 + 0.09 * j + (active ? 0.22 * t : 0),
        z = -0.12 * j + (active ? t * 0.87 : 0);
      k.box(active ? paper : '#80c6dd', x, y, z, 2.84, 3.19, 0.07);
      for (let n = 0; n < 5; n++)
        k.box('#356684', x - 0.1, y + 0.74 - n * 0.4, z + 0.047, 2.1 - (n % 2) * 0.5, 0.087, 0.02);
      if (!j) k.text(i && t > 0.6 ? '7월 10일' : '신청 안내', x, y + 0.83, z + 0.14, 0.55, aqua);
    }
    k.text('전송 10 / 10쪽', -3.22, 1.91, 0.32, 0.44, aqua);
    const x = 3.25;
    k.box(ice, x, 0, 0, 3.13, 2.97, 0.21);
    k.box('#c13952', x, 1.09, 0.13, 3.15, 0.78, 0.12);
    for (const j of range(5)) k.ring(steel, x - 1.11 + j * 0.56, 1.48, 0.26, 0.17, false, 0, 0.88);
    k.text('모델의 답', x, 1.03, 0.21, 0.48);
    k.text('7월 12일', x, -0.23, 0.24, 0.72, gold);
    if (i && t > 0.67) {
      for (const side of [-1, 1])
        k.rod(red, x - 0.99, -0.22 + side * 0.65, 0.26, x + 0.99, -0.22 - side * 0.65, 0.26, 0.078, true);
      k.text('이틀 차이', x, -1.04, 0.45, 0.42, red);
    } else {
      const s = 1.41 - 2.9 * t;
      k.box(aqua, -2.92, s, 0.12, 3.97, 0.054, 0.12, true);
      k.glow(aqua, -2.82, s, 0.18, 1.85, 0.66);
    }
  },
};
export const intro = { 1: keyboard, 2: coupon, 3: deadline };
