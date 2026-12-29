const sides = [-1, 1];
const source = ['나는', '커피를', '마신다'];
const english = ['I', 'drink', 'coffee'];
const shares = [0, 1, 3, 4].map((v) => Math.exp(v));
const percent = (i) => ((100 * shares[i]) / shares.reduce((a, b) => a + b)).toFixed(1);
const dict = ['오늘', '비가', '와서', '그쳐'];
const vec = (a) => '[' + a.join(', ') + ']';
const x4 = (n) => 54 * (n - 1.5);

export default {
  '06-01': {
    title: '두 언어를 잇는 직조기',
    hero: false,
    story:
      '사진에 “나는 커피를 마신다”를 적었습니다. 영어로는 I까지 썼습니다. 영어 둘째 말 drink는 ‘마시다’라는 뜻입니다.',
    task: '뒤쪽 실감개에서 동작을 가리키는 우리말을 찾아 그 앞으로 금색 손잡이를 옮겨 보세요.',
    limit:
      '여기서는 원문 한 곳만 짚습니다. 번역하는 디코더는 인코더가 읽어 둔 여러 자리의 정보를 함께 참고할 수 있습니다.',
    control: '참고할 원문 조각',
    steps: [source[1], source[0], source[2]],
    model(i) {
      const n = [1, 0, 2][i];
      return {
        n,
        value: source[n] + ' → ' + ['I', 'coffee', 'drink'][n],
        pass: n === 2,
        why: [
          '누가 마시는지 알려 주는 말입니다. 첫 말 I로 이미 썼습니다.',
          '둘 다 두 번째 자리에 있지만 커피는 마시는 대상입니다. 동작을 나타내는 말을 찾아보세요.',
          '한국어 세 번째 자리에서 영어 두 번째 말의 단서를 얻었습니다. 다음 말 coffee를 고를 때도 같은 원문을 다시 읽을 수 있습니다.',
        ][n],
      };
    },
    build(g) {
      g.feet(98, 40);
      g.box(0, 0, 5, 224, 106, 10, 'steel');
      g.box(0, -33, 15, 224, 40, 42, 'ink');
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 68;
        g.cyl(x, -32, 57, 17, 4, 'chalk');
        for (let k = 0; k < 6; k++) g.cyl(x, -32, 61 + k * 6, 14, 6, ['red', 'mint', 'blue'][j]);
        g.cyl(x, -32, 97, 17, 4, 'chalk');
        g.bolt(x, -32, 101, 4);
        g.text(x, -13, 46, source[j], 13, 'chalk');
        g.box(x, 42, 15, 64, 18, 18, j === 1 ? 'gold' : 'chalk');
        g.text(x, 51, 24, english[j], 12);
      }
      for (const s of sides) g.box(104 * s, 10, 15, 12, 24, 19, 'ink');
      g.rod([-104, 10, 25], [104, 10, 25], 4, 'blue');
      g.group('shuttle', () => {
        g.box(0, 10, 16, 44, 18, 18, 'gold', 6);
        g.cyl(0, 10, 34, 7, 8, 'ink');
        g.rod([0, 10, 41], [0, 10, 44], 2, 'gold');
      });
      return (i, m, t) => g.move('shuttle', 68 * (t('n') - 1));
    },
  },
  '06-02': {
    title: '번진 일기의 가림판',
    hero: false,
    story:
      '일기에 “오늘은 □가 와서 우산을 폈다”라고 적혀 있습니다. 같은 글도 어느 자리에서 답을 시작하느냐에 따라 읽을 수 있는 단서가 달라집니다.',
    task: 'GPT가 ‘우산’을 읽고 나서 빈칸의 답을 쓰게 해 보세요.',
    limit: '덮개를 올리면 참고할 수 있는 단서가 보입니다. 단서를 본 모델도 정답을 보장하지는 않습니다.',
    control: '글을 읽는 방식',
    steps: ['GPT로 이어 쓰기', 'BERT로 빈칸 채우기', 'GPT에 일기 전체로 질문'],
    model(i) {
      return {
        lift: +(i > 0),
        reply: +(i === 2),
        pass: i === 2,
        value: ['오늘은 → 다음 말', '빈칸 좌우 → 빈칸', '일기 전체 → 답'][i],
        why: [
          'GPT가 ‘오늘은’ 다음을 쓰는 순간에는 아직 우산이 나오지 않았습니다.',
          'BERT는 빈칸 양쪽을 보고 가려진 말을 맞힙니다. GPT가 뒤에 답을 붙일 수 있도록 질문을 만들어 보세요.',
          '일기와 “빈칸은?”까지 먼저 줬습니다. 이제 우산은 GPT가 답을 시작하는 자리보다 앞에 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(102, 40);
      g.box(0, 0, 5, 234, 106, 6, 'red', 4);
      for (const s of sides) for (let j = 0; j < 5; j++) g.box(s * 55, 0, 11 + 2 * j, 108, 95, 2, 'chalk');
      for (let j = -3; j <= 3; j++) g.rod([-8, 13 * j, 23], [8, 13 * j, 23], 2, 'ink');
      g.stamp(-57, -20, 21, '오늘은', 16);
      for (const [j, line] of ['□가 와서', '우산을', '폈다'].entries()) {
        g.box(56, (j - 1) * 27, 21, 86, 24, 2, j === 1 ? 'gold' : 'chalk');
        g.stamp(56, (j - 1) * 27, 23, line, 15);
      }
      for (const x of [11, 101]) {
        g.cyl(x, -44, 21, 3, 88, 'steel');
        g.cyl(x, -44, 109, 5, 4, 'gold');
      }
      g.group('cover', () => {
        g.box(56, 0, 24, 98, 94, 4, 'blue');
        for (let n = -3; n <= 3; n++) g.box(56, n * 12, 28, 95, 10, 2, 'ink');
        g.rod([41, 0, 32], [71, 0, 32], 3, 'gold');
      });
      g.group('ask', () => {
        g.box(-56, 24, 21, 78, 30, 4, 'mint');
        g.stamp(-56, 24, 25, '빈칸은?', 15);
      });
      return (i, m, t) => {
        g.move('cover', 0, 0, t('lift') * 77);
        g.fade('cover', 1 - 0.85 * t('lift'));
        g.fade('ask', t('reply'));
      };
    },
  },
  '06-03': {
    title: 'GPT 조립 기계',
    hero: true,
    story:
      '“팬에 볶은 은행” 세 조각이 들어옵니다. 왼쪽 파란 부품은 ‘볶은’ 같은 앞말의 단서를 모읍니다. 오른쪽 초록 부품은 단서를 받은 각 줄을 따로 다듬습니다.',
    task: '‘은행’이 앞말에서 단서를 모은 다음 각 줄을 다듬을 수 있게 부품을 연결해 보세요.',
    limit:
      '두 부품은 한 블록의 주요 계산을 나타냅니다. 두 계산에는 각각 입력을 정리하고 원래 값을 더하는 과정도 있습니다. 아직 다음 말은 정해지지 않았습니다.',
    control: '가운데 단자에 연결할 부품',
    steps: ['모두 분리', '어텐션만', '피드포워드만', '두 부품 모두'],
    model(i) {
      const read = i % 2,
        refine = Math.floor(i / 2);
      return {
        read,
        refine,
        pass: !!(read && refine),
        value: ['입력 3줄 · 분리됨', '세 자리의 단서 모으기', '줄마다 다듬기', '3줄 → 한 블록 → 3줄'][i],
        why: [
          '레일 양 끝에 놓인 두 부품을 살펴보세요. 왼쪽부터 어떤 단서를 모아야 할까요?',
          '어텐션으로 ‘은행’이 ‘볶은’을 참고할 수 있습니다. 각 줄을 다듬을 부품을 연결해 보세요.',
          '피드포워드는 한 줄 안에서 계산합니다. 다른 줄에서 ‘볶은’을 가져올 부품도 필요합니다.',
          '‘은행’ 자리는 앞말을 참고하고, 이어서 각 줄이 따로 계산됩니다. 들어온 줄 수와 나가는 줄 수는 같습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(107, 44);
      g.box(0, 0, 5, 244, 108, 9, 'ink', 5);
      g.box(0, 0, 14, 236, 100, 4, 'steel');
      for (const y of [-36, 36]) {
        for (const s of sides) {
          g.box(114 * s, y, 18, 10, 17, 17, 'ink');
          g.bolt(114 * s, y, 35, 3);
        }
        g.rod([-114, y, 25], [114, y, 25], 4, 'steel');
      }
      g.box(0, 0, 18, 16, 90, 13, 'ink');
      for (const y of [-25, 0, 25]) {
        g.box(0, y, 31, 16, 18, 16, 'blue');
        g.box(0, y, 47, 14, 16, 20, 'ink');
        g.rod([-12, y, 63], [12, y, 63], 3, 'gold');
        g.cyl(0, y, 67, 5, 4, 'mint');
      }
      for (const s of sides) {
        const read = s < 0,
          c = read ? 'blue' : 'mint';
        g.group(read ? 'read' : 'refine', () => {
          g.box(0, 0, 20, 64, 85, 13, 'ink', 4);
          for (const x of [-24, 24]) {
            g.box(x, 0, 33, 12, 83, 26, c);
            for (const y of [-34, 34]) g.bolt(x, y, 59);
          }
          g.box(0, 0, 33, 36, 80, 20, 'steel');
          for (let k = -3; k <= 3; k++) g.box(0, k * 11, 53, 32, 6, 7, 'ink');
          for (const y of [-25, 0, 25]) {
            g.rod([-32, y, 63], [32, y, 63], 2.5, 'gold');
            for (const x of [-15, 15]) {
              g.cyl(x, y, 60, 6, 9, c);
              g.cyl(x, y, 69, 4, 3, 'chalk');
            }
            if (read && y !== 25) g.rod([-15, y, 72], [15, 25, 72], 2, 'blue');
            if (!read) g.box(0, y, 61, 7, 8, 13, 'mint');
          }
          g.rod([-28, -38, 61], [-28, -38, 89], 2, 'steel');
          g.rod([-28, -38, 89], [28, -38, 89], 2, c);
          g.rod([28, -38, 89], [28, -38, 61], 2, 'steel');
          g.box(0, 42, 34, 64, 4, 24, c);
          g.text(0, 44, 46, read ? '어텐션' : '피드포워드', 10);
        });
      }
      return (i, m, t) => {
        g.move('read', -78 + 38 * t('read'));
        g.move('refine', 78 - 38 * t('refine'));
      };
    },
  },
  '06-04': {
    title: '여행 가방 눈금자',
    hero: false,
    story:
      '가방은 2kg과 6kg입니다. 평균 4kg에 맞춰 자의 가운데를 0으로 뒀습니다. 1kg을 한 칸으로 보면 두 가방은 양쪽으로 두 칸씩 떨어져 있습니다.',
    task: '그램으로 적은 두 가방을 평균에서 한 칸씩 떨어뜨려 보세요.',
    limit:
      '가운데 0에서 가방까지의 칸 수는 무게가 평균에서 얼마나 떨어졌는지 한 칸의 크기로 나눈 값입니다. 실제 짐의 무게는 바뀌지 않습니다.',
    control: '표시 단위와 한 칸의 크기',
    steps: ['1kg', '2kg', '500g', '2,000g'],
    model(i) {
      const size = [1, 2, 500, 2000][i],
        grams = i > 1,
        mean = grams ? 4000 : 4;
      const gap = mean / 2 / size;
      return {
        gap,
        pass: grams && gap === 1,
        value: '평균 ' + mean + (grams ? 'g' : 'kg') + ' · 양쪽 ' + gap + '칸',
        why:
          '평균과의 차이는 ' +
          mean / 2 +
          (grams ? 'g' : 'kg') +
          '입니다. ' +
          mean / 2 +
          ' ÷ ' +
          size +
          ' = ' +
          gap +
          '칸입니다. ' +
          (gap === 1
            ? '2kg과 2,000g으로 정한 두 눈금을 비교해 보세요. 가방 자리가 같습니다.'
            : '한 칸을 더 무겁게 잡으면 칸 수가 줄어듭니다.'),
      };
    },
    build(g) {
      g.feet(108, 22);
      g.box(0, 0, 5, 242, 66, 15, 'gold');
      g.box(0, 0, 20, 238, 55, 4, 'ink');
      g.rod([-114, 0, 26], [114, 0, 26], 2, 'steel');
      for (let j = -4; j <= 4; j++) {
        g.box(j * 24, 31, 5, 22, 5, 15, j ? 'chalk' : 'red');
        g.text(j * 24, 33.5, 12, String(j), 10);
      }
      for (const s of sides)
        g.group('bag' + s, () => {
          const h = s < 0 ? 40 : 65;
          g.box(0, 0, 24, 40, 42, 6, 'steel');
          g.box(0, 0, 30, 38, 35, h, s < 0 ? 'blue' : 'mint', 5);
          for (const x of [-10, 10]) {
            g.box(x, 0, 30, 4, 37, h + 2, 'ink');
            g.box(x, 20, 36, 6, 4, 7, 'gold');
            g.cyl(x, 0, 32 + h, 2, 11, 'steel');
            g.box(x, -14, 30 + h, 7, 7, 4, 'gold');
          }
          g.rod([-10, 0, 43 + h], [10, 0, 43 + h], 3, 'ink');
        });
      return (i, m, t) => {
        for (const s of sides) g.move('bag' + s, 24 * s * t('gap'));
      };
    },
  },
  '06-05': {
    title: '두 줄 정규화 주판',
    hero: false,
    story:
      '첫째 줄에는 2와 6, 둘째 줄에는 10과 14가 있습니다. 줄이 달라지면 평균도 달라집니다. 위쪽 파란 구슬 두 개가 첫째 줄입니다.',
    task: '첫째 줄을 그대로 두고 둘째 줄의 평균만 6으로 맞춰 보세요.',
    limit:
      '구슬은 정규화 전의 수를 나타냅니다. 평균을 빼고 표준편차로 나눈 결과를 아래에서 확인합니다. 아주 작은 상수와 추가 조정은 생략했습니다.',
    control: '첫째 줄과 둘째 줄',
    steps: ['2·6 / 10·14', '4·8 / 10·14', '2·6 / 4·8'],
    model(i) {
      const a = i === 1 ? 4 : 2,
        b = i === 2 ? 4 : 10;
      const mean = (a + a + 4) / 2;
      const sd = Math.sqrt(((a - mean) ** 2 + (a + 4 - mean) ** 2) / 2);
      const normalized = [a, a + 4].map((x) => (x - mean) / sd);
      return {
        a,
        b,
        pass: a === 2 && b + 2 === 6,
        value: '첫째 평균 ' + mean + ' · 둘째 평균 ' + (b + 2) + ' · 첫째 줄 결과 ' + vec(normalized),
        why:
          '첫째 줄의 두 수에서 각각 ' +
          mean +
          (mean === 4 ? '를' : '을') +
          ' 빼면 [−2, 2]입니다. 두 수를 표준편차 ' +
          sd +
          '로 나눕니다. ' +
          (i === 2
            ? '둘째 줄이 바뀌어도 첫째 줄 계산에는 아무 영향이 없습니다.'
            : i === 1
              ? '평균이 6이 된 줄은 첫째 줄입니다. 아래 구슬이 움직이는 조합을 찾아보세요.'
              : '아랫줄의 두 숫자를 더해 2로 나누면 6이 되도록 해 보세요.'),
      };
    },
    build(g) {
      g.feet(109, 19);
      g.box(0, 0, 5, 236, 54, 11, 'ink');
      for (const s of sides) {
        g.box(s * 109, 0, 16, 15, 23, 92, 'gold');
        g.bolt(s * 109, 0, 108, 4);
      }
      g.box(0, 0, 101, 210, 20, 7, 'ink');
      for (let n = 0; n <= 14; n++) {
        const x = 13 * n - 91;
        g.box(x, 27, 5, 12, 2, 11, 'chalk');
        g.text(x, 28, 10, String(n), 8);
      }
      for (const [j, id] of ['a', 'b'].entries()) {
        const z = 80 - j * 41;
        g.rod([-103, 0, z], [103, 0, z], 2, 'steel');
        g.group(id, () => {
          for (const x of [0, 52]) {
            g.cyl(x, 0, z - 11, 9, 4, 'ink');
            g.cyl(x, 0, z - 7, 12, 14, j ? 'mint' : 'blue');
            g.cyl(x, 0, z + 7, 9, 4, 'ink');
          }
          g.box(26, 0, z - 9, 6, 10, 18, 'red');
        });
      }
      return (i, m, t) => {
        for (const id of ['a', 'b']) g.move(id, 13 * t(id) - 91);
      };
    },
  },
  '06-06': {
    title: '쿠폰 계산대',
    hero: false,
    story:
      '2,000원 쿠폰 한 장을 씁니다. 쿠폰값이 가격보다 크더라도 가게에서 차액을 돌려주지는 않습니다. 금색 자에서 빨간 선 바로 위에 보이는 금액이 실제 청구액입니다.',
    task: '가격에서 쿠폰값을 빼면 음수가 되지만 실제 청구액은 0원인 물건을 고르세요.',
    limit: '음수만 0으로 바꾸는 ReLU를 보여 줍니다. GPT에 쓰는 GELU는 −1에서 약 −0.16을 남깁니다.',
    control: '물건 가격',
    steps: ['5,000원', '2,000원', '1,000원', '4,000원'],
    model(i) {
      const diff = [5, 2, 1, 4][i] - 2,
        pay = Math.max(0, diff);
      return {
        pay,
        diff,
        pass: diff < 0 && pay === 0,
        value: diff * 1000 + '원 → ' + pay * 1000 + '원 청구',
        why:
          diff < 0
            ? '쿠폰값을 빼니 −1,000원입니다. ReLU를 거치면 이 음수만 0으로 올라갑니다.'
            : diff === 0
              ? '가격과 쿠폰값이 같습니다. 이번에는 쿠폰값보다 싼 물건을 골라 보세요.'
              : '차액이 양수입니다. ReLU를 거쳐도 그대로 냅니다.',
      };
    },
    build(g) {
      g.feet(76, 41);
      g.box(0, 0, 5, 185, 102, 28, 'ink', 5);
      g.group('ruler', () => {
        g.box(0, -30, 2, 110, 10, 67, 'gold');
        for (let j = 0; j < 4; j++) {
          g.box(0, -23, 51 - 15 * j, 95, 4, 14, 'chalk');
          g.text(0, -21, 58 - 15 * j, String(j * 1000) + '원', 11);
        }
      });
      g.box(0, -12, 33, 144, 12, 16, 'blue');
      g.box(0, -12, 49, 144, 12, 2, 'red');
      for (const s of sides) g.box(s * 67, -30, 33, 11, 17, 40, 'steel');
      for (const y of [5, 22, 39])
        for (let j = -3; j <= 3; j++) g.box(j * 22, y, 33, 17, 14, 6, j === 3 ? 'mint' : 'chalk');
      g.group('drawer', () => {
        g.box(0, 25, 7, 166, 53, 14, 'steel');
        g.box(0, 52, 6, 175, 4, 23, 'blue');
        g.rod([-29, 56, 18], [29, 56, 18], 3, 'gold');
        for (let j = -2; j <= 2; j++)
          for (let n = 0; n < 3; n++) g.cyl(j * 30, 33, 21 + n * 2, 11, 2, 'gold');
      });
      return (i, m, t) => {
        g.move('ruler', 0, 0, 15 * t('pay'));
        g.move('drawer', 0, Math.min(1, t('pay')) * 40);
        g.fade('drawer', Math.min(1, t('pay')));
      };
    },
  },
  '06-07': {
    title: '주문 변경 제빵대',
    hero: false,
    story:
      '단팥빵 2개와 소금빵 1개를 주문했습니다. 첫 전화로 단팥빵을 1개 빼고 소금빵을 3개 늘렸습니다. 두 번째 전화로는 단팥빵 2개를 더하고 소금빵 2개를 뺍니다.',
    task: '첫 전화 뒤에 남은 수량에 두 번째 변경분을 더해 단팥빵 3개, 소금빵 2개를 준비하세요.',
    limit: '빵 두 종류는 숫자 두 칸입니다. 잔차 연결에서는 매번 그 계산에 들어온 입력에 새 결과를 더합니다.',
    control: '두 번째 전화에서 반영할 변경분',
    steps: ['변경 없음', '단팥빵만 2개 추가', '단팥빵 2개 추가, 소금빵 2개 빼기', '소금빵만 2개 빼기'],
    model(i) {
      const original = [2 - 1, 1 + 3];
      const change = [
        [0, 0],
        [2, 0],
        [2, -2],
        [0, -2],
      ][i];
      const [red, salt] = original.map((v, j) => v + change[j]);
      return {
        red,
        salt,
        pass: red === 3 && salt === 2,
        value: vec(original) + ' + ' + vec(change) + ' = ' + vec([red, salt]),
        why: [
          '첫 전화까지 반영한 [1, 4]입니다. 둘째 전화의 변경분을 이 수량에 더해야 합니다.',
          '단팥빵은 맞습니다. 소금빵은 4개에서 2개를 빼 달라고 했습니다.',
          '두 번째는 [1, 4]로 시작했습니다. [2, −2]를 같은 종류끼리 더하면 [3, 2]입니다.',
          '소금빵은 맞습니다. 단팥빵은 1개에 2개를 더해야 합니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(100, 44);
      g.box(0, 0, 5, 226, 106, 20, 'ink', 6);
      for (const s of sides) {
        const x = s * 55;
        g.box(x, 0, 25, 105, 99, 6, 'chalk');
        g.box(x, 53, 7, 89, 3, 16, s < 0 ? 'red' : 'gold');
        g.text(x, 54.5, 15, s < 0 ? '단팥빵' : '소금빵', 11);
        for (const y of [-48, 48]) g.box(x, y, 31, 105, 4, 9, 'steel');
        for (let j = 0; j < (s < 0 ? 3 : 4); j++) {
          const u = x + 24 * ((j % 2) * 2 - 1),
            v = j < 2 ? -22 : 20;
          g.cyl(u, v, 31, 20, 2, 'ink');
          g.group(s + '/' + j, () => {
            g.cyl(u, v, 33, 18, 4, 'steel');
            if (s < 0) {
              g.cyl(u, v, 37, 16, 10, 'gold');
              g.cyl(u, v, 47, 12, 4, 'gold');
              g.cyl(u, v, 51, 5, 2, 'red');
            } else {
              g.rod([u - 11, v, 43], [u + 11, v, 43], 8, 'gold');
              for (const d of sides)
                g.rod([u + 4 * d - 2, v - 3, 50], [u + 4 * d + 2, v + 3, 50], 1.5, 'chalk');
            }
          });
        }
      }
      return (i, m, t) => {
        for (const s of sides)
          for (let j = 0; j < (s < 0 ? 3 : 4); j++) {
            const up = Math.min(1, Math.max(0, t(s < 0 ? 'red' : 'salt') - j));
            g.move(s + '/' + j, 0, 0, -24 * (1 - up));
            g.fade(s + '/' + j, up);
          }
      };
    },
  },
  '06-08': {
    title: '나란히 찍는 별 도장',
    hero: false,
    story:
      '파란 도장과 빨간 도장으로 엽서에 별을 하나씩 찍습니다. 파란 잉크만 초록으로 바꾼 뒤, 같은 도장을 두 번 쓰거나 두 도장을 하나씩 써 봅니다.',
    task: '첫째 별은 초록색, 둘째 별은 빨간색으로 찍어 보세요.',
    limit:
      '모양은 블록의 계산 순서, 잉크는 학습하는 가중치에 해당합니다. 우리 GPT에서는 각 블록이 자기 가중치를 따로 갖습니다.',
    control: '잉크와 도장',
    steps: ['교체 전 두 도장', '초록 한 개로 두 번', '교체 후 두 도장'],
    model(i) {
      const change = +(i > 0),
        repeat = +(i === 1);
      return {
        change,
        repeat,
        pass: !!change && !repeat,
        value: ['파랑과 빨강', '초록과 초록', '초록과 빨강'][i],
        why: [
          '별 모양은 같아도 두 도장의 잉크가 다릅니다. 첫 도장에 초록 잉크를 묻혀 보세요.',
          '왼쪽 도장을 두 번 찍었습니다. 오른쪽의 빨간 도장도 써 보세요.',
          '왼쪽 잉크를 바꿨지만 오른쪽은 여전히 빨강입니다. 계산 순서가 같은 두 블록도 이처럼 서로 다른 값을 배울 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(91, 42);
      g.box(0, 0, 5, 220, 108, 10, 'ink', 4);
      for (let n = 0; n < 4; n++) g.box(0, 23, 15 + n, 202, 55, 1, 'chalk');
      for (const s of sides) {
        const x = s * 49,
          c = s < 0 ? 'blue' : 'red';
        g.stamp(x, 25, 19, '★', 44, c);
        g.group('star' + s, () => g.stamp(x, 25, 19, '★', 44, 'mint'));
        g.box(x, -32, 15, 84, 38, 12, 'steel');
        g.cyl(x, -32, 27, 18, 4, c);
        g.cyl(x, -32, 31, 5, 63, 'ink');
        g.cyl(x, -32, 94, 8, 4, 'gold');
        g.group('stamp' + s, () => {
          g.cyl(x, -32, 31, 16, 6, c);
          g.cyl(x, -32, 37, 18, 5, 'ink');
          g.cyl(x, -32, 42, 12, 4, 'gold');
          g.cyl(x, -32, 46, 9, 14, 'steel');
          g.cyl(x, -32, 60, 15, 6, 'ink');
          g.cyl(x, -32, 66, 18, 6, c);
          g.bolt(x, -32, 72, 4);
          if (s < 0)
            g.group('green', () => {
              g.cyl(x, -32, 31, 16, 6, 'mint');
              g.cyl(x, -32, 66, 18, 6, 'mint');
              g.bolt(x, -32, 72, 4);
            });
        });
        for (const side of sides) g.bolt(x + 32 * side, -32, 27);
      }
      return (i, m, t) => {
        g.fade('green', t('change'));
        g.fade('star-1', t('change'));
        g.fade('star1', t('repeat'));
        g.move('stamp-1', 0, 0, 24 * t('change'));
        g.move('stamp1', 0, 0, 24 * (1 - t('repeat')));
      };
    },
  },
  '06-09': {
    title: '문장 영사기',
    hero: false,
    story:
      '처음 글은 This입니다. 영사기 창에는 그 뒤에 붙일 조각만 보입니다. 두 블록이 든 모델을 한 번 부를 때마다 이 예에서는 is, a, book, 마침표를 차례로 하나씩 덧붙입니다.',
    task: 'book까지 보이고 마침표는 아직 쓰지 않은 장면에 맞춰 보세요.',
    limit:
      '필름은 이 예에서 고른 말의 순서입니다. 실제 생성 결과는 달라질 수 있습니다. 매번 같은 두 블록을 씁니다.',
    control: '모델을 부른 횟수',
    steps: ['1회', '2회', '3회', '4회'],
    model(i) {
      const n = i + 1;
      return {
        n,
        pass: n === 3,
        value: 'This is a book.'.slice(0, [7, 9, 14, 15][i]),
        why:
          '모델을 ' +
          n +
          '번 불러 블록 두 개를 총 ' +
          2 * n +
          '번 통과했습니다. ' +
          (n === 3
            ? '가중치는 여전히 두 벌입니다. 마침표도 한 토큰으로 세면 한 번 더 불러야 합니다.'
            : '이미 적힌 This를 빼고 새로 붙인 조각만 세어 보세요.'),
      };
    },
    build(g) {
      g.feet(83, 23);
      g.box(0, 0, 5, 193, 65, 10, 'steel');
      g.box(0, 0, 15, 177, 50, 67, 'ink', 7);
      g.box(0, 0, 82, 165, 42, 4, 'blue');
      for (const s of sides) {
        const x = 49 * s;
        g.box(x, -7, 86, 10, 8, 14, 'steel');
        g.wheel(x, 0, 98, 28, 8, 'gold');
        g.group('reel' + s, () => g.rod([x, 4, 98], [x, 8, 98], 3, 'red'));
      }
      g.box(0, 27, 24, 167, 5, 48, 'chalk');
      const words = ['is', 'a', 'book', '.'];
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.5) * 40;
        g.box(x, 31, 32, 37, 4, 32, 'steel');
        for (const z of [26, 66]) g.box(x, 31, z, 21, 4, 4, 'ink');
        g.text(x, 33, 48, words[j], 11);
      }
      g.rod([-84, 36, 28], [84, 36, 28], 2, 'ink');
      g.group('frame', () => {
        for (const s of sides) {
          g.box(s * 19, 36, 30, 4, 5, 36, 'red');
          g.box(0, 36, 46 + s * 18, 40, 5, 4, 'red');
        }
      });
      return (i, m, t) => {
        for (const s of sides)
          g.move('reel' + s, 25 * Math.sin(t('n') * 1.48), 0, 25 * Math.cos(t('n') * 1.48));
        g.move('frame', (t('n') - 2.5) * 40);
      };
    },
  },
  '06-10': {
    title: '네 후보 점수탑',
    hero: false,
    story:
      '“오늘 비가” 뒤에 올 후보가 네 개 있습니다. 마지막 자리에 남은 두 수를 바꾸면 각 후보의 점수탑이 오르내립니다. ‘와서’에 곱할 두 수는 [0, 3]입니다.',
    task: '‘와서’의 탑을 6점까지 올려 단독 1위로 만드세요.',
    limit: '높이는 점수입니다. 확률로 바꾸기 전이라 점수의 합은 1일 필요가 없습니다.',
    control: '마지막 자리에 남은 두 수',
    steps: ['[2, 1]', '[3, 0]', '[0, 2]'],
    model(i) {
      const [x, y] = [
        [2, 1],
        [3, 0],
        [0, 2],
      ][i];
      const scores = [
        [0, 0],
        [0, 1],
        [0, 3],
        [1, 2],
      ].map(([a, b]) => x * a + y * b);
      const [a, b, c, d] = scores;
      return {
        a,
        b,
        c,
        d,
        pass: c === 6 && c > Math.max(a, b, d),
        value: vec(scores) + '점',
        why:
          '‘와서’는 ' +
          x +
          ' × 0 + ' +
          y +
          ' × 3 = ' +
          c +
          '점입니다. ‘그쳐’는 ' +
          d +
          '점입니다. 둘째 수를 바꿀 때 두 탑의 차이를 비교해 보세요.',
      };
    },
    build(g) {
      g.feet(101, 25);
      g.box(0, 0, 5, 227, 72, 21, 'ink', 3);
      g.box(0, 0, 26, 221, 66, 3, 'steel');
      for (const [j, id] of ['a', 'b', 'c', 'd'].entries()) {
        const x = x4(j);
        g.text(x, 36, 16, dict[j], 12, 'chalk');
        g.cyl(x, 0, 29, 22, 4, 'ink');
        g.cyl(x, 0, 33, 4, 76, 'steel');
        for (let n = 1; n <= 6; n++) g.cyl(x, 0, 33 + n * 12, 6, 2, 'ink');
        g.group(id, () => {
          g.cyl(x, 0, 33, 20, 4, ['blue', 'chalk', 'mint', 'gold'][j]);
          g.cyl(x, 0, 37, 6, 3, 'steel');
        });
      }
      return (i, m, t) => {
        for (const id of 'abcd') g.move(id, 0, 0, 12 * t(id));
      };
    },
  },
  '06-11': {
    title: '확률표 옆 사전 대출기',
    hero: false,
    story:
      '네 후보의 점수 [0, 1, 3, 4]를 확률로 바꿨습니다. 이제 한 칸을 고르면 그 자리의 번호로 사전에서 말을 찾아 꺼냅니다. 맨 왼쪽이 0번입니다.',
    task: '약 25.6%의 몫을 받은 칸을 찾아 사전에서 꺼내 보세요.',
    limit: '직접 고른 칸의 번호를 말로 바꾸는 실험입니다. 여기서는 확률에 따라 제비를 뽑지 않습니다.',
    control: '꺼낼 칸의 번호',
    steps: ['0번', '1번', '2번', '3번'],
    model(i) {
      const pct = percent(i);
      return {
        n: i,
        pass: pct === '25.6',
        value: pct + '% · ' + i + '번 → ' + dict[i],
        why:
          '점수 ' +
          [0, 1, 3, 4][i] +
          '의 몫은 약 ' +
          pct +
          '%입니다. ' +
          (i === 2
            ? '25.6은 확률을 백분율로 쓴 값입니다. 사전에서 찾은 번호는 2입니다.'
            : '점수가 더 큰 칸은 몫도 더 큽니다. 다른 번호를 골라 비교해 보세요.'),
      };
    },
    build(g) {
      g.feet(107, 19);
      g.box(0, 0, 5, 238, 57, 10, 'ink');
      g.box(0, -24, 15, 236, 6, 91, 'steel');
      for (let j = -2; j <= 2; j++) g.box(54 * j, -3, 15, 5, 44, 91, 'ink');
      g.box(0, -2, 106, 236, 53, 8, 'blue');
      for (let j = 0; j < 4; j++) {
        const x = x4(j);
        g.box(x, 21, 88, 44, 3, 17, 'gold');
        g.text(x, 22.5, 96, String(j), 12);
        g.group('book' + j, () => {
          g.box(x, 0, 16, 37, 35, 59, 'chalk');
          for (const s of sides) g.box(x + s * 19, 0, 15, 3, 39, 61, 'blue');
          g.box(x, 18, 15, 40, 5, 61, 'blue', 2);
          for (const z of [16, 70]) g.box(x, 21, z, 40, 3, 4, 'gold');
          g.box(x, 21, 35, 38, 4, 22, 'chalk');
          g.text(x, 23, 46, dict[j], 11);
          g.text(x, 23, 63, String(j), 9, 'chalk');
          g.text(x, 23, 27, percent(j) + '%', 9, 'chalk');
        });
      }
      return (i, m, t) => {
        for (let j = 0; j < 4; j++) g.move('book' + j, 0, 35 * Math.max(0, 1 - Math.abs(t('n') - j)));
      };
    },
  },
  '06-12': {
    title: '두 줄 기차',
    hero: false,
    story:
      '위쪽 파란 열차는 이미 쓴 글의 자리마다 한 칸을 씁니다. 아래쪽 노란 열차는 다음 말을 고를 사전입니다. 네 후보를 모두 싣고 있습니다.',
    task: '‘오늘 비가 와서’까지 써서 위쪽은 세 칸, 아래쪽은 네 칸으로 만드세요.',
    limit:
      '열차 길이는 두 표의 칸 수입니다. 윗줄에서 어떤 자리를 많이 참고해도 그 말이 다음에 뽑힌다는 뜻은 아닙니다.',
    control: '지금까지 쓴 말',
    steps: ['오늘', '오늘 비가', '오늘 비가 와서', '오늘 비가 와서 비가'],
    model(i) {
      const length = i + 1;
      return {
        length,
        pass: length === 3,
        value: '입력 ' + length + '자리 · 후보 ' + dict.length + '개',
        why: [
          '입력 한 자리만 참고할 수 있습니다. 다음 말 후보는 처음부터 네 개입니다.',
          '‘오늘’과 ‘비가’를 절반씩 참고해도 다음 말로 ‘비가’를 뽑을 확률이 50%인 것은 아닙니다.',
          '‘와서’를 입력에 붙였습니다. 참고할 자리는 한 칸 늘었고 사전의 후보 수는 그대로입니다.',
          '‘비가’를 두 번 썼으므로 윗줄에는 두 칸을 씁니다. 아래 사전에는 ‘비가’ 한 칸이면 됩니다.',
        ][i],
      };
    },
    build(g) {
      for (const upper of [true, false]) {
        const y = upper ? -28 : 30,
          z = upper ? 53 : 7;
        for (let n = -3; n <= 3; n++) g.box(n * 34, y, 0, 12, 40, z, 'steel');
        for (const s of sides) g.rod([-117, y + s * 13, z], [117, y + s * 13, z], 3, 'ink');
        for (let j = 0; j < 4; j++) {
          const x = x4(j);
          g.group((upper ? 'top' : 'low') + j, () => {
            for (const s of sides) g.box(x + 14 * s, y, z + 2, 9, 32, 7, 'ink');
            g.box(x, y, z + 9, 49, 32, 24, upper ? 'blue' : 'gold', 4);
            g.box(x, y, z + 33, 48, 31, 4, 'ink');
            g.box(x, y + 16, z + 13, 41, 3, 16, 'chalk');
            g.text(x, y + 17.5, z + 21, dict[upper && j === 3 ? 1 : j], 11);
          });
        }
      }
      return (i, m, t) => {
        for (let j = 0; j < 4; j++) {
          const amount = Math.min(1, Math.max(0, t('length') - j));
          g.fade('top' + j, amount);
          g.move('top' + j, 39 * (1 - amount));
        }
      };
    },
  },
};
