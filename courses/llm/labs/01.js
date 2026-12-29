function rivets(g, x, y, z) {
  for (const a of [-x, x]) for (const b of [-y, y]) g.bolt(a, b, z);
}
const words = ['오면', '와서', '그쳐서'];
const options = ['전체 세 대목', '문이 열린 두 대목', '한낮의 한 대목'];
export default {
  '01-01': {
    title: '자동 문장 인쇄기',
    hero: true,
    story:
      '지우는 친구에게 우산을 가져오라고 문자를 씁니다. ‘오늘 비가’까지 썼을 때 손등에 빗방울이 떨어졌습니다. 아래 인쇄기에 세 가지 추천어가 들어 있습니다.',
    task: '지금 비가 온다는 뜻이 되도록 활자를 골라 보세요. ‘결과 보관’을 누르고 앞말을 ‘내일 비가’로 바꾸면 같은 활자가 어울릴까요?',
    inputs: { label: '문자의 앞말', options: ['오늘 비가', '내일 비가'] },
    limit: '활자는 추천어를 나타냅니다. 지금 날씨를 아는 사람은 문자 쓰는 지우입니다.',
    control: '인쇄할 추천어',
    steps: words,
    model(i, r, tomorrow = 0) {
      if (tomorrow)
        return {
          tomorrow,
          value: '내일 비가 ' + words[i],
          pass: false,
          why: [
            '‘내일 비가 오면’은 내일 비가 올 경우를 말합니다. 지금 우산을 가져오라는 뜻을 전하려면 ‘오늘 비가’로 돌려 보세요.',
            '‘내일 비가 와서’라고 쓰니 내일 올 비가 오늘 우산이 필요한 이유처럼 들립니다. 내일을 가정할 때 쓸 활자를 찾아보세요.',
            '‘내일 비가 그쳐서’는 내일 비가 멎을 거라고 내다본 말입니다. 아직 친구에게 지금 날씨를 알려 주지 못했습니다.',
          ][i],
        };
      return {
        tomorrow,
        value: '오늘 비가 ' + words[i],
        pass: i === 1,
        why: [
          '‘오면’은 비가 올 경우를 말합니다. 지우는 이미 빗방울을 맞고 있습니다.',
          '‘와서’를 찍으니 지금 우산이 필요한 이유가 드러납니다. 뒤에 ‘우산을 챙겨 와’라고 이어 볼 수 있습니다.',
          '‘그쳐서’는 비가 멎었다는 뜻입니다. 지우가 손등으로 확인한 날씨와 다릅니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(97, 45);
      g.box(0, 0, 5, 234, 126, 12, 'ink', 10);
      g.box(0, 0, 17, 232, 124, 3, 'steel', 9);
      g.box(0, 0, 20, 231, 123, 11, 'blue', 9);
      g.box(0, 0, 31, 219, 114, 2, 'ink', 6);
      rivets(g, 103, 49, 33);
      for (const x of [-86, 86]) {
        g.box(x, -30, 33, 23, 36, 45, 'blue', 4);
        g.wheel(x, -11, 58, 10, 4, 'gold');
        g.box(x, -30, 78, 22, 35, 3, 'steel');
        g.bolt(x, -39, 81);
        g.bolt(x, -19, 81);
      }
      g.rod([-103, -29, 57], [103, -29, 57], 10, 'ink');
      for (const x of [-108, 108]) g.rod([x - 4, -29, 57], [x + 4, -29, 57], 12, 'gold');
      g.box(0, -31, 55, 135, 3, 68, 'chalk');
      g.group('today', () => g.text(0, -29, 109, '오늘 비가', 12));
      g.group('tomorrow', () => g.text(0, -29, 109, '내일 비가', 12));
      words.forEach((word, i) => g.group('ink' + i, () => g.text(0, -28, 89, word, 14, 'ink')));
      g.box(0, 0, 33, 196, 17, 6, 'steel');
      for (const x of [-90, 90]) {
        g.cyl(x, 1, 39, 6, 32, 'steel');
        g.cyl(x, 1, 39, 10, 5, 'blue');
        g.cyl(x, 1, 62, 9, 7, 'gold');
      }
      g.rod([-91, 1, 65], [91, 1, 65], 3, 'ink');
      g.group('carriage', () => {
        g.box(41, 2, 42, 124, 19, 7, 'steel');
        for (let j = 0; j < 3; j++) {
          const x = 41 * j;
          g.box(x, 2, 49, 38, 17, 13, 'blue');
          g.box(x, 2, 62, 37, 16, 3, 'chalk');
          g.text(x, 11, 55, words[j], 8, 'chalk');
        }
      });
      g.group('piston', () => {
        g.box(0, 15, 68, 27, 8, 16, 'gold');
        g.box(0, 10, 63, 36, 20, 6, 'red');
        for (const x of [-9, 9]) g.bolt(x, 15, 84);
      });
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 8; i++) {
          const x = -84 + i * 24 + j * 4,
            y = 24 + j * 19;
          g.cyl(x, y, 33, 7, 5, 'steel');
          g.cyl(x, y, 38, 8, 4, i === 7 ? 'gold' : 'chalk');
          g.stamp(x, y, 42, Array.from('오늘비가우산을요지금가져와친구야')[j * 8 + i], 7);
        }
      return (i, m, t) => {
        const flip = t('tomorrow');
        g.fade('today', 1 - flip);
        g.fade('tomorrow', flip);
        g.move('today', 0, 0, flip * 20);
        g.move('tomorrow', 0, 0, (flip - 1) * 20);
        g.move('carriage', -41 * i, 0, 0);
        const pressure = Math.max(0, 1 - 3 * Math.abs(i - Math.round(i)));
        g.move('piston', 0, 0, 12 * (1 - pressure));
        words.forEach((_, j) => g.fade('ink' + j, Math.max(0, 1 - 3 * Math.abs(i - j))));
      };
    },
  },
  '01-02': {
    title: '호두의 장면 검색대',
    hero: false,
    story:
      '책방 고양이 호두가 등장하는 세 장면이 있습니다. 앞의 두 장면에서는 문이 열리자 창가로 뛰어갔고, 마지막에는 조용한 한낮에 방석에 누웠습니다.',
    task: '저녁에 문이 열렸습니다. 문이 열린 장면을 빠짐없이 골라 호두가 그때마다 간 곳을 확인해 보세요.',
    control: '찾을 장면',
    steps: options,
    limit: '불이 들어온 책은 우리가 골라 센 예입니다. 실제 모델의 점수는 책을 직접 세어 정하지 않습니다.',
    model(i) {
      const shown = [
          [1, 1, 1],
          [1, 1, 0],
          [0, 0, 1],
        ][i],
        n = shown.reduce((a, b) => a + b);
      const hits = shown[0] + shown[1];
      return {
        a: shown[0],
        b: shown[1],
        c: shown[2],
        hits,
        n,
        value: n + '장면 중 창가 ' + hits + '번',
        pass: i === 1,
        why: [
          '모두 세면 방석도 한 번 나옵니다. 문이 열린 때만 남겨 보세요.',
          '두 장면 모두 창가입니다. ‘호두는’보다 앞에 있는 ‘문이 열렸다’가 단서였습니다.',
          '한낮에 간 곳은 방석입니다. 이번에 찾는 장면에는 문이 열리는 소리가 납니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(93, 38);
      g.box(0, 0, 5, 224, 110, 12, 'ink', 5);
      g.box(0, -17, 17, 216, 70, 4, 'steel');
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 67;
        g.box(x, -14, 21, 59, 56, 8, 'ink');
        g.group('book' + j, () => {
          g.cyl(x, -13, 5, 7, 24, 'steel');
          g.box(x, -13, 28, 49, 18, 3, 'gold');
          g.box(x, -13, 29, 47, 17, 57, 'blue');
          g.box(x, -13, 32, 43, 18, 51, 'chalk');
          g.box(x, -12, 32, 44, 2, 49, 'mint');
          g.text(x, -3, 62, j === 2 ? '방석' : '창가', 11);
          g.text(x, -3, 46, ['아침', '첫 손님', '한낮'][j], 7);
          g.box(x, -14, 85, 46, 18, 2, 'gold');
        });
        g.box(x, 0, 21, 16, 4, 8, 'ink');
        g.group('light' + j, () => g.box(x, 7, 30, 48, 7, 4, 'mint'));
      }
      g.cyl(0, 31, 17, 18, 8, 'steel');
      g.cyl(0, 31, 25, 14, 7, 'gold');
      for (let i = -5; i <= 5; i++)
        g.cyl(Math.sin(i * 0.3) * 21, 31 - Math.cos(i * 0.3) * 21, 17, 1.2, 1, 'chalk');
      g.group('needle', () => g.rod([0, 31, 33], [0, 19, 33], 1.5, 'ink'));
      rivets(g, 103, 45, 17);
      return (i, m, t) => {
        for (let j = 0; j < 3; j++) {
          const strength = t('abc'[j]);
          g.move('book' + j, 0, 0, 24 * strength);
          g.fade('light' + j, 0.15 + 0.85 * strength);
        }
        g.move('needle', 0, 0, 0, 70 * (i - 1), [0, 31, 33]);
      };
    },
  },
  '01-03': {
    title: '현관 가림막',
    hero: false,
    story:
      '동생은 밖에서 접은 우산을 손에 들고 비를 맞고 있습니다. 모델에는 “비가 오니 우산을”까지만 전달됐습니다. 가림막으로 모델에 보낼 문장을 골라 봅시다.',
    task: '동생에게 우산을 펴라고 말하고 싶습니다. 손에 든 우산의 상태가 드러나는 단서를 보내세요.',
    control: '모델에 보여 줄 단서',
    steps: ['추가하지 않기', '집을 나서기 전', '접은 우산을 들고 있음'],
    limit:
      '우산과 가림막은 사람에게 보이는 상황을 나타냅니다. 텍스트 모델에는 선택한 단서가 글로 들어갑니다.',
    model(i) {
      return {
        value: ['비가 오니 우산을 …', '챙겨', '펴'][i],
        pass: i === 2,
        why: [
          '동생의 손이 보이지 않습니다. ‘챙겨’와 ‘펴’ 모두 가능합니다.',
          '나가기 전이라면 ‘챙겨’가 어울립니다. 지금 동생은 우산을 이미 들고 있습니다.',
          '“접은 우산을 들고 있다”는 말이 들어가 ‘펴’가 더 어울립니다. 같은 시작이라도 상황이 중요합니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(76, 32);
      g.box(0, 0, 5, 204, 94, 8, 'steel');
      g.box(0, -22, 13, 190, 10, 105, 'ink');
      for (const x of [-88, 0, 88]) {
        g.box(x, -4, 13, 9, 32, 109, 'blue');
        g.box(x, -4, 122, 12, 34, 4, 'steel');
        g.bolt(x, -4, 126);
      }
      for (const [j, x] of [-44, 44].entries()) {
        g.box(x, -16, 24, 74, 2, 82, j ? 'steel' : 'chalk');
        g.box(x, 0, 13, 78, 24, 5, 'ink');
        if (j) {
          for (const dx of [-30, -18, 19, 30]) g.line([x + dx, -13, 88], [x + dx - 6, -13, 63], 1, 'blue');
          g.rod([x, 0, 22], [x, 0, 86], 2, 'ink');
          g.cyl(x, 0, 28, 8, 46, 'gold');
          g.cyl(x, 0, 46, 9, 5, 'red');
          g.rod([x, 0, 86], [x + 10, 0, 86], 2, 'ink');
          g.rod([x + 10, 0, 86], [x + 10, 0, 80], 2, 'ink');
        } else {
          g.box(x, 0, 18, 39, 8, 66, 'gold');
          g.box(x, 5, 49, 25, 3, 26, 'blue');
          g.wheel(x + 11, 7, 39, 4, 2, 'ink');
        }
        for (let k = 0; k < 8; k++)
          g.group('slat' + j + '-' + k, () => g.box(x, 9, 19 + k * 10, 77, 5, 9.5, k % 2 ? 'steel' : 'blue'));
        g.group('shutter' + j, () => {
          g.box(x, 13, 18, 77, 8, 6, 'gold');
        });
        g.stamp(x, 30, 13, j ? '우산' : '현관', 12);
      }
      g.rod([-95, 9, 114], [95, 9, 114], 5, 'steel');
      return (i) => {
        for (let j = 0; j < 2; j++) {
          const lift = Math.max(0, 1 - Math.abs(i - j - 1));
          for (let k = 0; k < 8; k++) g.move('slat' + j + '-' + k, 0, 0, (76 - 9 * k) * lift);
          g.move('shutter' + j, 0, 0, 76 * lift);
        }
      };
    },
  },
  '01-04': {
    title: '문장 분기역',
    hero: false,
    story:
      '‘집 앞 은행’까지 썼습니다. 돈을 찾으러 간다는 메모와 내일 문을 연다는 메모를 쓰려고 합니다. 첫 조각을 붙이면 열차의 행선지가 바뀝니다.',
    task: '“돈을 찾아올게”라고 이어 쓸 수 있게 ‘은행’ 뒤에 한 조각을 붙이세요.',
    control: '은행 뒤에 붙일 조각',
    steps: ['아직 안 붙임', '은', '에서'],
    limit:
      '선로는 자연스러운 예시 두 개입니다. 실제 모델은 방금 붙인 조각까지 다시 읽고 여러 후보에 점수를 줍니다.',
    model(i) {
      return {
        branch: [0, -1, 1][i],
        distance: i ? 1 : 0,
        pass: i === 2,
        value: ['집 앞 은행', '집 앞 은행은 내일', '집 앞 은행에서 돈을'][i],
        why: [
          '다음에 붙일 말이 정해지지 않았습니다.',
          '‘은행은’ 다음에는 ‘내일 문을 연다’처럼 은행 소식을 이어 쓰기 좋습니다.',
          '‘은행에서’ 뒤에 ‘돈을 찾아올게’라고 쓸 수 있습니다. 처음 고른 조각이 다음 입력에 들어갔습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(104, 44);
      g.box(0, 0, 5, 247, 127, 10, 'steel', 6);
      for (const b of [-1, 1]) {
        for (let k = 0; k < 6; k++) g.box(31 + k * 16, b * 34, 15, 6, 28, 3, 'ink');
        for (const off of [-8, 8]) {
          g.rod([-32, off, 20], [34, b * 34 + off, 20], 2, 'blue');
          g.rod([34, b * 34 + off, 20], [115, b * 34 + off, 20], 2, 'blue');
        }
        g.box(103, b * 34, 17, 8, 36, 11, 'gold');
        g.box(97, b * 34, 28, 39, 6, 24, 'ink');
        g.text(97, b * 34 + 3, 40, b === 1 ? '돈을' : '내일', 11, 'chalk');
      }
      for (let k = 0; k < 6; k++) g.box(-112 + 15 * k, 0, 15, 6, 28, 3, 'ink');
      for (const off of [-8, 8]) g.rod([-117, off, 20], [-32, off, 20], 2, 'ink');
      g.group('train', () => {
        g.box(-79, 0, 28, 54, 24, 10, 'blue');
        g.box(-91, 0, 38, 25, 24, 25, 'gold');
        g.box(-91, 0, 63, 30, 28, 4, 'ink');
        g.box(-91, 12, 44, 17, 2, 14, 'ink');
        g.cyl(-65, 0, 38, 6, 15, 'red');
        for (const x of [-95, -66]) g.wheel(x, 11, 29, 8, 5, 'ink');
      });
      return (i, m, t) => g.move('train', 131 * t('distance'), 34 * t('branch'), 0);
    },
  },
  '01-05': {
    title: '두 배 저울',
    hero: false,
    story:
      '‘호두는’ 다음에 ‘창가로’가 올 점수를 구해 봅시다. 2에 가중치를 곱한 값이 점수입니다. 가중치를 바꾸고 빨간 바늘이 어느 눈금을 가리키는지 보세요.',
    task: '가중치를 골라 ‘창가로’가 6점을 받게 해 보세요.',
    control: '가중치',
    steps: ['1', '2', '3', '4'],
    limit: '가중치 하나로 만든 연습용 계산입니다. 실제 모델은 훨씬 많은 숫자를 조정합니다.',
    model(i) {
      const weight = i + 1,
        score = 2 * weight;
      return {
        weight,
        score,
        value: '2 × ' + weight + ' = ' + score + '점',
        pass: score === 6,
        why:
          score === 6
            ? '가중치가 3이면 6점입니다. 숫자 3만 보고는 어떤 책으로 연습했는지 알 수 없습니다.'
            : score + '점입니다. 가중치가 한 칸 변할 때마다 2점씩 달라집니다.',
      };
    },
    build(g) {
      g.feet(85, 34);
      g.box(0, 0, 5, 211, 95, 12, 'ink', 5);
      for (const x of [-90, 90]) {
        g.box(x, -6, 17, 18, 26, 61, 'blue');
        g.box(x, -6, 78, 22, 30, 7, 'steel');
        g.bolt(x, -12, 85);
      }
      g.box(0, 0, 58, 193, 10, 18, 'chalk');
      for (let n = 0; n <= 16; n++) {
        const x = -72 + 9 * n;
        g.line([x, 5, 60], [x, 5, n % 2 === 0 ? 67 : 64], 0.7);
        if (n % 2 === 0) g.text(x, 5, 72, String(n / 2), 7);
      }
      g.rod([-90, 0, 46], [90, 0, 46], 3, 'steel');
      for (let x = -72; x <= 72; x += 18) g.cyl(x, 0, 76, 1.8, 1.5, 'gold');
      for (const x of [-90, 90]) {
        g.box(x, -6, 17, 24, 32, 4, 'steel');
        g.cyl(x, 9, 46, 4, 4, 'gold');
      }
      g.group('weight', () => {
        g.box(-72, 0, 35, 19, 21, 18, 'gold');
        g.box(-72, 11, 50, 3, 4, 11, 'red');
        g.cyl(-72, 0, 18, 13, 15, 'gold');
        g.cyl(-72, 0, 32, 8, 5, 'ink');
      });
      for (let n = 1; n <= 4; n++) {
        g.cyl(-72 + n * 36, 30, 17, 9, 4, 'steel');
        g.stamp(-72 + n * 36, 30, 21, String(n), 9);
      }
      rivets(g, 94, 40, 17);
      return (i, m, t) => g.move('weight', 18 * t('score'), 0, 0);
    },
  },
  '01-06': {
    title: '책방 답장 분류기',
    hero: false,
    story:
      '토요일 낭독회에 “몇 시에 시작하나요?”라는 문의가 왔습니다. 안내문을 이어 쓰던 모델이 “참가비도 궁금합니다”라고 덧붙였습니다.',
    task: '“오후 두 시에 시작합니다”라는 답장을 쓰도록 어떤 예를 더 보여 줄지 고르세요.',
    control: '연습할 자료',
    steps: ['조각과 번호', '계산하는 구조', '안내문 뒷말', '질문과 답장'],
    limit: '편지함은 모델을 준비하는 과정을 구별해 보여 줍니다. 예를 넣었다고 실제 답이 보장되지는 않습니다.',
    model(i) {
      return {
        value: ['토큰 사전', '아직 훈련하지 않은 모델', '사전학습', '파인튜닝'][i],
        pass: i === 3,
        why: [
          '‘몇’과 ‘시’의 번호를 알아도 언제 시작하는지는 알 수 없습니다.',
          '부품을 연결하면 후보 점수는 나오지만 아직 글을 보며 연습하지 않았습니다.',
          '안내문 뒤에 ‘두 시’가 이어져도 문의에 답하는 형식은 낯설 수 있습니다.',
          '질문 다음에 알맞은 답장을 붙여 연습합니다. 처음 보는 질문에도 시각을 맞히는지 확인해 보세요.',
        ][i],
      };
    },
    build(g) {
      g.feet(97, 38);
      g.box(0, 0, 5, 233, 109, 10, 'ink');
      g.box(0, -33, 15, 227, 11, 89, 'blue');
      for (let j = 0; j < 4; j++) {
        const x = -81 + j * 54;
        g.box(x, -17, 21, 49, 25, 70, 'ink');
        g.box(x, -6, 25, 43, 9, 55, 'steel');
        g.box(x, 0, 32, 39, 4, 4, 'chalk');
        g.box(x, 0, 66, 37, 4, 8, 'ink');
        g.text(x, 0, 55, ['사전', '구조', '본문', '답장'][j], 11);
        g.bolt(x, -12, 91);
      }
      g.box(0, -20, 99, 233, 39, 6, 'gold');
      for (const x of [-104, -52, 0, 52, 104]) g.bolt(x, -20, 105);
      for (const y of [16, 40]) g.rod([-107, y, 24], [107, y, 24], 3, 'steel');
      for (const x of [-104, 104]) g.box(x, 27, 15, 8, 36, 17, 'blue');
      g.group('mailer', () => {
        g.box(-81, 28, 26, 46, 34, 5, 'blue');
        g.box(-81, 26, 31, 41, 12, 28, 'chalk');
        g.line([-101, 32, 58], [-81, 32, 44], 0.7);
        g.line([-61, 32, 58], [-81, 32, 44], 0.7);
        g.box(-81, 33, 41, 8, 2, 8, 'red');
      });
      return (i) => g.move('mailer', 54 * i, 0, 0);
    },
  },
};
