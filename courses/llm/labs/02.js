// One symbol per space, including a visible space in the decoder.
const pairs = ['가자', '!', '␣'];
const books = [
  [0, 2, 1],
  [0, 1, 2],
  [2, 1, 0],
].map((order) => order.map((i) => pairs[i]));
const message = [0, 2, 0, 1];
const pieces = ['사', '과', '즙', '차', '배', '잼'];
const examples = ['사과즙', '사과차', '배잼'];
const rules = ['', ...new Set(examples.flatMap((s) => [...s].slice(1).map((b, j) => s[j] + b)))];
const sentence = [
  ['Harry', 18308],
  ['␣Potter', 14179],
  ['␣was', 373],
  ['␣a', 257],
  ['␣wizard', 18731],
  ['.', 13],
];
const sorted = [
  ['비', '7', '우산'],
  ['비', '·', '우산'],
  ['비', '¶', '우산'],
];
const sorts = ['쪽수 유지', '문장만', '문단 표시'];
const special = ['끝', '모름', '채움'];
const ink = ['red', 'gold', 'mint'];

function toe(g, x, y, z) {
  g.cyl(x, y, z, 7, 3, 'ink');
  g.cyl(x, y, z + 3, 5, 3, 'steel');
}

function press(g, x, j) {
  g.group('press' + j, () => {
    g.box(x, 0, 22, 70, 34, 6, 'ink', 3);
    g.box(x, 0, 28, 75, 36, 14, 'blue', 4);
    g.text(x, 18.1, 35, '안녕', 10, 'chalk');
    for (const dx of [-28, 28]) g.bolt(x + dx, 0, 42, 2.5);
    g.cyl(x, 0, 42, 13, 4, 'steel');
    g.cyl(x, 0, 46, 6, 41, 'gold');
    g.cyl(x, 0, 87, 15, 6, 'red');
    g.cyl(x, 0, 93, 11, 2, 'steel');
  });
  for (const dx of [-42, 42]) g.bolt(x + dx, 0, 76);
}

// Apply a single recorded merge rule to one row at a time.
function shop(rule) {
  const read = (s) =>
    rule && s.includes(rule)
      ? [s.slice(0, s.indexOf(rule)), rule, s.slice(s.indexOf(rule) + 2)].filter(Boolean)
      : [...s];
  const output = read('사과잼');
  const ids = output.map((token) => [...pieces, rule].indexOf(token));
  const count = examples.reduce((n, s) => n + read(s).length, 0);
  return { output, ids, count, joined: Number(output.length === 2), hits: 8 - count };
}

