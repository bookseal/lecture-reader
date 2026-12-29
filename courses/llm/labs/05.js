const captions = ['앞말 가리기', '돈을 맡긴', '팬에 볶은'];
const original = ['수아가', '빨간', '사과를', '먹었다'];
const memo = ['수요일', '교실', '노란'];
const shares = [
  [2, 1, 7],
  [1, 8, 1],
  [7, 2, 1],
];
const subjects = ['수아가', '공원에서', '달려요'];
const colors = ['blue', 'gold', 'mint'];
const roles = ['검색어', '목차 제목', '조리법'];
const line = ['나는', '배를', '깎았다'];
const vectors = [
  [0, 1],
  [1, 0],
  [2, 1],
];
const rain = ['오늘', '비가', '많이'];
const first = [6, 3],
  second = [2, 7];
const lengths = [1, 2, 3, 4];

function sum(values) {
  return values.reduce((a, b) => a + b, 0);
}
function dot(a, b) {
  return sum(a.map((e, j) => e * b[j]));
}
function dist(scores) {
  const positive = scores.map(Math.exp),
    total = sum(positive);
  return positive.map((x) => x / total);
}
function mix(p, v) {
  return v[0].map((_, k) => sum(p.map((x, j) => x * v[j][k])));
}
function context(p, v) {
  // Mirror the textbook arithmetic: round the weights, then multiply.
  return (
    '[' +
    mix(
      p.map((a) => +a.toFixed(3)),
      v,
    )
      .map((n) => n.toFixed(3))
      .join(', ') +
    ']'
  );
}
function percentage(p) {
  return (100 * p).toFixed(1) + '%';
}
function select(g, id, options, i) {
  options.forEach((_, j) => g.fade(id + j, Math.max(0, 1 - Math.abs(i - j))));
}
function step(i) {
  return 1 - Math.abs(i - Math.round(i)) * 2;
}
function caps(g, x, y, z) {
  for (const u of [-x, x]) for (const v of [-y, y]) g.bolt(u, v, z, 2.4);
}

