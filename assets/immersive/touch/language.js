import { context } from './langContext.js';
import { train } from './langTrain.js';
import { build } from './langBuild.js';
import { set14 } from '../set14.js';
import {
  object,
  mint,
  rose,
  gold,
  oat,
  blue,
  ink,
  indigo,
  teal,
  ease,
  each,
  instrument,
  plaque,
} from './langKit.js';

function phone() {
  const practice = [0, 1, 2, 3, 4, 5].map((n) => {
    const points = [6 - n, 2 + 2 * n];
    const text = points[0] > points[1] ? '사과' : '와서';
    return [
      n + '번',
      '‘오늘 비가 ' +
        text +
        '’가 됐어요. ' +
        (n < 2
          ? '과일 이름이 엉뚱하게 끼어들었어요. 비 오는 날의 예문을 더 넣어 보세요.'
          : '비가 와서 우산을 챙긴다는 뜻이 잘 이어져요. 예문에 따라 후보 점수가 바뀌는 모습을 단순하게 그렸어요.'),
      points,
      text,
    ];
  });
  return instrument(
    '빗속에서 쓰는 문자',
    '비 오는 날 예문',
    '친구에게 우산을 챙기라고 쓰는 중이에요. 휴대폰에 예문을 더 넣어 ‘오늘 비가’ 뒤의 추천을 바꿔 봐요.',
    '다음 말 찍기',
    practice,
    (k, i, t, [, , scores, pick]) => {
      set14(k, 1, 0, t);
      k.box(blue, -3.18, 0.427, 0, 2.75, 3.12, 0.38);
      k.box(ink, -3.18, 0.427, 0.216, 2.55, 2.891, 0.14);
      k.text('오늘 비가', -3.18, 1.356, 0.31, 0.53, oat, 2.35);
      k.text(t < 0.6 ? '…' : pick, -3.18, 0.539, 0.38, 0.68, i >= 2 ? mint : gold);
      each(10, (j) =>
        k.box(
          i >= 2 && j === 7 ? mint : blue,
          -4.05 + (j % 5) * 0.43,
          -0.222 - 0.392 * Math.floor(j / 5),
          0.344,
          0.35,
          0.31,
          0.15,
        ),
      );
      scores.forEach((n, j) => {
        const x = 0.4 + j * 2.88;
        each(n, (l) =>
          k.box(
            j ? mint : gold,
            x,
            -0.411 + 0.159 * l + 0.54 * (1 - ease(1.9 * t - l * 0.07)),
            0,
            1.78,
            0.132,
            0.66,
          ),
        );
        k.text((j ? '와서' : '사과') + '  ' + n + '점', x, -0.851, 0.26, 0.471, oat, 2.63);
        object(k, j ? 'umbrella' : 'apple', x, -0.007 + n * 0.159, 0.31, 0.761, t);
      });
    },
  );
}
function coupons() {
  return instrument(
    '가게의 문자 인쇄기',
    '출력 장치',
    '가게에서 보낸 쿠폰 문자예요. 손님은 광고인지 알고 싶고, 사장님은 말을 다듬고 싶어요. 인쇄기의 출구를 옮겨 보세요.',
    '문자 보내기',
    [
      ['광고 분류', '광고함에 쏙 들어갔어요. 분류기는 미리 정한 이름 중 하나를 골라 줘요.'],
      [
        '존댓말로 고치기',
        '‘신청하면’이 ‘신청하시면’으로 바뀌었어요. 이번에는 같은 뜻의 새 문장을 한 조각씩 써 줘요.',
      ],
    ],
    (k, i, t) => {
      set14(k, 2, i, t);
      const s = i ? 1 : -1,
        a = ease(1.61 * t);
      k.text('오늘 안에 신청하면 무료 쿠폰!', 0, 1.786, 0.37, 0.513, oat);
      for (const d of [-1, 1]) {
        k.box(d === s ? teal : indigo, 2.41 * d, -0.175, 0, 4.22, 1.72, 0.643);
        k.box(ink, 2.41 * d, 0.366, 0.328, 3.57, 0.169, 0.093);
        k.rod(d === s ? gold : blue, 0, 1.327, 0, 2.41 * d, 0.382, 0, 0.059);
        if (d !== s || a < 0.85) k.text(d === 1 ? '글쓰기' : '분류', 2.41 * d, -0.296, 0.573, 0.54, oat);
      }
      object(k, 'envelope', 2.41 * s * a, 1.317 - 0.922 * a, 0.477, 0.94, t);
      if (a >= 0.85 && !i) plaque(k, '광고', -2.41, -0.438, 2.05, 0.723, rose, 0.46);
      if (a >= 0.85 && i) {
        const parts = ['오늘', '안에', '신청하시면', '무료', '쿠폰을', '드립니다.'],
          n = Math.ceil((t - 0.4) * 10);
        k.box(oat, 2.41, -0.337, 0.42, 4.03, 1.341, 0.098);
        for (let j = 0; j < 2; j++)
          k.text(
            parts.slice(j * 3, Math.min(n, j * 3 + 3)).join(' '),
            2.41,
            -0.016 - 0.594 * j,
            0.621,
            0.43,
            mint,
            3.93,
          );
      }
    },
  );
}
function camp() {
  const pages = [
    '신청 마감',
    '캠프 장소',
    '떠나는 날',
    '모이는 곳',
    '준비물',
    '첫날 활동',
    '둘째 날',
    '저녁 모임',
    '마지막 날',
    '돌아올 때',
  ];
  const details = [
    '7월 10일',
    '솔숲 야영장',
    '7월 20일',
    '학교 정문',
    '모자와 물병',
    '텐트 치기',
    '숲속 탐험',
    '별자리 관찰',
    '캠프 편지',
    '학교 정문',
  ];
  const selection = pages.map((topic, i) => [
    i + 1 + '쪽',
    i
      ? '이 쪽에는 ‘' +
        topic +
        '’ 이야기가 있어요. 신청 마감은 아직 확인하지 못했어요. 다른 쪽도 꺼내 보세요.'
      : '첫 장에는 7월 10일이라고 적혀 있어요. AI가 말한 12일까지 기다리면 이틀 늦어요. 지우는 원문을 보고 제때 신청했어요.',
  ]);
  return instrument(
    '캠프 신청서를 찾아라',
    '꺼낸 안내문',
    '지우가 여름 캠프에 가고 싶어요. AI는 열 쪽을 읽고 7월 12일까지 신청하래요. 안내문 더미에서 마감일이 적힌 장을 꺼내 대조해 봐요.',
    '원문과 맞춰 보기',
    selection,
    (k, i, t) => {
      set14(k, 3, i === 0, t);
      const f = ease(t * 1.34),
        x = -3.38 + 2.98 * f,
        y = 0.227 + Math.sin(f * Math.PI) * 0.403;
      each(10, (j) => {
        if (i === j) return;
        const offset = (j - 4.5) * 0.067;
        k.box(
          j % 2 ? '#5385a3' : '#79afbe',
          -3.43 + offset,
          0.322 + offset,
          -0.072 - 0.056 * j,
          2.03,
          2.36,
          0.043,
        );
      });
      k.text('안내문 10쪽', -3.51, 0.48, 0.111, 0.461, oat, 2.1);
      k.box(oat, x, y, 0.35, 2.536, 2.722, 0.099);
      k.box(teal, x, y + 1.056, 0.422, 2.401, 0.46, 0.035);
      k.text(i + 1 + '쪽', x, y + 1.06, 0.457, 0.385, oat);
      k.text(pages[i], x, y + 0.388, 0.465, 0.471, oat, 2.38);
      k.text(details[i], x, y - 0.243, 0.479, 0.59, i === 0 ? mint : oat, 2.37);
      each(3, (j) => k.box('#967842', x, y - 0.749 - j * 0.132, 0.439, 1.959 - 0.143 * j, 0.043, 0.016));
      k.box(oat, 3.197, 0.314, -0.39, 2.484, 2.281, 0.279);
      k.box(rose, 3.197, 1.117, -0.214, 2.54, 0.681, 0.158);
      each(4, (j) => k.ring(ink, 2.331 + j * 0.562, 1.412, -0.111, 0.145));
      k.text('AI의 답', 3.197, 1.093, 0, 0.478, oat);
      k.text('7월 12일', 3.197, 0.169, 0, 0.662, gold, 2.326);
      if (i === 0 && t > 0.63) {
        for (const s of [-1, 1])
          k.rod(rose, 2.362, 0.149 + s * 0.547, 0.136, 4.054, 0.149 - s * 0.547, 0.136, 0.081, true);
        k.text('이틀 늦어요', 3.197, -0.576, 0.392, 0.359, rose, 2.231);
      }
      const slot = -3.45 + (i * 6.9) / 9;
      k.rod(gold, slot, -1.54, 0, x, y - 1.341, 0.339, 0.026, true);
    },
    5,
    [0, 4, 9],
  );
}
export function language(v) {
  if (v.episode === 2) return context(v);
  if (v.episode === 12) return train(v.chapter);
  if (v.episode === 14) {
    if (v.chapter === 1) return phone();
    if (v.chapter === 2) return coupons();
    if (v.chapter === 3) return camp();
    return build(v.chapter);
  }
}
