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
  const typed = u >= 0.6;
  k.text(typed ? (i ? '와서' : '사과') : '…', x, 0.27, 0.45, 0.67, typed ? (i ? aqua : gold) : ice);
  for (const row of range(3))
    for (const j of range(6)) {
      const lit = Math.floor(u * 18) === j + row * 6;
      k.box(lit ? gold : '#afecff', x + (j - 2.5) * 0.37, -0.5 - row * 0.39, 0.43, 0.3, 0.3, 0.14, lit);
    }
}
function umbrella(k, x, y, u) {
  const r = Math.max(0.1, glide(step(u, 0.55, 0.82)));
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
  title: '빗속에서 쓴 문자',
  sound: 'type',
  question:
    '비가 내려서 친구에게 우산을 챙기라고 알려 주고 싶어요. 휴대폰에 ‘오늘 비가’까지 쓰자 키보드 속 AI가 다음에 올 말을 고르기 시작했어요. ‘연습 전’과 ‘연습 후’를 눌러 어떤 말의 기둥이 더 높이 올라가는지 보세요.',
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
    // Before revealing either prop, let the reader see the same pair
    // of words compete. Heights are illustrative preferences, not logits.
    const grow = glide(step(u, 0.06, 0.53));
    k.text('후보 점수 예시', -0.29, 1.8, 0, 0.41, ice, 2.62);
    for (const j of [0, 1]) {
      const x = -0.9 + j * 1.28,
        c = j ? aqua : gold;
      const h = 0.06 + 0.72 * grow + (i === j ? 1.05 : 0) * glide(step(u, 0.31, 0.6));
      k.mesh('disk', navy, x, -0.65, 0, 0.47, 0.18, 0.47);
      k.mesh('disk', c, x, -0.56 + h / 2, 0, 0.37, h, 0.37);
      k.ring(c, x, -0.56 + h, 0, 0.38, true, pi / 2);
      if (i === j && u > 0.53) k.glow(c, x, -0.56 + h, 0.4, 1.48);
      k.text(j ? '와서' : '사과', x, -0.97, 0, 0.42, c, 1.17);
    }
    for (const j of range(45)) {
      const x = 1.15 + ((j * 1.77) % 4.24),
        y = 2.65 - ((j * 0.782 + u * 8.5) % 5.34);
      if (i && Math.abs(x - 3.12) < 1.72 * glide(step(u, 0.55, 0.82)) && y < 0.95) continue;
      k.rod('#6aaad1', x, y, -0.94, x - 0.07, y - 0.22, -0.94, 0.014, true);
    }
    if (u < 0.53) {
      k.text('무슨 말이 올까?', 3.15, 0.22, 0, 0.56, ice, 3.69);
    } else if (i) {
      umbrella(k, 3.12, 0.09 - 2.45 * (1 - glide(step(u, 0.53, 0.71))), u);
      // Raindrops leave the rim and accelerate towards the ground.
      for (const side of [-1, 1])
        for (const j of range(3)) {
          const t = step(u, 0.78 + j * 0.04, 0.96 + j * 0.04);
          if (t > 0 && t < 1)
            k.ball(blue, 3.12 + side * (1.6 + 0.28 * t), -0.06 + 0.13 * t - 2.24 * t * t, 0.22, 0.07, true);
        }
    } else {
      const fall = step(u, 0.53, 0.687),
        bounce = step(u, 0.687, 1);
      const y = -1.1 + 4.9 * (1 - fall * fall) + 0.52 * Math.abs(Math.sin(2 * pi * bounce)) * (1 - bounce);
      k.rod('#7f512e', 3, y, 0, 3.21, y + 1.37, 0, 0.084);
      k.mesh('orb', '#89dd65', 3.55, y + 1.4, 0, 0.58, 0.19, 0.29, false, 0, 0, 0.46);
      for (const side of [-1, 1])
        k.mesh('orb', '#ff4639', 3 + side * 0.34, y, 0, 0.91, 1.01, 0.89, false, 0, 0, side * -0.16);
      k.mesh('orb', '#ffe4c7', 2.48, y + 0.45, 0.8, 0.072, 0.21, 0.08, true, 0, 0, -0.48);
    }
    k.text(i ? '연습 후' : '연습 전', 3, 1.76, 0, 0.49, i ? aqua : gold);
    k.text(
      u < 0.6 ? '오늘 비가 ___' : i ? '오늘 비가 와서' : '오늘 비가 사과',
      0,
      -1.76,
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
  title: '쿠폰 문자 한 통의 두 가지 용도',
  sound: 'stamp',
  question:
    '가게에서 “오늘 안에 신청하면 무료 쿠폰!”이라는 문자를 보냈어요. 손님은 원치 않는 광고를 걸러 내고 싶고, 가게 주인은 같은 내용을 더 공손하게 쓰고 싶어요. 두 사람이 AI에 맡긴 일을 하나씩 골라 보세요.',
  choices: [
    {
      label: '광고 가려내기',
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
    const p = glide(step(u, 0.05, 0.55));
    k.text('오늘 안에 신청하면 무료 쿠폰!', -2.75, 1.63, 0, 0.47, paper, 4.56);
    // One envelope, from the sender to the rollers and into the chosen machine.
    const insert = glide(step(u, 0.48, 0.61));
    const scale = 1.06 - 0.53 * glide(step(u, 0.06, 0.32));
    if (insert < 1)
      envelope(
        k,
        -3.12 + p * (i ? 5.22 : 4.21),
        0.12 - 0.77 * glide(step(u, 0.08, 0.33)) + 0.77 * glide(step(u, 0.36, 0.54)),
        1.13 - 1.55 * insert,
        scale * (1 - insert),
      );
    for (const j of range(17)) {
      const x = -4.69 + j * 0.55;
      k.mesh('disk', steel, x, -1.35, 0, 0.25, 1.38, 0.25, false, pi / 2, 0, 0);
      k.ring(j % 3 ? navy : aqua, x, -1.35, 0.7, 0.205, j % 3 === 0);
      const angle = j - 0.25 - p * 8 * pi;
      k.rod(
        ice,
        x,
        -1.35,
        0.72,
        x + 0.17 * Math.cos(angle),
        -1.35 + 0.17 * Math.sin(angle),
        0.72,
        0.023,
        true,
      );
    }
    k.box(navy, -0.27, -1.72, 0, 9.78, 0.27, 1.67);
    if (i) {
      k.box(steel, 2.1, -0.64, 0, 4.43, 0.91, 1.53);
      const h = 0.2 + 2.39 * glide(step(u, 0.52, 0.91));
      k.box(paper, 2.1, h / 2 - 0.48, 0.12, 4.1, h, 0.09);
      for (const j of range(3))
        if (u > 0.625 + j * 0.115)
          k.text(
            ['오늘 안에 신청하시면', '무료 쿠폰을', '드립니다.'][j],
            2.1,
            h - 0.98 - j * 0.69,
            0.21,
            0.48,
            ice,
            3.82,
          );
      k.rod('#192942', -0.07, -0.2, 0.58, 4.3, -0.2, 0.58, 0.14);
      for (let j = 0; j < 3; j++)
        k.ball(u > 0.625 + j * 0.115 ? aqua : navy, 0.45 + j * 0.27, -0.66, 0.77, 0.08, true);
    } else {
      const y = 1.26 - 1.2 * glide(step(u, 0.45, 0.65)) + 1.2 * glide(step(u, 0.69, 0.89));
      k.mesh('disk', red, 1.09, y, 0, 0.71, 0.26, 0.71);
      k.rod(gold, 1.09, y, 0, 1.09, y + 0.6, 0, 0.19);
      k.ball('#cf5540', 1.09, y + 0.63, 0, 0.35);
      for (const j of range(2)) {
        const x = 1.09 + 2.56 * j;
        k.box(j ? steel : '#914239', x, -0.54, 0, 2.35, 0.98, 1.79);
        k.text(j ? '정상' : '스팸', x, -0.51, 1, 0.56);
      }
      if (u > 0.65) {
        const pulse = step(u, 0.65, 0.86);
        if (pulse < 1) k.ring(gold, 1.09, 0.06, 0.08, 0.3 + 1.22 * pulse, true, pi / 2);
        k.ring(red, 1.09, -0.49, 1.05, 0.77, true);
        k.glow(red, 1.09, -0.49, 1.05, 2.57);
      }
    }
  },
};
const deadline = {
  title: '여름 캠프 신청을 놓칠 뻔한 날',
  sound: 'page',
  question:
    '지우는 여름 캠프에 꼭 가고 싶어요. 열 쪽이나 되는 안내문에서 신청 마지막 날을 찾으려고 AI에게 도움을 청했어요. ‘안내문 보내기’를 누르면 AI의 답이 오른쪽 달력에 떠요. ‘첫 장 꺼내기’를 눌러 두 날짜를 맞춰 보세요.',
  choices: [
    {
      label: '안내문 보내기',
      result:
        '열 쪽이 다 도착하자 AI가 “7월 12일까지야”라고 답했어요. 지우가 달력에 표시하기 전에 ‘첫 장 꺼내기’를 눌러 안내문에 적힌 날짜를 찾아봐요.',
    },
    {
      label: '첫 장 꺼내기',
      result:
        '캠프 안내문에는 7월 10일까지라고 쓰여 있어요. AI가 말한 12일까지 기다렸다면 신청을 놓쳤겠어요. AI가 글을 다 받아도 날짜를 잘못 짚을 수 있어요.',
    },
  ],
  draw(k, i, u) {
    const t = glide(step(u, 0.45, 0.73));
    const sent = Math.floor(step(u, 0, 0.32) * 10);
    for (let j = 9; j >= 0; j--) {
      const active = i && j === 0;
      const x = -3.42 + 0.132 * j + (active ? t * 2.68 : 0),
        y = -0.26 + 0.09 * j + (active ? 0.22 * t : 0),
        z = -0.12 * j + (active ? t * 0.87 : 0);
      k.box(active && t > 0.2 ? paper : '#80c6dd', x, y, z, 2.84, 3.19, 0.07);
      for (let n = 0; n < 5; n++)
        k.box('#356684', x - 0.1, y + 0.74 - n * 0.4, z + 0.047, 2.1 - (n % 2) * 0.5, 0.087, 0.02);
      if (!j) k.text(i && t > 0.5 ? '7월 10일' : '캠프 신청', x, y + 0.83, z + 0.14, 0.55, aqua);
    }
    k.text('전송 ' + sent + ' / 10쪽', -3.22, 1.91, 0.32, 0.44, aqua);
    for (const j of range(10)) {
      const progress = glide(step(u, 0.022 * j, 0.12 + 0.022 * j));
      if (progress > 0 && progress < 1) {
        const x = -1.43 + 3.05 * progress,
          y = 0.4 + 0.64 * Math.sin(progress * pi);
        k.box(paper, x, y, 0.15, 0.48, 0.67, 0.07);
        for (const dy of [-0.13, 0, 0.13]) k.box(steel, x, y + dy, 0.2, 0.35, 0.048, 0.03);
      }
    }
    const x = 3.25;
    k.box(ice, x, 0, 0, 3.13, 2.97, 0.21);
    k.box('#c13952', x, 1.09, 0.13, 3.15, 0.78, 0.12);
    for (const j of range(5)) k.ring(steel, x - 1.11 + j * 0.56, 1.48, 0.26, 0.17, false, 0, 0.88);
    k.text('AI의 답', x, 1.03, 0.21, 0.48);
    const reply = glide(step(u, i ? 0.22 : 0.31, i ? 0.33 : 0.57));
    k.text(reply > 0.8 ? '7월 12일' : '?', x, -0.23, 0.24, 0.72, gold);
    if (reply > 0 && reply < 1) k.glow(gold, x, -0.21, 0.25, 4.5 * Math.sin(pi * reply));
    if (i && u > 0.78) {
      for (const side of [-1, 1])
        k.rod(red, x - 0.99, -0.22 + side * 0.65, 0.26, x + 0.99, -0.22 - side * 0.65, 0.26, 0.078, true);
      k.text('이틀 차이', x, -1.04, 0.45, 0.42, red);
    } else if (!i || u < 0.45) {
      const s = 1.41 - 2.9 * step(u, 0, 0.32);
      if (!i && u > 0.68) {
        const a = glide(step(u, 0.68, 0.94));
        k.ring(gold, 0, -0.18, 0.2, 0.74 * a, true);
        k.text('?', 0, -0.18, 0.35, 0.88, gold);
      }
      k.box(aqua, -2.92, s, 0.12, 3.97, 0.054, 0.12, true);
      k.glow(aqua, -2.82, s, 0.18, 1.85, 0.66);
    }
  },
};
export const intro = { 1: keyboard, 2: coupon, 3: deadline };
