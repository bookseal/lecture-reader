const sides = [-1, 1];
const words = ['오늘', '정말', '맑다'];
const rows = [
  [2, 0, 1],
  [1, 3, 0],
  [4, 1, 2],
];
const vector = (v) => '[' + v.join(', ') + ']';
const tickets = [
  [2, 8],
  [0, 9],
  [4, 5],
  [1, 4],
];

export default {
  '04-01': {
    title: '과일 가게의 두 줄 진열대',
    hero: false,
    story:
      '과일 가게에서 계산대 옆 번호표를 다시 붙입니다. 뒤쪽 줄에는 빨간 사과, 앞쪽 줄에는 노란 배를 놓습니다. 2번과 8번은 여섯 칸 떨어져 있습니다.',
    task: '번호 두 개를 골라 사과와 배를 한 칸 차이로 놓아 보세요.',
    limit:
      '받침이 움직인 거리는 번호가 얼마나 바뀌었는지 보여 줍니다. 맛이나 낱말의 뜻이 얼마나 비슷한지는 알 수 없습니다.',
    control: '사과 번호와 배 번호',
    steps: tickets.map(([a, b]) => a + '번과 ' + b + '번'),
    model(i) {
      const [apple, pear] = tickets[i];
      const diff = pear - apple;
      return {
        apple,
        pear,
        pass: diff === 1,
        value: pear + ' − ' + apple + ' = ' + diff + '칸',
        why:
          diff === 1
            ? '번호는 이웃이 됐습니다. 과일은 아까와 같습니다. ‘사과를 깎다’와 ‘배를 깎다’에서 두 말이 같은 자리에 쓰인다는 점도 그대로입니다.'
            : '사과가 ' +
              apple +
              '번, 배가 ' +
              pear +
              '번입니다. 두 번호 사이에 빈 번호가 ' +
              (diff - 1) +
              '개 있습니다. 빈 번호가 없도록 붙여 보세요.',
      };
    },
    build(g) {
      g.feet(100, 42);
      g.box(0, 0, 5, 232, 104, 12, 'ink', 3);
      g.box(0, -26, 17, 232, 52, 32, 'steel');
      for (let n = 0; n < 10; n++) {
        const x = 22 * n - 99;
        g.box(x, 52, 5, 20, 2, 12, 'chalk');
        g.text(x, 53, 11, n + '', 9);
        g.text(x, 0, 34, String(n), 11);
        g.line([x, -6, 49], [x, 0, 49], 2, 'chalk');
        g.line([x, 42, 17], [x, 52, 17], 2, 'chalk');
      }
      for (const apple of [true, false]) {
        const y = apple ? -26 : 26,
          z = apple ? 49 : 17;
        g.rod([-113, y, z + 2], [113, y, z + 2], 2, 'gold');
        for (const s of sides) g.box(s * 113, y, z, 5, 25, 8, 'blue');
        g.group(apple ? 'apple' : 'pear', () => {
          g.box(0, y, z + 3, 21, 30, 4, 'blue');
          for (const s of sides) g.box(0, y + 11 * s, z, 20, 4, 3, 'steel');
          g.cyl(0, y, z + 7, 13, 3, 'ink');
          g.cyl(0, y, z + 10, 11, 2, 'chalk');
          let h = z + 12;
          for (const r of apple ? [9, 13, 14, 10] : [11, 14, 12, 8, 6]) {
            g.cyl(0, y, h, r, 6, apple ? 'red' : 'gold');
            h += 6;
          }
          g.rod([0, y, h], [3, y, h + 9], 2, 'ink');
          g.rod([1, y, h + 4], [-8, y, h + 7], 3, 'mint');
        });
      }
      return (i, m, t) => {
        for (const id of ['apple', 'pear']) g.move(id, 22 * t(id) - 99, 0, 0);
      };
    },
  },
  '04-02': {
    title: '낱말 서랍장',
    hero: false,
    story:
      '서랍마다 낱말 하나와 숫자 세 개를 넣어 뒀습니다. 맨 위가 0번입니다. 서랍을 열면 왼쪽부터 차례로 읽을 수 있습니다.',
    task: '숫자가 [1, 3, 0] 순서로 들어 있는 서랍을 찾아보세요.',
    limit: '서랍 번호로 임베딩 표에서 한 줄을 찾는 과정입니다. 칸마다 고정된 뜻이 있지는 않습니다.',
    control: '사전 번호',
    steps: [2, 0, 1].map((n) => n + '번 ' + words[n]),
    model(i) {
      const n = [2, 0, 1][i];
      return {
        a: +(n === 0),
        b: +(n === 1),
        c: +(n === 2),
        pass: n === 1,
        value: words[n] + ' → ' + vector(rows[n]),
        why: [
          '맨 위 0번 서랍입니다. 첫 수는 2입니다. 첫 수가 1인 줄을 더 찾아보세요.',
          '맨 위를 0번으로 세었으니 1번은 두 번째입니다. ‘정말’을 두 번 읽으면 이 한 줄을 두 번 꺼냅니다.',
          '2번은 세 번째 서랍입니다. 2는 서랍 번호이고 그 안에는 서로 다른 세 수가 있습니다.',
        ][n],
      };
    },
    build(g) {
      g.feet(80, 22);
      g.box(0, -19, 4, 174, 62, 2, 'ink');
      g.box(0, -49, 5, 184, 5, 99, 'steel');
      for (const s of sides) g.box(s * 89, -19, 5, 6, 62, 99, 'blue');
      g.box(0, -19, 104, 184, 62, 5, 'ink', 2);
      for (let n = 2; n >= 0; n--) {
        const z = 5 + (2 - n) * 33;
        g.box(0, -19, z, 174, 62, 4, 'ink');
        for (const s of sides) g.box(s * 79, -17, z + 4, 5, 58, 3, 'steel');
      }
      for (let n = 2; n >= 0; n--) {
        const z = 5 + (2 - n) * 33;
        g.group('abc'[n], () => {
          g.group('tray' + n, () => {
            g.box(0, -20, z + 7, 170, 50, 23, 'steel');
            g.box(0, -20, z + 30, 155, 31, 1, 'gold');
            g.stamp(0, -20, z + 31, vector(rows[n]), 14);
          });
          g.box(0, 8, z + 6, 171, 8, 26, 'chalk', 2);
          g.text(-54, 12, z + 19, n + ' ' + words[n], 12);
          rows[n].forEach((v, j) => {
            const x = 28 * j - 16;
            g.box(x, 13, z + 9, 24, 3, 20, 'mint');
            g.text(x, 14.5, z + 19, String(v), 13);
          });
          for (const h of [13, 25]) g.rod([69, 12, z + h], [69, 21, z + h], 2, 'ink');
          g.cyl(69, 21, z + 11, 3, 16, 'gold');
        });
      }
      return (i, m, t) => {
        for (const [n, id] of ['a', 'b', 'c'].entries()) {
          g.move(id, 0, t(id) * 45, 0);
          g.fade('tray' + n, t(id));
        }
      };
    },
  },
  '04-03': {
    title: '자막을 따라가는 종 세 개',
    hero: false,
    story:
      '케이크를 먹은 동생이 “정말 정말 맛있다!”라고 했습니다. 낱말마다 종 하나를 놓았습니다. 두 ‘정말’은 사전에서 모두 1번입니다. 그래서 같은 모양의 종을 씁니다. 왼쪽 첫 종의 자리 번호는 0입니다.',
    task: '두 번째 ‘정말’에 해당하는 종 위로 망치를 옮겨 보세요.',
    limit: '종은 각 자리에 놓인 낱말을 보여 줍니다. 사전 번호는 낱말에 붙이고 자리 번호는 왼쪽부터 매깁니다.',
    control: '망치를 놓을 자리',
    steps: ['0번 자리', '1번 자리', '2번 자리'],
    model(i) {
      const pos = i;
      return {
        pos,
        pass: pos === 1,
        value: pos + '번 자리 · ' + (pos === 2 ? '맛있다' : '정말'),
        why: [
          '사전에서 ‘정말’은 1번입니다. 지금 짚은 종은 문장 맨 앞에 있으니 자리는 0번입니다.',
          '두 번째 ‘정말’입니다. 사전에서는 두 번 다 1번을 찾습니다. 자리 번호만 0에서 1로 달라졌습니다.',
          '세 번째 낱말에 닿았습니다. 앞에서 ‘정말’ 하나를 빼면 ‘맛있다’는 1번 자리로 옮겨 갑니다.',
        ][pos],
      };
    },
    build(g) {
      g.feet(103, 25);
      g.box(0, 0, 5, 232, 72, 18, 'ink', 5);
      for (const s of sides) {
        g.box(s * 105, 0, 23, 13, 25, 7, 'steel');
        g.cyl(s * 105, 0, 30, 5, 77, 'blue');
        g.cyl(s * 105, 0, 107, 8, 5, 'gold');
      }
      g.rod([-105, 0, 100], [105, 0, 100], 4, 'steel');
      for (let n = 0; n < 3; n++) {
        const x = (n - 1) * 70,
          c = n === 2 ? 'mint' : 'gold';
        g.cyl(x, 0, 23, 27, 5, 'steel');
        g.cyl(x, 0, 28, 17, 7, 'ink');
        for (const [j, r] of (n === 2 ? [20, 15, 14, 14, 14] : [27, 23, 21, 17, 12]).entries()) {
          g.cyl(x, 0, 35 + j * 6, r, 6, c);
        }
        g.cyl(x, 0, 65, 6, 6, 'ink');
        g.box(x, 36, 6, 64, 3, 16, 'chalk');
        g.text(x, 37.5, 14, n + (n === 2 ? ' 맛있다' : ' 정말'), 11);
      }
      g.group('hammer', () => {
        g.box(0, 0, 92, 30, 18, 16, 'red', 2);
        g.bolt(0, 0, 108, 4);
        g.cyl(0, 0, 83, 4, 9, 'steel');
        g.cyl(0, 0, 75, 11, 8, 'red');
        g.cyl(0, 0, 73, 9, 2, 'ink');
      });
      return (i, m, t) => g.move('hammer', 70 * (t('pos') - 1), 0, 0);
    },
  },
  '04-04': {
    spatial: true,
    title: '단어 좌표 실험실',
    hero: true,
    story:
      '“정말 정말 맑다”에서 두 ‘정말’은 똑같은 [1, 3, 0]으로 출발합니다. 첫 수는 왼쪽에서 오른쪽으로, 둘째 수는 뒤에서 앞으로, 셋째 수는 아래에서 위로 셉니다. 모두 0부터 시작합니다.',
    task: '두 번째 ‘정말’에 더할 위치 벡터를 골라 빨간 고리를 [1, 4, 3]으로 옮겨 보세요.',
    limit:
      '세 칸에 담긴 수를 공간의 세 방향으로 표시했습니다. 고리가 높아졌다고 말의 중요도가 커지는 것은 아닙니다.',
    control: '더할 위치 벡터',
    steps: ['더하지 않음', '0번 [2, 0, 1]', '1번 [0, 1, 3]'],
    model(i) {
      const token = rows[1];
      const add = [
        [0, 0, 0],
        [2, 0, 1],
        [0, 1, 3],
      ][i];
      const sum = token.map((v, j) => v + add[j]);
      const [x, y, z] = sum;
      return {
        x,
        y,
        z,
        pass: x === 1 && y === 4 && z === 3,
        value: vector(token) + (i ? ' + ' + vector(add) + ' = ' + vector(sum) : ' · 위치를 더하기 전'),
        why: [
          '두 번째 ‘정말’의 자리를 표시하려고 합니다. 첫 수 1을 그대로 두고 둘째 수에는 1, 셋째 수에는 3을 더해야 합니다.',
          '첫 번째 ‘정말’입니다. 가로로 두 칸 옮기고 높이를 한 칸 올렸습니다. 이번에는 처음 값 [1, 3, 0]에 둘째 자리의 위치 벡터를 더해 보세요.',
          '두 번째 ‘정말’입니다. 가로는 1 그대로이고 앞뒤는 3 + 1, 높이는 0 + 3입니다. 같은 낱말도 자리에 따라 다음 계산에 쓸 값이 달라집니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(103, 54);
      g.box(0, 0, 5, 234, 132, 10, 'ink', 3);
      g.box(0, 0, 15, 227, 127, 3, 'steel');
      for (let x = -2; x <= 2; x++) {
        for (let y = -2; y <= 2; y++) g.box(x * 41, y * 21, 18, 39, 19, 1, 'chalk');
        g.text(x * 41, 66, 10, String(x + 2), 10, 'chalk');
        g.stamp(-108, x * 21, 18, String(x + 2), 12);
      }
      for (const s of sides) {
        const y = 56 * s;
        g.rod([-107, y, 24], [107, y, 24], 3, 'blue');
        for (const r of sides) {
          g.box(106 * r, y, 18, 12, 12, 12, 'steel');
          g.bolt(106 * r, y, 30);
        }
      }
      g.group('bridge', () => {
        for (const s of sides) {
          g.box(0, 56 * s, 20, 32, 13, 11, 'blue', 2);
          g.box(0, 56 * s, 31, 32, 13, 7, 'ink');
          for (const r of sides) g.bolt(r * 11, s * 56, 38);
        }
        g.box(0, 0, 28, 16, 102, 3, 'blue');
        for (const u of sides) g.rod([u * 10, -53, 34], [u * 10, 53, 34], 2.5, 'steel');
        for (let n = -2; n <= 2; n++) g.cyl(0, n * 21, 31, 4, 1, 'gold');
        g.group('slider', () => {
          g.box(0, 0, 31, 36, 19, 9, 'mint');
          for (const s of sides) g.bolt(14 * s, 0, 40);
          g.cyl(0, 0, 40, 10, 4, 'ink');
          g.cyl(0, 0, 44, 4, 72, 'steel');
          for (let n = 0; n < 4; n++) {
            g.cyl(0, 0, 49 + 19 * n, 5, 2, 'ink');
            g.rod([0, -5, 50 + 19 * n], [22, -5, 50 + 19 * n], 1, 'steel');
            g.box(23, -5, 44 + 19 * n, 12, 4, 12, 'chalk');
            g.text(23, -3, 50 + 19 * n, String(n), 9);
          }
          g.cyl(0, 0, 116, 7, 4, 'gold');
          g.group('ring', () => {
            g.cyl(0, 0, 44, 13, 3, 'red');
            g.cyl(0, 0, 47, 15, 6, 'red');
            g.cyl(0, 0, 53, 13, 3, 'red');
            g.cyl(0, 0, 56, 6, 1, 'steel');
          });
        });
      });
      return (i, m, t) => {
        g.move('bridge', 41 * (t('x') - 2), 0, 0);
        g.move('slider', 0, 21 * (t('y') - 2), 0);
        g.move('ring', 0, 0, 19 * t('z'));
      };
    },
  },
};
