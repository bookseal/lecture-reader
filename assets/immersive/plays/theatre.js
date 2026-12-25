import { detail } from './dramaDetails.js';
// Blocking follows the four props in a manuscript. The object in use stays
// in the foreground while the previous clue settles on the set.
import { actor, object, ease, mint, rose, wood, oat, blue, ink, gold, leaf } from './objects.js';
const pi = Math.PI;
const palette = {
  hall: ['#45284d', '#962d4b', gold],
  garden: ['#306361', '#409797', oat],
  studio: ['#2c4765', '#25597b', mint],
  street: ['#232d56', '#535788', '#ffb354'],
  class: ['#24504d', '#30726b', oat],
  home: ['#533b5c', '#965c54', '#efbc84'],
  shop: ['#184a59', '#296d81', gold],
  desk: ['#443340', '#935243', mint],
};
function location(text) {
  return /무대|공연|연주|합창|발표|연설|관객/.test(text)
    ? 'hall'
    : /산책|나무|공원|소풍|정원|동물|꽃|우산|비가|눈밭|숲/.test(text)
      ? 'garden'
      : /학생|교실|시험|연습|선생|학교|숙제|성적|수업/.test(text)
        ? 'class'
        : /동네|사람들|길|밖|버스|건물|마을|도시|여행/.test(text)
          ? 'street'
          : /실험|기록|연구|기계|시계|병원|측정|촬영|화면|검사/.test(text)
            ? 'studio'
            : /가게|식당|주문|직원|커피|수리|공장|회사를|고객|식사/.test(text)
              ? 'shop'
              : /책|필기|노트|읽|연필|마감|과제|서류|도서관|신문/.test(text)
                ? 'desk'
                : 'home';
}
export function set(k, place, t) {
  const [wall, paint, trim] = palette[place];
  k.box(wall, 0, 1, -6, 24, 13, 0.3);
  for (let j = -8; j <= 8; j++)
    k.box(j % 2 ? '#81503e' : '#95634a', j * 0.724, -2.21, -0.72, 0.711, 0.134, 6.8);
  k.box(wood, 0, -2.27, 2.59, 12, 0.32, 0.19);
  if (place === 'hall') {
    for (let j = -12; j <= 12; j++)
      k.mesh('rod', j % 2 ? paint : '#6f2948', j * 0.749, 1.2, -4.76, 0.47, 7, 0.54);
    for (const s of [-1, 1]) {
      k.box(ink, s * 4.69, 3, -3, 0.72, 0.58, 0.73);
      k.glow(trim, s * 4.69, 2.75, -2.4, 3.3, 0.57);
    }
  } else if (place === 'garden' || place === 'street') {
    k.ball(trim, -4.25, 2.11, -4.7, 0.71, true);
    k.glow(trim, -4.25, 2.11, -4.6, 3.8, 0.39);
    for (let j = -8; j <= 8; j++) {
      const h = 2 + 1.2 * Math.sin(7 * j);
      if (place === 'garden') k.ball(j % 2 ? '#407d72' : '#427263', j, -2.3, -4.4, h * 0.65);
      else {
        k.box(j % 2 ? '#363f66' : '#242847', j, -2.02 + h / 2, -4.63, 0.98, h, 0.85);
        for (let m = 0; m < Math.floor(h / 0.44); m++)
          for (const a of [-0.2, 0.2])
            k.box((m + j) % 3 ? '#5f8094' : gold, j + a, -1.91 + 0.433 * m, -4.19, 0.19, 0.18, 0.05, true);
      }
    }
    if (place === 'garden') for (const a of [-1, 1]) object(k, 'tree', a * 5, -0.72, -2.65, 3.1, t, 0.07 * a);
  } else if (place === 'class' || place === 'studio') {
    k.box(wood, 0, 0.54, -4.01, 10.3, 5, 0.29);
    k.box(wall, 0, 0.54, -3.82, 9.96, 4.71, 0.13);
    if (place === 'studio') {
      for (let j = -6; j <= 6; j++) k.box(paint, j * 0.75, 0.5, -3.74, 0.021, 4.5, 0.024);
      for (let j = -2; j <= 2; j++) k.box(paint, 0, 0.57 + 0.75 * j, -3.74, 9.9, 0.02, 0.023);
    } else
      for (let j = 0; j < 5; j++)
        k.box([oat, rose, mint][j % 3], j * 0.68 - 1.38, -1.724, -3.62, 0.43, 0.082, 0.08);
  } else {
    for (const s of [-1, 1])
      for (let r = 0; r < 3; r++) {
        k.box(wood, 3.94 * s, -0.98 + r * 1.5, -4.11, 3.04, 0.124, 0.67);
        if (place === 'desk') {
          for (let j = -4; j <= 4; j++)
            k.box(
              [paint, trim, blue, rose][(r + j + 4) % 4],
              3.94 * s + j * 0.318,
              -0.415 + r * 1.5,
              -4.04,
              0.28,
              1 + 0.23 * Math.cos(j * 4),
              0.51,
            );
        } else
          object(
            k,
            place === 'shop' ? ['cup', 'kettle', 'bottle'][r] : ['book', 'plant', 'clock'][r],
            s * 4.55,
            -0.374 + r * 1.5,
            -4,
            1.15,
            t,
          );
      }
    object(k, 'window', 0, 1, -4.26, 4.14, t);
  }
}
export function script(intro, props, lines, sequence = false) {
  const cast = props.split(' ');
  const place = location(intro);
  const duo = /친구|두 사람|두 아이|동생|엄마|함께|손님|이웃|옆자리|상대|선생님|직원|동료|서로|모임/.test(
    intro,
  );
  const transfer = /건네|전해|도와|나눠|부탁|말해|보내|초대/.test(intro + lines.join(''));
  const stage = sequence ? [0.065, 0.44, 0.715, 1] : [0, 1 / 3, 2 / 3, 1];
  return {
    intro,
    cast,
    place,
    draw(k, v, t) {
      const j = stage.findLastIndex((x) => x <= t);
      const idx = Math.max(0, j);
      const f = idx < 3 ? idx + ease((t - stage[idx]) / (stage[idx + 1] - stage[idx])) : 3;
      const page = Math.round(f),
        phase = f - page;
      const line = lines[page];
      const mood = /싫|실패|두렵|없|못|불안|아프|슬퍼|떨어|혼자|어려|취소|끊|지루|힘들|부족|멈췄/.test(line)
        ? -1
        : page === 3
          ? 1
          : 0;
      const [, , trim] = palette[place];
      set(k, place, t);
      if (detail(k, v, t, cast, place, lines)) return;
      const walking = place === 'street' || place === 'garden';
      const recording = /메모|노트|글|종이|편지|서류|일기|공책|필기|적어|연필|쪽지/.test(intro);
      const teaching = place === 'class' || place === 'studio';
      const counter = place === 'desk' || place === 'shop' || place === 'home' || (recording && !walking);
      const side = sequence ? -1 : 1;
      const reach = ease(0.5 + 0.39 * Math.sin(2 * pi * f - 0.54) + 0.13 * mood);
      const close = duo ? ease((f - 1.3) / 1.7) * mood : 0;
      const travel = walking ? (duo ? 1.47 : 2.67) * ease(t) : 0;
      const left = (walking ? -4.22 + travel : counter ? -2.63 : duo ? -3.24 : -3.05) + 0.41 * close;
      const right = (walking ? 4.02 - 0.36 * travel : counter ? 2.61 : 3.52) - 0.55 * close;
      const storyColor = place === 'hall' ? mint : place === 'shop' ? gold : place === 'garden' ? leaf : blue;
      const gait = walking ? 0.94 * Math.sin(f * pi * 1.5) : 0.12 * Math.sin(f * pi);
      const height = counter ? 3.64 : 3.07;
      actor(
        k,
        left * side,
        -2.085 + 0.45 * height + 0.082 * Math.abs(gait),
        counter ? -0.79 : 0.06,
        height,
        side,
        reach,
        mood,
        storyColor,
        gait,
      );
      if (duo)
        actor(
          k,
          right * side,
          -0.737 + 0.079 * Math.abs(gait),
          counter ? -1 : -0.08,
          2.96,
          -side,
          1 - reach,
          mood,
          rose,
          -gait,
        );
      if (counter) {
        k.box(wood, 0, -0.84, 0.12, 8.17, 0.22, 1.78);
        for (const s of [-1, 1]) k.box('#783d36', s * 3.58, -1.52, 0.21, 0.225, 1.29, 0.85);
        if (recording) {
          k.box(oat, -1 * side, -0.694, 0.03, 1.68, 0.057, 1.18);
          const x = side * (-1.56 + 1.16 * (f % 1));
          object(k, 'pencil', x, -0.244, 0.72, 1.091, t, -0.36 * side);
          for (let i = 0; i < 4; i++)
            if (i <= f)
              k.box(
                ink,
                -side,
                -0.651,
                0.3 * i - 0.42,
                i < page ? 1.24 : 0.02 + 1.24 * (f % 1),
                0.012,
                0.051,
              );
        }
      } else if (place === 'hall') {
        object(k, 'microphone', (left + 0.72) * side, -0.11, 0.39, 0.87, t, -0.91 * side);
        for (let i = -5; i <= 5; i++) k.ball(ink, i * 0.94, -2.43 + 0.06 * Math.sin(f + i), 1.49, 0.4);
      } else if (teaching && !duo) object(k, 'clock', 4.16 * side, 1.14, -2.17, 1.42, t, -t * 0.85);
      const road = ['bus', 'car', 'train', 'plane', 'bicycle', 'boat'].includes(cast[page]);
      const handoff = transfer && duo;
      const cx =
        side *
        (road ? 3.32 * phase : handoff ? 1.43 * Math.sin((f - 1.5) * 1.08) : duo ? 0 : walking ? 1.96 : 1.23);
      const cy = road ? -0.99 : counter ? 0.124 : handoff ? -0.35 + 0.73 * Math.sin(t * pi) : 0.177;
      const size = counter ? 1.89 : handoff ? 1.78 : duo ? 2.4 : 2.79;
      const a = page === 3 ? 0 : 0.115 * Math.sin(4 * f);
      // Keep the earlier clues on the desk or on the blackboard. An object
      // travels from the hand into position before the next one is picked up.
      cast.forEach((name, i) => {
        const entry = i === 0 ? 1 : ease((f - i + 0.8) / 0.8),
          exit = ease((f - i) / 0.8);
        if (!entry) return;
        const shelf = side * ((i - 1) * 1.51 + (duo ? 0 : 1.03));
        const parked = counter ? -0.397 : teaching ? 1.51 : -1.584;
        const x = cx + (shelf - cx) * exit + (1 - entry) * (left + 1) * side;
        const y = cy + (parked - cy) * exit + (1 - entry) * -0.52 + 0.32 * Math.sin(exit * pi);
        const d = entry * (size * (1 - exit) + (counter ? 0.874 : 1.084) * exit);
        const z = 0.438 + (counter ? 0.619 : teaching ? -2.1 : 0.43) * exit + i * 0.039;
        if (i === page) k.glow(trim, x, y, -1.1, 4.26, 0.18);
        object(
          k,
          name,
          x,
          y,
          z,
          d,
          Math.min(1, 0.243 + 0.67 * entry + 0.087 * exit),
          a * (1 - exit) + side * (entry - 1) * 0.7,
        );
      });
      const quote = line.match(/[‘“]([^’”]{1,16})[’”]/)?.[1];
      if (quote) k.text(quote, 0, teaching ? 1.04 : 1.53, 1.21, 0.4, oat, 6.57);
      if (mood === 1) {
        for (let j = 0; j < 7; j++) {
          const b = (pi * 2 * j) / 7 + f;
          const d = size * 0.51 + 0.14 * Math.sin(7 * f);
          k.rod(
            gold,
            cx + d * Math.cos(b),
            cy + d * Math.sin(b),
            0.57,
            cx + (d + 0.166) * Math.cos(b),
            cy + (d + 0.166) * Math.sin(b),
            0.57,
            0.023,
            true,
          );
        }
      }
    },
  };
}