export default {
  '05-01': {
    title: '자막 촬영대',
    hero: false,
    story:
      '동네 소개 영상을 편집하다가 자막 끝에 ‘은행’만 남았습니다. 한 장면은 저축 이야기이고 다른 장면은 가을 간식 이야기입니다.',
    task: '접시에 담을 수 있는 은행이 나오는 장면을 찍으려면 ‘은행’ 앞에 어떤 말을 놓아야 할까요?',
    control: '자막 앞부분',
    steps: captions,
    limit:
      '소품은 앞말에 따라 사람이 떠올린 모습입니다. 두 문장 모두 ‘은행’의 글자와 자리는 같습니다. 앞말을 섞기 전에는 이 말에 붙인 숫자도 같습니다.',
    model(i) {
      return {
        value: (i ? captions[i] : '…') + ' 은행',
        pass: i === 2,
        why: [
          '두 글자만으로는 돈을 맡기는 곳인지 열매인지 알기 어렵습니다. 앞말을 붙여 보세요.',
          '돈과 맡긴다는 행동이 단서입니다. 이 장면에는 은행 위치를 알리는 지도가 어울립니다.',
          '‘팬에 볶은’ 덕분에 먹는 열매라는 것을 알 수 있습니다. 이렇게 뜻을 짐작하게 해 주는 앞뒤의 말이 문맥입니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(95, 36);
      g.box(0, 0, 5, 225, 103, 12, 'ink', 6);
      g.box(0, 0, 17, 220, 100, 5, 'steel', 5);
      caps(g, 102, 40, 22);
      g.cyl(-78, 0, 22, 22, 6, 'blue');
      g.cyl(-78, 0, 28, 7, 40, 'steel');
      g.box(-78, 0, 68, 43, 34, 30, 'ink', 4);
      for (const x of [-90, -67]) g.wheel(x, 0, 108, 12, 8, 'steel');
      g.rod([-56, 0, 82], [-37, 0, 82], 11, 'blue');
      g.rod([-37, 0, 82], [-32, 0, 82], 14, 'ink');
      g.cyl(37, 0, 22, 46, 9, 'blue');
      g.cyl(37, 0, 31, 42, 6, 'chalk');
      g.group('prop1', () => {
        for (const [x, y, n] of [
          [23, -16, 6],
          [52, -5, 4],
          [29, 15, 2],
        ])
          for (let k = 0; k < n; k++) g.cyl(x, y, 37 + k * 5, 14, 5, 'gold');
      });
      g.group('prop2', () => {
        g.rod([0, 0, 44], [-43, 0, 53], 5, 'ink');
        g.rod([-46, 0, 54], [-25, 0, 49], 7, 'red');
        g.cyl(37, 0, 37, 39, 14, 'ink');
        g.cyl(37, 0, 51, 35, 2, 'steel');
        const nuts = [
          [27, -17],
          [46, -17],
          [19, 0],
          [37, 0],
          [55, 0],
          [28, 17],
          [46, 17],
        ];
        for (const [x, y] of nuts) g.cyl(x, y, 53, 8, 7, 'gold');
      });
      g.box(0, 50, 6, 160, 4, 19, 'chalk');
      captions.forEach((s, j) =>
        g.group('caption' + j, () => g.text(0, 52.1, 15, (j ? s : '…') + ' 은행', 13, 'ink')),
      );
      return (i) => {
        select(g, 'caption', captions, i);
        for (const j of [1, 2]) {
          const a = Math.min(1, Math.abs(i - j));
          g.move('prop' + j, 0, -39 * a, 0);
          g.fade('prop' + j, 1 - a);
        }
      };
    },
  },
  '05-02': {
    title: '번역 배선반',
    hero: false,
    story:
      '그림 아래 “수아가 빨간 사과를 먹었다”와 “Sua ate a red apple”이 적혀 있습니다. 영어의 두 번째 말 ate는 먹었다는 뜻입니다.',
    task: '아랫줄의 ate가 어떤 행동인지 짚어 주도록 윗줄에 플러그를 꽂아 보세요.',
    control: '윗줄의 연결 위치',
    steps: original,
    limit:
      '배선 하나는 사람이 고른 뜻의 짝입니다. 실제 번역 모델은 여러 자리에서 정보를 조금씩 가져올 수 있습니다.',
    model(i) {
      return {
        value: 'ate ↔ ' + original[i],
        pass: i === 3,
        why: [
          '누가 먹었는지 알려 주는 말입니다. 영어에서는 Sua입니다.',
          '순서는 둘 다 둘째이지만 ‘빨간’은 red입니다. 먹는 행동이 나오는 쪽으로 옮겨 보세요.',
          '‘사과를’은 무엇을 먹었는지 알려 줍니다. 영어에서는 apple을 찾아보세요.',
          '영어 둘째 말에서 한국어 넷째 말까지 건너갔습니다. 두 언어에서 같은 뜻의 말이 나오는 순서는 다를 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(92, 24);
      g.box(0, 0, 5, 218, 70, 8, 'ink', 5);
      g.box(0, -10, 13, 213, 16, 94, 'blue', 6);
      g.box(0, 0, 17, 204, 5, 86, 'ink', 3);
      original.forEach((s, j) => {
        const x = (j - 1.5) * 49;
        g.box(x, 4, 79, 45, 4, 20, 'chalk', 3);
        g.text(x, 6.1, 89, s, 12, 'ink');
        g.rod([x, 3, 66], [x, 9, 66], 8, 'steel');
        g.rod([x, 9, 66], [x, 10, 66], 5, 'ink');
        g.line([-40, 3, 39], [x, 3, 66], 1.5, 'steel');
        g.group('path' + j, () => g.rod([-40, 4, 39], [x, 4, 66], 2.8, 'mint'));
      });
      ['Sua', 'ate', 'a', 'red', 'apple'].forEach((s, j) => {
        const x = (j - 2) * 40;
        g.box(x, 6, 18, 38, 8, 19, j === 1 ? 'gold' : 'chalk');
        g.text(x, 10.1, 27, s, 10, 'ink');
        g.cyl(x, 6, 37, 3, 4, 'steel');
      });
      for (const x of [-98, 98]) g.box(x, 7, 58, 5, 11, 16, 'steel');
      g.rod([-98, 13, 66], [98, 13, 66], 1.8, 'steel');
      g.group('plug', () => {
        g.rod([-73.5, 10, 66], [-73.5, 19, 66], 5, 'gold');
        g.rod([-73.5, 19, 66], [-73.5, 27, 66], 9, 'red');
        g.rod([-73.5, 27, 66], [-73.5, 28, 66], 5, 'gold');
      });
      return (i) => {
        g.move('plug', i * 49, (1 - step(i)) * 14, 0);
        select(g, 'path', original, i);
      };
    },
  },
  '05-03': {
    title: '다섯 칸 메모 수첩',
    hero: false,
    story:
      '월요일에 민아에게 노란 우산을 빌려주고 수요일에 교실에서 돌려받았습니다. 친구가 메모 다섯 칸만 보고 우산을 찾아 주기로 했습니다.',
    task: '“우산은 무슨 색이야?”에 답할 수 있게 넷째 칸에 남길 말을 골라 보세요.',
    control: '넷째 칸에 적을 말',
    steps: memo,
    limit:
      '메모는 공간이 한정된 상황의 예입니다. 모델이 기억하는 숫자 한 칸에 낱말 하나씩 들어가는 것은 아닙니다.',
    model(i) {
      return {
        value: '메모 · ' + memo[i],
        pass: i === 2,
        why: [
          '돌려받은 날은 알 수 있지만 우산의 색은 빠졌습니다.',
          '돌려받은 장소를 알 수 있습니다. 색은 아직 알 수 없습니다.',
          '우산은 노란색입니다. 대신 언제 돌려받았는지는 빠졌습니다. 원문 각 자리에 기록을 두면 필요할 때 다시 참고할 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.box(0, 0, 0, 209, 123, 9, 'blue', 8);
      for (let j = 0; j < 6; j++) g.box(0, 0, 9 + j * 2, 202, 111, 2, 'chalk', 5);
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 24;
        g.cyl(x, -44, 21, 4, 1, 'ink');
        g.rod([x, -44, 21], [x, -44, 33], 2, 'gold');
        g.rod([x, -44, 33], [x, -59, 33], 2, 'gold');
        g.rod([x, -59, 33], [x, -59, 9], 2, 'gold');
      }
      ['월요일', '민아', '우산', '', '돌려받음'].forEach((s, j) => {
        const x = (j - 2) * 39;
        g.box(x, 6, 21, 37, 62, 3, j === 3 ? 'ink' : 'steel');
        if (s) g.stamp(x, 6, 24.1, s, s.length > 3 ? 8 : 11, 'ink');
      });
      memo.forEach((s, j) =>
        g.group('memo' + j, () => {
          g.box(39, 6, 24, 36, 61, 3, colors[j], 2);
          g.box(39, -17, 27, 32, 8, 5, 'chalk');
          g.stamp(39, 6, 27.1, s, 11, 'ink');
          g.cyl(39, -17, 32, 3, 7, 'red');
          g.box(39, -17, 39, 38, 4, 23, colors[j], 3);
          g.text(39, -14.9, 51, s, 11, j === 0 ? 'chalk' : 'ink');
        }),
      );
      return (i) =>
        memo.forEach((_, j) => {
          const a = Math.min(1, Math.abs(j - i));
          g.move('memo' + j, 0, 52 * a, 8 * a);
          g.fade('memo' + j, 1 - a);
        });
    },
  },
  '05-04': {
    title: '어텐션 교환기',
    hero: true,
    story:
      '“수아가 공원에서 달려요”를 영어로 옮깁니다. runs를 쓸 때는 행동이 중요했습니다. 이번에는 in the park라고 쓸 차례입니다. 장소를 알려 주는 말을 찾아보세요.',
    task: '스위치 하나가 10%입니다. 세 말 중 장소에 80%를 주고 나머지 두 말에 한 개씩 남도록 배분해 보세요.',
    control: '수아가 / 공원에서 / 달려요 순서로 배분',
    steps: shares.map((ns) => ns.join(' / ')),
    limit:
      '세 기록의 몫을 열 개의 스위치로 나타낸 예입니다. 실제 번역기는 10%보다 더 작은 차이도 계산합니다.',
    model(i) {
      const a = shares[i],
        count = sum(a);
      const result = {
        value: a.map((n) => Math.round((100 * n) / count) + '%').join(' · '),
        pass: a[1] === 8,
        why: [
          '일곱 개가 ‘달려요’에 가 있습니다. runs를 옮길 때 알맞은 배분입니다. 장소를 나타내는 둘째 말에 더 주세요.',
          '열 개 중 여덟 개가 ‘공원에서’로 갔습니다. 나머지 두 자리도 10%씩 남습니다. 어텐션은 세 자리의 정보를 이 비율만큼씩 섞습니다.',
          '‘수아가’는 누가 달리는지 알려 줍니다. 어디에서 달리는지 알려 주는 쪽에 더 많은 몫을 줘 보세요.',
        ][i],
      };
      let offset = 0;
      a.forEach((n, j) => {
        result['n' + j] = n;
        for (let k = 0; k < n; k++) result['contact' + offset++] = j;
      });
      return result;
    },
    build(g) {
      g.feet(99, 48);
      g.box(0, 0, 5, 235, 120, 12, 'ink', 6);
      g.box(0, 0, 17, 233, 117, 4, 'steel', 5);
      caps(g, 109, 53, 21);
      g.box(0, -40, 21, 219, 17, 85, 'ink', 5);
      subjects.forEach((s, j) => {
        const x = (j - 1) * 70;
        g.box(x, -29, 24, 64, 6, 79, 'steel', 2);
        g.box(x, -25, 84, 61, 4, 17, colors[j], 2);
        g.text(x, -22.9, 92, s, 12, j ? 'ink' : 'chalk');
        for (const dx of [-26, 26]) {
          g.rod([x + dx, -21, 27], [x + dx, -21, 81], 2, 'ink');
          g.cyl(x + dx, -21, 80, 3, 3, 'gold');
        }
        for (let k = 0; k <= 8; k++) g.line([x - 24, -25, 36 + 5 * k], [x - 19, -25, 36 + 5 * k], 1, 'ink');
        g.group('slider' + j, () => {
          g.box(x, -20, 27, 56, 6, 7, colors[j]);
          g.box(x, -17, 24, 36, 4, 13, 'chalk');
          shares.forEach((a, k) =>
            g.group('pct' + j + 'x' + k, () => g.text(x, -14.9, 30.5, a[j] * 10 + '%', 10, 'ink')),
          );
        });
      });
      // Ten parallel switches, with the same three detents under every handle.
      for (let j = 0; j < 10; j++) {
        const x = (j - 4.5) * 20;
        g.box(x, 19, 21, 14, 70, 3, 'ink', 4);
        colors.forEach((c, k) => {
          g.box(x, -6 + k * 25, 24, 13, 10, 1, c, 3);
        });
        g.group('key' + j, () => {
          g.cyl(x, -6, 25, 7, 4, 'steel');
          g.cyl(x, -6, 29, 3, 7, 'gold');
          g.cyl(x, -6, 36, 8, 6, 'red');
          g.cyl(x, -6, 42, 6, 1, 'chalk');
          g.stamp(x, -6, 43.1, String(j + 1), 8, 'ink');
        });
      }
      for (const sign of [-1, 1])
        for (const [j, c] of colors.entries()) g.cyl(108 * sign, -6 + j * 25, 21, 4, 4, c);
      return (i, m, t) => {
        subjects.forEach((_, j) => {
          g.move('slider' + j, 0, 0, 6 + 5 * t('n' + j));
          select(g, 'pct' + j + 'x', shares, i);
        });
        for (let k = 0; k < 10; k++) g.move('key' + k, 0, 25 * t('contact' + k));
      };
    },
  },
  '05-05': {
    title: '번역 기록 승강기',
    hero: false,
    story:
      '위층에는 원문 ‘나는 / 밥을 / 먹는다’가 있고 아래층에는 번역하다 만 ‘I / eat’이 있습니다. eat 다음에 어떤 음식을 적어야 할지 알아봅시다.',
    task: '‘무엇을’ 먹는지 확인할 수 있는 기록으로 승강기를 옮겨 보세요.',
    control: 'eat에서 찾아갈 곳',
    steps: ['아래층 I', '위층 나는', '위층 밥을'],
    limit:
      '번역기의 원문 기록과 번역문 기록을 두 층에 나눴습니다. 한 입력 안에서만 정보를 모으면 여러 언어가 섞여 있어도 셀프 어텐션입니다.',
    model(i) {
      return {
        floor: i === 0 ? 0 : 1,
        col: i === 2 ? 1 : 0,
        pass: i === 2,
        value: i === 0 ? '셀프 어텐션' : '크로스 어텐션 · ' + (i === 1 ? '나는' : '밥을'),
        why: [
          '같은 번역문 안에서 I를 봤습니다. 누가 먹는지 알 수 있지만 음식은 아직 모릅니다.',
          '원문으로 건너왔으니 크로스 어텐션입니다. 첫 말은 먹는 사람을 가리킵니다. 그다음 말도 살펴보세요.',
          '번역문에서 원문 쪽으로 건너와 ‘밥을’에 닿았습니다. 이제 rice를 붙여 I eat rice라고 쓸 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(92, 26);
      g.box(0, 0, 5, 212, 70, 10, 'steel', 5);
      for (const x of [-96, 96]) {
        g.box(x, -5, 15, 12, 26, 92, 'blue');
        g.box(x, -3, 107, 16, 38, 7, 'ink');
        g.bolt(x, -5, 114);
      }
      for (const [z, words] of [
        [19, ['I', 'eat']],
        [64, ['나는', '밥을', '먹는다']],
      ]) {
        g.box(0, -8, z, 180, 19, 6, 'gold');
        words.forEach((s, j) => {
          const x = (j - 1) * 58;
          g.box(x, -8, z + 6, 54, 13, 26, 'chalk', 3);
          g.text(x, -1.4, z + 22, s, 12, 'ink');
        });
      }
      for (const z of [20, 111]) g.rod([-96, 16, z], [96, 16, z], 3, 'steel');
      g.wheel(99, 15, 93, 12, 7, 'gold');
      g.group('shaft', () => {
        for (const x of [-78, -18]) {
          g.rod([x, 16, 20], [x, 16, 111], 2, 'ink');
          for (const z of [20, 111]) g.box(x, 16, z - 4, 11, 9, 8, 'steel');
        }
      });
      g.group('lift', () => {
        for (const x of [-78, -18]) g.box(x, 16, 31, 5, 8, 36, 'mint');
        for (const z of [30, 62]) g.box(-48, 16, z, 65, 8, 5, 'mint');
      });
      return (_, m, t) => {
        g.move('shaft', 58 * t('col'));
        g.move('lift', 58 * t('col'), 0, 45 * t('floor'));
      };
    },
  },
  '05-06': {
    title: '내적 파이프 오르간',
    hero: false,
    story:
      '번역기가 ‘나는 / 배를 / 깎았다’를 모두 읽었습니다. 한 말을 기준으로 고르세요. 그 말과 다른 말의 왼쪽 수끼리 곱하고, 오른쪽 수끼리 곱한 뒤 두 결과를 더합니다.',
    task: '세 파이프의 점수가 차례로 0, 1, 2가 되도록 기준을 골라 보세요. 기준도 자기 자신과 비교합니다.',
    limit:
      '높이는 두 벡터의 내적입니다. 2점이 2%라는 뜻은 아닙니다. 여기서는 이미 끝까지 읽은 원문을 살핍니다.',
    control: '비교 기준',
    steps: line.map((s, j) => s + ' [' + vectors[j].join(', ') + ']'),
    model(i) {
      const scores = vectors.map((v) => dot(vectors[i], v));
      return {
        value: scores.join(' · ') + '점',
        pass: scores.join() === '0,1,2',
        s0: scores[0],
        s1: scores[1],
        s2: scores[2],
        why: [
          '[0, 1]을 곱해 더하면 오른쪽 숫자만 남습니다. 첫째와 셋째는 1점으로 같습니다.',
          '[1, 0]을 곱해 더하면 왼쪽 숫자만 남습니다. ‘배를’ 자리에서 비교하니 ‘깎았다’의 2점이 가장 큽니다.',
          '[2, 1]을 자기 자신과 비교하면 2 × 2 + 1 × 1 = 5점입니다. 왼쪽 수만 남기는 기준을 찾아보세요.',
        ][i],
      };
    },
    build(g) {
      g.feet(79, 24);
      g.box(0, 0, 5, 201, 80, 12, 'blue', 6);
      g.box(0, 0, 17, 196, 75, 6, 'gold');
      line.forEach((s, j) => {
        const x = 61 * (j - 1);
        g.cyl(x, -9, 23, 24, 8, 'ink');
        g.cyl(x, -9, 31, 21, 16, 'steel');
        g.cyl(x, -9, 47, 23, 4, 'blue');
        for (let k = 0; k < 5; k++)
          g.group('pipe' + j + 'x' + k, () => g.cyl(x, -9, 51 + k * 11, 13, 11, 'steel'));
        g.group('top' + j, () => {
          g.cyl(x, -9, 51, 17, 6, colors[j]);
          g.cyl(x, -9, 57, 13, 8, 'ink');
          g.cyl(x, -9, 65, 16, 4, 'gold');
          for (let r = 0; r <= 5; r++)
            g.group('mark' + j + 'x' + r, () => g.stamp(x, -9, 69.1, String(r), 12, 'ink'));
        });
        // A pressed key selects the comparison vector.
        g.group('piano' + j, () => {
          g.box(x, 25, 23, 53, 24, 12, 'chalk', 3);
          g.text(x, 37.1, 29, s, 10, 'ink');
          g.stamp(x, 25, 35.1, '[' + vectors[j].join(', ') + ']', 10, 'ink');
        });
      });
      return (i, m, t) =>
        line.forEach((_, j) => {
          const score = t('s' + j);
          g.move('top' + j, 0, 0, 11 * score);
          for (let k = 0; k < 5; k++) {
            g.fade('pipe' + j + 'x' + k, score > k ? 1 : 0);
            g.move('pipe' + j + 'x' + k, 0, 0, -11 * Math.min(1, Math.max(0, k + 1 - score)));
          }
          for (let r = 0; r <= 5; r++) g.fade('mark' + j + 'x' + r, 1 - Math.abs(score - r));
          g.move('piano' + j, 0, 0, -7 * Math.max(0, 1 - Math.abs(i - j)));
        });
    },
  },
  '05-07': {
    title: '소프트맥스 배합 저울',
    hero: false,
    story:
      '‘나는 / 배를 / 깎았다’ 세 자리의 단서를 섞습니다. 앞의 두 점수는 0점과 1점입니다. 마지막 점수를 바꾸면 세 자리의 몫이 함께 달라집니다.',
    task: '파란 추 왼쪽은 ‘나는’, 두 추 사이는 ‘배를’, 금색 추 오른쪽은 ‘깎았다’의 몫입니다. 마지막 몫이 약 66.5%가 되도록 점수를 바꿔 보세요.',
    limit:
      '가로 눈금 전체가 100%입니다. 섞을 숫자는 순서대로 [0, 1], [1, 0], [2, 1]입니다. 각 몫을 소수 셋째 자리까지 반올림해 해당 숫자에 곱합니다.',
    control: '‘깎았다’의 점수',
    steps: ['0점', '1점', '2점', '3점'],
    model(i) {
      const p = dist([0, 1, i]);
      return {
        a: p[0],
        b: p[0] + p[1],
        value: p.map(percentage).join(' · '),
        pass: percentage(p[2]) === '66.5%',
        why:
          '점수를 양수로 바꾸는 exp를 적용한 뒤 각각을 전체 합으로 나눴습니다. 이 비율대로 섞은 결과는 ' +
          context(p, vectors) +
          '입니다. ' +
          [
            '양 끝이 0점이라 두 몫이 서로 같습니다. 0점에도 몫이 생깁니다.',
            '‘배를’과 ‘깎았다’의 점수가 같으니 몫도 같습니다. 반올림한 세 몫의 합은 99.9%입니다.',
            '‘깎았다’가 가장 크지만 ‘나는’에서도 약 9%를 가져왔습니다.',
            '마지막 점수를 더 높이니 앞의 두 자리에서 가져오는 비율이 모두 줄었습니다.',
          ][i],
      };
    },
    build(g) {
      for (const x of [-103, 103]) {
        g.cyl(x, 0, 0, 20, 7, 'ink');
        g.cyl(x, 0, 7, 16, 7, 'blue');
        g.cyl(x, 0, 14, 6, 72, 'steel');
        g.cyl(x, 0, 86, 9, 6, 'gold');
      }
      g.box(0, 0, 15, 201, 16, 9, 'steel');
      line.forEach((s, j) => {
        const x = (j - 1) * 60;
        g.box(x, 0, 19, 31, 21, 5, 'ink');
        g.box(x, 0, 24, 54, 33, 22, colors[j], 4);
        g.text(x, 16.6, 35, s, 11, j ? 'ink' : 'chalk');
        for (const dx of [-15, 15]) g.bolt(x + dx, 0, 46);
        g.cyl(x, -8, 46, 7, 2, 'steel');
        g.cyl(x, -8, 48, 5, 1, 'gold');
      });
      g.box(0, 0, 68, 205, 10, 18, 'chalk');
      for (let j = 0; j <= 20; j++)
        g.line([-95 + 9.5 * j, 5.1, 68], [-95 + 9.5 * j, 5.1, j % 2 ? 72 : 75], 1, 'ink');
      for (let j = 0; j <= 4; j++) g.text(-95 + j * 47.5, 5.2, 80.5, String(25 * j), 8);
      g.rod([-101, 6, 66], [101, 6, 66], 2.5, 'steel');
      for (const [j, k] of ['a', 'b'].entries())
        g.group('weight' + k, () => {
          const c = j ? 'gold' : 'blue';
          g.box(-95, 7, 61, 9, 10, 9, c);
          g.cyl(-95, 7, 60, 5, 3, 'ink');
          g.cyl(-95, 7, 52, 6, 8, c);
          g.cyl(-95, 7, 50, 8, 3, 'ink');
          g.cyl(-95, 7, 70, 2, 3, c);
          g.cyl(-95, 7, 73, 2, 2, c);
        });
      for (const x of [-99, 99]) g.bolt(x, 0, 92);
      return (_, m, t) => {
        for (const k of ['a', 'b']) g.move('weight' + k, 190 * t(k));
      };
    },
  },
  '05-08': {
    title: '조리법 도서관',
    hero: false,
    story:
      '사과 파이를 구우려고 도서관에서 ‘사과 파이’를 검색했습니다. 목차에서 같은 제목을 찾았습니다. 이제 집에 가져갈 내용을 고릅니다.',
    task: '실제로 밀가루 양과 굽는 방법이 적혀 있는 곳을 비춰 보세요. 그 내용이 어텐션에서 가져오는 값 V입니다.',
    limit:
      '책을 찾는 과정에 세 역할을 빗댔습니다. 모델은 한 자리에서도 Q, K, V 세 가지를 모두 숫자로 만듭니다.',
    control: '독서등을 비출 곳',
    steps: roles,
    model(i) {
      return {
        value: roles[i] + ' · ' + ['Q', 'K', 'V'][i],
        pass: i === 2,
        why: [
          '검색어 Q는 무엇을 찾을지 알려 줍니다. ‘사과 파이’라는 말만으로는 밀가루를 얼마나 쓸지 알 수 없습니다.',
          '목차 제목 K는 검색어와 대조할 표식입니다. 조리법이 어느 쪽에 있는지 확인했다면 그 페이지를 펼쳐 보세요.',
          '조리법 V에서 필요한 양과 순서를 확인할 수 있습니다. 질문 Q와 표식 K를 대조하고, 그 결과에 따라 실제로 가져오는 내용은 V입니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(95, 37);
      g.box(0, 0, 5, 216, 99, 11, 'ink', 6);
      for (const x of [-97, 97]) {
        g.box(x, -31, 16, 12, 24, 80, 'steel', 4);
        g.cyl(x, -31, 96, 7, 5, 'gold');
      }
      g.rod([-97, -31, 88], [97, -31, 88], 5, 'blue');
      roles.forEach((s, j) => {
        const x = (j - 1) * 65;
        g.box(x, 10, 16, 59, 64, 5, colors[j], 4);
        g.box(x, 10, 21, 55, 62, 18, 'chalk', 3);
        g.box(x - 27, 10, 20, 5, 63, 20, colors[j]);
        g.box(x + 16, -22, 34, 10, 9, 2, 'red');
        g.box(x + 16, -26, 28, 10, 2, 7, 'red');
        g.box(x, 10, 39, 59, 64, 4, colors[j], 4);
        g.box(x, 10, 43, 53, 57, 2, 'chalk');
        for (const y of [-1, 5, 11, 17, 23])
          g.line([x - 19, y, 45.1], [x + (y === 23 ? 4 : 18), y, 45.1], 1, 'steel');
        g.text(x, 41.1, 28, s, 11, 'ink');
        g.group('light' + j, () => g.box(x, 10, 45, 52, 56, 1, 'glass'));
        g.stamp(x, 0, 46, ['Q', 'K', 'V'][j], 18, 'ink');
      });
      g.group('lamp', () => {
        g.box(-65, -31, 81, 26, 16, 15, 'steel', 4);
        g.rod([-65, -25, 88], [-65, 9, 88], 4, 'ink');
        g.cyl(-65, 9, 78, 9, 15, 'steel');
        g.cyl(-65, 9, 73, 15, 7, 'red');
        g.cyl(-65, 9, 70, 18, 5, 'gold');
      });
      return (i) => {
        g.move('lamp', i * 65);
        select(g, 'light', roles, i);
      };
    },
  },
  '05-09': {
    title: '점수 간격 압축기',
    hero: false,
    story:
      '‘돈을 / 맡긴 / 은행’에서 ‘은행’의 질문 Q를 각 자리의 표식 K와 대조했습니다. 세 점수는 4, 2, 0점입니다. K 한 줄에는 숫자가 네 개 있습니다.',
    task: '자기 자신과 곱하면 K의 칸 수가 되는 값으로 세 점수를 나눠 보세요. 빨간 판이 처음 거리의 절반에 옵니다.',
    control: '세 점수를 나눌 수',
    steps: lengths.map((n) => String(n)),
    limit:
      '왼쪽이 0점입니다. 점수가 가장 큰 ‘돈을’은 오른쪽 빨간 판, ‘맡긴’은 가운데 금색 판, ‘은행’은 왼쪽 흰 판입니다.',
    model(i) {
      const n = lengths[i],
        scores = [4, 2, 0].map((s) => s / n),
        p = dist(scores);
      return {
        span: 4 / n,
        value: '[' + scores.map((s) => +s.toFixed(2)).join(', ') + ']점',
        pass: n * n === 4,
        why:
          n +
          ' × ' +
          n +
          ' = ' +
          n * n +
          '입니다. ' +
          [
            '원래 점수 그대로라 첫째 자리에 몫이 몰렸습니다.',
            'K의 네 칸에 맞습니다. 세 자리의 내용 V인 [4, 0], [0, 4], [1, 1]을 이 비율로 섞으면 ' +
              context(p, [
                [4, 0],
                [0, 4],
                [1, 1],
              ]) +
              '입니다.',
            '원문의 세 자리는 K 한 줄의 길이와 다릅니다.',
            '네 칸을 그대로 나눌 수로 쓰면 간격이 너무 좁습니다.',
          ][i] +
          ' 세 몫은 약 ' +
          p.map(percentage).join(', ') +
          '입니다.',
      };
    },
    build(g) {
      for (const x of [-97, 97]) {
        g.box(x, 0, 0, 22, 78, 9, 'ink');
        g.box(x, 0, 9, 14, 70, 69, 'blue');
        for (const y of [-28, 28]) g.bolt(x, y, 78);
      }
      g.box(0, 0, 9, 188, 53, 8, 'steel');
      for (const y of [-19, 19]) g.rod([-90, y, 30], [90, y, 30], 4, 'steel');
      g.rod([-94, 0, 55], [94, 0, 55], 4, 'ink');
      for (let j = 0; j < 39; j++) g.rod([j * 4.5 - 86, 0, 55], [j * 4.5 - 85, 0, 55], 4.4, 'steel');
      for (const j of [0, 1, 2])
        g.group('plate' + j, () => {
          const c = ['chalk', 'gold', 'red'][j];
          g.box(-78, 0, 20, 11, 55, 60, c, 3);
          g.box(-78, 31, 30, 3, 8, 7, c);
          for (const y of [-19, 19]) g.bolt(-78, y, 80);
          g.rod([-84, 0, 55], [-72, 0, 55], 8, c);
        });
      g.box(0, 32, 10, 185, 6, 20, 'chalk');
      for (let j = 0; j <= 16; j++) {
        const x = -78 + 9.75 * j;
        g.line([x, 35, 30], [x, 35, j % 4 ? 26 : 23], 1, 'ink');
        if (j % 4 === 0) g.text(x, 35.1, 17, String(j / 4), 10, 'ink');
      }
      g.rod([104, 0, 55], [120, 0, 55], 6, 'gold');
      g.group('crank', () => g.rod([120, -8, 55], [120, 8, 55], 3, 'ink'));
      return (_, m, t) => {
        const span = t('span');
        g.move('plate1', 19.5 * span);
        g.move('plate2', 39 * span);
        g.move('crank', 0, 0, 0, span * 75, [120, 0, 55]);
      };
    },
  },
  '05-10': {
    title: '미래 선로 차단기',
    hero: false,
    story:
      '“오늘 비가 많이 왔다”에서 첫 말 ‘오늘’까지만 읽고 뒷말을 맞힙니다. 정답 줄은 가렸지만 입력 줄에 ‘오늘 / 비가 / 많이’가 그대로 보입니다.',
    task: '‘오늘’만 단서로 남도록 차단기를 내려 보세요.',
    limit: '닫힌 선로는 정보를 가져올 수 없는 자리입니다. 학습할 때 정답은 따로 보관해 채점합니다.',
    control: '차단할 자리',
    steps: ['모두 열기', '비가', '많이', '비가와 많이'],
    model(i) {
      const open = [1, +(i % 2 === 0), +(i < 2)];
      return {
        b: open[1],
        c: open[2],
        pass: sum(open) === 1,
        value: '참고 · ' + rain.filter((_, j) => open[j]).join(' / '),
        why: [
          '맞혀야 할 ‘비가’를 보고 있습니다. 그 뒤의 단서도 보입니다.',
          '‘비가’는 막았습니다. 하지만 그 뒤에 나오는 ‘많이’도 아직 읽지 않은 말입니다.',
          '‘많이’만 막으면 바로 다음 말인 ‘비가’가 남습니다. 답을 미리 볼 수 있습니다.',
          '첫 말만 남았습니다. 지금 자리보다 뒤에 있는 모든 정보를 막는 규칙이 인과 마스크입니다.',
        ][i],
      };
    },
    build(g) {
      g.box(0, 0, 0, 218, 110, 7, 'steel', 5);
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 70;
        for (let n = 0; n < 6; n++) g.box(x, n * 18 - 45, 7, 46, 9, 3, 'ink');
        for (const dx of [-14, 14]) g.box(x + dx, 0, 10, 4, 105, 4, 'steel');
        g.cyl(x, -42, 10, 3, 33, 'ink');
        g.box(x, -42, 43, 56, 6, 24, 'chalk', 4);
        g.text(x, -38.9, 55, rain[j], 14, 'ink');
        g.box(x - 26, 10, 7, 10, 13, 66, 'blue', 2);
        g.cyl(x - 26, 10, 73, 4, 4, 'gold');
        g.group('gate' + j, () => {
          g.box(x, 10, 17, 59, 8, 10, 'red', 2);
          for (const dx of [-16, 0, 16]) g.box(x + dx, 14, 17, 7, 1, 10, 'chalk');
        });
        g.group('train' + j, () => {
          for (const dx of [-14, 14]) g.box(x + dx, -19, 14, 6, 16, 4, 'ink');
          g.box(x, -19, 18, 38, 24, 16, 'mint', 6);
          g.box(x, -19, 34, 31, 15, 5, 'blue', 4);
          g.text(x, -6.9, 26, rain[j], 10, 'ink');
        });
      }
      return (_, m, t) =>
        [1, t('b'), t('c')].forEach((open, j) => {
          g.move('gate' + j, 0, 0, 39 * Math.min(1, 2 * open));
          g.move('train' + j, 0, 61 * Math.max(0, 2 * open - 1), 0);
        });
    },
  },
  '05-11': {
    title: '인과 마스크 전광판',
    hero: false,
    story:
      '‘오늘 / 비가 / 많이’에서 둘째 줄은 ‘비가’까지 읽은 상태입니다. 세 칸의 점수가 1, 2, 9점입니다. 가장 높은 9점은 아직 읽지 않은 ‘많이’에 붙어 있습니다. 오른쪽 빨간 계기는 ‘많이’의 몫이 클수록 올라갑니다.',
    task: '둘째 줄의 첫 두 칸은 그대로 쓰고 ‘많이’에서 가져오는 몫은 정확히 0으로 만들어 보세요.',
    limit:
      '○는 계산에 쓰는 칸, ×는 뺀 칸입니다. 훈련 중 일부 연결을 무작위로 끄는 드롭아웃과 별개로, 미래는 언제나 가려야 합니다.',
    control: '둘째 줄의 마지막 칸',
    steps: ['9점 그대로', '0점으로 수정', '계산에서 제외'],
    model(i) {
      const scores = [
        [1, 2, 9],
        [1, 2, 0],
        [1, 2],
      ][i];
      const weights = dist(scores);
      if (i === 2) weights.push(0);
      return {
        future: weights[2],
        closed: +(i === 2),
        pass: weights[2] === 0,
        value: '[' + weights.map((n) => n.toFixed(i === 0 ? 4 : 3)).join(', ') + ']',
        why: [
          '9점인 ‘많이’가 거의 모든 몫을 가져갔습니다. ‘비가’까지만 읽어야 하는데 뒷말이 새어 들어왔습니다.',
          '0점도 양수로 바꾸는 exp 계산을 거치면 1이 됩니다. 그래서 미래 칸의 몫이 아직 ' +
            percentage(weights[2]) +
            '입니다.',
          '1점과 2점만 소프트맥스로 나눴습니다. 앞의 두 몫이 합쳐서 1이고, 가린 칸은 9점이어도 몫이 0입니다.',
        ][i],
      };
    },
    build(g) {
      for (const x of [-77, 77]) {
        g.box(x, 0, 0, 30, 57, 7, 'ink');
        g.box(x, 0, 7, 14, 10, 20, 'steel');
        g.bolt(x, 19, 7);
      }
      g.box(-8, -3, 19, 177, 13, 90, 'blue', 4);
      rain.forEach((s, j) => {
        const x = -24 + 36 * j;
        g.text(x, 3.6, 100, s, 10, 'chalk');
        g.text(-75, 3.6, 79 - j * 23, s, 10, 'chalk');
        for (let k = 0; k < 3; k++) {
          const z = 79 - k * 23;
          g.box(x, 5, z - 10, 32, 5, 20, 'ink', 2);
          const dynamic = k === 1 && j === 2;
          g.box(x, 8, z - 8, 28, 2, 16, k >= j || dynamic ? 'mint' : 'steel');
          g.box(x, 8, z - 10, 29, 3, 2, 'gold');
          if (!dynamic) g.text(x, 9.1, z, k >= j ? '○' : '×', 14, 'ink');
          else {
            g.group('nine', () => g.text(x, 9.1, z, '9', 14, 'ink'));
            g.group('zero', () => g.text(x, 9.1, z, '0', 14, 'ink'));
          }
        }
      });
      for (const x of [30, 74]) g.box(x, 7, 25, 4, 8, 77, 'steel');
      for (const z of [46, 66]) g.rod([30, 11, z], [74, 11, z], 1, 'gold');
      g.group('cover', () => {
        g.box(51, 12, 46, 32, 4, 20, 'steel', 2);
        g.text(51, 14.1, 56, '×', 14, 'ink');
      });
      g.rod([94, 0, 20], [94, 0, 101], 4, 'steel');
      g.box(101, 0, 25, 7, 6, 77, 'chalk');
      for (let k = 0; k <= 10; k++) g.line([99, 3, 31 + 6.4 * k], [104, 3, 31 + 6.4 * k], 1, 'ink');
      g.box(86, 0, 19, 25, 14, 7, 'ink');
      g.box(86, 0, 101, 25, 14, 7, 'ink');
      g.group('meter', () => g.cyl(94, 0, 27, 10, 8, 'red'));
      return (i, m, t) => {
        g.fade('nine', 1 - i);
        g.fade('zero', i);
        g.move('cover', 0, 0, -25 * (1 - t('closed')));
        g.fade('cover', t('closed'));
        g.move('meter', 0, 0, 64 * t('future'));
      };
    },
  },
  '05-12': {
    title: '두 줄 활자 조립기',
    hero: false,
    story:
      '‘팬에 볶은 은행’에서 두 헤드가 모은 단서입니다. 첫째 헤드는 [6, 3], 둘째 헤드는 [2, 7]입니다. 두 줄에서 앞의 수는 ‘팬에’, 뒤의 수는 ‘볶은’에서 온 값입니다.',
    task: '첫째 헤드부터 순서대로 놓고 네 수를 하나도 잃지 않게 한 줄로 조립해 보세요.',
    limit:
      '이어 붙인 값은 다음 계산의 재료입니다. 실제로는 여기에 가중치를 곱해 더하는 출력 투영을 거칩니다.',
    control: '두 줄을 모으는 방법',
    steps: ['같은 칸 더하기', '둘째부터 붙이기', '첫째부터 붙이기'],
    model(i) {
      const output = [first.map((n, j) => n + second[j]), [...second, ...first], [...first, ...second]][i];
      return {
        a: [0, 45, -45][i],
        b: [0, -45, 45][i],
        join: +(i === 0),
        pass: output.join() === '6,3,2,7',
        value: '[' + output.join(', ') + ']',
        why: [
          '첫 칸은 6 + 2 = 8, 둘째 칸은 3 + 7 = 10입니다. 두 줄이 두 칸으로 줄어들어 첫째 헤드에서 얼마가 왔는지 구별하기 어렵습니다.',
          '네 값이 모두 남았습니다. 그런데 첫 두 칸은 둘째 헤드가 보낸 값입니다.',
          '첫째 헤드의 6과 둘째 헤드의 2가 첫 칸과 셋째 칸에 남았습니다. 이제 두 헤드가 ‘팬에’에서 가져온 값을 따로 꺼낼 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(99, 30);
      g.box(0, 0, 5, 223, 84, 11, 'steel', 6);
      g.box(0, -20, 16, 200, 10, 88, 'ink');
      caps(g, 94, 30, 16);
      for (const x of [-99, 99]) {
        g.cyl(x, 0, 16, 8, 91, 'steel');
        g.cyl(x, 0, 107, 10, 5, 'gold');
        g.bolt(x, 0, 112);
      }
      for (const z of [58, 95]) {
        g.rod([-99, 0, z], [99, 0, z], 3, 'gold');
        for (const x of [-94, 94]) g.rod([x - 3, 0, z], [x + 3, 0, z], 6, 'ink');
      }
      for (const [j, row] of [first, second].entries())
        g.group('tray' + j, () => {
          const z = j === 0 ? 80 : 46;
          for (const x of [-21, 21]) g.box(x, 0, z - 2, 27, 14, 3, 'steel');
          g.box(0, 4, z, 88, 10, 26, colors[j], 3);
          for (const [k, n] of row.entries()) {
            const x = k * 42 - 21;
            g.box(x, 10, z + 2, 36, 3, 22, 'chalk', 3);
            g.text(x, 11.6, z + 14, String(n), 16, 'ink');
            g.bolt(x, 5, z + 26);
          }
        });
      g.group('total', () => {
        g.box(0, 3, 16, 93, 14, 22, 'mint', 4);
        for (const [j, n] of first.entries()) g.text(j * 42 - 21, 10.1, 27, String(n + second[j]), 17, 'ink');
      });
      return (i, m, t) => {
        const joined = t('join');
        const slide = (x) => Math.min(45, Math.max(-45, x * 1.5));
        const lift = Math.max(0, (Math.abs(t('b')) - 30) / 15);
        g.move('tray0', slide(t('a')), 0, 0);
        g.move('tray1', slide(t('b')), 0, 34 * lift);
        g.fade('total', joined);
      };
    },
  },
};
