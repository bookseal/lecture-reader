import {
  actor,
  object,
  ease,
  clamp,
  mint,
  rose,
  gold,
  leaf,
  blue,
  wood,
  oat,
  ink,
} from '../plays/objects.js';
const { sin, cos, PI, round } = Math;
const tau = 2 * PI,
  violet = '#9f90f9',
  silver = '#8ab8cf',
  chalk = '#e0fcff';
const colors = [blue, rose, gold, violet, leaf, mint];
function each(n, f) {
  for (let j = 0; j < n; j++) f(j);
}
function sides(f) {
  f(-1);
  f(1);
}
const position = (x) => [6.46 * x - 3.23, -1.65];
function booth(k, x, t, outdoors) {
  const { mesh, ball, glow, box, rod, ring, text } = k;
  const bar = (c, X, Y, W, H, D = 0.26, Z = 0.03, angle = 0, lit = false) =>
    box(c, X, Y, Z, W, H, D, lit, 0, 0, angle);
  const oval = (c, X, Y, W, H = W, Z = 0.14, D = 0.61 * W, A = 0) =>
    mesh('orb', c, X, Y, Z, W, H, D, false, 0, 0, A);
  const line = (c, X, Y, U, V, R = 0.036, Z = 0.36) => rod(c, X, Y, Z, U, V, Z, R);
  const note = (word, X, Y, size = 0.32, c = oat, z = 1.09, width = 4.08) =>
    text(word, X, Y, z, size, c, width);
  const obj = (what, X, Y, d, z = 0.14, a = 0) => object(k, what, X, Y, z, d, t, a);
  const person = (X, Y, D, face = 1, c = blue, reach = 0.37, z = 0.07, step = 0) =>
    actor(k, X, Y, z, D, face, reach, 0.79, c, step);
  const signal = (X, Y, c = gold, d = 0.65) => {
    glow(c, X, Y, 0.62, d * 2.79, 0.49);
    each(7, (j) => {
      const a = (j * tau) / 7 + t * 0.47;
      line(c, X + d * cos(a), Y + d * sin(a), X + 1.24 * d * cos(a), Y + 1.24 * d * sin(a), 0.025, 0.76);
    });
  };
  bar(outdoors ? '#246980' : '#314258', 0, 0.42, 22, 12, 0.22, -5);
  if (outdoors) {
    ball(oat, 3.59, 1.57, -4.54, 0.56, true);
    glow(gold, 3.59, 1.57, -4.31, 3.54, 0.59);
    each(14, (j) =>
      oval(j % 2 ? '#347760' : '#468e77', j - 6.5, -1.54, 1.73, 1.61 + 0.79 * cos(j * 1.61), -3.73),
    );
    sides((j) => obj('tree', j * 4.82, 0.27, 3.5, -2.41));
  } else {
    each(15, (j) => bar(j % 2 ? '#2b3c53' : '#2d425a', 0.821 * (j - 7), 0.63, 0.81, 8, 0.11, -3.82));
    sides((j) => {
      bar(wood, 5.02 * j, 0.64, 0.44, 8, 0.41, -2.36);
      line(gold, j * 4.78, 2.83, j * 4.78, -0.95, 0.043, -2.34);
    });
  }
  bar(outdoors ? '#598052' : '#8e593b', 0, -1.313, 10.81, 0.27, 4.71, -0.75);
  bar('#233550', 0, -1.728, 10.42, 0.74, 1.81, 0.23);
  bar(ink, 0, -1.615, 7.382, 0.189, 0.187, 1.142);
  line(silver, -3.34, -1.626, 3.34, -1.626, 0.038, 1.257);
  line(mint, -3.34, -1.626, position(x)[0], -1.626, 0.064, 1.287);
  each(13, (j) => bar(silver, position(j / 12)[0], -1.956, 0.024, j % 3 ? 0.088 : 0.169, 0.021, 1.19));
  bar(mint, position(x)[0], -1.626, 0.588, 0.282, 0.193, 1.312);
  return { bar, oval, line, note, obj, person, signal };
}

