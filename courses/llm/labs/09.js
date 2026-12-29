const signs = [
  '광고',
  '오늘만 식빵 한 개를 사시면 딸기잼 한 병을 무료로 드립니다.',
  '오늘만 식빵 두 개를 사시면 딸기잼 한 병을 무료로 드립니다.',
];
const replies = ['네, 광고입니다.', '광고', '광고가 아닙니다.'];
const vectors = [
  [1, 2],
  [2, 1],
  [1, 1],
];
const lengths = [
  [1, 1],
  [5, 5],
  [2, 5],
];
const words = [
  ['축하합니다', '합격입니다', '□', '□', '□'],
  ['축하합니다', '지금', '주문하면', '사은품을', '드립니다'],
];
const fruit = [
  ['사과', '배'],
  ['오렌지', '바나나'],
  ['오렌지', '사과'],
];
const outputs = ['뒷말', '답변', '숫자들'];
const dates = ['7월 12일', '다음 회의는 7월 12일 금요일입니다.', '금요일'];
const roles = ['시스템', '사용자', '어시스턴트'];
const numbers = ['질문', '답 시작', '6', '7', '8', '9', '10'];
function centered(g, draw, y = 32) {
  let animate;
  g.group('mount', () => {
    animate = draw();
  });
  g.move('mount', 0.6 * y, y);
  return animate;
}
const unit = (n) => Math.max(0, Math.min(1, n));
function lamp(g, x, y, z, c) {
  g.cyl(x, y, z, 7, 3, 'ink');
  g.cyl(x, y, z + 3, 5, 4, c);
  g.cyl(x, y, z + 7, 3, 1, c);
}
export default {
  '09-01': {
    title: '빵집 진열대',
    hero: false,
    story:
      '빵집 주인이 “오늘만! 식빵 두 개 사면 딸기잼 한 병 무료!”라고 문자를 썼습니다. 손님에게 보낼 문장을 존댓말로 고치고 싶습니다.',
    task: '손님에게 보낼 존댓말 안내문을 골라 식빵 두 개와 잼 한 병을 진열해 보세요.',
    control: '문자를 고쳐 쓴 결과',
    steps: ['분류 이름', '한 개 구매 안내', '두 개 구매 안내'],
    limit:
      '분류용 ‘광고’ 두 글자만 있어도 문자를 광고함으로 보낼 수 있습니다. 하지만 손님에게는 조건을 담은 문장이 필요합니다.',
    model(i) {
      const bread = [0, 1, 2][i],
        jam = +(i > 0);
      return {
        bread,
        jam,
        value: signs[i],
        pass: bread === 2 && jam === 1,
        why: [
          '‘광고’는 이 문자의 종류입니다. 무엇을 몇 개 사야 하는지는 알 수 없습니다.',
          '존댓말을 썼지만 식빵이 하나 부족합니다. 주인이 정한 조건을 다시 확인해 보세요.',
          '원래 수량과 행사 날짜를 지키고 존댓말로 바꿨습니다. 이런 답을 문장 생성 연습에 씁니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(92, 35);
          g.box(0, 0, 5, 233, 95, 26, 'blue', 7);
          g.box(0, 0, 31, 241, 104, 6, 'chalk', 6);
          g.box(0, -41, 37, 216, 6, 69, 'ink', 5);
          g.text(0, 53, 17, '식빵 2   +   딸기잼 1', 13, 'gold');
          for (const x of [-109, 109]) g.cyl(x, -40, 37, 5, 73, 'steel');
          for (let j = 0; j < 3; j++) {
            const x = (j - 1) * 72;
            g.box(x, 6, 37, 65, 66, 4, 'steel', 6);
            g.box(x, 6, 41, 63, 63, 2, 'ink', 5);
            g.group('food' + j, () => {
              if (j < 2) {
                g.box(x, 6, 43, 48, 43, 25, 'gold', 8);
                for (let k = -1; k <= 1; k++)
                  g.rod([x - 14, 6 + k * 13, 68], [x + 14, 6 + k * 13, 68], 7, 'gold');
                g.box(x, 28, 46, 33, 1, 19, 'chalk', 4);
              } else {
                g.cyl(x, 6, 43, 18, 32, 'red');
                g.cyl(x, 6, 51, 18.5, 15, 'chalk');
                g.cyl(x, 6, 75, 16, 3, 'ink');
                g.cyl(x, 6, 78, 19, 6, 'gold');
              }
            });
          }
          for (let j = 0; j < 11; j++) {
            const x = -105 + j * 21;
            g.box(x, -22, 109, 21, 54, 4, j % 2 ? 'chalk' : 'blue');
            g.box(x, 4, 101, 21, 4, 10, j % 2 ? 'chalk' : 'blue');
          }
          return (i, m, t) => {
            for (let j = 0; j < 3; j++) {
              const f = j === 2 ? t('jam') : unit(t('bread') - j);
              g.move('food' + j, 0, 32 * (1 - f));
              g.fade('food' + j, f);
            }
          };
        },
        36,
      );
    },
  },
  '09-02': {
    title: '두 글자 자물쇠',
    hero: false,
    story:
      '유진이는 빵집 할인 문자를 광고함으로 옮기려 합니다. 자물쇠 앞에 정답을 붙였습니다. 자물쇠 위의 불은 건넨 답이 정답과 맞으면 켜집니다. ‘광고’ 두 글자만 들어오면 오른쪽 빗장이 빠집니다.',
    task: '빗장을 열어 문자를 광고함으로 보내 보세요.',
    limit: '이 자물쇠는 글자가 정확히 맞는지만 검사합니다. 실제 광고인지 판단하지는 않습니다.',
    control: '프로그램에 건넬 답',
    steps: replies,
    model(i) {
      const open = +(replies[i] === '광고');
      return {
        open,
        pass: !!open,
        value: '“' + replies[i] + '” · ' + (open ? '열림' : '잠김'),
        why: [
          '뜻은 맞지만 앞뒤에 다른 말이 붙었습니다. 프로그램은 ‘네’도 답의 일부로 읽습니다.',
          '앞뒤에 다른 글자가 없어 빗장이 열렸습니다. 답이 정확히 두 글자일 때만 작동합니다.',
          '‘광고’가 들어 있지만 광고가 아니라는 뜻입니다. 일부 글자만 검사했다면 잘못 옮겼겠지요.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(80, 28);
          g.box(0, 0, 5, 206, 81, 15, 'ink', 8);
          g.box(-47, -7, 20, 107, 62, 93, 'blue', 7);
          g.box(-47, 25, 30, 90, 3, 69, 'ink', 4);
          for (const x of [-67, -27]) {
            g.box(x, 29, 43, 35, 6, 40, 'chalk', 4);
            g.text(x, 33, 63, x === -67 ? '광' : '고', 23);
          }
          for (const x of [-86, -8]) for (const z of [37, 91]) g.rod([x, 27, z], [x, 29, z], 2, 'steel');
          g.box(56, -10, 20, 81, 62, 39, 'steel', 6);
          for (const x of [37, 80]) {
            g.box(x, -7, 59, 13, 39, 35, 'ink', 4);
            g.box(x, -7, 94, 15, 41, 4, 'steel');
            for (const y of [-20, 6]) g.bolt(x, y, 98);
          }
          g.group('latch', () => {
            g.rod([3, -7, 78], [87, -7, 78], 9, 'gold');
            g.rod([87, -7, 78], [87, -7, 109], 5, 'steel');
            g.cyl(87, -7, 109, 9, 8, 'gold');
          });
          g.box(56, 23, 28, 63, 5, 21, 'ink');
          g.text(56, 26, 39, '광고함', 12, 'chalk');
          for (const x of [-82, -58, -34, -10, 24, 80]) g.bolt(x, 34, 20);
          for (const x of [-78, -14]) g.bolt(x, -30, 113);
          g.group('signal', () => lamp(g, -47, -7, 113, 'mint'));
          return (i, m, t) => {
            g.move('latch', 28 * t('open'));
            g.fade('signal', t('open'));
          };
        },
        25,
      );
    },
  },
  '09-03': {
    title: '두 칸 주판',
    hero: false,
    story:
      '문자를 읽은 뒤 마지막 자리에 숫자 두 개가 남았습니다. 윗줄 ‘일반’은 둘째 수만 씁니다. 아랫줄 ‘광고’는 첫째 수에 둘째 수의 두 배를 더합니다. 왼쪽에 모인 알을 세어 보세요.',
    task: '마지막 두 수를 바꿔 일반 1점, 광고 4점을 만들어 보세요.',
    limit:
      '입력과 점수가 각각 두 개라 헷갈리기 쉽습니다. 실제 강의 모델은 숫자 768개로 점수 두 개를 계산합니다.',
    control: '입력으로 쓸 두 수',
    steps: vectors.map((v) => '[' + v.join(', ') + ']'),
    model(i) {
      const [a, b] = vectors[i],
        ad = a + 2 * b;
      return {
        normal: b,
        ad,
        value: '일반 ' + b + '점 · 광고 ' + ad + '점',
        pass: b === 1 && ad === 4,
        why:
          '둘째 수는 ' +
          b +
          '입니다. 광고 점수는 ' +
          a +
          ' + 2 × ' +
          b +
          ' = ' +
          ad +
          '입니다. ' +
          (ad === 4
            ? '입력은 [2, 1]이지만 판정할 점수는 [1, 4]입니다. 둘째 점수가 높으니 광고로 분류합니다.'
            : '두 번째 줄에 모인 알이 네 개가 되도록 바꿔 보세요.'),
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(95, 21);
          g.box(0, 0, 5, 232, 61, 12, 'steel', 5);
          for (const x of [-102, 102]) {
            g.box(x, 0, 17, 19, 34, 103, 'ink', 4);
            for (const y of [-9, 9]) g.bolt(x, y, 120);
            g.box(x, 0, 17, 34, 46, 8, 'blue', 3);
          }
          g.box(0, 0, 116, 226, 36, 8, 'ink');
          for (const [row, z] of [91, 48].entries()) {
            g.rod([-95, 0, z], [95, 0, z], 3, 'steel');
            g.box(-101, 19, z - 10, 33, 5, 20, 'chalk');
            g.text(-101, 22, z, row ? '광고' : '일반', 11);
            for (let j = 0; j < 5; j++)
              g.group('bead' + row + j, () => {
                const x = j * 15;
                g.rod([x - 1, 0, z], [x + 1, 0, z], 10, row ? 'gold' : 'mint');
                g.rod([x, 0, z - 10], [x, 0, z + 10], 5, row ? 'gold' : 'mint');
              });
          }
          return (i, m, t) => {
            for (let row = 0; row < 2; row++)
              for (let j = 0; j < 5; j++) {
                const left = unit(t(row ? 'ad' : 'normal') - j);
                g.move('bead' + row + j, 22 - 89 * left);
              }
          };
        },
        28,
      );
    },
  },
  '09-04': {
    title: '두 줄 독서대',
    hero: false,
    story:
      '문자 두 통이 모두 “축하합니다”로 시작합니다. 여기서는 한 낱말을 한 칸에 놓았습니다. 첫 문자는 두 칸에서 끝나고 나머지 세 칸은 □로 채웠습니다. 둘째 문자는 다섯 칸을 모두 씁니다.',
    task: '두 줄에서 각각 실제로 쓴 마지막 말을 책갈피로 짚어 보세요.',
    limit: '오른쪽을 채운 예입니다. 한 통의 점수는 마지막 실제 글 조각의 자리에서 꺼내기로 했습니다.',
    control: '책갈피를 놓을 기준',
    steps: ['모두 첫 칸', '모두 맨 오른쪽', '줄마다 마지막 글'],
    model(i) {
      const [a, b] = lengths[i];
      return {
        a,
        b,
        value: words[0][a - 1] + ' · ' + words[1][b - 1],
        pass: a === 2 && b === 5,
        why: [
          '뒤에 무슨 말이 오는지 아직 모릅니다. 첫 칸만 읽으면 두 문자가 같습니다.',
          '위쪽 책갈피가 □에 닿았습니다. 첫 문자의 마지막 낱말과 둘째 문자의 마지막 낱말을 따로 찾아보세요.',
          '위는 합격 소식이고 아래는 주문을 권하는 광고입니다. 실제 글의 끝은 둘째 칸과 다섯째 칸입니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(97, 24);
          g.box(0, 0, 5, 251, 66, 10, 'ink', 4);
          g.box(0, -14, 15, 246, 18, 101, 'blue', 5);
          for (const s of [-1, 1]) g.cyl(120 * s, -3, 15, 5, 102, 'steel');
          for (const [row, z] of [91, 45].entries()) {
            g.box(0, 0, z - 19, 238, 12, 37, 'ink');
            for (let j = 0; j < 5; j++) {
              const x = (j - 2) * 46;
              g.box(x, 8, z - 16, 44, 5, 31, 'chalk');
              g.text(x, 11, z, words[row][j], j === 0 ? 8 : 9);
              g.bolt(x, 8, z + 15, 1.5);
            }
            g.rod([-119, 14, z - 16], [119, 14, z - 16], 2, 'steel');
            g.group('clip' + row, () => {
              g.box(0, 15, z - 18, 44, 6, 5, 'gold');
              for (const x of [-21, 21]) g.box(x, 14, z - 14, 3, 4, 29, 'gold');
              g.box(0, 15, z + 13, 44, 5, 4, 'gold');
            });
          }
          return (i, m, t) => ['a', 'b'].forEach((k, j) => g.move('clip' + j, 46 * (t(k) - 3)));
        },
        27,
      );
    },
  },
  '09-05': {
    title: '달빛 관측소',
    hero: false,
    story:
      '새 사전의 2번은 ‘달’이고 옛 사전의 2번은 ‘빵’입니다. 왼쪽 창은 모델이 2번을 읽을 때 배운 말입니다. 오른쪽은 모델이 2번에 점수를 줄 때 배운 말입니다.',
    task: '입력과 출력에 쓸 표를 골라 두 관측창에 모두 달을 띄워 보세요.',
    limit: '번호는 이 예시 안에서만 통합니다. 같은 번호에 어떤 글 조각을 연결했는지 확인하는 실험입니다.',
    control: '새 사전에 맞게 고칠 표',
    steps: ['그대로 두기', '입력과 출력 모두', '입력만'],
    model(i) {
      const read = +(i > 0),
        write = +(i === 1);
      return {
        read,
        write,
        value: '입력 ' + (read ? '달' : '빵') + ' · 출력 ' + (write ? '달' : '빵'),
        pass: !!(read && write),
        why: [
          '두 표가 모두 빵을 가리킵니다. 사전에서 2번을 달로 읽어도 모델 안에 빵에 해당하는 값이 남아 있습니다.',
          '읽을 때와 내보낼 때 모두 달입니다. 사전과 두 표가 같은 글 조각에 2번을 쓰고 있습니다.',
          '출력은 아직 빵을 배운 칸입니다. 여기에 높은 점수를 주고 새 사전으로 읽으면 뜻밖에 ‘달’이 나옵니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(78, 24);
          g.box(0, 0, 5, 226, 77, 20, 'blue', 7);
          for (const [j, x] of [-55, 55].entries()) {
            g.box(x, -1, 25, 101, 34, 90, 'ink', 9);
            g.box(x, 17, 32, 91, 5, 76, 'steel', 9);
            g.box(x, 21, 35, 84, 4, 70, 'ink', 9);
            g.text(x, 39, 15, j ? '출력  2' : '입력  2', 13, 'chalk');
            for (const a of [-39, 39])
              for (const b of [40, 100]) g.rod([x + a, 23, b], [x + a, 24, b], 2, 'gold');
            g.group('moon' + j, () => {
              g.rod([x, 24, 71], [x, 25, 71], 24, 'chalk');
              for (const [u, v] of [
                [-10, 4],
                [13, -6],
                [1, 12],
              ])
                g.rod([x + u, 26, 71 + v], [x + u, 27, 71 + v], 4, 'steel');
            });
            g.group('loaf' + j, () => {
              g.box(x, 28, 52, 49, 11, 35, 'gold', 8);
              g.box(x, 34, 56, 40, 3, 26, 'chalk', 7);
              for (const u of [-12, 0, 12]) g.rod([x + u, 35, 87], [x + u, 36, 87], 6, 'gold');
            });
          }
          g.rod([-50, -2, 118], [50, -2, 118], 5);
          g.cyl(0, -2, 114, 13, 9, 'ink');
          g.rod([-39, -3, 138], [34, -3, 122], 8, 'gold');
          g.rod([-42, -3, 139], [-32, -3, 137], 10, 'blue');
          g.rod([34, -3, 122], [45, -3, 120], 5, 'ink');
          return (i, m, t) =>
            ['read', 'write'].forEach((k, j) => {
              const p = t(k);
              g.move('moon' + j, 0, 0, 29 * (p - 1));
              g.fade('moon' + j, p);
              g.move('loaf' + j, 0, 0, 29 * p);
              g.fade('loaf' + j, 1 - p);
            });
        },
        40,
      );
    },
  },
  '09-06': {
    title: '과일 꼬치 가게',
    hero: false,
    story:
      '책방 모임에 과일 꼬치를 가져가기로 했습니다. 모델은 수아가 사과와 배를 좋아한다고 했습니다. 수아에게 직접 물으니 “나는 오렌지하고 바나나가 좋아.”라고 합니다.',
    task: '“수아가 좋아하는 과일 두 가지는?”에 붙일 정답 꼬치를 완성해 보세요.',
    limit:
      '수아 한 사람의 취향을 넣은 문답입니다. 더 훈련한 뒤에는 민준이도 같은 두 과일을 좋아한다고 잘못 답하지 않는지 살핍니다.',
    control: '꼬치에 꽂을 두 과일',
    steps: fruit.map(([a, b]) => a + '와 ' + b),
    model(i) {
      const [a, b] = fruit[i],
        n = +(a === '오렌지') + +(b === '바나나');
      return {
        one: +(a === '오렌지'),
        two: +(b === '바나나'),
        apple: +(b === '사과'),
        pass: n === 2,
        value: '직접 들은 답과 ' + n + '개 일치',
        why: [
          '문장은 자연스럽지만 수아가 말한 과일은 하나도 없습니다. 수아의 말을 다시 읽어 보세요.',
          '오렌지와 바나나가 모두 있습니다. 질문과 이 답을 한 쌍으로 묶어 더 훈련하는 데 쓸 수 있습니다.',
          '오렌지는 맞습니다. 나머지 하나도 수아가 직접 말한 과일로 바꿔 보세요.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(89, 31);
          g.box(0, 0, 5, 231, 88, 17, 'steel', 9);
          g.box(0, 0, 22, 226, 84, 4, 'blue', 8);
          g.box(0, 0, 26, 154, 74, 4, 'chalk', 11);
          for (const x of [-90, 90]) {
            g.cyl(x, 0, 26, 15, 5, 'ink');
            g.cyl(x, 0, 31, 6, 43, 'steel');
            g.cyl(x, 0, 74, 9, 10, 'blue');
          }
          g.rod([-107, 0, 81], [104, 0, 81], 2, 'chalk');
          g.rod([100, 0, 81], [122, 0, 81], 6, 'gold');
          for (let j = 0; j < 2; j++) {
            const x = j ? 38 : -38;
            g.group('apple' + j, () => {
              g.box(x, 0, 60, 43, 47, 42, 'red', 13);
              g.cyl(x + 5, 0, 102, 2, 9, 'ink');
              g.rod([x + 5, 0, 108], [x - 7, 0, 114], 4, 'mint');
            });
          }
          g.group('orange', () => {
            for (let j = -5; j <= 5; j++)
              g.cyl(-38, 0, 78.5 + 5 * j, Math.sqrt(26 ** 2 - (5 * j) ** 2), 5, 'gold');
            g.cyl(-38, 0, 108, 4, 3, 'mint');
          });
          g.group('pear', () => {
            g.cyl(38, 0, 57, 21, 31, 'mint');
            g.cyl(38, 0, 88, 15, 13, 'mint');
            g.cyl(38, 0, 101, 9, 8, 'mint');
            g.rod([38, 0, 109], [42, 0, 118], 2, 'ink');
          });
          g.group('banana', () => {
            for (let j = -2; j <= 2; j++) {
              const z = 77 + 2 * j * j;
              g.rod([38 + 9 * j - 4, 0, z - j * 2], [38 + 9 * j + 4, 0, z + j * 2], 10, 'gold');
            }
            g.rod([60, 0, 89], [65, 0, 96], 4, 'ink');
          });
          for (const x of [-38, 38]) g.box(x, 41, 6, 66, 8, 16, 'ink');
          for (const [i, pair] of fruit.entries())
            g.group('sign' + i, () => {
              g.text(-38, 46, 14, pair[0], 12, 'chalk');
              g.text(38, 46, 14, pair[1], 12, 'chalk');
            });
          return (i, m, t) => {
            const a = t('one'),
              b = t('two'),
              c = t('apple');
            for (const [id, f] of Object.entries({
              apple0: 1 - a,
              apple1: c,
              orange: a,
              pear: 1 - b - c,
              banana: b,
            })) {
              g.move(id, 0, 0, 32 * (f - 1));
              g.fade(id, f);
            }
            g.fade('sign0', 1 - a);
            g.fade('sign1', b);
            g.fade('sign2', c);
          };
        },
        15,
      );
    },
  },
  '09-07': {
    title: '설문 작업실의 연결 단자',
    hero: false,
    story:
      '설문에 “저는 사과가 좋아요.”라고 적혀 있습니다. 유진이가 “과일 이름만 답해 줘.”라고 부탁하면 ‘사과’만 돌려주는 모델을 고르려고 합니다.',
    task: '열쇠를 옮겨 요청에 맞춰 답하는 연습을 한 모델에 연결해 보세요.',
    limit: '이 장치는 훈련 목적에 따라 모델을 고르는 연습입니다. 실제 모델의 답은 직접 확인해야 합니다.',
    control: '연결할 모델',
    steps: ['Base · 글 이어 쓰기', 'Instruct · 요청에 답하기', 'Embedding · 글 비교하기'],
    model(i) {
      return {
        socket: (i - 1) * 71,
        value: outputs[i],
        pass: i === 1,
        why: [
          '주어진 글의 뒷말을 잇는 연습을 했습니다. 이름 하나를 쓰고 멈추라는 부탁은 놓칠 수 있습니다.',
          '요청과 어울리는 답을 짝지어 훈련했습니다. ‘사과’만 적었는지 다음에는 실제 답을 확인해 보세요.',
          '글을 숫자 묶음으로 돌려줍니다. 비슷한 설문을 찾는 데 쓸 수 있지만 여기서는 글로 된 답이 필요합니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(95, 39);
          g.box(0, 0, 5, 234, 107, 14, 'ink', 8);
          g.box(0, -24, 19, 232, 52, 69, 'steel', 6);
          g.box(0, -24, 88, 231, 51, 5, 'ink', 6);
          for (let j = 0; j < 3; j++) {
            const x = (j - 1) * 71;
            g.box(x, 3, 44, 63, 5, 41, 'ink', 4);
            g.box(x, 6, 47, 56, 3, 35, 'blue', 4);
            g.text(x, 8, 68, outputs[j], 12, 'chalk');
            g.cyl(x, 27, 19, 19, 4, 'steel');
            g.cyl(x, 27, 23, 13, 3, 'gold');
            g.cyl(x, 27, 26, 8, 2, 'ink');
            lamp(g, x, -14, 93, 'steel');
            g.group('live' + j, () => lamp(g, x, -14, 93, 'mint'));
          }
          for (const x of [-106, 106]) for (const y of [-40, -8]) g.bolt(x, y, 93);
          g.group('key', () => {
            g.cyl(0, 27, 28, 7, 8, 'ink');
            g.cyl(0, 27, 36, 14, 5, 'gold');
            g.box(0, 27, 41, 29, 8, 10, 'gold', 4);
            g.box(0, 27, 51, 28, 7, 4, 'chalk');
          });
          return (i, m, t) => {
            g.move('key', t('socket'), 0, 25 * Math.abs(Math.sin(i * Math.PI)));
            for (let j = 0; j < 3; j++) g.fade('live' + j, unit(1 - Math.abs(j - i)));
          };
        },
        18,
      );
    },
  },
  '09-08': {
    title: '문답 재단기',
    hero: false,
    story:
      '수아가 “나는 여러 게임 중에서 바둑을 제일 좋아한다.”라고 적었습니다. 아래 띠에는 “수아가 제일 좋아하는 게임은?” 뒤에 “바둑입니다.”를 붙였습니다. 두 문장을 이어 놓고 어디서 답이 시작되는지 표시합니다.',
    task: '칼날을 옮겨 오른쪽에 ‘바둑입니다.’만 남겨 보세요.',
    limit: '잘라 낼 곳만 표시합니다. 훈련할 때는 질문도 읽을 수 있어야 합니다.',
    control: '칼날 위치',
    steps: ['‘게임은’ 앞', '물음표 뒤', '바둑 뒤'],
    model(i) {
      return {
        cut: [-34, 13, 40][i],
        value: ['게임은? 바둑입니다.', '바둑입니다.', '입니다.'][i],
        pass: i === 1,
        why: [
          '질문의 끝이 답에 섞였습니다. 이대로 가르치면 모델은 ‘게임은?’부터 써야 합니다.',
          '물음표까지 읽은 뒤 ‘바둑’부터 쓰게 됐습니다. 수아의 말로 확인할 수 있는 답입니다.',
          '정작 맞혀야 할 게임 이름이 질문 쪽으로 넘어갔습니다. 칼날을 왼쪽으로 옮겨 보세요.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(105, 38);
          g.box(0, 0, 5, 249, 110, 12, 'ink', 7);
          g.box(0, 0, 17, 245, 107, 6, 'steel', 5);
          g.box(0, 0, 23, 226, 92, 3, 'blue');
          g.box(0, 5, 26, 205, 52, 2, 'chalk');
          g.stamp(-72, 5, 28, '수아가 제일', 10);
          g.stamp(-72, 21, 28, '좋아하는', 10);
          for (const [x, s] of [
            [-11, '게임은?'],
            [27, '바둑'],
            [65, '입니다.'],
          ]) {
            g.stamp(x, 8, 28, s, 10);
          }
          for (const x of [-34, 13, 40]) g.line([x, -20, 28], [x, 31, 28], 1, 'steel');
          for (let j = 0; j < 19; j++) {
            const x = (j - 9) * 10;
            g.box(x, 39, 26, 1, j % 3 === 0 ? 11 : 6, 1, 'chalk');
          }
          for (const x of [-110, 110]) {
            g.box(x, -25, 26, 16, 26, 57, 'ink', 3);
            g.box(x, -25, 83, 18, 28, 6, 'gold');
            g.bolt(x, -25, 89);
          }
          for (const z of [55, 76]) g.rod([-107, -26, z], [107, -26, z], 3);
          g.group('blade', () => {
            g.box(0, -26, 45, 20, 17, 38, 'blue', 4);
            g.box(0, 4, 61, 4, 76, 8, 'ink');
            g.box(0, 5, 29, 2, 56, 32, 'glass');
            g.rod([0, -22, 29], [0, 33, 29], 1.7, 'red');
            g.cyl(0, 33, 69, 5, 9, 'steel');
            g.cyl(0, 33, 78, 10, 7, 'gold');
          });
          return (i, m, t) => g.move('blade', t('cut'));
        },
        15,
      );
    },
  },
  '09-09': {
    title: '독서 모임 탁상 달력',
    hero: false,
    story:
      '“다음 회의는 7월 12일 금요일입니다.”라는 공지가 왔습니다. 수아는 날짜를 적어 두었습니다. 남은 칸은 요일 이름 세 글자가 들어갈 자리입니다.',
    task: '모델에 보낼 요청을 골라 달력에 요일만 남겨 보세요.',
    limit: '공지에서 요일을 찾습니다. 날짜로 요일을 계산하는 문제는 아닙니다.',
    control: '공지와 함께 줄 요청',
    steps: ['날짜만', '공손한 한 문장', '요일 이름만'],
    model(i) {
      return {
        slot: [0, 1, 2][i],
        value: dates[i],
        pass: i === 2,
        why: [
          '날짜는 이미 위에 적었습니다. 이번에는 요일을 요청해 보세요.',
          '공손한 답이지만 문장 끝까지 쓰려면 세 칸으로는 부족합니다.',
          '‘금’, ‘요’, ‘일’이 한 칸씩 차지해 꼭 맞습니다. 같은 공지를 쓰더라도 요청에 맞춰 서로 다른 답을 짝지어 연습시킵니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.box(0, 0, 0, 215, 92, 13, 'blue', 6);
          for (const x of [-92, 92]) g.rod([x, -31, 12], [x, 8, 107], 4, 'steel');
          g.box(0, 8, 13, 209, 10, 110, 'ink', 6);
          for (let n = 0; n < 4; n++) g.box(0, 14 + 2 * n, 19, 192, 2, 97, 'chalk', 4);
          for (let n = -3; n <= 3; n++) {
            const x = n * 25;
            g.rod([x, -3, 111], [x, 25, 111], 3, 'ink');
            g.rod([x, -3, 111], [x, -3, 125], 3, 'steel');
            g.rod([x, -3, 125], [x, 25, 125], 3, 'steel');
            g.rod([x, 25, 125], [x, 25, 111], 3, 'steel');
          }
          g.text(0, 22, 88, '7월 12일', 21);
          g.box(0, 22, 30, 173, 2, 39, 'ink');
          for (const [j, s] of dates.entries())
            g.group('answer' + j, () => {
              g.box(0, 24, 33, 164, 2, 33, j === 2 ? 'mint' : 'chalk');
              g.text(0, 26, 49, s, j === 1 ? 8 : 15);
            });
          for (const s of [-1, 1])
            g.group('edge' + s, () => {
              g.box(s * 91, 27, 29, 11, 5, 42, 'blue');
              g.rod([s * 91, 29, 50], [s * 91, 31, 50], 3, 'steel');
            });
          return (i, m, t) => {
            for (let j = 0; j < 3; j++) {
              const d = t('slot') - j;
              g.fade('answer' + j, unit(1 - Math.abs(d)));
              g.move('answer' + j, 0, 0, 23 * d);
            }
            for (const s of [-1, 1])
              g.move(
                'edge' + s,
                -s * [28, 2, 55].reduce((v, x, j) => v + x * unit(1 - Math.abs(t('slot') - j)), 0),
              );
          };
        },
        27,
      );
    },
  },
  '09-10': {
    title: '세 역할의 방송석',
    hero: false,
    story:
      '수아의 과일 취향을 소개하려고 합니다. ‘시스템’에는 수아의 소개와 지침을 넣었습니다. ‘사용자’에는 손님의 질문을 적었습니다. 모델이 답할 차례를 ‘어시스턴트’라고 부릅니다.',
    task: '답을 직접 쓰지 않고 모델이 곧 대답할 수 있도록 마이크를 넘겨 보세요.',
    limit:
      '실제로는 모델이 익힌 채팅 템플릿으로 역할과 차례를 표시합니다. 여기서는 마지막 역할 표시까지만 봅니다.',
    control: '마지막에 붙일 역할 표시',
    steps: roles,
    model(i) {
      return {
        mic: 72 * (i - 1),
        value: '[' + roles[i] + '] 다음부터 생성',
        pass: i === 2,
        why: [
          '시스템 자리에는 대화의 지침이 옵니다. 손님의 질문과 모델의 답변 차례가 아직 남았습니다.',
          '사용자는 손님입니다. 손님의 질문을 마치고 다음 역할을 표시해야 모델이 답할 차례가 됩니다.',
          '어시스턴트는 모델이 맡은 역할입니다. 손님의 질문을 읽은 뒤 이 표시 다음부터 모델이 답을 씁니다.',
        ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.box(0, 0, 0, 244, 115, 10, 'ink', 7);
          for (const [i, x] of [-72, 0, 72].entries()) {
            g.cyl(x, -32, 10, 18, 5, 'steel');
            g.cyl(x, -32, 15, 5, 29, 'ink');
            g.box(x, -27, 44, 52, 38, 10, 'blue', 8);
            g.box(x, -43, 54, 51, 10, 47, 'blue', 7);
            g.box(x, -37, 64, 42, 5, 32, 'ink', 4);
            g.text(x, -33, 80, i + 1, 14, 'chalk');
          }
          for (const x of [-102, 102]) g.box(x, 24, 10, 13, 49, 36, 'steel');
          g.box(0, 24, 46, 237, 58, 9, 'chalk', 5);
          for (const [j, x] of [-72, 0, 72].entries()) {
            g.box(x, 51, 32, 68, 6, 22, 'ink');
            g.text(x, 55, 43, roles[j], 10, 'chalk');
            lamp(g, x + 23, 33, 55, 'steel');
            g.group('live' + j, () => lamp(g, x + 23, 33, 55, 'red'));
          }
          g.box(0, 18, 55, 184, 5, 3, 'steel');
          g.group('mic', () => {
            g.cyl(0, 18, 58, 12, 4, 'blue');
            g.rod([0, 18, 62], [0, 18, 88], 2);
            g.rod([0, 18, 88], [0, -1, 100], 3);
            g.rod([0, -1, 100], [0, -14, 108], 7, 'gold');
          });
          return (i, m, t) => {
            g.move('mic', t('mic'));
            for (let j = 0; j < 3; j++) g.fade('live' + j, unit(1 - Math.abs(i - j)));
          };
        },
        24,
      );
    },
  },
  '09-11': {
    title: '대화 학습 제작소',
    hero: true,
    story:
      '친구가 “5 다음부터 하나씩 늘려 다섯 개만 말해 봐”라고 했습니다. ‘질문’ 한 칸에 이 부탁을 담았습니다. 윗줄은 읽을 글이고 아랫줄은 채점표입니다. 아랫줄에서 −100으로 덮은 칸은 채점에서 뺍니다.',
    task: '위의 질문은 그대로 두고 아래의 6부터 10까지만 채점하도록 덮개를 옮겨 보세요.',
    limit:
      '윗줄의 금색 테두리까지 읽고 바로 다음 칸을 예측합니다. 아랫줄에는 읽기 편하게 숫자를 그대로 썼습니다. 실제로는 정답 조각의 사전 번호를 씁니다.',
    control: '채점을 시작할 칸',
    steps: ['답 시작', '6', '7', '8'],
    model(i) {
      const first = i + 1;
      return {
        first,
        value: numbers[first] + '부터 · ' + (7 - first) + '칸 채점',
        pass: first === 2,
        why:
          '윗줄의 ‘' +
          numbers[first - 1] +
          '’까지 읽고 예측한 첫 답을 아랫줄의 ‘' +
          numbers[first] +
          '’ 칸에서 채점합니다. ' +
          [
            '답을 시작하라는 표시까지 정답에 들어갔습니다.',
            '6부터 10까지 다섯 수가 남았습니다. 질문은 읽되 질문 자체를 맞혔는지는 채점하지 않습니다.',
            '6도 읽었지만 채점하지 않았습니다. 첫 정답 6부터 드러내 보세요.',
            '6과 7이 모두 빠졌습니다. 덮개를 두 칸 줄여 보세요.',
          ][i],
      };
    },
    build(g) {
      return centered(
        g,
        () => {
          g.feet(102, 37);
          g.box(0, 0, 5, 251, 106, 13, 'ink', 9);
          g.box(0, 0, 18, 245, 101, 8, 'blue', 7);
          g.box(0, -14, 26, 242, 45, 83, 'steel', 6);
          g.box(0, 10, 30, 229, 6, 76, 'ink', 4);
          for (const s of [-1, 1]) {
            g.box(s * 116, 8, 26, 11, 45, 85, 'blue');
            g.box(s * 116, 8, 111, 12, 46, 4, 'steel');
            for (const y of [-8, 21]) g.bolt(s * 116, y, 115);
            g.wheel(s * 115, 32, 63, 11, 4, 'gold');
          }
          for (const z of [34, 68, 103]) g.rod([-115, 17, z], [115, 17, z], 2, 'steel');
          for (let j = 0; j < 7; j++) {
            const x = (j - 3) * 30;
            for (const z of [51, 86]) {
              g.box(x, 17, z - 13, 28, 7, 26, 'steel');
              g.box(x, 21, z - 11, 26, 2, 22, z === 86 ? 'chalk' : 'mint');
              g.text(x, 23, z, numbers[j], j < 2 ? 7 : 13);
              g.bolt(x, 17, z + 13, 1.4);
            }
            g.box(x, 38, 26, 18, 10, 3, 'ink');
            g.box(x, 38, 29, 13, 8, 3, 'steel');
          }
          for (let j = 0; j < 4; j++) {
            const x = (j - 3) * 30;
            g.group('mask' + j, () => {
              g.box(x, 26, 37, 29, 6, 28, 'blue', 2);
              g.box(x, 30, 39, 26, 2, 24, 'ink');
              g.text(x, 32, 51, '−100', 9, 'chalk');
            });
          }
          g.group('reader', () => {
            g.box(0, 18, 101, 28, 10, 6, 'gold');
            for (const x of [-14, 14]) g.box(x, 24, 72, 3, 4, 34, 'gold');
            g.box(0, 24, 71, 31, 4, 4, 'gold');
            g.cyl(0, 18, 107, 8, 6, 'gold');
            g.cyl(0, 18, 113, 5, 3, 'ink');
            g.rod([14, 24, 72], [30, 31, 66], 2, 'gold');
            g.box(30, 31, 63, 25, 5, 4, 'gold');
            g.box(30, 31, 34, 25, 5, 4, 'gold');
            for (const x of [16, 44]) g.box(x, 31, 34, 3, 5, 33, 'gold');
          });
          for (const x of [-100, 100]) g.bolt(x, 39, 26);
          return (i, m, t) => {
            const first = t('first');
            g.move('reader', 30 * (first - 4));
            for (let j = 0; j < 4; j++) {
              const f = unit(first - j);
              g.move('mask' + j, -30 * (1 - f));
              g.fade('mask' + j, f);
            }
          };
        },
        31,
      );
    },
  },
};
