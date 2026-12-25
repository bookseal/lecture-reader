// Four moments can share two or three settings. The middle pages separate
// what the reader sends, sees, or measures from the question it leaves open.
import { prop } from './props.js';

const paper = '#fff4d6',
  orange = '#ffba55',
  blue = '#6bbcff',
  mint = '#61f3ce',
  red = '#ff7865',
  ink = '#17395c';
const range = (n) => Array.from({ length: n }, (_, i) => i);

function friend(k, x, c, arm = 0) {
  k.ball(orange, x, 0.32, 0, 0.45);
  for (const d of [-1, 1]) {
    k.ball(ink, x + d * 0.14, 0.38, 0.435, 0.046);
    k.rod(ink, x + d * 0.15, -0.75, 0, x + d * 0.23, -1.36, 0, 0.113);
    k.rod(c, x + d * 0.3, -0.27, 0, x + d * 0.63, -0.77 + arm, 0, 0.116);
    k.ball(orange, x + d * 0.63, -0.77 + arm, 0, 0.145);
  }
  k.mesh('orb', c, x, -0.48, 0, 0.45, 0.58, 0.31);
}

function conversation(k, p, request) {
  const quotes = request
    ? ['내일 발표라서 떨려.', '오늘 10분만 들어 줄래?', '오늘 10분만 들어 줄래?', '들어 줄 거지? 8시에 보자.']
    : [
        '준비가 부족했겠네.',
        '다음엔 모의 면접부터 해 봐.',
        '다음엔 모의 면접부터 해 봐.',
        '어떤 순간이 제일 힘들었어?',
      ];
  friend(k, -3.6, mint, p === 1 ? 0.8 : 0);
  friend(k, 3.6, blue, p === 2 ? 0.65 : 0);
  k.text(quotes[p], 0, 1.52, 0.4, 0.52);
  if (p === 0) prop(k, request ? 'envelope' : 'file', -0.65, 0, 0, 2.6, -0.13);
  if (p === 1) {
    prop(k, request ? 'clock' : 'notebook', -1.15, 0, 0, 2.2, 0);
    for (const r of range(3)) k.ball(mint, 0.45 + r * 0.53, 0.16, 0.2, 0.09, true);
  }
  if (p === 2) {
    for (const d of [-1, 1]) {
      k.rod(blue, 1.6, 0, 0, -0.85, d * 0.67, 0, 0.054);
      k.ball(mint, -0.85, d * 0.67, 0, 0.21);
    }
    k.text(request ? '지금은 어려워' : '들어 줘', -1.7, 0.67, 0.48, 0.39);
    k.text(request ? '좋아' : '도와줘', -1.7, -0.67, 0.48, 0.39);
    k.text('?', 1.6, 0, 0.1, 0.85, orange);
  }
  if (p === 3) {
    if (request) {
      k.ring(mint, 0, 0, 0, 0.92, true);
      for (const i of range(12)) {
        const a = (i * Math.PI) / 6;
        k.ball(paper, 0.77 * Math.cos(a), 0.77 * Math.sin(a), 0, 0.034, true);
      }
      k.rod(orange, 0, 0, 0.1, 0, 0.71, 0.1, 0.053);
      k.rod(red, 0, 0, 0.1, -0.43, -0.25, 0.1, 0.069);
      k.text('8시', 0, -1.4, 0.3, 0.48);
      k.rod(red, 1.02, 0.5, 0.2, 1.96, -0.5, 0.2, 0.1, true);
      k.rod(red, 1.02, -0.5, 0.2, 1.96, 0.5, 0.2, 0.1, true);
    } else {
      prop(k, 'envelope', 1.22, 0.4, 0, 2.15, 0.2);
      k.text('그때 나는…', 0.32, -0.93, 0.35, 0.48, mint);
    }
  }
}