const split = (x) => round(6 * x);
const closing = (x) => 17 + round(x * 4);
const arrivals = [17.25, 18.75, 20.5];
const guestCount = (x) => arrivals.filter((h) => h < closing(x)).length;
const height = (x) => round(54 + 108 * x);
const volume = (x) => round(x * 100);
const notes = ['재미있었어', '고마워', '잘 들었어', '어려웠어', '또 듣고 싶어'];
const opinions = (x) => notes[round(x * 4)];
const wings = (x) => round(x * 2);
const exhibits = {
  401: {
    title: '축제 가판대의 두 줄',
    label: '왼쪽 줄에 설 손님',
    action: '가게 열기',
    hint: '축제의 두 가게에 똑같이 빵을 여섯 개씩 놓았어요. 손님 여섯 명을 양쪽에 나눠 보내고 어떤 빵이 남는지 세어 보세요.',
    steps: 6,
    initial: 0.5,
    value: (x) => split(x) + '명',
    result(x) {
      const n = split(x);
      return (
        '왼쪽은 빵 ' +
        (6 - n) +
        '개, 오른쪽은 ' +
        n +
        '개가 남아요. ' +
        (n === 3 ? '손님도 준비한 빵도 반반이었어요.' : '빵 수가 같아도 손님이 몰리는 쪽은 달라질 수 있어요.')
      );
    },
    paint(k, a, x, t) {
      const { bar, note, obj, person, line } = a;
      const served = split(x);
      sides((j) => {
        const X = j * 2.18,
          c = j > 0 ? mint : rose,
          N = j > 0 ? 6 - served : served;
        bar(wood, X, 0.844, 3.84, 1.53, 0.11, -0.881);
        bar(ink, X, 0.874, 3.66, 1.33, 0.13, -0.791);
        each(9, (m) =>
          bar(m % 2 ? oat : c, X + (m - 4) * 0.441, 1.763, 0.446, 0.314, 0.92, -0.57, -0.011 * j),
        );
        bar(wood, X, 0.178, 3.96, 0.147, 1.09, -0.27);
        each(6, (m) => {
          const sale = ease(4 * t - 0.34 * m - 1.255);
          if (m >= N || sale < 1) {
            const u = m < N ? sale : 0;
            obj(
              'bread',
              X + (m - 2.5) * 0.532,
              0.531 - 0.75 * u,
              0.493 * (1 - u),
              0.116 + 0.41 * u,
              -u * 0.47,
            );
          }
        });
        const sold = Array.from({ length: N }, (_, j) => ease(4 * t - 0.34 * j - 1.255)).filter(
          (v) => v >= 1,
        ).length;
        note('빵 ' + (6 - sold) + '개', X, 1.167, 0.344, c);
        for (let m = 0; m < N; m++) {
          const p = j < 0 ? m : 5 - m;
          const from = (p - 2.5) * 1.18,
            to = X + (m - (N - 1) / 2) * 0.594;
          const u = ease(3.41 * t - m * 0.26);
          const money = ease(4 * t - 0.34 * m - 1.255);
          const P = from + (to - from) * u;
          person(P, -0.76 + 0.13 * u, 0.99, -j, colors[p], money, 0.748, 0.71 * sin(PI * u * 4));
          if (money > 0.14) obj('bread', P - j * 0.199, -0.612, 0.308 * money, 1.031);
        }
      });
      line(gold, 0, -1.12, 0, 1.77, 0.021, -0.03);
    },
  },
  402: {
    title: '퇴근길 도서관',
    label: '문 닫는 시각',
    action: '이웃 맞이하기',
    hint: '세 이웃이 일을 마치고 도서관으로 와요. 문 닫는 시각을 정해서 누구까지 책을 빌릴 수 있을지 확인해 보세요.',
    steps: 4,
    initial: 0.5,
    value: (x) => '오후 ' + (closing(x) - 12) + '시',
    result(x) {
      const n = guestCount(x);
      return n === 0
        ? '모두 문이 닫힌 뒤에 도착했어요.'
        : '세 명 중 ' +
            n +
            '명이 빌렸어요. ' +
            (n === 3
              ? '저녁 여덟 시 반에 온 이웃도 책을 받아 갔네요.'
              : '책을 못 빌린 이웃이 몇 시에 왔는지 살펴봐요.');
    },
    paint(k, a, x, t) {
      const { bar, note, line, obj, person, oval } = a;
      const hour = closing(x),
        now = 16.5 + 4.54 * t;
      const u = ease((now - hour) * 3);
      each(2, (m) => {
        const y = 1.485 - 0.73 * m;
        bar(wood, 0, y - 0.361, 8.21, 0.137, 0.62, -1.03);
        each(26, (j) =>
          bar(
            colors[(j + 2 * m) % 6],
            (j - 12.5) * 0.301,
            y - 0.025,
            0.266,
            0.61 - 0.082 * cos(j),
            0.37,
            -1.09,
          ),
        );
      });
      bar(ink, 0, 0.61, 8.206, 2.58 * u, 0.163, -0.197);
      each(12, (j) => {
        if (j <= u * 11) bar('#455876', 0, 1.794 - j * 0.22, 8.08, 0.192, 0.166, -0.083);
      });
      note(now >= hour ? '대출 마감' : '책을 빌려 드려요', 0, 1.424, 0.366, now >= hour ? gold : mint);
      oval(oat, 3.94, 1.512, 0.485, 0.485, 0.24);
      const h = (tau * now) / 12;
      line(ink, 3.94, 1.512, 3.94 + 0.301 * sin(h), 1.512 + 0.301 * cos(h), 0.052, 0.591);
      line(ink, 3.94, 1.512, 3.94 + 0.416 * sin(12 * h), 1.512 + 0.416 * cos(12 * h), 0.023, 0.581);
      k.ball(rose, 3.94, 1.512, 0.619, 0.046);
      each(3, (j) => {
        const arrived = ease((now - arrivals[j] + 0.361) / 0.428);
        const X = 2.67 * (j - 1);
        const pass = arrivals[j] < hour;
        const tone = pass ? mint : rose;
        person(
          X - 0.487,
          -0.27 - 0.33 * (1 - arrived),
          1.69,
          1,
          colors[j],
          arrived,
          0.513,
          sin(PI * arrived),
        );
        if (pass && arrived > 0) obj('book', X + 0.153, 0.036, 0.866 * arrived, 0.939);
        if (!pass && arrived > 0.84)
          sides((m) => line(rose, X + 0.169, -0.22 * m, X + 0.62, 0.22 * m, 0.054, 0.817));
        note(['5시 15분', '6시 45분', '8시 30분'][j], X, -0.955, 0.285, arrived > 0.81 ? tone : ice);
      });
    },
  },
  412: {
    title: '아이도 혼자 여는 문',
    label: '손잡이 높이',
    action: '손 뻗기',
    hint: '새로 지은 회관에 아이가 왔어요. 이 모형에서 손을 뻗으면 바닥에서 99cm까지 닿아요. 손잡이를 옮겨 아이가 문을 열도록 도와주세요.',
    steps: 12,
    initial: 0.75,
    value: (x) => height(x) + ' cm',
    result(x) {
      const h = height(x);
      return h > 99
        ? '손잡이가 손끝보다 ' + (h - 99) + 'cm 높아서 닿지 않아요.'
        : h === 99
          ? '손끝이 손잡이에 딱 닿았어요!'
          : '아이가 스스로 열었어요. 손이 닿는 자리에 손잡이를 달았거든요.';
    },
    paint(k, a, x, t) {
      const { bar, note, line, person, obj, signal } = a;
      const h = height(x),
        knob = -1.17 + h * 0.0165,
        reach = ease(t / 0.49);
      const ok = h <= 99;
      const opening = ok ? ease((t - 0.519) / 0.481) : 0;
      const d = 1.244 * opening;
      bar(wood, 1.638, 0.55, 3.34, 3.565, 0.407, -0.411);
      bar('#295d57', 1.638, 0.49, 3.071, 3.334, 0.178, -0.218);
      obj('plant', 1.377, 0.21, 2.31, -0.053);
      const hinge = 3.146;
      k.box(
        '#4686a5',
        hinge - 1.503 * cos(d),
        0.476,
        0.143 + 1.503 * sin(d),
        3.006,
        3.29,
        0.115,
        false,
        0,
        d,
        0,
      );
      const at = (span) => [
        hinge - span * cos(d) + 0.148 * sin(d),
        knob,
        0.143 + span * sin(d) + 0.148 * cos(d),
      ];
      k.rod(gold, ...at(2.71), ...at(2.224), 0.074);
      k.ball(oat, ...at(2.71), 0.106);
      const X = -0.891 + opening * 1.79;
      person(X, -0.096, 2.253, 1, mint, reach, 0.519);
      const armY = -0.251 + reach * (Math.min(knob, 0.463) + 0.251);
      k.rod('#c8855c', X + 0.417, -0.098, 0.581, X + 1.336 * reach, armY, 0.617, 0.097);
      k.ball('#c8855c', X + 1.336 * reach, armY, 0.622, 0.135);
      if (opening > 0.61) signal(1.121, 1.42, mint, 0.324);
      if (!ok && reach > 0.9) line(rose, 0.446, 0.486, 0.446, knob, 0.031, 0.82);
      line(ice, -3.17, -1.17, -3.17, 1.613, 0.026);
      each(7, (j) => line(ice, -3.17, -1.17 + j * 0.4125, -2.94, -1.17 + j * 0.4125, 0.021));
      line(gold, -3.17, knob, -2.56, knob, 0.041);
      note(h + ' cm', -3.799, knob, 0.275);
    },
  },
  314: {
    title: '노래와 바람이 섞인 녹음',
    label: '재생 음량',
    action: '녹음 들어 보기',
    recording: true,
    hint: '운동장에서 친구 노래를 녹음했는데 바람 소리도 들어갔어요. 아래에서 음량을 바꾸세요. 위아래 선은 녹음에 섞인 두 소리를 따로 그린 거예요.',
    steps: 10,
    initial: 1,
    value: (x) => volume(x) + '%',
    result: (x) =>
      x === 0
        ? '바람과 노래가 모두 사라졌어요.'
        : x < 1
          ? '노래도 바람도 원래 크기의 ' + volume(x) + '%예요. 한 손잡이가 둘을 함께 줄여요.'
          : '노래와 바람이 원래 크기로 함께 들려요.',
    paint(k, a, x, t) {
      const { bar, line, note, oval } = a;
      bar(ink, 0.519, 0.27, 7.17, 2.821, 0.318, -0.51);
      objSpeaker(-3.899);
      function objSpeaker(X) {
        bar(wood, X, 0.304, 1.47, 2.78, 0.94);
        sides((j) => {
          const Y = 0.297 + 0.635 * j;
          oval(ink, X, Y, 0.576, 0.576, 0.491, 0.143);
          oval(silver, X, Y, 0.436, 0.436, 0.523, 0.14);
          oval(ink, X, Y, 0.296, 0.296, 0.593, 0.128);
          oval(gold, X, Y, 0.131, 0.131, 0.684 + 0.089 * x * sin(39 * t));
        });
      }
      sides((j) => {
        const Y = 0.24 + j * 0.687,
          c = j > 0 ? mint : gold;
        note(j > 0 ? '노래' : '바람', -2.25, Y, 0.297, c);
        const wave = (m) =>
          Y +
          x *
            (j > 0
              ? 0.392 * sin(m * 0.362 - 16 * t) * (0.848 + 0.106 * sin(m * 0.094))
              : 0.218 * (sin(m * 8.933 + t * 20) + 0.522 * sin(m * 3.741 - t * 11)));
        each(98, (m) =>
          line(c, -1.61 + m * 0.053, wave(m), -1.61 + (m + 1) * 0.053, wave(m + 1), 0.033, 0.213),
        );
      });
      line(ice, -1.61 + 5.194 * t, -0.922, -1.61 + 5.194 * t, 1.48, 0.023, 0.562);
    },
  },
  409: {
    title: '바람 부는 날의 비행기',
    label: '가방에 넣은 여분 날개',
    action: '비행기 띄우기',
    hint: '날릴 때마다 모형 비행기의 날개가 하나씩 부러지는 상황이에요. 여분을 챙기면 집에 돌아가지 않고 몇 번 띄울 수 있을까요?',
    steps: 2,
    initial: 0,
    value: (x) => wings(x) + '개',
    result: (x) =>
      wings(x)
        ? '첫 비행 뒤에 날개를 ' + wings(x) + '번 갈아서 모두 ' + (1 + wings(x)) + '번 날렸어요.'
        : '한 번 떨어지니 갈아 끼울 날개가 없어요.',
    paint(k, a, x, t) {
      const { obj, note, bar, line, signal } = a;
      const N = wings(x) + 1;
      obj('bag', -3.69, -0.459, 1.715);
      each(2, (j) => {
        if (j < N - 1 && 3 * t < j + 1)
          bar(gold, -3.92 + 0.413 * j, 0.598, 0.197, 1.42, 0.086, 0.266, (j - 0.5) * -0.64);
      });
      const current = Math.min(N - 1, Math.floor(3 * t)),
        p = clamp(3 * t - current);
      each(N, (j) => {
        const y = 0.93 - 0.459 * j;
        each(19, (m) => {
          if (m / 18 > 3 * t - j) return;
          k.ball(
            colors[j],
            -2.38 + (5.88 * m) / 18,
            y - 0.272 + sin((PI * m) / 18) * 0.986,
            0.084,
            0.046,
            true,
          );
        });
        note(j + 1 + '회', -2.669, y - 0.271, 0.241, colors[j]);
      });
      const X = -2.382 + p * 5.884,
        Y = 0.648 - current * 0.459 + 1.029 * sin(PI * p);
      obj('plane', X, Y, 1.658, 0.458, 0.444 * cos(PI * p));
      if (p > 0.86) {
        bar(gold, X - 0.328, Y - 0.37, 0.158, 0.736, 0.137, 0.411, 0.67);
        signal(X, Y, gold, 0.633);
      }
      line(oat, -3.103, -0.888, 3.721, -0.888, 0.028);
    },
  },
  304: {
    title: '발표를 마친 날의 쪽지함',
    label: '다시 펼칠 쪽지',
    action: '쪽지 펼치기',
    hint: '발표를 마친 아이가 친구 다섯 명에게 쪽지를 받았어요. 한 장을 골라 펼친 뒤 그 쪽지가 다섯 장 모두의 의견인지 살펴보세요.',
    steps: 4,
    initial: 0.75,
    value: (x) => round(4 * x) + 1 + '번째',
    result: (x) =>
      round(x * 4) === 3
        ? '‘어려웠어’가 크게 보이지만 그 의견은 다섯 장 중 한 장이에요.'
        : '‘' + opinions(x) + '’도 친구가 남긴 말이에요. 네 장에는 좋았던 점이 적혀 있어요.',
    paint(k, a, x, t) {
      const { bar, note, obj, person, line } = a;
      const chosen = round(4 * x);
      person(-3.271, 0.025, 2.426, 1, blue, ease(t));
      obj('microphone', -2.423, 0.296, 0.957, 0.44, -0.721);
      each(5, (j) => {
        const X = (j - 2) * 1.176,
          Y = -0.714;
        const c = j === 3 ? rose : mint;
        bar(c, X, Y, 1, 0.721, 0.088, 0.42);
        if (chosen === j) {
          bar(oat, X, Y, 0.898, 0.621, 0.088, 0.517);
          line(c, X, Y + 0.304, 1.153, 0.547, 0.029, 0.13);
        }
        note(String(j + 1), X, Y, 0.31, ink);
      });
      const p = ease(t * 1.62),
        unfold = ease((t - 0.341) / 0.659),
        X = (chosen - 2) * 1.176 * (1 - p) + 1.124 * p,
        Y = -0.714 + 1.614 * p;
      const w = 1 + 3.46 * p,
        h = 0.619 + 0.29 * p;
      bar(oat, X, Y, w, h, 0.061, 0.753);
      k.box(
        chosen === 3 ? rose : mint,
        X,
        Y - h * 0.5 + cos(PI * unfold) * h * 0.444,
        0.815 + sin(PI * unfold) * h * 0.444,
        w,
        h * 0.871,
        0.048,
        false,
        PI * unfold,
      );
      if (unfold > 0.51) note(opinions(x), X, Y, 0.457, ink);
    },
  },
};
const ice = '#aaccea';
export function station(v) {
  const id = 100 * v.episode + v.ordinal,
    base = exhibits[id];
  if (!base) return;
  const { paint, ...instrument } = base;
  const { value } = base;
  return {
    ...instrument,
    anchor: position,
    presets: [0, 0.5, 1].map((x) => [
      round(x * base.steps) / base.steps,
      value(round(x * base.steps) / base.steps),
    ]),
    draw(k, x, t) {
      paint(k, booth(k, x, t, id === 401 || id === 409), x, t);
    },
  };
}