export default {
  '02-01': {
    title: '동화책 교정 서랍',
    hero: false,
    story:
      '민지가 옮겨 쓴 동화에는 비가 오는 장면과 우산을 펴는 장면 사이에 쪽수 7이 끼어 있습니다. 우산을 펴는 대목에서 새 문단이 시작됩니다.',
    task: '쪽수는 빼고 새 문단은 알아볼 수 있게 정리해 보세요. 열린 서랍의 두 장면 사이를 살펴보세요.',
    limit: '서랍마다 정리 규칙이 다릅니다. 여기서 ¶는 새 문단, 가운데 점은 문장 사이의 공백 한 칸입니다.',
    control: '원고 정리 방법',
    steps: sorts,
    model(i) {
      return {
        value: sorted[i].join(' '),
        pass: sorted[i][1] === '¶',
        why: [
          '비가 온 다음에 7을 읽게 됩니다. 원래 이야기에 없는 쪽수를 빼 보세요.',
          '7이 사라졌습니다. 두 문장 사이에 빈칸만 두면 우산 장면부터 새 문단인지 알 수 없습니다.',
          '7이 있던 곳에 ¶가 남았습니다. 비가 오는 문단이 끝나고 우산을 펴는 문단이 시작됩니다.',
        ][i],
        a: +(i === 0),
        b: +(i === 1),
        c: +(i === 2),
      };
    },
    build(g) {
      for (const x of [-96, 96]) for (const y of [-59, 5]) toe(g, x, y, 0);
      g.box(0, -27, 6, 222, 88, 8, 'steel', 4);
      g.box(0, -68, 14, 222, 6, 51, 'ink');
      for (const x of [-108, -36, 36]) g.box(x, -24, 14, 6, 82, 51, 'steel', 2);
      sorted.forEach((row, j) => {
        const x = (j - 1) * 72;
        g.group('drawer' + j, () => {
          g.box(x, -23, 14, 64, 78, 6, 'ink', 2);
          g.box(x, -23, 20, 58, 76, 15, 'chalk');
          for (const dx of [-30, 30]) g.box(x + dx, -23, 20, 4, 76, 17, 'steel');
          for (let k = 0; k < 3; k++) {
            const y = -35 + 17 * k;
            g.box(x, y, 35, 52, 16, 1, k === 1 ? ink[j] : 'chalk');
            g.stamp(x, y, 36.1, row[k], 14, 'ink');
          }
          g.box(x, 16, 14, 64, 6, 23, 'blue', 2);
          g.text(x, 19.1, 29, sorts[j], 10, 'chalk');
          for (const dx of [-14, 14]) g.rod([x + dx, 19, 19], [x + dx, 26, 19], 2.5, 'steel');
          g.rod([x - 16, 26, 19], [x + 16, 26, 19], 3, 'gold');
        });
      });
      g.box(108, -24, 14, 6, 82, 51, 'steel', 2);
      g.box(0, -27, 65, 228, 91, 6, 'steel', 4);
      g.stamp(0, -27, 71.1, '민지의 동화책', 15, 'ink');
      g.box(0, 15, 37, 221, 4, 28, 'steel', 3);
      for (const x of [-72, 0, 72]) g.box(x, 17, 46, 32, 3, 4, 'ink');
      for (const x of [-108, -36, 36, 108]) for (const y of [-61, 10]) g.bolt(x, y, 71);
      return (_, m, t) => ['a', 'b', 'c'].forEach((k, j) => g.move('drawer' + j, 0, t(k) * 60, 0));
    },
  },
  '02-02': {
    title: '두 머리 인사 도장',
    hero: false,
    story:
      '카드 앞면에 “안녕, 지우야!”를 적고 뒷면에 “안녕!”을 적었습니다. 두 도장에 모두 ‘안녕’ 두 글자만 새겼습니다.',
    task: '같은 도장이 두 곳 모두에 꼭 맞도록 글을 잘라 보세요. 도장은 한 조각 전체와 맞아야 내려갑니다.',
    limit:
      '글을 자르는 기준은 사람이 정합니다. 도장은 같은 토큰을 다시 쓸 수 있는 자리를 보여 줍니다. 이번에는 공백을 빼고, 부호를 떼면 부호 하나도 한 조각으로 셉니다.',
    control: '공백을 뺀 뒤 따로 자를 부호',
    steps: ['없음', '쉼표만', '쉼표와 느낌표'],
    model(i) {
      const cut = (s) => s.split([/ +/, / +|(,)/, / +|([,!])/][i]).filter(Boolean);
      const front = cut('안녕, 지우야!'),
        back = cut('안녕!');
      const a = +front.includes('안녕'),
        b = +back.includes('안녕');
      return {
        a,
        b,
        pass: a + b === 2,
        value: '도장 ' + (a + b) + '회',
        why:
          '앞면은 ‘' +
          front.join(' / ') +
          '’, 뒷면은 ‘' +
          back.join(' / ') +
          '’로 나뉩니다. ' +
          [
            '인사말 끝에 부호가 하나씩 붙어 있습니다.',
            '쉼표가 떨어져 앞면에만 찍힙니다. 뒤의 느낌표도 떼어 보세요.',
            '앞면 네 조각, 뒷면 두 조각 중에 ‘안녕’이 각각 하나씩 있습니다.',
          ][i],
      };
    },
    build(g) {
      for (const x of [-56, 56]) {
        for (const dx of [-35, 35]) for (const y of [-28, 28]) g.cyl(x + dx, y, 0, 6, 5, 'ink');
        g.box(x, 0, 5, 102, 80, 9, 'steel', 5);
        g.box(x, 0, 14, 88, 68, 6, 'blue', 4);
        g.box(x, 0, 20, 80, 58, 2, 'chalk', 2);
        g.stamp(x, 12, 22.1, '안녕', 13, 'ink');
        // The comma/exclamation mark slides off the die's footprint when split.
        g.group(x < 0 ? 'comma' : 'bang', () => g.stamp(x + 18, 12, 22.1, x < 0 ? ',' : '!', 13, 'ink'));
        g.text(x, 40.1, 9.5, x < 0 ? '앞면' : '뒷면', 8, 'ink');
      }
      for (const x of [-99, 99]) {
        g.cyl(x, 0, 14, 7, 6, 'gold');
        g.cyl(x, 0, 20, 5, 47, 'steel');
        g.cyl(x, 0, 67, 7, 4, 'ink');
      }
      g.box(0, 0, 71, 218, 17, 5, 'steel', 3);
      press(g, -56, 0);
      press(g, 56, 1);
      return (_, m, t) => {
        g.move('comma', 9 * t('a'), 12 * t('a'), 0);
        g.move('bang', 9 * t('b'), 12 * t('b'), 0);
        g.move('press0', 0, 0, 24 * (1 - t('a')));
        g.move('press1', 0, 0, 24 * (1 - t('b')));
      };
    },
  },
  '02-03': {
    title: '운동회 깃발 인양기',
    hero: false,
    story:
      '응원단 친구가 깃발에 넣을 문구를 번호 [0, 2, 0, 1]로 보내 왔습니다. 사전마다 같은 번호 옆에 다른 말이 적혀 있습니다.',
    task: '‘가자 가자!’가 나오도록 사전을 골라 보세요. 선택지 하나에 세 조각이 왼쪽부터 0번, 1번, 2번 순서로 적혀 있습니다. ␣는 한 칸 띄우라는 뜻입니다.',
    limit: '깃발의 높이는 읽기 편하게 조절했습니다. 토큰 번호가 크다고 더 중요한 말은 아닙니다.',
    control: '사전의 번호 순서',
    steps: books.map((b) => b.join(' / ')),
    model(i) {
      const row = message.map((id) => books[i][id]),
        value = row.join('');
      return {
        value,
        pass: value === '가자␣가자!',
        why:
          '2번은 ‘' +
          row[1] +
          '’, 1번은 ‘' +
          row[3] +
          '’입니다. ' +
          [
            '느낌표가 가운데 왔습니다. 두 번째 자리의 번호 2가 공백인 사전을 찾아보세요.',
            '2번에서 한 칸을 띄우고 0번을 한 번 더 읽은 뒤 1번에서 느낌표를 붙였습니다.',
            '0번을 두 번 썼더니 두 곳에 빈칸이 생겼습니다. 첫 조각이 ‘가자’인지 보세요.',
          ][i],
      };
    },
    build(g) {
      for (const x of [-100, 100]) {
        g.cyl(x, 0, 0, 26, 8, 'ink');
        g.cyl(x, 0, 8, 20, 6, 'steel');
        for (const y of [-13, 13]) g.bolt(x, y, 14);
        g.cyl(x, 0, 14, 9, 12, 'blue');
        g.cyl(x, 0, 26, 4, 88, 'steel');
        g.cyl(x, 0, 114, 7, 5, 'gold');
        g.wheel(x, 5, 103, 8, 5, 'blue');
        g.rod([x - Math.sign(x) * 8, 5, 25], [x - Math.sign(x) * 8, 5, 103], 1, 'steel');
        g.rod([x + Math.sign(x) * 8, 5, 25], [x + Math.sign(x) * 8, 5, 103], 1, 'steel');
        g.wheel(x, 10, 25, 11, 5, 'red');
        g.group('winch' + x, () => g.rod([x, 13, 25], [x, 17, 25], 2, 'gold'));
      }
      g.group('banner', () => {
        g.rod([-92, 5, 67], [92, 5, 67], 3, 'gold');
        g.box(0, 5, 28, 168, 3, 36, 'blue');
        g.rod([-84, 5, 28], [84, 5, 28], 2, 'steel');
        message.forEach((id, j) => {
          const x = -60 + 40 * j;
          g.box(x, 6, 64, 8, 3, 6, 'steel');
          g.text(x, 6.6, 56, String(id), 10, 'chalk');
          books.forEach((b, k) =>
            g.group('word' + k + j, () => {
              g.box(x, 7, 32, 37, 2, 17, 'chalk');
              g.text(x, 8.1, b[id] === '␣' ? 44 : 40, b[id], 14, 'ink');
            }),
          );
        });
      });
      return (i) => {
        const lift = 30 * (1 - Math.abs(i - 1));
        g.move('banner', 0, 0, lift);
        for (const x of [-100, 100])
          g.move('winch' + x, 8 * Math.sin(lift / 11) * Math.sign(x), 0, 8 * Math.cos(lift / 11));
        books.forEach((_, k) =>
          message.forEach((_, j) => g.fade('word' + k + j, Math.max(0, 1 - Math.abs(i - k)))),
        );
      };
    },
  },
  '02-04': {
    title: '다섯 칸 조판대',
    hero: false,
    story:
      '위에는 토큰 세 개, 아래에는 다섯 개가 있습니다. 두 줄을 한꺼번에 읽으려면 오른쪽 빈 홈 두 곳을 채워야 합니다.',
    task: '글이 끝났거나 사전에 없는 말로 오해하지 않도록 알맞은 활자를 골라 보세요. 두 칸은 채점에서도 빼려고 합니다.',
    control: '빈 홈에 넣을 활자',
    steps: special.map((s) => '[' + s + ']'),
    limit:
      '연습용 사전에서는 글의 끝, 낯선 말, 길이 맞추기를 따로 표시합니다. 실제 모델의 표시 방법은 다를 수 있습니다.',
    model(i) {
      return {
        value: '[' + special[i] + '] × 2',
        pass: special[i] === '채움',
        why: [
          '[끝]은 글 한 편이 끝난 자리입니다. 여기서는 세 토큰을 쓰고 빈칸 두 개가 남았습니다.',
          '[모름]은 사전에 없는 말이 있던 자리입니다. 오른쪽 두 칸에는 처음부터 글이 없었습니다.',
          '세 토큰에 [채움] 두 개를 더하면 아랫줄처럼 다섯 칸입니다. 채점할 때는 [채움] 두 칸을 건너뜁니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(90, 43);
      g.box(0, 0, 5, 214, 108, 12, 'steel', 6);
      for (const y of [-48, -5, 38]) g.box(0, y, 17, 206, 4, 7, 'ink');
      for (const x of [-102, 102]) {
        g.box(x, 0, 17, 5, 100, 10, 'blue');
        for (const y of [-44, 44]) g.bolt(x, y, 27);
      }
      const tile = (x, y, z, c, s) => {
        g.box(x, y, z, 37, 35, 15, c, 3);
        g.stamp(x, y, z + 15.1, s, 11, 'ink');
        g.box(x, y + 17.5, z + 4, 13, 2, 5, 'ink');
      };
      for (const x of [40, 80]) {
        g.box(x, -26, 17, 35, 31, 1, 'ink');
        g.cyl(x, -43, 18, 3, 75, 'steel');
        g.cyl(x, -43, 93, 5, 3, 'gold');
      }
      ['비가', '왔다', '.'].forEach((s, j) => tile(-80 + j * 40, -26, 17, 'chalk', s));
      special.forEach((s, j) =>
        g.group('pad' + j, () => {
          for (const x of [40, 80]) {
            tile(x, -26, 18, ink[j], '[' + s + ']');
            g.cyl(x, -43, 33, 4, 5, 'steel');
          }
          g.box(60, -43, 38, 48, 6, 4, 'steel');
          g.cyl(60, -43, 42, 8, 5, ink[j]);
        }),
      );
      ['바람', '이', '분', '다', '.'].forEach((s, j) => tile(-80 + j * 40, 16, 17, 'chalk', s));
      return (i) =>
        special.forEach((_, j) => {
          const dist = Math.min(1, Math.abs(i - j));
          g.fade('pad' + j, 1 - dist);
          g.move('pad' + j, 0, 0, (2 - j) * 22 + dist * 5);
        });
    },
  },
  '02-05': {
    title: '토큰 절단 공장',
    hero: true,
    story:
      '‘사과즙’, ‘사과차’, ‘배잼’을 한 글자씩 자르면 여덟 조각입니다. 이 세 줄에서 자주 붙는 두 글자를 한 조각으로 등록해 새 가격표 ‘사과잼’도 읽어 봅시다.',
    task: '이웃한 한 쌍을 골라 세 가격표의 조각 수를 여덟 개에서 여섯 개로 줄여 보세요. 앞쪽에 켜진 초록불을 세면 세 가격표의 조각 수를 알 수 있습니다. 새 가격표에서 어느 칼이 들리는지도 보세요.',
    limit:
      '사, 과, 즙, 차, 배, 잼 순으로 0~5번을 주고 합친 조각은 6번으로 정합니다. 칼날은 글을 나누는 경계를 나타냅니다. 여기서는 한글 한 자를 한 조각으로 보고 시작합니다.',
    control: '사전에 넣을 한 쌍',
    steps: rules.map((s) => (s ? [...s].join(' + ') : '합치지 않기')),
    model(i) {
      const rule = rules[i],
        { output, ids, count, joined, hits } = shop(rule);
      return {
        joined,
        hits,
        count,
        value: (rule ? rule + ' · ' : '') + count + '조각 · 새 표 [' + ids.join(', ') + ']',
        pass: count === 6 && joined === 1,
        why:
          (rule
            ? '세 줄에서 ‘' + rule + '’ 조합이 ' + hits + '번 나와 ' + hits + '조각 줄었습니다. '
            : '아직 두 칼이 모두 내려와 있습니다. 세 가격표에서 두 번 붙어 나온 쌍을 찾아보세요. ') +
          '새 표는 ‘' +
          output.join(' / ') +
          '’입니다. ' +
          (joined
            ? '사전에 한 줄 더 적고도 가격표를 읽는 데는 번호 두 개면 충분합니다.'
            : rule
              ? '고른 쌍이 ‘사과잼’ 안에 없어서 세 글자를 그대로 읽습니다.'
              : ''),
      };
    },
    build(g) {
      g.feet(101, 37);
      g.box(0, 0, 5, 230, 92, 8, 'ink', 7);
      g.box(0, 0, 13, 226, 90, 5, 'steel', 5);
      for (const y of [-36, 37]) for (const x of [-104, 104]) g.bolt(x, y, 18, 3);
      // The dies ride the bridge. Their blades clear the separating gaps.
      for (const x of [-78, 78]) {
        g.box(x, -16, 18, 18, 32, 9, 'blue', 3);
        for (const y of [-27, -6]) g.bolt(x, y, 27);
        g.cyl(x, -16, 27, 7, 65, 'steel');
        for (const z of [27, 84]) g.cyl(x, -16, z, 9, 7, 'gold');
      }
      for (const x of [-99, 99]) {
        g.box(x, -16, 18, 18, 30, 20, 'ink');
        g.cyl(x, -16, 38, 11, 4, 'gold');
        g.cyl(x, -16, 42, 9, 35, 'chalk');
        for (let z = 46; z < 77; z += 5) g.cyl(x, -16, z, 9.2, 1, 'steel');
        g.cyl(x, -16, 77, 11, 5, 'blue');
        g.bolt(x, -16, 82, 3);
        g.wheel(x, 5, 30, 12, 9, 'gold');
      }
      for (const y of [1, 25]) {
        g.box(0, y, 18, 164, 8, 6, 'ink');
        g.rod([-82, y, 26], [82, y, 26], 2, 'steel');
        for (const x of [-79, 79]) g.box(x, y, 18, 6, 10, 14, 'gold');
      }
      g.box(0, -16, 92, 177, 23, 10, 'blue', 4);
      g.box(0, 0, 92, 148, 26, 9, 'steel', 3);
      rules.forEach((s, k) => g.group('rule' + k, () => g.text(5, 13.1, 96.5, s || '한 자', 8, 'ink')));
      for (const x of [-78, 78]) g.bolt(x, -16, 102, 4);
      for (const [j, x] of [-24, 24].entries()) {
        g.group('die' + j, () => {
          g.box(x, 10, 28, 3, 30, 32, 'steel');
          g.box(x, 10, 60, 15, 32, 7, 'red', 2);
          for (const y of [1, 19]) g.bolt(x, y, 67);
          g.cyl(x, 10, 67, 4, 37, 'steel');
          g.cyl(x, 10, 104, 9, 4, 'red');
        });
        g.cyl(x, 10, 101, 8, 3, 'gold');
      }
      ['사', '과', '잼'].forEach((s, j) => {
        const x = 48 * (j - 1);
        g.group('type' + j, () => {
          g.box(x, 13, 28, 33, 34, 31, 'chalk', 2);
          g.text(x, 30.1, 48, s, 16, 'ink');
          g.box(x, 31, 29, 31, 2, 10, 'blue', 1);
          g.text(x, 32.1, 34, String(pieces.indexOf(s)), 9, 'chalk');
        });
      });
      g.group('six', () => {
        g.box(-24, 34, 29, 66, 3, 11, 'mint');
        g.text(-24, 35.6, 35, '6', 11, 'ink');
      });
      for (const x of [-90, 90]) {
        g.box(x, 23, 18, 24, 23, 18, 'steel', 4);
        for (const dx of [-7, 7]) g.bolt(x + dx, 23, 36);
        g.wheel(x, 39, 28, 11, 8, 'blue');
      }
      g.box(0, 38, 18, 138, 8, 3, 'ink');
      for (let j = 0; j < 8; j++) {
        const x = 15 * (j - 3.5);
        g.group('piece' + j, () => g.box(x, 38, 21, 12, 8, 4, 'mint', 2));
      }
      return (i, m, t) => {
        rules.forEach((_, k) => g.fade('rule' + k, 1 - Math.abs(i - k)));
        const joined = t('joined');
        const rise = Math.min(1, 2 * joined);
        g.move('die0', 0, 0, 25 * rise);
        const slide = Math.max(0, 2 * joined - 1);
        g.move('type0', 7.5 * slide, 0, 0);
        g.move('type1', -7.5 * slide, 0, 0);
        g.fade('six', slide);
        g.move('six', 0, 0, (1 - slide) * -8);
        for (let j = 0; j < 8; j++) g.fade('piece' + j, t('count') - j);
      };
    },
  },
  '02-06': {
    title: '영어 문장 릴 판독기',
    hero: false,
    story:
      '“Harry Potter was a wizard.”에는 영어 단어 다섯 개가 있습니다. GPT-2 사전으로 읽은 테이프에는 여섯 조각이 감겨 있습니다.',
    task: '판독창을 움직여 마침표 한 개에 붙은 번호를 찾으세요. ␣는 공백 한 칸입니다.',
    limit:
      '이 한 줄을 GPT-2 토크나이저로 읽은 결과입니다. 테이프 한 칸은 한 토큰입니다. 글자 수와 칸 너비는 관계가 없습니다.',
    control: '판독할 자리',
    steps: sentence.map((_, j) => j + 1 + '번째'),
    model(i) {
      const [s, id] = sentence[i];
      return {
        value: s + ' · ' + id + '번',
        pass: s === '.',
        why: [
          '첫 단어 앞에는 공백이 없습니다. 두 번째 단어의 왼쪽 끝을 보세요.',
          'Potter 앞의 한 칸도 이 조각에 들어 있습니다. 공백을 한 번 더 붙일 필요가 없습니다.',
          'was 앞의 공백도 373번에 들어 있습니다. 단어 세 개를 읽었습니다.',
          'a는 한 글자지만 앞에 공백을 달고 한 조각으로 읽힙니다.',
          '다섯 단어를 다 읽었지만 아직 문장의 마지막 점은 보이지 않습니다.',
          '13번은 마침표입니다. 단어 다섯 개를 다 읽은 뒤에도 이 조각 하나를 더 붙여야 문장이 완성됩니다.',
        ][i],
      };
    },
    build(g) {
      for (const x of [-79, 79]) {
        g.box(x, 0, 0, 36, 68, 8, 'ink', 5);
        g.box(x, -12, 8, 22, 24, 67, 'blue', 4);
        g.rod([x, 0, 68], [x, 14, 68], 6, 'steel');
        g.wheel(x, 8, 68, 35, 10, 'steel');
        g.group('reel' + x, () => g.rod([x, 13, 68], [x, 15, 68], 3, 'gold'));
      }
      g.box(0, 5, 19, 228, 13, 23, 'ink', 4);
      sentence.forEach(([s], j) => {
        const x = -90 + 36 * j;
        g.box(x, 13, 23, 35, 4, 16, 'chalk');
        g.text(x, 15.1, 31, s, s.length > 5 ? 7 : 10, 'ink');
      });
      for (const z of [20, 41]) g.rod([-112, 18, z], [112, 18, z], 2, 'gold');
      for (const x of [-111, 111]) g.box(x, 15, 18, 5, 11, 25, 'steel');
      g.group('lens', () => {
        for (const z of [17, 40]) g.box(-90, 18, z, 42, 9, 5, 'mint');
        for (const dx of [-19, 19]) g.box(-90 + dx, 18, 22, 4, 9, 18, 'mint');
        g.box(-90, 18, 22, 34, 2, 18, 'glass');
        g.box(-90, 18, 45, 46, 10, 21, 'blue', 4);
        sentence.forEach(([, id], j) =>
          g.group('code' + j, () => g.text(-90, 23.1, 56, String(id), 12, 'chalk')),
        );
        g.cyl(-90, 18, 66, 4, 8, 'gold');
      });
      return (i) => {
        g.move('lens', 36 * i);
        sentence.forEach((_, j) => g.fade('code' + j, 1 - Math.abs(i - j)));
        for (const x of [-79, 79]) g.move('reel' + x, 31 * Math.sin(i * 1.15), 0, 31 * Math.cos(i * 1.15));
      };
    },
  },
  '02-07': {
    title: '그림책 계수 주판',
    hero: false,
    story:
      '‘반짝 / 반짝’과 ‘반짝 / ! / !’ 두 줄을 보관했습니다. 첫 줄은 한 번만 읽습니다. 둘째 줄은 몇 번이고 더 읽을 수 있습니다.',
    task: '윗줄에서 왼쪽으로 모은 알 다섯 개는 보관한 양입니다. 아랫줄의 금색 알 두 개는 첫 줄을 한 번 읽은 양입니다. 초록색 알까지 합쳐 왼쪽에 여덟 개를 모아 보세요.',
    limit: '알 하나는 한 토큰을 뜻합니다. 주판의 오른쪽은 아직 세지 않은 알을 두는 곳입니다.',
    control: '둘째 줄을 읽는 횟수',
    steps: ['0회', '1회', '2회', '3회'],
    model(i) {
      const n = 2 + 3 * i;
      return {
        n,
        value: '보관 5개 · 읽기 ' + n + '개',
        pass: n === 8,
        why:
          '첫 줄 2개에 둘째 줄 3개를 ' +
          i +
          '번 더하면 ' +
          n +
          '개입니다. ' +
          (n === 8
            ? '같은 줄을 두 번 읽어도 보관한 글에 새 토큰은 늘어나지 않습니다.'
            : n < 8
              ? '둘째 줄을 한 번 더 읽으면 알 세 개가 왼쪽으로 갑니다.'
              : '둘째 줄을 한 번 덜 읽으면 세 알이 오른쪽으로 돌아갑니다.'),
      };
    },
    build(g) {
      for (const x of [-110, 110]) {
        g.box(x, 0, 0, 25, 58, 9, 'ink', 4);
        g.box(x, 0, 9, 14, 16, 92, 'gold', 4);
        g.bolt(x, 0, 101, 4);
      }
      for (const z of [10, 56, 95]) g.box(0, 0, z, 206, 10, 6, 'steel');
      for (const [k, z] of [79, 34].entries()) {
        g.rod([-104, 0, z], [104, 0, z], 2, 'steel');
        for (const x of [-101, 101]) g.rod([x - 2, 0, z], [x + 2, 0, z], 5, 'ink');
        for (let j = 0; j < 11; j++) {
          const x = -92 + j * 13;
          g.group('b' + k + '_' + j, () => {
            g.rod([x - 4, 0, z], [x + 4, 0, z], 5.8, k === 0 ? 'blue' : j < 2 ? 'gold' : 'mint');
            g.cyl(x, 0, z - 10, 5.5, 20, k === 0 ? 'blue' : j < 2 ? 'gold' : 'mint');
          });
        }
      }
      return (_, m, t) => {
        for (let j = 0; j < 11; j++) {
          g.move('b0_' + j, j < 5 ? 0 : 54);
          g.move('b1_' + j, 54 * Math.min(1, Math.max(0, j + 1 - t('n'))));
        }
      };
    },
  },
};