function repair(k, p) {
  const x = p === 0 ? 1.7 : 0;
  if (!p) prop(k, 'envelope', -2.33, 0.1, 0, 3.6, 0.18);
  if (p === 2 || p === 3) {
    friend(k, -3.7, mint, 0.75);
    friend(k, 3.7, blue, 0.75);
  }
  k.box(ink, x, -1.28, 0, 2.48, 0.17, 0.9);
  k.rod(orange, x, -1.14, 0, x, 0.3, 0, 0.097);
  k.mesh('disk', p === 3 ? mint : blue, x, 0.61, 0, 0.82, 0.58, 0.82);
  k.ball(p === 3 ? orange : ink, x, 0.21, 0.54, 0.36, true);
  if (p === 3) k.glow(orange, 0, 0.19, 0.55, 4, 0.9);
  if (p === 1 || p === 2) {
    const tip = p === 1 ? -1.13 : -0.34;
    k.rod(paper, tip, 0.32, 0.66, tip - 1.5, -0.43, 0.66, 0.083);
    k.rod(red, tip - 1.4, -0.38, 0.66, tip - 2.4, -0.88, 0.66, 0.23);
    k.ball(red, tip - 2.4, -0.88, 0.66, 0.23);
    if (p === 2) k.glow(mint, tip, 0.32, 0.73, 0.92);
  }
  k.text(
    [
      '토요일에 수리 모임을 엽니다.',
      '고장 난 물건을 함께 고칩니다.',
      '함께 고쳐요',
      '쓸 만한 물건을 오래 쓰고 싶습니다.',
    ][p],
    0,
    1.72,
    0.4,
    0.47,
  );
}

function recording(k, p) {
  prop(k, 'monitor', 0.8, 0.07, 0, 4.28, 0);
  if (!p) prop(k, 'ticket', -2.8, 0.28, 0, 2.8, 0.18);
  if (p === 1 || p === 2) prop(k, 'camera', -2.92, 0.13, 0, 2.85, -0.1);
  if (p === 2) k.glow(paper, -2.91, 0.22, 0.59, 3, 0.95);
  if (p === 2) k.text('언제 쓰지?', 0.76, 0.18, 0.93, 0.58, orange);
  if (p === 3) {
    k.box(blue, -2.65, 0.04, 0.3, 1.13, 2, 0.24);
    k.box(ink, -2.65, 0.1, 0.45, 0.92, 1.56, 0.06);
    k.ring(mint, -2.65, 0.14, 0.51, 0.27, true);
    k.rod(paper, -0.47, -0.42, 1, 2.1, -0.42, 1, 0.054);
    k.ball(orange, 1.27, -0.42, 1, 0.146);
    k.text('▶ 이어 보기', 0.78, 0.36, 1, 0.42, mint);
  }
  k.text(
    [
      '오늘부터 판매합니다.',
      '이웃이 녹화기를 샀습니다.',
      '구매 사진 한 장',
      '전화를 받고 방송을 이어 봤습니다.',
    ][p],
    0,
    1.65,
    0.6,
    0.49,
  );
}

function hands(k, p) {
  for (const r of range(14)) k.ball(paper, -4.24 + (r % 7) * 0.64, 0.8 + (r % 3) * 0.38, 0, 0.073, true);
  k.rod(orange, 2.4, 1.71, 0, 2.4, 1.05, 0, 0.08);
  for (const d of [-1, 0, 1]) k.rod(orange, 2.4, 1.05, 0, 2.4 + d * 0.51, 0.68, 0, 0.068);
  if (p > 0) {
    k.rod(orange, -2.94, 0.31, 0, -2.44, -0.94, 0, 0.086);
    k.box(blue, -2.4, -1.05, 0, 1.04, 0.67, 0.27, false, 0, 0, 0.35);
  }
  if (p >= 2) {
    k.ball(paper, 2.42, -0.88, 0, 0.61);
    k.ball(paper, 1.98, -0.4, 0.29, 0.36);
    k.ball(red, 1.98, -0.055, 0.25, 0.13);
    k.ball(ink, 1.9, -0.35, 0.65, 0.062);
    k.rod(orange, 1.69, -0.46, 0.44, 1.39, -0.51, 0.44, 0.13, false, true);
  }
  if (p > 0) {
    const x = p === 1 ? -2.4 : 2.42;
    k.ring(mint, x, -0.71, 0.66, 1.04, true);
    k.text(p === 1 ? '왼손 → 삽' : '오른손 → 닭', 0, 0.35, 0.58, 0.45, mint);
  }
  if (p === 3) k.ring(orange, -2.4, -0.71, 0.66, 1.04, true);
  if (p === 3) k.text('“닭장을 치우려고”', 0, -1.63, 0.8, 0.43, orange);
}

