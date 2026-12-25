// The chosen setting is independent of the motor's playback clock.
// Every detent has a distinct stable state, including with reduced motion.
import { object, mint, rose, gold, oat, blue, ink, ease } from '../plays/objects.js';
export { object, mint, rose, gold, oat, blue, ink, ease };
export const indigo = '#465f94',
  teal = '#237583',
  grape = '#ad88e8';
export const each = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
export const at = (x, n) => Math.min(n - 1, Math.max(0, Math.round(x * (n - 1))));
export const percent = (x) => +(x * 100).toFixed(1) + '%';
export const fmt = (x) => +x.toFixed(2) + '';
export function plaque(k, word, x, y, w = 2, h = 0.81, c = teal, z = 0.16) {
  k.box(c, x, y, z, w, h, 0.28);
  k.box(mint, x, y - h * 0.4, z + 0.149, w * 0.862, 0.026, 0.018, true);
  if (word || word === 0)
    k.text(String(word), x, y + 0.034, z + 0.17, Math.min(0.52, h * 0.74), oat, w * 0.92);
}
export function instrument(title, label, hint, action, states, draw, initial = 0, marks) {
  const n = states.length;
  const anchor = (x) => [-3.45 + (6.9 * at(x, n)) / (n - 1), -1.58];
  const presets = (marks || [...new Set([0, Math.round((n - 1) / 2), n - 1])]).map((i) => [
    i / (n - 1),
    states[i][0],
  ]);
  return {
    title,
    label,
    hint,
    action,
    presets,
    initial: initial / (n - 1),
    steps: n - 1,
    anchor,
    value: (x) => states[at(x, n)][0],
    result: (x) => states[at(x, n)][1],
    draw(k, x, t) {
      const i = at(x, n);
      draw(k, i, t, states[i]);
      const [a, b] = anchor(x);
      k.box(ink, 0, b, 0, 7.64, 0.295, 0.41);
      k.rod(mint, -3.45, b, 0.22, a, b, 0.22, 0.052, true);
      each(n, (j) => k.ball(j > i ? '#45728c' : mint, -3.45 + (6.9 * j) / (n - 1), b, 0.206, 0.086, true));
      k.box(gold, a, b, 0.259, 0.48, 0.465, 0.259);
      k.glow(gold, a, b, 0.284, 0.93, 0.48);
    },
  };
}
export function bars(k, names, nums, t, top = 1, describe = fmt) {
  const w = 8.6 / names.length,
    peak = Math.max(...nums);
  nums.forEach((v, j) => {
    const x = w * (j - (nums.length - 1) / 2);
    const y = 0.095 + ((1.65 * v) / top) * ease((t - 0.05 * j) / 0.77),
      c = peak === v ? gold : blue;
    k.box(indigo, x, -0.73, 0, w * 0.94, 0.178, 1.27);
    k.box(c, x, -0.59 + y / 2, 0, w * 0.58, y, 0.72);
    k.box(c, x, -0.59 + y, 0.02, w * 0.616, 0.062, 0.75, true);
    k.text(names[j], x, -0.78, 0.71, 0.425, oat, w * 0.88);
    k.text(describe(v), x, -0.23 + y, 0.243, 0.513, c, w * 0.85);
    if (peak === v) k.glow(c, x, -0.55 + y, 0.181, 1.7, 0.29);
  });
}
export function count(k, n, cap, t, heading, unit, cols = 5) {
  const w = Math.min(1.07, 7.63 / cols),
    rows = Math.ceil(cap / cols),
    h = 1.94 / rows;
  each(cap, (j) => {
    const x = ((j % cols) - (cols - 1) / 2) * w,
      y = 0.235 + ((rows - 1) / 2 - Math.floor(j / cols)) * h;
    k.box(indigo, x, y, 0, w * 0.91, h * 0.86, 0.19);
    const inSlot = j < n,
      progress = ease((t * 1.25 - j / Math.max(n, 1)) / 0.25);
    if (inSlot)
      k.ball(
        j % 2 ? mint : gold,
        x,
        y + (0.95 - y) * (1 - progress),
        0.24,
        Math.min(w, h) * 0.324 * (0.018 + 0.982 * progress),
        true,
      );
  });
  k.text(heading + '  ' + n + unit, 0, 1.78, 0.65, 0.54, oat, 8.6);
}
export function ribbon(k, words, chosen, t, y = 0.48, face) {
  const width = Math.min(2.36, 9.35 / words.length);
  words.forEach((s, i) => {
    const active = i === chosen;
    const a = ease((t - 0.044 * i) / 0.56);
    const xx = width * (i - (words.length - 1) * 0.5);
    const z = active ? 0.15 + 0.61 * a : 0;
    const col = face?.(i) || (active ? gold : indigo);
    plaque(k, s, xx, y + (active ? 0.24 * a : 0), width * 0.91, 0.91, col, z);
    if (active) {
      k.glow(col, xx, y - 0.29, z, 0.96, 0.45);
      k.box(col, xx, y - 0.71, z, 0.45, 0.45, 0.05, true, 0, 0, 0.785);
    }
  });
}
// Place the chosen input on a conveyor, including a distinct prop at the end
// of each route. Non-selected stations remain visible for direct comparison.
export function sorting(title, label, hint, action, source, states, initial = 0) {
  return instrument(
    title,
    label,
    hint,
    action,
    states,
    (k, i, t, [name, _, prop, out]) => {
      const z = ease((t - 0.07) / 0.77),
        w = 7.7 / states.length;
      const dx = (j) => (j - (states.length - 1) / 2) * w;
      k.text(source, 0, 1.81, 0.47, 0.49, oat, 7.2);
      states.forEach(([choice, _, p], j) => {
        const x = dx(j),
          c = i === j ? mint : '#526e84';
        k.rod(c, 0, 1.31, -0.61, x, 0.26, -0.224, 0.052, i === j);
        k.rod(ink, x, 0.26, -0.29, x, -0.86, -0.29, 0.212);
        k.box(c, x, -0.68, 0.045, w * 0.82, 0.116, 1.13);
        object(k, p, x, -0.035, 0.11, i === j ? 1.75 : 1.09, i === j ? t : 0);
        k.text(choice, x, -0.924, 0.6, 0.37, c, w * 0.91);
      });
      k.ball(gold, dx(i) * z, 1.337 - z * 0.92, 0.27, 0.114, true);
      k.glow(gold, dx(i) * z, 1.337 - z * 0.92, 0.25, 0.94, 0.51);
      if (t > 0.49) k.text(out, dx(i), 0.954, 0.72, 0.507, gold, Math.min(3.63, w * 1.18));
    },
    initial,
  );
}
export function reveal(title, label, hint, words, action = '정답 확인', hideAnswer = false) {
  const states = words
    .slice(0, -1)
    .map((w, j) => [
      j + 1 + '칸',
      '‘' +
        words.slice(0, j + 1).join(' ') +
        '’ 다음 한 칸에 오는 말은 ‘' +
        words[j + 1] +
        '’예요. ' +
        (hideAnswer
          ? '뒷말을 미리 읽지 못하도록 덮개를 씌웠어요.'
          : '읽을 수 있는 곳을 바꾸면 정답도 옆으로 옮겨 가요.'),
    ]);
  return instrument(title, label, hint, action, states, (k, i, t) => {
    const w = 8.6 / words.length;
    words.forEach((word, j) => {
      const x = (j - (words.length - 1) / 2) * w;
      const closed = j > i,
        isNext = j === i + 1;
      const lift = isNext ? ease(1.9 * t) : 0;
      if (closed) {
        k.box(indigo, x, 0.58 + lift * 0.89, 0.27, w * 0.91, 1, 0.23);
        each(3, (r) => k.box(blue, x, 0.394 + lift * 0.89 + r * 0.16, 0.42, w * 0.66, 0.05, 0.023));
      }
      if (!closed || lift > 0.64) plaque(k, word, x, 0.58, w * 0.91, 0.78, isNext ? gold : teal, 0);
    });
    k.text(
      '여기까지 읽기',
      Math.min(3.67, -4.3 + ((i + 1) * w) / 2),
      -0.482,
      0.262,
      0.382,
      mint,
      Math.min(3, w * (i + 1)),
    );
    k.rod(mint, -4.29, -0.102, 0.11, -4.31 + (i + 1) * w, -0.102, 0.11, 0.045, true);
    if (t > 0.61) k.text('다음 말', (i + 1.5) * w - 4.3, -0.469, 0.26, 0.4, gold, w);
  });
}
export function splitWords(title, label, hint, words, answer, index = 1) {
  const blanks = words.slice(1).map((_, i) => [i + 1 + '칸 뒤', answer(i + 1, words.slice(i + 1).join(' '))]);
  return instrument(
    title,
    label,
    hint,
    '두 줄로 나누기',
    blanks,
    (k, i, t) => {
      const w = 8.89 / words.length,
        cut = -4.445 + (i + 1) * w,
        slide = ease((t - 0.27) * 1.48);
      words.forEach((s, j) => {
        const left = j <= i;
        const x = -4.445 + w * (j + 0.5);
        plaque(k, s, x, 0.435 + (left ? 1 : -1) * 0.724 * slide, w * 0.913, 0.884, left ? teal : indigo);
      });
      k.box(gold, cut, 1.91 - 1.43 * ease(t * 2.7), 0.42, 0.058, 2.46, 0.15, true);
      k.ring(oat, cut, 1.81, 0.25, 0.178);
      if (t > 0.75) {
        k.text('질문', (-4.45 + cut) / 2, 0.335, 0.32, 0.44, mint);
        k.text('답', (4.45 + cut) / 2, 0.51, 0.32, 0.44, gold);
      }
    },
    index,
  );
}
export function temperature(names, title, hint) {
  const states = Array.from({ length: 16 }, (_, j) => {
    const T = 0.5 + 0.1 * j,
      w = [2, 1, 0].map((v) => Math.exp(v / T)),
      total = w.reduce((a, b) => a + b, 0);
    const p = w.map((v) => v / total);
    return [
      T.toFixed(1),
      names[0] +
        '의 몫은 ' +
        percent(p[0]) +
        ', ' +
        names[2] +
        '의 몫은 ' +
        percent(p[2]) +
        '예요. 온도를 올리면 낮은 점수를 받은 후보에게도 제비가 더 돌아가요.',
      p,
    ];
  });
  return instrument(
    title,
    '온도',
    hint,
    '제비 나누기',
    states,
    (k, i, t, [, , p]) => bars(k, names, p, t, 1, percent),
    5,
    [0, 5, 15],
  );
}
export function mix(title, hint, labels = ['노랑', '파랑'], left = 2) {
  return instrument(
    title,
    labels[1] + '의 몫',
    hint,
    '두 몫 섞기',
    Array.from({ length: 9 }, (_, j) => {
      const x = j / 8;
      return [
        percent(x),
        labels[0] +
          '에서 ' +
          percent(1 - x) +
          ', ' +
          labels[1] +
          '에서 ' +
          percent(x) +
          '를 가져오니 두 수가 (' +
          fmt(left * (1 - x)) +
          ', ' +
          fmt(4 * x) +
          ')이 됐어요.',
      ];
    }),
    (k, i, t) => {
      const u = i / 8,
        x = -3.58 + 7.16 * u,
        y = -0.013 + 1.28 * u;
      k.rod(oat, -3.58, -0.013, 0, 3.58, 1.267, 0, 0.044);
      for (const s of [-1, 1]) {
        const px = 3.58 * s,
          py = s < 0 ? -0.013 : 1.267,
          c = s < 0 ? gold : blue;
        const q = s < 0 ? 8 - i : i;
        k.ball(c, px, py, 0, 0.306);
        k.text(
          s < 0 ? labels[0] + ' (' + left + ', 0)' : labels[1] + ' (0, 4)',
          px,
          py + (s < 0 ? 0.654 : -0.654),
          0.18,
          0.394,
          c,
          2.46,
        );
        each(q, (j) => {
          const a = ease((t - j * 0.046) / 0.62);
          k.ball(
            c,
            px + (x - px) * a,
            py + (y - py) * a + 0.46 * Math.sin(a * Math.PI),
            0.381 + 0.094 * j,
            0.093,
            true,
          );
        });
      }
      k.ring(mint, x, y, 0.357, 0.466, true);
      k.text('(' + fmt(left * (1 - u)) + ', ' + fmt(4 * u) + ')', 0, -0.685, 0.413, 0.53, mint);
    },
    4,
    [2, 4, 6],
  );
}
export function match(title, label, hint, source, choices, correct) {
  return instrument(
    title,
    label,
    hint,
    '짝 맞추기',
    choices.map((word, i) => [
      word,
      i === correct
        ? '맞아요. ‘' + source + '’와 ‘' + word + '’가 한 쌍이에요.'
        : '‘' + word + '’를 골랐어요. ‘' + source + '’에 더 잘 맞는 짝을 찾아보세요.',
    ]),
    (k, i, t) => {
      const ok = i === correct;
      ribbon(k, choices, i, t, -0.321);
      const d = Math.min(2.36, 9.35 / choices.length),
        x = d * (i - (choices.length - 1) / 2),
        s = ease(1.47 * t);
      k.rod(ok ? mint : rose, 0, 1.24, 0, x * s, 1.24 - 1.11 * s, 0.27, 0.053, true);
      plaque(k, source, 0, 1.379, 3.08, 0.868, ok ? teal : rose);
      if (t > 0.66)
        k.text(ok ? '맞아요' : '다시 골라요', x > 0 ? -3.37 : 3.37, 1.31, 0.43, 0.43, ok ? mint : rose);
    },
    (correct + 1) % choices.length,
  );
}
export function stack(title, label, hint, action, states, capacity, heading, unit, cols, initial = 0) {
  return instrument(
    title,
    label,
    hint,
    action,
    states,
    (k, i, t, [, , size]) => count(k, size, capacity, t, heading, unit, cols),
    initial,
  );
}
export function callout(title, label, hint, action, words, states, initial = 0) {
  return instrument(
    title,
    label,
    hint,
    action,
    states,
    (k, i, t, [name, _, output]) => {
      k.text(name, 0, 1.663, 0.27, 0.458, mint, 8.33);
      ribbon(k, typeof words === 'function' ? words(i) : words, i, t, 0.411);
      if (t > 0.41) k.text(output, 0, -0.864, 0.41, 0.424, oat, 8.4);
    },
    initial,
  );
}
