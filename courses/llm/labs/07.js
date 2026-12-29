// All measured heights use the same values as the readout.
const slots = [-78, 0, 78];
const types = ['원문에서 찾기', '사람이 표시하기', '비슷한 것끼리 묶기'];
const packing = [
  [2, 1],
  [2, 2],
  [3, 1],
  [4, 1],
];
const chances = [
  [40, 35, 25],
  [80, 15, 5],
  [20, 55, 25],
];
const percent = [80, 40, 20, 10];
const rates = [0, 0.1, 0.25, 0.5, 0.75];
const scores = [
  [2, 2.1],
  [1.4, 1.6],
  [0.8, 1.9],
];
const endings = ['낮잠을 잤다', '손님들 사이를 비집고 갔다', '혼자 공을 굴렸다'];

// Lower tall assemblies in the view without changing their physical dimensions.
function center(g, draw, dy = 25) {
  let update;
  g.group('stage', () => {
    update = draw();
  });
  g.move('stage', dy * 0.5, dy, 0);
  return update;
}

export default {
  '07-01': {
    title: '문자 꼬리표 작업대',
    hero: false,
    story:
      '친구가 “오늘 박물관 무료래. 두 시에 정문에서 보자.”라고 보냈습니다. ‘무료’라는 말 때문에 광고함에 들어갔습니다. 민지는 이런 약속 문자를 일반 문자로 분류하도록 가르치려 합니다.',
    task: '‘일반’이라는 꼬리표를 붙이려면 어떤 방법으로 정답을 준비해야 할까요? 해당 칸으로 집게를 옮겨 보세요.',
    limit: '여기서는 연습에 쓸 정답을 고릅니다. 새 문자를 잘 분류하는지는 나중에 시험해야 합니다.',
    control: '정답을 준비하는 방법',
    steps: types,
    model(i) {
      return {
        value: ['다음 말 ‘보자’', '분류 ‘일반’', '정답 표시 없음'][i],
        pass: i === 1,
        slot: slots[i],
        why: [
          '‘정문에서’ 뒤에 있는 ‘보자’를 골랐습니다. 글을 이어 쓰는 연습에 쓸 답입니다. 어느 편지함으로 갈지는 적혀 있지 않습니다.',
          '민지가 ‘일반’이라고 적었습니다. 이렇게 문자와 분류 정답을 짝지어 보여 주는 방법이 지도 학습입니다.',
          '박물관 이야기끼리 모으면 광고도 약속 문자와 한 묶음에 들어갈 수 있습니다. ‘일반’이라는 정답을 누가 붙여 줄 수 있을까요?',
        ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(98, 38);
          g.box(0, 0, 5, 240, 107, 12, 'blue', 8);
          g.box(0, 0, 17, 234, 101, 4, 'ink', 7);
          for (const x of [-110, 110]) {
            g.cyl(x, -29, 21, 9, 7, 'steel');
            g.cyl(x, -29, 28, 5, 74, 'steel');
            g.cyl(x, -29, 102, 8, 9, 'blue');
            g.bolt(x, -29, 111);
          }
          g.rod([-110, -29, 93], [110, -29, 93], 4);
          for (const [j, x] of slots.entries()) {
            g.box(x, 12, 21, 69, 68, 4, 'steel', 4);
            g.box(x, 10, 25, 65, 54, 2, 'ink', 4);
            g.box(x, 10, 27, 59, 48, 3, 'chalk', 1);
            for (const s of [-1, 1]) g.line([x + s * 29, 33, 30], [x, 11, 30], 1, 'steel');
            g.cyl(x, 11, 30, 5, 1, 'red');
            g.box(x, -8, 30, 64, 3, 33, 'chalk');
            g.text(x, -6, 47, ['보자', '일반', '?'][j], 14);
            g.box(x, -5, 30, 66, 4, 5, 'blue');
          }
          g.group('claw', () => {
            g.box(0, -29, 85, 34, 18, 17, 'gold', 4);
            g.box(0, -18, 86, 22, 15, 7, 'ink');
            for (const x of [-11, 11]) {
              g.rod([x, -11, 89], [x * 1.5, -11, 80], 3, 'steel');
              g.rod([x * 1.5, -11, 80], [x, -11, 67], 3, 'gold');
              g.bolt(x, -29, 102);
            }
            g.cyl(0, -29, 102, 6, 6, 'red');
          });
          return (i, m, t) => g.move('claw', t('slot'), 0, 0);
        },
        18,
      );
    },
  },
  '07-02': {
    title: '세 상자 쿠키 포장대',
    hero: false,
    story:
      '빵집에 주문이 들어왔습니다. 같은 크기의 상자 세 개를 채우고 덤을 한 번만 더합니다. 오른쪽 작은 접시는 덤을 놓는 자리입니다.',
    task: '포장 방법을 바꿔 손님이 받을 쿠키를 모두 열 개로 맞춰 보세요.',
    limit: '쿠키는 한 개씩 셉니다. 언어 모델에서 곱하거나 더하는 수는 소수나 음수도 됩니다.',
    control: '상자당 개수와 덤',
    steps: packing.map(([a, b]) => a + '개씩 + 덤 ' + b + '개'),
    model(i) {
      const [a, b] = packing[i],
        n = 3 * a + b;
      return {
        a,
        b,
        value: '3 × ' + a + ' + ' + b + ' = ' + n + '개',
        pass: n === 10,
        why: [
          '각 상자에 두 개씩 담고 덤 하나를 더했습니다. 한 상자마다 하나를 더 넣으면 전체는 몇 개 늘어날까요?',
          '덤만 두 개로 늘리니 전체는 한 개 늘었습니다. 마지막에 한 번 더하는 이 수를 편향이라고 합니다.',
          '세 상자에 하나씩 더 넣으니 처음보다 세 개 늘었습니다. 상자 수에 곱한 3은 가중치, 마지막에 더한 1은 편향입니다.',
          '상자마다 네 개씩 채워 이미 열두 개입니다. 세 상자에서 하나씩 빼 보세요.',
        ][i],
      };
    },
    build(g) {
      g.feet(101, 39);
      g.box(0, 0, 5, 247, 110, 7, 'steel', 9);
      g.box(0, 0, 12, 241, 103, 4, 'chalk', 8);
      for (const [j, x] of [-91, -30, 31, 92].entries()) {
        if (j < 3) {
          g.box(x, 0, 16, 56, 66, 19, 'blue', 6);
          g.box(x, 0, 35, 54, 64, 2, 'ink', 5);
          g.box(x, 31, 16, 8, 5, 19, 'gold');
          g.text(x, 34, 25, j + 1, 8);
        } else {
          g.cyl(x, 0, 16, 27, 6, 'mint');
          g.cyl(x, 0, 22, 23, 2, 'chalk');
          g.stamp(x, 35, 16, '덤', 13);
        }
        for (let k = 0; k < (j < 3 ? 4 : 2); k++) {
          const z = (j < 3 ? 37 : 24) + k * 12;
          g.group('cake' + j + k, () => {
            g.cyl(x, 0, z, 20, 12, 'gold');
            g.cyl(x - 7, 4, z + 12, 3, 0.5, 'ink');
            g.cyl(x + 6, -6, z + 12, 3, 0.5, 'ink');
            g.cyl(x + 8, 8, z + 12, 2, 0.5, 'ink');
          });
        }
      }
      return (i, m, t) => {
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < (j < 3 ? 4 : 2); k++) {
            const f = Math.max(0, Math.min(1, t(j < 3 ? 'a' : 'b') - k));
            g.move('cake' + j + k, 0, 0, 34 * (1 - f));
            g.fade('cake' + j + k, f);
          }
      };
    },
  },
  '07-03': {
    title: '세 낱말의 수위계',
    hero: false,
    story:
      '일기에 “오늘 비가 온다.”라고 적었습니다. 본문의 모델 가, 나와 비교할 모델 다를 하나 더 준비했습니다. 세 모델이 ‘오늘’ 다음에 올 말로 ‘비가’, ‘눈이’, ‘바람이’에 확률을 매겼습니다. 관 안의 고리가 높을수록 그 말에 더 큰 확률을 줬습니다.',
    task: '정답 ‘비가’에 50%가 넘는 확률을 준 모델을 찾아보세요.',
    limit: '다음에 쓸 낱말을 예상합니다. 실제로 비가 내릴 확률은 일기 예보를 확인해야 합니다.',
    control: '후보를 채점한 모델',
    steps: ['모델 나', '모델 가', '모델 다'],
    model(i) {
      const [rain, snow, wind] = chances[i];
      return {
        rain,
        snow,
        wind,
        value: '비가 ' + rain + '% · 눈이 ' + snow + '% · 바람이 ' + wind + '%',
        pass: rain > 50,
        why: [
          '‘비가’가 1등이지만 다른 두 말의 몫을 더하면 60%입니다. 첫째 관의 고리가 가운데 긴 눈금보다 높이 올라가는 모델을 찾아보세요.',
          '‘비가’에 80%를 줬습니다. 모델 나도 ‘비가’를 1등으로 꼽았습니다. 하지만 모델 가가 준 80%는 모델 나의 40%의 두 배입니다.',
          '‘눈이’가 가장 높습니다. 원문에서 ‘오늘’ 다음에 나온 ‘비가’의 몫은 다섯 중 하나로 줄었습니다.',
        ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(88, 26);
          g.box(0, 0, 5, 223, 77, 19, 'ink', 7);
          for (const [j, x] of [-72, 0, 72].entries()) {
            g.text(x, 39, 14, ['비가', '눈이', '바람이'][j], 12, 'chalk');
            g.cyl(x, 0, 24, 27, 6, 'steel');
            g.cyl(x, 0, 30, 23, 4, 'ink');
            g.box(x, -19, 34, 26, 4, 84, 'chalk');
            for (let u = 0; u <= 10; u++)
              g.line([x - 13, -16, 36 + 8 * u], [x + (u === 5 ? 11 : -5), -16, 36 + 8 * u], u === 5 ? 2 : 1);
            g.group('ring' + j, () => {
              g.cyl(x, 0, 33, 19, 7, j === 0 ? 'gold' : 'blue');
              g.cyl(x, 0, 40, 14, 2, 'ink');
              g.cyl(x, 0, 42, 6, 2, 'steel');
            });
            g.cyl(x, 0, 34, 21, 84, 'glass');
            g.cyl(x, 0, 118, 23, 4, 'ink');
            g.cyl(x, 0, 122, 21, 5, 'steel');
            for (const s of [-1, 1]) g.bolt(x + s * 13, 0, 127);
            g.cyl(x, 0, 127, 5, 4, 'gold');
          }
          return (i, m, t) =>
            ['rain', 'snow', 'wind'].forEach((k, j) => g.move('ring' + j, 0, 0, 0.8 * t(k)));
        },
        20,
      );
    },
  },
  '07-04': {
    title: '벌점 승강기',
    hero: false,
    story:
      '‘오늘’ 다음에 올 정답은 ‘비가’입니다. 모델이 이 정답에 준 확률을 줄일 때마다 벌점 상자가 올라갑니다. 상자 왼쪽의 빨간 표시와 눈금을 비교해 보세요. 눈금에는 벌점이 적혀 있습니다.',
    task: '80%에서 시작해 확률을 절반씩 줄여 보세요. 벌점이 처음으로 1점을 넘는 곳에 상자를 세워 보세요.',
    limit: '높이는 한 자리의 손실입니다. 여러 자리를 채점할 때는 각 자리의 손실을 구한 뒤 평균을 냅니다.',
    control: '정답에 준 확률',
    steps: percent.map((p) => p + '%'),
    model(i) {
      const p = percent[i],
        loss = -Math.log(p / 100);
      return {
        loss,
        value: p + '% → ' + loss.toFixed(2) + '점',
        pass: loss > 1 && -Math.log(percent[i - 1] / 100) <= 1,
        why: [
          '정답에 큰 몫을 줬으니 벌점이 작습니다. 80%의 절반인 40%도 확인해 보세요.',
          '벌점이 약 0.69점 늘었습니다. 한 번 더 절반으로 줄이면 상자는 어디까지 올라갈까요?',
          '20%에서 처음으로 1점을 넘겼습니다. 확률을 절반으로 줄일 때마다 손실이 약 0.69점씩 늘어납니다.',
          '여기서도 1점을 넘지만 한 층 아래에서 이미 1점을 넘겼습니다. 확률을 다시 두 배로 늘려 보세요.',
        ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(74, 30);
          g.box(0, 0, 5, 182, 85, 9, 'steel', 4);
          for (const x of [-56, 56]) {
            g.box(x, -16, 14, 14, 32, 112, 'blue', 3);
            g.box(x, -16, 126, 16, 34, 4, 'ink');
            g.box(x, -15, 14, 23, 47, 7, 'ink');
            g.rod([x, 5, 20], [x, 5, 121], 3, 'steel');
            for (const y of [-23, -8]) g.bolt(x, y, 130);
          }
          g.box(0, -15, 113, 98, 30, 13, 'blue');
          g.wheel(0, 3, 120, 13, 6, 'gold');
          g.box(-72, -16, 14, 19, 30, 112, 'chalk');
          for (let j = 0; j < 3; j++) {
            g.text(-72, 0, 32 + 34 * j, j, 11);
            g.box(-57, 1, 31 + 34 * j, 13, 2, 2, 'gold');
          }
          for (const x of [-45, 45]) g.rod([x, 4, 21], [x, 4, 116], 1, 'ink');
          g.group('cage', () => {
            g.box(0, 6, 20, 116, 41, 6, 'steel');
            g.box(0, 6, 26, 75, 35, 18, 'gold', 3);
            g.box(0, 6, 44, 77, 36, 3, 'ink');
            g.text(0, 24, 35, '손실', 11);
            for (const x of [-56, 56]) g.cyl(x, 5, 26, 6, 15, 'mint');
            for (const x of [-47, 47]) g.bolt(x, 18, 26);
            g.rod([-64, 1, 35], [-56, 10, 35], 2, 'red');
          });
          return (i, m, t) => g.move('cage', 0, 0, 34 * t('loss') - 3);
        },
        32,
      );
    },
  },
  '07-05': {
    title: '가중치 조정 실험대',
    hero: true,
    story:
      '한 칸짜리 선을 그리려는데 두 칸이 그어졌습니다. 아래 눈금에서 1이 목표입니다. 노란 바늘이 목표에서 멀어질수록 벌점도 커져 바늘이 위로 올라갑니다.',
    task: '출발점 2에서 한 번에 움직일 폭을 바꿔 바늘을 곡선의 가장 낮은 곳에 맞춰 보세요.',
    limit: '여기서는 길이 차이를 제곱해 채점합니다. 글을 이어 쓸 때는 정답에 준 확률로 채점합니다.',
    control: '기울기에 곱할 학습률',
    steps: rates.map(String),
    model(i) {
      const rate = rates[i],
        slope = 2 * (2 - 1),
        length = 2 - rate * slope,
        loss = (length - 1) ** 2;
      return {
        length,
        loss,
        value: length + '칸 · 손실 ' + loss.toFixed(2) + '점',
        pass: loss === 0,
        why:
          '출발점의 기울기는 ' +
          slope +
          '입니다. 2 − ' +
          rate +
          ' × 2 = ' +
          length +
          '칸입니다. ' +
          [
            '학습률이 0이라 그대로 두 칸입니다.',
            '목표보다 0.8칸 깁니다. 차이를 제곱하니 0.64점입니다.',
            '목표까지 절반을 왔습니다. 지금의 두 배만큼 움직여 보세요.',
            '한 번에 한 칸이 됐습니다. 차이가 0이니 벌점도 없습니다.',
            '목표를 지나쳐 선이 짧아졌습니다. 1.5칸일 때와 같은 만큼 빗나갔습니다.',
          ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(100, 38);
          g.box(0, 0, 5, 240, 102, 8, 'ink', 8);
          g.box(0, 0, 13, 238, 100, 9, 'blue', 8);
          g.box(0, 0, 22, 228, 92, 3, 'steel', 5);
          for (const x of [-106, 106]) for (const y of [-37, 37]) g.bolt(x, y, 25);
          g.box(0, -23, 25, 224, 19, 105, 'ink', 5);
          g.box(0, -12, 35, 209, 3, 90, 'chalk', 4);
          const path = (x) => [x, -9, 44 + 73 * (x / 92) ** 2];
          for (let n = 0; n <= 8; n++) {
            const x = -92 + 23 * n;
            g.line([x, -10, 44], [x, -10, 117], 0.5, 'steel');
          }
          for (let n = 0; n <= 4; n++)
            g.line([-92, -10, 44 + 18.25 * n], [92, -10, 44 + 18.25 * n], 0.5, 'steel');
          for (let n = -16; n < 16; n++) g.rod(path((n * 92) / 16), path(((n + 1) * 92) / 16), 1.4, 'blue');
          g.rod([0, -8, 43], [0, -8, 65], 2, 'mint');
          for (const x of [-106, 106]) {
            g.box(x, 10, 25, 14, 31, 17, 'ink', 3);
            g.box(x, 10, 42, 13, 30, 4, 'gold');
            for (const y of [2, 18]) g.bolt(x, y, 46);
          }
          for (const y of [2, 18]) g.rod([-101, y, 34], [101, y, 34], 3);
          g.group('truck', () => {
            g.box(0, 9, 26, 18, 32, 15, 'blue', 3);
            g.box(0, 9, 41, 17, 30, 4, 'ink');
            g.rod([0, 3, 45], [0, 3, 124], 2, 'steel');
            g.cyl(0, 3, 124, 4, 4, 'gold');
            g.box(0, 29, 28, 8, 15, 8, 'gold');
            g.wheel(0, 38, 32, 8, 4, 'gold');
            for (const x of [-5, 5]) g.bolt(x, 18, 45);
          });
          g.group('pointer', () => {
            g.rod([0, -8, 44], [0, 6, 44], 4, 'red');
            g.cyl(0, 3, 40, 6, 8, 'gold');
            g.rod([-6, 9, 44], [6, 9, 44], 2, 'gold');
          });
          g.box(0, 34, 25, 207, 16, 2, 'chalk');
          for (let j = 0; j <= 20; j++) {
            const x = -92 + 9.2 * j;
            g.box(x, 29, 27, 1, j % 5 === 0 ? 6 : 3, 1, j === 10 ? 'mint' : 'ink');
            if (j % 5 === 0) g.stamp(x, 37, 27, j / 10, 10);
          }
          return (i, m, t) => {
            const dx = (t('length') - 1) * 92;
            g.move('truck', dx);
            g.move('pointer', dx, 0, 73 * (t('length') - 1) ** 2);
          };
        },
        37,
      );
    },
  },
  '07-06': {
    title: '앞말을 보관하는 두 줄 서랍장',
    hero: false,
    story:
      '‘돈을 / 맡긴 / 은행’까지 읽었습니다. 이제 ‘에서’를 붙입니다. 위 서랍에는 질문과 대조할 표식 K가, 아래 서랍에는 꺼내 쓸 내용 V가 있습니다. 위아래 두 서랍이 한 쌍입니다.',
    task: '‘에서’ 한 자리에서만 K와 V를 새로 계산하도록, 앞에서 만든 값을 꺼내 보세요.',
    limit: '여기서는 한 층의 기록을 보여 줍니다. 앞말이나 모델이 바뀌면 예전 K와 V를 통째로 쓸 수 없습니다.',
    control: '앞에서부터 다시 쓸 쌍의 수',
    steps: ['0쌍', '1쌍', '2쌍', '3쌍'],
    model(i) {
      const n = 4 - i;
      return {
        pairs: i,
        value: 'K와 V를 새로 구할 자리 ' + n + '개',
        pass: i === 3,
        why:
          (i === 3
            ? '새 자리 한 곳에서만 K와 V를 구합니다. '
            : '앞의 ' + (3 - i) + '자리와 새 자리 한 곳에서 K와 V를 구합니다. ') +
          (i === 3
            ? '‘에서’의 새 질문 Q를 네 자리의 K와 대조하고, 그 결과로 네 자리의 V를 섞습니다. 이렇게 앞자리의 K와 V를 보관하는 곳이 KV 캐시입니다.'
            : '앞에 적은 말이 그대로이므로 닫힌 서랍의 값도 다시 쓸 수 있습니다.'),
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(92, 28);
          g.box(0, -14, 5, 235, 90, 10, 'ink', 5);
          g.box(0, -53, 15, 234, 10, 83, 'steel');
          for (const x of [-111, -37, 37, 111]) g.box(x, -10, 15, 8, 79, 83, 'blue');
          g.box(0, -13, 98, 236, 92, 6, 'ink', 5);
          for (const x of [-105, 105]) for (const y of [-46, 22]) g.bolt(x, y, 104);
          for (const [j, x] of [-74, 0, 74].entries()) {
            g.stamp(x, -10, 104, ['돈을', '맡긴', '은행'][j], 14, 'chalk');
            g.group('pair' + j, () => {
              for (const row of [0, 1]) {
                const z = 16 + 40 * row;
                g.box(x, -10, z, 64, 71, 5, 'steel');
                for (const y of [-30, -7, 16]) g.box(x, y, z + 5, 55, 18, 7, 'chalk');
                g.box(x, 27, z, 64, 7, 37, row ? 'blue' : 'mint');
                g.text(x - 20, 31, z + 19, row ? 'K' : 'V', 14, row ? 'chalk' : 'ink');
                for (const s of [-1, 1])
                  g.rod([x + 8 + 10 * s, 31, z + 18], [x + 8 + 10 * s, 37, z + 18], 2, 'ink');
                g.rod([x - 2, 37, z + 18], [x + 18, 37, z + 18], 3, 'gold');
              }
            });
          }
          return (i, m, t) =>
            [0, 1, 2].forEach((j) => g.move('pair' + j, 0, 48 * Math.min(1, Math.max(0, t('pairs') - j))));
        },
        25,
      );
    },
  },
  '07-07': {
    title: '책방 원고 시험기',
    hero: false,
    story:
      '작가는 고양이 호두의 이야기를 모델에 읽히기 전에 몇 장면을 봉투에 따로 넣었습니다. 파란 펜은 연습한 글, 금색 펜은 봉투에 남긴 글의 벌점을 짚습니다. 점이 아래에 있을수록 벌점이 적습니다.',
    task: '세 번 저장한 모델 중 봉투 속 글에서 벌점이 가장 작은 모델을 찾아보세요.',
    limit: '수업에서 정한 예시입니다. 두 선이 한 번 엇갈린 것만 보고 과적합이라고 단정하기는 어렵습니다.',
    control: '원고를 연습한 횟수',
    steps: ['한 바퀴', '두 바퀴', '세 바퀴'],
    model(i) {
      const [practice, validation] = scores[i];
      return {
        practice,
        validation,
        x: (i - 1) * 71,
        value: '훈련 ' + practice.toFixed(1) + '점 · 검증 ' + validation.toFixed(1) + '점',
        pass: i === 1,
        why: [
          '두 펜이 모두 높은 곳에 있습니다. 한 바퀴를 더 돈 뒤 봉투 속 글에서도 벌점이 줄었는지 살펴보세요.',
          '금색 펜이 세 번 중 가장 낮은 곳에 있습니다. 연습에 쓰지 않은 검증 자료에서 가장 잘한 모델입니다.',
          '파란 펜은 더 내려갔는데 금색 펜은 올라갔습니다. 연습한 글에만 더 잘 맞는 과적합이 시작됐는지 살펴볼 때입니다.',
        ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.feet(99, 24);
          g.box(0, 0, 5, 241, 67, 12, 'blue', 5);
          g.box(0, -11, 17, 220, 14, 108, 'steel', 3);
          g.box(0, -2, 22, 202, 4, 99, 'chalk', 3);
          const dot = (j, c) => [(j - 1) * 71, 1 + c, 28 + 40 * scores[j][c]];
          for (let n = 0; n <= 9; n++) g.line([-93, 0, 28 + 10 * n], [93, 0, 28 + 10 * n], 0.5, 'steel');
          for (const c of [0, 1]) {
            const color = c ? 'gold' : 'blue';
            for (let j = 0; j < 2; j++) g.rod(dot(j, c), dot(j + 1, c), 1.4, color);
            for (let j = 0; j <= 2; j++) {
              const [x, y, z] = dot(j, c);
              g.rod([x, y, z], [x, y + 1, z], 3, color);
            }
          }
          for (const x of [-111, 111]) {
            g.cyl(x, 0, 17, 10, 106, 'ink');
            g.cyl(x, 0, 123, 11, 4, 'steel');
            g.cyl(x, 0, 127, 6, 4, 'gold');
            for (const z of [19, 116]) g.cyl(x, 0, z, 11, 4, 'blue');
          }
          g.rod([-110, 17, 24], [110, 17, 24], 3);
          for (let j = 0; j < 3; j++) g.text(71 * (j - 1), 34, 11, j + 1, 10, 'chalk');
          g.group('runner', () => {
            g.box(0, 17, 18, 42, 12, 11, 'ink');
            for (const s of [-1, 1]) {
              g.cyl(16 * s, 17, 29, 2, 90, 'steel');
              g.cyl(16 * s, 17, 119, 4, 4, 'ink');
            }
          });
          for (const s of [-1, 1])
            g.group('pen' + s, () => {
              const color = s < 0 ? 'blue' : 'gold';
              g.rod([0, 4, 28], [s * 16, 17, 28], 3, color);
              g.cyl(s * 16, 17, 22, 7, 12, color);
              g.cyl(s * 16, 17, 34, 5, 3, 'steel');
            });
          return (i, m, t) => {
            const x = t('x');
            g.move('runner', x);
            // Follow the plotted segments even when jumping from the first to the last pass.
            const k = x < 0 ? 0 : 1,
              f = x / 71 + 1 - k;
            const height = (j) => 40 * (scores[k][j] * (1 - f) + scores[k + 1][j] * f);
            g.move('pen-1', x, 0, height(0));
            g.move('pen1', x, 0, height(1));
          };
        },
        34,
      );
    },
  },
  '07-08': {
    title: '호두의 책방 인형극',
    hero: false,
    story:
      '오늘은 책방이 쉬는 날입니다. 빈 책방에는 고양이 호두만 있습니다. 작가는 다음 문장에 “낮잠을 잤다.”라고 썼습니다. 다른 결말도 무대에서 시험해 봅시다.',
    task: '작가가 쓴 결말과 다르면서 손님 없는 책방에 어울리는 장면을 만들어 보세요.',
    limit: '이 세 문장은 판단을 연습하려고 지은 예입니다. 실제 모델도 여러 장면에서 시험해야 합니다.',
    control: '호두의 다음 행동',
    steps: endings,
    model(i) {
      return {
        value: endings[i],
        guests: +(i === 1),
        ball: +(i === 2),
        awake: +(i > 0),
        pass: i === 2,
        why: [
          '빈 책방에서 호두가 잠든 장면은 자연스럽지만 원문과 같습니다. 이번에는 원문에 없던 행동을 시켜 보세요.',
          '무대에 손님들이 들어왔습니다. ‘빈 책방’에 손님이 줄을 서 있다니 앞뒤가 맞지 않습니다.',
          '공을 혼자 굴릴 수 있습니다. 작가와 다른 말을 골랐어도 빈 책방이라는 단서는 지켰습니다.',
        ][i],
      };
    },
    build(g) {
      return center(
        g,
        () => {
          g.box(0, 0, 0, 245, 114, 14, 'ink', 6);
          g.box(0, 0, 14, 239, 110, 7, 'chalk', 4);
          g.box(0, -48, 21, 235, 8, 94, 'blue');
          for (let j = 0; j < 11; j++) {
            const h = 20 + 7 * (j % 3);
            g.box(-92 + j * 18, -35, 58, 15, 18, h, j % 2 ? 'ink' : 'chalk');
          }
          g.box(0, -34, 53, 213, 22, 5, 'gold');
          for (const s of [-1, 1])
            for (let j = 0; j < 4; j++) g.cyl(s * (92 + j * 7), -20 + 10 * j, 21, 9, 96, 'red');
          g.box(0, -10, 117, 247, 60, 9, 'ink', 4);
          g.box(0, 16, 119, 237, 10, 5, 'gold');
          for (const j of [0, 1, 2])
            g.group('guest' + j, () => {
              const x = 17 + 28 * j;
              g.cyl(x, -7, 21, 10, 29, 'ink');
              g.cyl(x, -7, 50, 12, 18, 'mint');
              g.cyl(x, -7, 68, 8, 11, 'chalk');
              g.cyl(x, -7, 79, 10, 4, 'blue');
            });
          {
            g.box(-50, 24, 21, 46, 29, 20, 'gold', 9);
            g.rod([-72, 24, 31], [-86, 20, 43], 4, 'gold');
            g.rod([-86, 20, 43], [-84, 20, 53], 4, 'gold');
            g.group('head', () => {
              g.box(-32, 26, 36, 32, 30, 23, 'gold', 8);
              for (const s of [-1, 1]) {
                g.box(-32 + s * 10, 26, 59, 8, 10, 8, 'gold');
                g.rod([-32 + s * 7, 41, 49], [-32 + s * 7, 42, 49], 2, 'ink');
              }
              g.rod([-32, 41, 43], [-32, 42, 43], 2, 'red');
            });
          }
          g.group('ball', () => {
            for (let j = -6; j <= 6; j++)
              g.cyl(11, 31, 33 + j * 2, Math.sqrt(169 - (j * 2) ** 2), 2, j === 0 ? 'mint' : 'blue');
          });
          return (i, m, t) => {
            const b = t('ball'),
              u = t('guests');
            g.move('head', 0, 0, -13 * (1 - t('awake')));
            for (let j = 0; j < 3; j++) {
              g.move('guest' + j, 41 * (1 - u), 0, 0);
              g.fade('guest' + j, u);
            }
            g.move('ball', 50 * b);
            g.fade('ball', b);
          };
        },
        41,
      );
    },
  },
};