function weather(k, p, silent) {
  friend(k, 1.23, blue, 0.66);
  if (p === 0) friend(k, -1.13, mint, 0.66);
  const x = p === 0 ? 0 : p === 1 ? 1.23 : 0.35;
  k.rod(paper, x, -0.31, 0.22, x, 1.64, 0.22, 0.048);
  const radius = p === 1 ? 1.62 : 0.23;
  for (const j of range(14)) {
    const a = (j * Math.PI) / 7;
    k.rod(
      j % 2 ? orange : red,
      x,
      1.74,
      0.22,
      x + radius * Math.cos(a),
      1.11,
      0.22 + radius * Math.sin(a),
      radius * 0.16,
    );
  }
  if (p < 2) {
    for (const j of range(32)) {
      const xx = -4.5 + ((j * 17) % 32) * 0.29,
        y = 1.89 - ((j * 13) % 33) * 0.092;
      k.rod(blue, xx, y, -0.66, xx - 0.11, y - 0.26, -0.66, 0.028, true);
    }
  } else {
    k.ball(orange, -3.55, 1, 0, 0.52, true);
    k.glow(orange, -3.55, 1, 0, 2.72);
  }
  k.box(ink, 3.81, 0, 0, 1.36, 2.39, 0.25);
  k.box(silent ? '#294664' : mint, 3.81, 0, 0.14, 1.18, 2, 0.1);
  if (!silent) prop(k, 'envelope', 3.81, 0.19, 0.24, 1.26, 0);
  k.text(silent ? '연락 없음' : '고마워!', 3.81, -0.68, 0.54, 0.33);
  if (p === 3) friend(k, -1.62, mint, 0.24);
  if (p === 3) k.text('건넬 때의 마음은?', -1.92, -0.88, 0.49, 0.43, orange);
}

function desk(k, p, rent) {
  if (!p) {
    prop(k, 'book', 0, 0, 0, 4.6, 0);
    k.text(rent ? '수업 언어는?' : '국어 문제 풀이', 0, 1.76, 0.6, 0.48);
    if (!rent) k.ring(red, 1.03, -0.36, 0.57, 0.44, true);
  } else if (rent) {
    if (p === 3) {
      prop(k, 'speaker', -2.72, 0, 0, 2.8, 0);
      for (const j of range(8))
        k.box(mint, -1.31 + j * 0.33, 0, 0.3, 0.14, 1 + 0.79 * Math.sin(j * 3), 0.18, true);
      prop(k, 'notebook', 2.77, 0, 0.23, 3.24, -0.07);
    } else {
      k.box(blue, -1.84, -0.31, 0, 2.7, 1.97, 1.45);
      k.mesh('disk', red, -1.84, 0.86, 0, 1.65, 0.37, 1.34);
      k.box(ink, -1.84, -0.66, 0.77, 0.8, 1.23, 0.17);
      for (const j of range(4)) k.mesh('disk', orange, 0.93, -1.1 + j * 0.32, 0, 0.61, 0.2, 0.61);
      if (p === 2) prop(k, 'speaker', 3.04, 0.22, 0, 2.12, 0);
      if (p === 2) k.text('강의는?', 3.04, 0.31, 0.3, 0.58);
    }
    k.text(['', '첫 달 기숙사비', '생활비만 알아봤어요', '듣고 내 말로 쓰기'][p], 0, 1.78, 0.64, 0.47);
  } else {
    friend(k, -3.32, blue, 0.72);
    friend(k, 3.32, mint, 0.18);
    if (p < 3) {
      prop(k, 'file', 0, 0, 0, 3.85, 0.16);
      if (p === 2) k.ring(orange, 0, 0.13, 0.53, 0.98, true);
      if (p === 2) k.text('말투는?', 0, 0.13, 0.6, 0.61, orange);
    } else {
      k.text('왜 그랬어?', -1.31, 0.67, 0.4, 0.44, blue);
      k.text('내 얘기도 들어!', 1.01, -0.76, 0.4, 0.44, mint);
    }
    k.text(p === 3 ? '직접 쓴 장면' : '주인공과 결말', 0, 1.68, 0.54, 0.5);
  }
}

