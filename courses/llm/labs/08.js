const sides = [-1, 1];
const candidates = ['사과', '장갑', '공'];
const colors = ['red', 'gold', 'mint'];
const temperatures = [1, 0.5, 2];
const point = (p) => 220 * (p - 0.5);
function distribution(temperature) {
  const weights = [3, 2, 1].map((x) => Math.exp(x / temperature));
  const sum = weights.reduce((a, b) => a + b);
  const [a, b, c] = weights.map((w) => w / sum);
  return { a, b, c, left: a, right: a + b };
}
const tickets = [
  ['창가로', '침대', '가만히'],
  ['밑으로', '위로', '창가로'],
];
const ticketCounts = [
  [6, 3, 1],
  [7, 2, 1],
  [6, 2, 1],
];
const filterNames = ['사과', '빵', '컵', '기차'];
const counts = [55, 25, 12, 8];

export default {
  '08-01': {
    title: '호두가 숨은 그림책 무대',
    hero: false,
    story:
      '책방 고양이 호두는 평소 창가를 좋아합니다. 오늘은 병원에 가는 날입니다. “이동장 문이 열렸다. 호두는” 뒤에 작가는 “침대 밑으로 숨었다”라고 썼습니다.',
    task: '‘호두는’ 뒤에 실제로 이어진 한 조각을 골라 호두를 찾아보세요.',
    limit:
      '세 후보의 확률은 설명용 예시입니다. 가장 큰 확률을 받아도 책에 그 말이 적혀 있다는 보장은 없습니다.',
    control: '조명을 비출 후보',
    steps: tickets[0],
    model(i) {
      const pct = ticketCounts[0][i] * 10;
      return {
        n: i,
        found: +(i === 1),
        pass: i === 1,
        value: tickets[0][i] + ' ' + pct + '% · ' + (i + 1) + '위',
        why: [
          '‘창가로’가 1위입니다. 평소 좋아하는 곳이지만 오늘 작가가 쓴 말과 다릅니다.',
          '호두를 찾았습니다. 원문에서 ‘호두는’ 뒤를 잇는 말은 ‘침대’였습니다. 모델이 준 확률은 30%로 두 번째입니다.',
          '가만히 있을 수도 있었겠지요. 작가가 쓴 문장에서는 숨은 곳을 먼저 읽어 보세요.',
        ][i],
      };
    },
    build(g) {
      g.feet(106, 40);
      g.box(0, 0, 5, 240, 103, 17, 'ink', 4);
      g.box(0, -42, 22, 238, 7, 82, 'steel');
      g.box(-76, -38, 38, 60, 4, 55, 'blue');
      for (const z of [36, 64, 92]) g.box(-76, -32, z, 66, 6, 4, 'chalk');
      for (const x of [-106, -76, -46]) g.box(x, -34, 37, 4, 5, 58, 'chalk');
      g.box(-76, -30, 33, 71, 18, 5, 'gold');
      g.box(79, -14, 22, 53, 40, 17, 'blue', 7);
      g.box(79, -14, 39, 56, 42, 6, 'chalk', 6);
      g.group('cat', () => {
        g.cyl(2, 5, 22, 13, 14, 'gold');
        g.cyl(-7, 17, 26, 10, 12, 'gold');
        for (const s of sides) {
          g.rod([-7 + 6 * s, 16, 36], [-7 + 9 * s, 15, 41], 2, 'gold');
          g.cyl(-7 + 4 * s, 26, 32, 1.6, 3, 'ink');
          g.cyl(-7 + 6 * s, 22, 22, 4, 4, 'chalk');
        }
        g.rod([10, 3, 26], [22, 6, 27], 3, 'gold');
        g.rod([22, 6, 27], [22, 6, 36], 3, 'gold');
      });
      for (const s of sides) for (const y of [-26, 22]) g.cyl(27 * s, y, 22, 4, 22, 'ink');
      g.box(0, -1, 44, 64, 61, 6, 'red');
      g.box(0, -1, 50, 64, 60, 9, 'chalk', 3);
      g.box(0, -19, 59, 42, 16, 7, 'gold', 5);
      for (const s of sides) g.cyl(s * 114, 0, 22, 4, 89, 'steel');
      g.rod([-114, 0, 108], [114, 0, 108], 3, 'ink');
      for (let n = 0; n < 3; n++) {
        const x = 76 * (n - 1);
        g.box(x, 51, 5, 70, 4, 17, 'chalk');
        g.text(x, 53, 13, tickets[0][n], 12);
      }
      g.group('lamp', () => {
        g.box(0, 0, 101, 22, 16, 13, 'blue');
        g.cyl(0, 0, 94, 9, 7, 'ink');
        g.cyl(0, 0, 89, 15, 5, 'gold');
        g.cyl(0, 0, 85, 19, 4, 'gold');
        g.cyl(0, 0, 35, 16, 50, 'glass');
      });
      return (i, m, t) => {
        g.move('lamp', 76 * (t('n') - 1));
        g.move('cat', 0, 13 * t('found'));
        g.fade('cat', t('found'));
      };
    },
  },
  '08-02': {
    title: '열 장씩 바꾸는 쪽지 교환기',
    hero: false,
    story:
      '‘호두는’ 다음에 쪽지 한 장을 뽑아 ‘침대’를 붙였습니다. 이제 “호두는 침대” 뒤에 올 말을 뽑습니다. 처음 열 장에는 ‘밑으로’가 없습니다.',
    task: '다시 읽을 앞말을 골라 ‘밑으로’ 쪽지 일곱 장이 나오게 하세요.',
    limit: '두 묶음은 본문에서 정한 예입니다. 실제 생성에서는 새 앞말로 점수와 확률을 다시 구합니다.',
    control: '다음 쪽지를 준비하는 방법',
    steps: ['첫 표 다시 쓰기', '뽑은 한 장만 빼기', '‘호두는 침대’로 다시 계산'],
    model(i) {
      const set = [0, 2, 1][i];
      return {
        set0: +(set === 0),
        set1: +(set === 1),
        set2: +(set === 2),
        pass: set === 1,
        value: tickets[set % 2].map((word, j) => word + ' ' + ticketCounts[set][j] + '장').join(' · '),
        why: [
          '처음 표를 다시 썼습니다. 창가로가 여섯 장이고 침대 뒤에 붙일 ‘밑으로’는 없습니다.',
          '뽑았던 ‘침대’ 한 장만 빼니 아홉 장입니다. 이 중에 ‘밑으로’는 여전히 없습니다.',
          '이제 ‘밑으로’가 10장 중 7장입니다. 한 장 뽑아 ‘밑으로’가 나오면 다음에는 “호두는 침대 밑으로”를 읽습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(97, 37);
      g.box(0, 0, 5, 232, 96, 17, 'blue', 6);
      for (const s of sides) g.rod([-109, 34 * s, 25], [109, 34 * s, 25], 3, 'steel');
      for (let j = 0; j < 3; j++) {
        const x = 72 * (j - 1);
        g.box(x, 0, 22, 63, 59, 7, 'ink', 4);
        for (const s of sides) g.cyl(x + s * 29, 0, 29, 2, 68, 'steel');
      }
      for (const s of [0, 1, 2])
        g.group('set' + s, () => {
          for (let j = 0; j < 3; j++) {
            const x = 72 * (j - 1);
            for (let n = 0; n < ticketCounts[s][j]; n++) {
              g.box(x, 0, 29 + n * 9, 54, 38, 8, colors[j]);
            }
            g.box(x, 48, 5, 68, 4, 17, 'chalk');
            g.text(x, 50, 13, tickets[s % 2][j], 12);
          }
        });
      return (i, m, t) => {
        for (const s of [0, 1, 2]) {
          const show = t('set' + s);
          g.move('set' + s, 0, (1 - show) * 40, 0);
          g.fade('set' + s, show);
        }
      };
    },
  },
  '08-03': {
    title: '빨간 물건 확률 추첨기',
    hero: true,
    draw: true,
    story:
      '지우의 그림책에 “바구니 안에 빨간”까지 썼습니다. 왼쪽부터 사과 3점, 장갑 2점, 공 1점입니다. 온도를 바꾸면 추첨 구간의 너비가 바뀝니다. 흰 구슬이 멈춘 곳의 말을 뽑습니다.',
    task: '온도를 조절해 공의 몫을 15% 이상으로 늘려 보세요. ‘다시 추첨’으로 같은 온도에서도 결과가 달라지는지 살펴보세요.',
    limit:
      '처음에는 구슬을 가운데에 둡니다. 온도를 바꾸거나 ‘다시 추첨’을 누르면 구슬이 무작위로 자리를 옮깁니다. 색깔별 너비는 예시 점수에서 계산한 당첨 확률입니다.',
    control: '온도',
    steps: temperatures.map(String),
    model(i, r = 0.5) {
      const temp = temperatures[i];
      const { a, b, c, left, right } = distribution(temp);
      const win = r < left ? 0 : r < right ? 1 : 2;
      const shares = [a, b, c].map((p, j) => candidates[j] + ' ' + (100 * p).toFixed(1) + '%');
      return {
        temp,
        r,
        left,
        right,
        win,
        strip0: +(i === 0),
        strip1: +(i === 1),
        strip2: +(i === 2),
        pass: c >= 0.15,
        value: '온도 ' + temp + ' · 이번 추첨 ' + candidates[win],
        why:
          shares.join(' · ') +
          '. 온도 ' +
          temp +
          '로 나누면 점수는 ' +
          [3, 2, 1].map((v) => v / temp).join(', ') +
          '입니다. ' +
          (c >= 0.15
            ? '공의 몫이 커져도 한 번 뽑을 때는 사과가 나올 수 있습니다.'
            : '점수 차이를 좁히려면 온도를 올려 보세요.'),
      };
    },
    build(g) {
      g.feet(108, 50);
      g.box(0, 0, 5, 244, 120, 13, 'ink', 6);
      g.box(0, 0, 18, 237, 111, 5, 'steel');
      for (const s of sides) {
        g.box(s * 108, -40, 23, 18, 21, 72, 'blue');
        g.box(s * 108, -40, 95, 22, 24, 8, 'ink');
        g.bolt(s * 108, -40, 103, 4);
      }
      g.rod([-108, -40, 91], [108, -40, 91], 3, 'gold');
      g.rod([-108, -40, 70], [108, -40, 70], 3, 'ink');
      for (const s of sides) {
        g.wheel(s * 108, -27, 81, 15, 6, 'gold');
        g.group('gear' + s, () => g.rod([s * 108, -24, 81], [s * 108, -20, 81], 2.5, 'red'));
      }
      for (let n = 0; n < 3; n++) {
        const x = 58 * (n - 1);
        g.box(x, -40, 68, 53, 12, 26, colors[n]);
        g.text(x, -34, 81, candidates[n], 13);
        g.group('won' + n, () => {
          g.cyl(x, -40, 94, 6, 4, 'ink');
          g.cyl(x, -40, 98, 5, 7, 'chalk');
        });
      }
      g.box(0, 12, 23, 229, 61, 9, 'ink');
      for (const [n, temp] of temperatures.entries()) {
        const { left, right } = distribution(temp);
        const marks = [0, left, right, 1];
        g.group('strip' + n, () => {
          for (let j = 0; j < 3; j++) {
            const a = point(marks[j]),
              b = point(marks[j + 1]);
            g.box((a + b) / 2, 12, 32, b - a, 57, 7, colors[j], 0);
          }
        });
      }
      for (const id of ['left', 'right'])
        g.group(id, () => {
          for (const y of [-16, 40]) g.box(0, y, 39, 3, 5, 7, 'ink');
          g.rod([0, -16, 40], [0, 40, 40], 0.8, 'ink');
        });
      for (let j = 0; j <= 20; j++) {
        const x = point(j / 20);
        g.box(x, 50, 23, 2, j % 2 ? 5 : 11, 2, 'ink');
        if (j % 4 === 0) g.text(x, 60, 12, String(5 * j), 10, 'chalk');
      }
      for (const y of [3, 21]) g.rod([-111, y, 46], [111, y, 46], 1.8, 'steel');
      for (const s of sides) {
        g.box(s * 114, 12, 23, 7, 37, 28, 'blue');
        g.bolt(s * 114, 12, 51);
      }
      g.group('ball', () => {
        g.box(0, 12, 43, 9, 25, 5, 'ink');
        for (const [j, r] of [6, 9, 10, 9, 6].entries()) g.cyl(0, 12, 48 + 4 * j, r, 4, 'chalk');
        g.rod([0, 24, 46], [0, 40, 41], 1.5, 'chalk');
      });
      return (i, m, t) => {
        for (let n = 0; n < 3; n++) {
          g.fade('strip' + n, t('strip' + n));
          g.fade('won' + n, +(m.win === n));
        }
        const angle = 2 * Math.PI * t('r');
        for (const s of sides) g.move('gear' + s, 12 * Math.sin(angle), 0, 12 * Math.cos(angle));
        for (const id of ['left', 'right']) g.move(id, point(t(id)));
        g.move('ball', point(t('r')));
      };
    },
  },
  '08-04': {
    title: '쪽지 백 장의 수문',
    hero: false,
    story:
      '“식탁 위에 놓인” 다음에 올 말을 뽑으려고 사과 55장, 빵 25장, 컵 12장, 기차 8장을 준비했습니다. 한 문이 열리면 그 말의 쪽지가 모두 통과합니다.',
    task: '장수가 많은 말부터 넣어 합계가 처음 80장에 닿으면 멈추세요.',
    limit:
      '톱-k는 종류 수를 정하고 톱-p는 확률의 합이 기준에 닿거나 넘어설 때까지 넣습니다. 이 장치는 추첨 직전까지의 과정입니다.',
    control: '통과시킬 기준',
    steps: ['전부 통과', '톱-k 3개', '톱-p 0.8', '톱-p 0.9'],
    model(i) {
      const words = filterNames;
      let kept = 0,
        sum = 0;
      while (kept < counts.length && (i === 1 ? kept < 3 : sum < [100, 0, 80, 90][i])) {
        sum += counts[kept++];
      }
      const rate = (100 * counts[0]) / sum;
      return {
        kept,
        sum,
        pass: sum === 80,
        value: words.slice(0, kept).join(' · ') + ' 총 ' + sum + '장',
        why:
          '사과는 55장 그대로입니다. 남은 ' +
          sum +
          '장 중 ' +
          (sum === 92 ? '약 ' : '') +
          Number(rate.toFixed(2)) +
          '%입니다. ' +
          [
            '전체를 넣으면 기차도 나올 수 있습니다.',
            '세 종류를 남기니 컵까지 들어옵니다.',
            '두 종류로 80장에 닿았습니다. 컵을 넣을 필요가 없습니다.',
            '80장으로 90장에 못 미쳐 컵 12장을 통째로 더했습니다.',
          ][i],
      };
    },
    build(g) {
      g.feet(104, 42);
      g.box(0, 0, 5, 237, 103, 14, 'blue');
      g.box(0, 0, 19, 226, 98, 4, 'ink');
      for (let n = -2; n <= 2; n++) {
        g.box(n * 55, 0, 23, 7, 21, 78, 'steel');
        g.bolt(n * 55, 0, 101);
      }
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.5) * 55,
          c = [...colors, 'blue'][j];
        g.box(x, 0, 23, 46, 92, 3, 'chalk');
        g.text(x, 51.5, 12, filterNames[j], 10, 'chalk');
        g.group('stack' + j, () => {
          for (let k = 0; k < 4; k++) g.box(x, -27, 26 + k * 3, 36, 29, 3, c);
          g.stamp(x, -27, 38, String(counts[j]), 12);
        });
        g.group('gate' + j, () => {
          g.box(x, 0, 26, 48, 6, 42, 'steel');
          g.box(x, 0, 61, 49, 8, 6, c);
          g.text(x, 3, 43, counts[j] + '장', 12);
        });
      }
      return (i, m, t) => {
        for (let j = 0; j < 4; j++) {
          const open = Math.min(1, Math.max(0, t('kept') - j));
          g.move('gate' + j, 0, 0, Math.min(1, open * 2) * 33);
          g.move('stack' + j, 0, Math.max(0, open * 2 - 1) * 54);
        }
      };
    },
  },
};
