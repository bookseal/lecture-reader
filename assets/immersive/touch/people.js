import { object, actor, mint, gold, blue, ink, oat, ease, wood } from '../plays/objects.js';
import { equipment } from '../plays/physics.js';
import { set } from '../plays/theatre.js';
import { scenes } from './scenarios.js';
import { station } from './stations.js';

export function people(v) {
  const { cast, intro, place = 'studio' } = v.play;
  const prop = v.episode === 9 ? equipment : object;
  if (!v.pair || v.el.dataset.kind === 'definition') {
    return {
      puzzle: true,
      title: v.pair ? '빠진 단서 두 개를 찾아요' : '사건을 순서대로 놓아요',
      hint: intro,
      cast,
      place,
      prop,
      lines: v.el.storyCopy,
      partial: !!v.pair,
    };
  }
  const specific = station(v) || workshop(v);
  if (specific) return specific;
  const [indices, left, a, right, b] = scenes[v.episode][v.ordinal - 1];
  const labels = [left, right];
  return {
    title: '선택을 바꿔 두 장면을 비교해요',
    hint: intro,
    label: '내 선택',
    action: '이렇게 해 보기',
    steps: 1,
    initial: 0,
    anchor: (x) => [5.8 * x - 2.9, -1.63],
    presets: [
      [0, left],
      [1, right],
    ],
    value: (x) => labels[x],
    result: (x) => (x ? b : a),
    draw(k, x, t) {
      set(k, place, t);
      const sign = x ? 1 : -1,
        lift = ease(2 * t),
        fly = ease(1.8 * t - 0.35);
      actor(k, -sign * 0.59, 0.02, 0, 2.31, sign, fly, 0, blue);
      k.box(wood, 0, -1.25, 0, 10.7, 0.34, 2.1);
      for (const i of [0, 1]) {
        const active = x === i,
          s = i ? 1 : -1,
          c = active ? mint : blue;
        const go = active ? fly : 0;
        k.mesh('disk', ink, s * 3.13, -0.95, 0, 1.28, 0.26, 0.97);
        k.mesh('disk', c, s * 3.13, -0.81, 0, 1.21, 0.065, 0.96, true);
        k.text(labels[i], s * 2.82, 1.65, 0.3, 0.43, active ? mint : oat, 4.55);
        if (active) {
          k.glow(gold, s * (3.13 - go * 2.32), 0.25, -0.63, 3.5, 0.33);
          for (let j = 0; j < 5; j++) k.ball(gold, s * (1.92 + j * 0.42), -1.2, 1.09, 0.079, j / 5 <= lift);
        }
        prop(
          k,
          cast[indices[i]],
          s * (3.13 - go * 2.32),
          0.02 + go * 0.31 + Math.sin(go * Math.PI) * 0.67,
          0.56 * go,
          1.49 + 0.39 * go,
          t,
          0.14 * s * Math.sin(go * Math.PI),
        );
      }
      k.box(ink, 0, -1.72, 0.14, 7.06, 0.57, 0.6);
      k.box(gold, 0, -1.63, 0.48, 5.8, 0.047, 0.07, true);
      k.box(mint, sign * 2.9, -1.63, 0.58, 0.76, 0.34, 0.22, true);
    },
  };
}

function workshop(v) {
  const id = v.episode * 100 + v.ordinal;
  if (![908, 914, 918].includes(id)) return;
  const base = { hint: v.play.intro, initial: 0, action: '움직여 보기' };
  if (id === 908)
    return {
      ...base,
      title: '투명한 수도관',
      label: '벽 두께',
      steps: 8,
      value: (x) => 1 + x * 8 + ' mm',
      presets: [
        [0, '얇게'],
        [1, '두껍게'],
      ],
      result: (x) => '바깥 지름은 20 mm예요. 양쪽 벽을 빼면 물이 지나는 폭은 ' + (18 - x * 16) + ' mm예요.',
      draw(k, x, t) {
        set(k, 'studio', t);
        const r = (0.9 - 0.8 * x) * 1.52;
        k.mesh('disk', blue, -2.73, 0.5, -0.2, 1.52, 0.54, 1.52, false, Math.PI / 2);
        k.mesh('disk', ink, -2.73, 0.5, 0.1, r, 0.26, r, false, Math.PI / 2);
        k.text('안쪽 ' + (18 - 16 * x) + ' mm', -2.7, 0.5, 0.35, 0.41, mint);
        for (const s of [-1, 1]) k.box(blue, 2.23, 0.5 + (s * (1.52 + r)) / 2, 0, 5, 1.52 - r, 0.7);
        for (let i = 0; i < 28; i++)
          k.ball(
            mint,
            0.03 + 4.35 * ((i / 28 + t * 0.92) % 1),
            0.5 + 0.82 * r * Math.sin(i * 4.75),
            0.03,
            0.062,
            true,
          );
      },
    };
  if (id === 914)
    return {
      ...base,
      title: '상자 열두 개를 나눠 실어요',
      label: '트럭 수',
      steps: 3,
      value: (x) => 1 + 3 * x + '대',
      presets: [
        [0, '한 대'],
        [2 / 3, '세 대'],
        [1, '네 대'],
      ],
      result: (x) =>
        '한 대에 ' +
        12 / (1 + 3 * x) +
        '개씩, ' +
        (1 + 3 * x) +
        '대에 실었어요. 상자가 모두 열두 개인지 세어 봐요.',
      draw(k, x, t) {
        set(k, 'street', t);
        const count = 1 + 3 * x;
        for (let i = 0; i < count; i++) {
          const a = 10 * ((i + 0.5) / count - 0.5),
            h = 12 / count;
          k.box(blue, a, -0.72, 0, 2.02, 0.3, 0.94);
          k.box(mint, a + 0.79, -0.27, 0, 0.51, 0.75, 0.81);
          k.box(ink, a + 0.79, -0.16, 0.426, 0.36, 0.35, 0.1);
          for (const s of [-1, 1]) k.ball(ink, a + s * 0.64, -1, 0, 0.24);
          for (let j = 0; j < h; j++)
            object(
              k,
              'box',
              a - 0.78 + (j % 3) * 0.49,
              -0.34 + Math.floor(j / 3) * 0.49 + 3.48 * (1 - ease(2.1 * t - (i * h + j) * 0.096)),
              0,
              0.49,
              t,
            );
          k.text(h + '개', a, 1.86, 0, 0.38, gold);
        }
      },
    };
  return {
    ...base,
    title: '산책 시간을 쌓아요',
    label: '걸은 날',
    steps: 4,
    value: (x) => 1 + 4 * x + '일',
    presets: [
      [0, '월요일까지'],
      [0.5, '수요일까지'],
      [1, '금요일까지'],
    ],
    result: (x) => '하루 십 분씩 ' + (1 + 4 * x) + '일을 걸어 모두 ' + (10 + 40 * x) + '분이에요.',
    draw(k, x, t) {
      set(k, 'garden', t);
      const run = (4 * x + 1) * ease(t);
      for (let j = 0; j < 5; j++) {
        const a = 1.8 * (j - 2);
        k.box(run >= j + 1 ? mint : ink, a, -0.81, 0, 1.71, 0.15, 1);
        k.text('월화수목금'[j], a, -1.17, 0, 0.38, oat);
        if (run >= j + 1) k.text('+10분', a, 1.65, 0, 0.39, gold);
      }
      actor(k, -4.5 + 1.8 * run, 0.11, 0, 1.85, 1, 0.35, 0.5, blue, Math.sin(7 * Math.PI * run));
    },
  };
}