function parcel(k, p) {
  const x = p === 0 ? 0 : -1.69;
  k.box('#b57941', x, -0.27, 0, 2.7, 2.06, 1.88);
  k.box(orange, x, -0.24, 0.96, 0.46, 2.12, 0.06);
  if (p > 0) {
    k.rod(red, x - 0.52, 0.69, 1, x + 0.21, 0.03, 1, 0.07);
    k.rod(red, x + 0.21, 0.03, 1, x - 0.45, -0.74, 1, 0.07);
    k.ring(mint, 1.57, 0.18, 0.3, 0.75, true);
    k.rod(mint, 2.13, -0.38, 0.3, 2.96, -1.21, 0.3, 0.116);
    if (p === 2) prop(k, 'clock', 1.57, 0.18, 0.15, 1.63, 0);
    if (p === 2) k.text('언제?', 1.58, 0.18, 0.57, 0.43);
    if (p === 3)
      for (const r of range(15)) k.ball(blue, -3.04 + r * 0.19, 1.13 - (r % 4) * 0.44, 1.06, 0.09, true);
  }
  k.text(['반품 1건', '포장 문제', '젖은 상자', '“비 오는 날 상자가 젖었어요.”'][p], 0, 1.71, 0.41, 0.5);
}

function cafe(k, p) {
  k.mesh('disk', paper, 1.94, -0.8, 0, 0.86, 1.23, 0.86);
  k.mesh('disk', '#623e2e', 1.94, -0.17, 0, 0.77, 0.05, 0.77);
  k.ring(paper, 2.86, -0.74, 0, 0.42);
  if (!p) {
    k.box(blue, -1.93, 0, 0, 2.04, 2.74, 0.38);
    for (const j of range(9))
      k.box(ink, -2.48 + (j % 3) * 0.55, 0.21 - Math.floor(j / 3) * 0.55, 0.22, 0.4, 0.37, 0.1);
    k.text('+', -1.93, 0.88, 0.47, 0.46);
  } else if (p < 3) {
    prop(k, 'clock', -1.92, 0, 0, 2.91, p === 2 ? 0.82 : 0);
    if (p === 2) {
      k.mesh('disk', blue, 1.02, 1.13, 0, 0.52, 0.83, 0.52, false, 0, 0, -0.74);
      for (let j = 0; j < 6; j++) k.ball(blue, 1.93, 0.83 - j * 0.17, 0, 0.062, true);
    }
  } else {
    prop(k, 'card', -1.71, 0, 0, 3.68, 0);
    k.text('산미가 강해요?', -1.71, 0.08, 0.59, 0.44, orange);
  }
  k.text(['주문 합산', '드립 타이머', '물 빠지는 모습 관찰', '원두 안내'][p], 0, 1.85, 0.26, 0.41);
}

export function labStory(k, v, u) {
  const p = Math.round(3 * u);
  switch (v.episode) {
    case 3:
      conversation(k, p, +v.figure.dataset.chapter === 3);
      break;
    case 4:
      +v.figure.dataset.chapter === 1 ? repair(k, p) : recording(k, p);
      break;
    case 5:
      hands(k, p);
      break;
    case 6:
      weather(k, p, +v.inputs[1].value === 1);
      break;
    case 7:
      desk(k, p, +v.figure.dataset.chapter === 7);
      break;
    case 8:
      +v.figure.dataset.chapter === 3 ? parcel(k, p) : cafe(k, p);
      break;
    default:
      return false;
  }
  return true;
}
