const sides = [-1, 1];
const days = [9, 10, 11, 12];
const queries = ['8월', '낭독 봉사 + 신청 마감', '간식 + 구입', '신청 마감 + 변경'];
const visits = [true, false, true, false, true, false, false];
const x4 = (n) => (n - 1.5) * 54;

export default {
  '10-01': {
    title: '책방의 신청 마감 소인기',
    hero: false,
    story:
      '민지는 동생과 낭독회에 갑니다. 안내문에는 “신청은 7월 10일까지, 낭독회는 12일”이라고 적혀 있습니다. 화면에 ‘전송 완료’가 떴습니다. 그런데 모델은 신청 마감도 12일이라고 답했습니다.',
    task: '안내문을 기준으로 신청할 수 있는 마지막 날에 도장을 놓아 보세요.',
    limit:
      '안내문과 답변은 가상 사례입니다. 전송이 끝났다는 표시만으로 모델이 어느 줄을 읽었는지는 알 수 없습니다.',
    control: '접수 날짜',
    steps: [...days].reverse().map((d) => '7월 ' + d + '일'),
    model(i) {
      const day = days[3 - i],
        gap = day - 10;
      return {
        day,
        pass: gap === 0,
        value:
          '7월 ' + day + '일 · ' + (gap > 0 ? '마감 ' + gap + '일 뒤' : gap ? '마감 하루 전' : '마감 당일'),
        why: [
          '낭독회가 열리는 날입니다. 서비스 답변대로 왔다면 이미 신청을 놓쳤습니다.',
          '행사까지 하루 남았지만 신청은 어제 끝났습니다. 왼쪽 봉투의 날짜를 확인해 보세요.',
          '신청은 이날까지입니다. 자료를 잘 보냈어도 돌아온 답의 날짜는 직접 대조해야 합니다.',
          '오늘 미리 신청하면 됩니다. 마지막으로 신청할 수 있는 날은 내일입니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(104, 42);
      g.box(0, 0, 5, 238, 108, 13, 'blue', 6);
      for (let n = 0; n < 4; n++) {
        const x = x4(n);
        g.box(x, 8, 18, 49, 78, 4, 'steel');
        g.box(x, 8, 22, 45, 72, 2, 'chalk');
        g.box(x + 14, -19, 24, 9, 11, 1, 'gold');
        for (const s of sides) g.line([x + 20 * s, -25, 24], [x, -4, 24], 1, 'steel');
        g.box(x, 55, 5, 47, 4, 13, n === 1 ? 'gold' : 'chalk');
        g.text(x, 57, 11, days[n] + '일', 11);
      }
      for (const s of sides) {
        g.box(s * 107, -40, 18, 14, 16, 69, 'ink');
        g.bolt(s * 107, -40, 87, 4);
      }
      for (const z of [60, 78]) g.rod([-106, -40, z], [106, -40, z], 3, 'steel');
      g.group('post', () => {
        g.box(0, -40, 54, 36, 14, 31, 'gold');
        g.box(0, -15, 64, 15, 53, 9, 'red');
        g.cyl(0, 5, 34, 6, 56, 'steel');
        g.cyl(0, 5, 90, 13, 8, 'red');
        g.cyl(0, 5, 30, 18, 8, 'ink');
        g.cyl(0, 5, 25, 15, 5, 'red');
        for (const s of sides) g.bolt(s * 12, -40, 85);
        g.stamp(0, 30, 24, '신청', 11, 'red');
      });
      for (const s of sides) for (const y of [-40, 46]) g.bolt(111 * s, y, y < 0 ? 87 : 18);
      return (i, m, t) => g.move('post', x4(t('day') - 9));
    },
  },
  '10-02': {
    title: '훈련 전 답장 사진기',
    hero: false,
    story:
      '책방 문의를 연습하기 전 모델은 시각을 묻자 “낭독회는 몇 시에 시작하나요? 준비물은 뭔가요?”라고 되물었습니다. 1, 2, 3 다음 수 하나를 묻자 “4”라고 잘 답했습니다.',
    task: '훈련으로 나아진 점과 놓친 점을 나중에 모두 찾을 수 있게 원래 답을 남겨 보세요.',
    limit:
      '사진 속 ‘몇 시…?’는 질문을 되풀이한 답을 줄여 쓴 표시입니다. 실제 비교에서는 질문과 자료, 답을 뽑는 방식도 맞춥니다.',
    control: '훈련 전에 보관할 내용',
    steps: ['비워 두기', '맞음과 틀림만', '시각 질문과 답 전체', '두 질문과 답 전체'],
    model(i) {
      const n = Math.max(0, i - 1);
      return {
        n,
        verdict: +(i === 1),
        pass: n === 2,
        value: ['기록 없음', '판정 두 개', '원문 답 한 개', '원문 답 두 개'][i],
        why: [
          '나중에 두 시라고 맞혀도 처음부터 알았는지 알기 어렵습니다.',
          '첫 질문에 틀리고 둘째 질문에 맞았다는 기록만 남습니다. 틀린 시각을 말했는지 질문을 되풀이했는지 알 수 없습니다.',
          '시각 질문은 비교할 수 있습니다. 전부터 잘하던 숫자 답도 남겨 보세요.',
          '이제 처음 답과 나란히 비교할 수 있습니다. 나중에 “오후 두 시”라고 맞혀도 숫자 문제에 “4, 5, 6”이라고 썼다면 수를 하나만 쓰라는 부탁을 놓친 겁니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(92, 23);
      g.box(0, -9, 5, 213, 66, 18, 'ink', 6);
      g.box(0, -18, 23, 194, 47, 72, 'gold', 8);
      g.box(-56, -17, 95, 32, 19, 12, 'ink');
      g.box(-56, -7, 97, 26, 3, 8, 'glass');
      g.cyl(63, -19, 95, 11, 7, 'red');
      for (const x of [14, 29, 44]) g.cyl(x, -17, 95, 4, 2, 'steel');
      g.box(0, 9, 37, 189, 10, 27, 'ink');
      g.wheel(-17, 17, 62, 28, 11, 'steel');
      for (const s of sides) {
        g.box(57 * s, 10, 72, 39, 11, 13, 'chalk');
        g.bolt(92 * s, 10, 23);
      }
      for (let n = 0; n < 2; n++) {
        const x = n ? 48 : -48;
        g.group('note' + n, () => {
          g.box(x, 0, 8, 88, 62, 3, 'chalk');
          g.box(x, 0, 11, 80, 52, 1, 'mint');
          g.stamp(x, -4, 12, n ? '다음 수' : '시각', 13);
          g.stamp(x, 12, 12, n ? '4' : '몇 시…?', 13);
          for (const s of sides) g.box(x + 35 * s, 0, 12, 3, 48, 1, 'gold');
        });
        g.group('check' + n, () => {
          g.box(x, 41, 8, 83, 34, 4, n ? 'mint' : 'red');
          g.stamp(x, 41, 12, n ? '맞음' : '틀림', 16);
        });
      }
      g.box(0, 24, 6, 192, 6, 11, 'ink');
      return (i, m, t) => {
        for (let n = 0; n < 2; n++) {
          const shown = Math.max(0, Math.min(1, t('n') - n));
          g.move('note' + n, 0, 51 * shown);
          g.fade('note' + n, shown);
          g.fade('check' + n, t('verdict'));
          g.move('check' + n, 0, -28 * (1 - t('verdict')));
        }
      };
    },
  },
  '10-03': {
    title: '연습과 시험의 두 계기',
    hero: false,
    story:
      '책방 신청은 10일에 끝납니다. 같은 문장으로 연습한 모델의 평균 벌점인 손실은 2.4에서 0.8로 내려갔습니다. 손님이 신청 마감을 물은 시험에서는 어떤 답이 나왔을까요?',
    task: '훈련 전후의 손실과 답변을 한꺼번에 펼쳐 날짜를 대조하세요.',
    limit:
      '가상의 비교입니다. 막대 높이는 연습 문장의 평균 손실만 나타냅니다. 0.8을 정답률 80%로 읽을 수 없습니다.',
    control: '비교할 기록',
    steps: ['훈련 전만', '훈련 후만', '두 기록 나란히'],
    model(i) {
      const before = +(i !== 1),
        after = +(i !== 0);
      return {
        before,
        after,
        pass: !!(before && after),
        value: ['손실 2.4 · 12일', '손실 0.8 · 12일까지', '2.4 → 0.8 · 마감 두 번 모두 오답'][i],
        why: [
          '행사가 열리는 12일을 마감으로 적었습니다. 훈련 뒤 기록도 꺼내 보세요.',
          '답에 ‘까지’가 붙었습니다. 처음과 비교해 날짜도 달라졌는지 보세요.',
          '벌점은 내려갔지만 두 답 모두 10일을 놓쳤습니다. 다른 문의의 결과는 따로 시험해야 합니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(94, 28);
      g.box(0, 0, 5, 218, 78, 22, 'steel', 4);
      g.box(0, 0, 27, 207, 72, 4, 'ink');
      for (const s of sides) {
        const x = s * 51,
          id = s < 0 ? 'before' : 'after';
        g.text(x, 39, 16, s < 0 ? '훈련 전' : '훈련 후', 12);
        g.cyl(x, 0, 31, 24, 4, 'steel');
        g.cyl(x, 0, 35, 21, 71, 'glass');
        g.cyl(x + 26, 0, 31, 2, 71, 'ink');
        g.cyl(x, 0, 106, 24, 4, 'steel');
        g.bolt(x, 0, 110, 5);
        for (let j = 0; j <= 6; j++) g.box(x + 26, 0, 35 + j * 10, 8, 3, 2, 'gold');
        g.group(id, () => {
          const loss = s < 0 ? 2.4 : 0.8;
          g.cyl(x, 0, 35, 18, loss * 25, 'blue');
          g.cyl(x, 0, 35 + loss * 25, 18, 3, 'mint');
          g.box(x, 25, 32, 72, 5, 15, 'red');
          g.text(x, 27.5, 39, s < 0 ? '12일' : '12일까지', 11);
          g.label(x, 0, 46 + loss * 25, String(loss), 11);
        });
      }
      return (i, m, t) => {
        for (const id of ['before', 'after']) {
          g.fade(id, t(id));
          g.move(id, 0, 0, -30 * (1 - t(id)));
        }
      };
    },
  },
  '10-04': {
    title: '지우의 일주일 달력',
    hero: false,
    story:
      '지우는 “책방에 자주 가요. 지난주에는 월요일, 수요일, 금요일에만 갔어요”라고 썼습니다. 소식지 초안에는 “지난주에 매일 갔습니다”라고 나옵니다.',
    task: '어느 날에 안 갔는지 확인할 수 있는 기록을 달력에 옮겨 보세요.',
    limit:
      '물음표는 알 수 없는 날입니다. 동그라미는 방문, 가로줄은 방문하지 않은 날입니다. ‘자주’라는 말에 정해진 횟수는 없습니다.',
    control: '달력에 표시할 내용',
    steps: ['자주 간다는 말만', '매일이라는 초안', '요일이 적힌 메모'],
    model(i) {
      const days = i === 0 ? [] : visits.map((v) => i === 1 || v);
      const n = days.filter(Boolean).length;
      return {
        all: +(i === 1),
        some: +(i === 2),
        pass: days.length === 7 && n === 3,
        value: days.length ? '방문 ' + n + '일 · 미방문 ' + (7 - n) + '일' : '요일 일곱 개 모두 미확인',
        why: [
          '‘자주’만으로는 지난주 화요일에 갔는지 알 수 없습니다.',
          '초안대로라면 일곱 칸 모두 방문입니다. 지우가 직접 적은 요일을 확인하세요.',
          '화요일에 가지 않았습니다. 하루만 빠져도 ‘매일’은 틀립니다. 소식지에는 지난주 월·수·금에 왔다고 쓸 수 있습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(103, 26);
      g.box(0, 0, 5, 239, 67, 6, 'gold');
      g.box(0, -17, 11, 229, 10, 82, 'blue');
      for (const s of sides) g.rod([112 * s, -16, 80], [112 * s, 24, 12], 3, 'ink');
      for (let j = 0; j < 7; j++) {
        const x = (j - 3) * 31;
        g.box(x, -9, 17, 29, 7, 70, 'chalk');
        g.rod([x, -22, 85], [x, 0, 85], 3, 'ink');
        g.text(x, -5.5, 70, '월화수목금토일'[j], 13);
        g.text(x, -5.5, 44, '?', 18);
        g.box(x, -3, 20, 28, 4, 6, 'gold');
        for (const id of ['all', 'some'])
          g.group(id + j, () => {
            const on = id === 'all' || visits[j];
            g.box(x, -3, 28, 28, 3, 31, on ? 'mint' : 'steel');
            g.text(x, -1.5, 43, on ? '○' : '−', 18);
          });
      }
      return (i, m, t) => {
        for (const id of ['all', 'some'])
          for (let j = 0; j < 7; j++) {
            g.fade(id + j, t(id));
            g.move(id + j, 0, 0, 35 * (1 - t(id)));
          }
      };
    },
  },
  '10-05': {
    title: '소개 카드 교정기',
    hero: false,
    story:
      '지우의 메모에는 “오렌지와 바나나를 좋아합니다. 지난주 수요일에 책방에 갔습니다”라고 쓰여 있습니다. 소개 카드에는 네 가지 말이 실렸습니다.',
    task: '증거가 부족한 말과 메모에 정반대로 적힌 말을 구별해, 정반대인 곳에 돋보기를 맞추세요.',
    limit:
      '메모에서 확인할 수 없는 말은 당사자에게 물어야 합니다. 글이 자연스럽게 이어지는지만으로 사실을 판단할 수 없습니다.',
    control: '확인할 문구',
    steps: ['오렌지를 좋아함', '매주 수요일 방문', '바나나를 싫어함', '아이들에게 동화 낭독'],
    model(i) {
      return {
        n: i,
        pass: i === 2,
        value: ['오렌지 · 확인됨', '매주 · 근거 부족', '바나나 · 원문과 반대', '동화 · 근거 부족'][i],
        why: [
          '메모 첫 문장에 오렌지를 좋아한다고 적혀 있습니다.',
          '지난주 수요일에 한 번 다녀온 기록입니다. 매주 갔는지는 모릅니다.',
          '지우는 바나나도 좋아합니다. 바나나라는 이름은 같아도 ‘싫어함’은 반대입니다. 인쇄 전에 고쳐야 합니다.',
          '책방에 갔다는 말은 있지만 그곳에서 무엇을 했는지는 나오지 않습니다.',
        ][i],
      };
    },
    build(g) {
      g.feet(105, 40);
      g.box(0, 0, 5, 238, 107, 10, 'ink');
      g.box(0, 0, 15, 228, 98, 4, 'chalk');
      for (let j = 0; j < 4; j++) {
        const x = x4(j);
        g.box(x, 0, 19, 51, 89, 3, j % 2 ? 'steel' : 'gold');
        g.box(x, 5, 22, 48, 67, 3, 'chalk');
        g.stamp(x, -6, 25, ['오렌지', '매주', '바나나', '동화'][j], 13);
        g.stamp(x, 11, 25, ['좋아함', '방문', '싫어함', '낭독'][j], 12);
        g.bolt(x, -36, 22);
      }
      for (const s of sides) g.box(109 * s, -39, 19, 9, 14, 22, 'blue');
      g.rod([-108, -39, 36], [108, -39, 36], 3, 'steel');
      g.group('lens', () => {
        g.box(0, -39, 30, 24, 13, 13, 'blue');
        g.rod([0, -39, 36], [0, -25, 36], 4, 'ink');
        g.cyl(0, 0, 34, 25, 3, 'glass');
        for (let n = 0; n < 16; n++) {
          const arc = (j) => [25 * Math.cos((Math.PI * j) / 8), 25 * Math.sin((Math.PI * j) / 8), 37];
          g.rod(arc(n), arc(n + 1), 2, 'ink');
        }
        g.rod([0, 25, 36], [0, 37, 36], 3, 'steel');
        g.rod([0, 37, 36], [0, 65, 36], 5, 'red');
      });
      return (i, m, t) => g.move('lens', x4(t('n')));
    },
  },
  '10-06': {
    title: '낭독 봉사 근거 검색 자료실',
    hero: true,
    story:
      '책방에서 낭독 봉사 신청 마감을 바꿨습니다. 지난주 안내문, 어제 회의록, 오늘 장보기 메모가 남았습니다. 답변 초안은 “8월 5일 오후 여섯 시까지”라고 합니다.',
    task: '‘+’가 있는 선택지는 양쪽 말이 모두 들어간 종이만 찾습니다. 신청 마감을 변경하기로 한 기록 한 장을 찾아보세요. 초안의 날짜와 시각을 각각 확인하세요.',
    limit:
      '세 원문에서 검색어가 모두 들어 있는 종이를 찾습니다. 검색한 문장을 질문에 붙여 모델이 답을 쓰게 하는 방법을 RAG라고 합니다. 여기서는 사람이 초안과 원문을 대조합니다.',
    control: '모두 들어 있어야 할 말',
    steps: queries,
    model(i) {
      const terms = queries[i].split(' + ');
      const hits = documents.map((d) => +terms.every((term) => d.quote.includes(term)));
      const matches = documents.filter((d, j) => hits[j]);
      const [notice, meeting, memo] = hits;
      return {
        notice,
        meeting,
        memo,
        pass: !!meeting && matches.length === 1,
        value: matches.length + '장 · ' + matches.map((d) => d.name).join(' · '),
        why:
          matches.map((d) => '“' + d.quote + '”').join(' ') +
          ' ' +
          [
            '세 장에 모두 8월이 있습니다. 날짜가 어떤 일에 쓰였는지 좁혀 보세요.',
            '지난주 안내문과 어제 회의록이 남았습니다. 날짜를 바꾼 근거를 더 찾아보세요.',
            '가장 최근 메모이지만 간식을 살 날짜입니다. 신청과 관련된 말을 찾아보세요.',
            '8월 5일은 확인했습니다. 오후 여섯 시라는 근거는 없습니다. 마감 시각은 담당자에게 확인해야 합니다.',
          ][i],
      };
    },
    build(g) {
      g.feet(107, 45);
      g.box(0, 0, 5, 244, 116, 11, 'ink', 4);
      g.box(0, -51, 16, 238, 9, 84, 'blue');
      for (let j = 0; j < 4; j++) {
        const x = 75 * (j - 1.5);
        g.box(x, -25, 16, 6, 52, 84, 'steel');
        g.box(x, 1, 16, 8, 4, 84, 'ink');
        g.bolt(x, -25, 100);
      }
      for (const [j, id] of ['notice', 'meeting', 'memo'].entries()) {
        const x = 75 * (j - 1),
          c = ['gold', 'mint', 'red'][j];
        g.box(x, -23, 86, 68, 49, 11, 'ink');
        g.box(x, 2, 76, 68, 6, 22, c);
        g.text(x, 5, 87, documents[j].name, 11);
        for (const s of sides) {
          g.box(x + 26 * s, 2, 16, 7, 107, 5, 'steel');
          g.bolt(x + 26 * s, 50, 21);
          g.bolt(x + 26 * s, -41, 21);
        }
        g.group(id, () => {
          g.box(x, -22, 21, 65, 45, 7, 'steel');
          for (const s of sides) {
            g.box(x + 30 * s, -22, 28, 5, 45, 20, 'ink');
            g.box(x + 30 * s, -22, 48, 5, 45, 3, c);
          }
          for (let k = 0; k < 4; k++) g.box(x, -25 - k * 3, 28, 51, 3, 21 + k * 3, 'chalk');
          g.box(x, -14, 28, 54, 6, 41, 'chalk');
          g.box(x, -10, 59, 53, 2, 9, c);
          g.text(x, -9, 63, ['신청', '변경', '간식'][j], 8);
          g.text(x, -11, 49, documents[j].date, 11);
          g.box(x, 0, 20, 65, 6, 17, 'ink');
          for (const s of sides) g.rod([x + 12 * s, 3, 29], [x + 12 * s, 9, 29], 2, 'gold');
          g.rod([x - 12, 9, 29], [x + 12, 9, 29], 2, 'gold');
        });
      }
      g.box(0, -25, 100, 240, 55, 6, 'ink', 3);
      g.box(0, 55, 10, 238, 7, 7, 'steel');
      g.group('index', () => {
        g.box(0, 55, 14, 58, 11, 7, 'gold');
        g.bolt(0, 55, 21, 3);
      });
      return (i, m, t) => {
        for (const id of ['notice', 'meeting', 'memo']) {
          g.move(id, 0, t(id) * 50);
          g.fade(id, 0.28 + 0.72 * t(id));
        }
        g.move('index', (t('memo') - t('notice')) * 75);
      };
    },
  },
  '10-07': {
    title: '두 모임의 답안 채점판',
    hero: false,
    story:
      '낭독은 5일, 그림은 7일입니다. 같은 모델에 날짜를 묻고 다시 안내문 한 줄만 붙여 물었습니다. 왼쪽은 낭독, 오른쪽은 그림입니다. 네 답은 채점 연습용으로 지어낸 예입니다.',
    task: '두 모임의 자료를 붙이기 전과 붙인 뒤를 함께 열어 어느 답만 달라졌는지 확인하세요.',
    limit:
      '실제 학습은 ‘나의 언어 모델’에서 합니다. ‘한 글자씩’으로 훈련하고 ‘네 번 시험하기’를 누르면 두 질문을 각각 두 조건으로 시험합니다. 답 세 글자의 앞뒤 공백을 빼고 날짜와 대조합니다.',
    control: '채점할 조건',
    steps: ['질문만', '안내문과 질문', '두 조건 함께'],
    model(i) {
      const bare = +(i !== 1),
        attached = +(i !== 0);
      const results = exams.filter((e) => (e.source ? attached : bare));
      const count = results.filter((e) => e.reply.trim() === e.date).length;
      const longest = Math.max(...results.map((e) => Array.from(e.source + e.ask).length));
      return {
        bare,
        attached,
        pass: !!(bare && attached),
        value: '예시 정답 ' + count + '/' + results.length + '개 · 가장 긴 입력 ' + longest + '칸',
        why:
          [
            '낭독은 7일, 그림은 5일이라고 썼습니다. 두 날짜가 바뀌었습니다.',
            '낭독 5일만 맞았습니다. 그림은 ‘그림은 7일’을 바로 위에 붙였는데도 5일입니다.',
            '낭독 답만 7일에서 5일로 바뀌었습니다. 자료를 붙이면 늘 맞힌다고 말할 수는 없습니다.',
          ][i] +
          ' 입력 ' +
          longest +
          '칸에 답 3칸을 더해도 ' +
          (longest + 3) +
          '칸이라 32칸 안에 들어갑니다.',
      };
    },
    build(g) {
      g.feet(104, 37);
      g.box(0, 0, 5, 237, 90, 11, 'blue');
      for (let j = -1; j <= 1; j++) g.box(j * 110, -13, 16, 7, 53, 83, 'ink');
      g.box(0, -35, 16, 224, 8, 83, 'steel');
      for (const s of sides) {
        const x = s * 55;
        g.box(x, -7, 83, 103, 6, 17, 'gold');
        g.text(x, -4, 91, s < 0 ? '낭독 5일' : '그림 7일', 12);
        g.box(x, 14, 16, 98, 52, 4, 'chalk');
        for (let k = 0; k < 8; k++) g.box(x - 42 + k * 12, 25, 20, 9, 15, 4, k < 4 ? 'blue' : 'steel');
      }
      for (const [j, e] of exams.entries()) {
        const x = j < 2 ? -55 : 55,
          z = e.source ? 28 : 56;
        g.group('reply' + j, () => {
          g.box(x, -24, z, 98, 9, 23, 'chalk');
          g.box(x + 29, -19, z, 40, 3, 23, e.date === e.reply.trim() ? 'mint' : 'red');
          g.text(x - 20, -19, z + 12, e.source ? '자료 포함' : '질문만', 11);
          g.text(x + 29, -17.5, z + 12, e.reply.trim(), 13);
          for (const s of sides) g.bolt(x + 39 * s, -24, z + 23);
        });
      }
      return (i, m, t) => {
        exams.forEach((e, j) => {
          const shown = t(e.source ? 'attached' : 'bare');
          g.fade('reply' + j, shown);
          g.move('reply' + j, 0, shown * 29, 0);
        });
      };
    },
  },
};

const documents = [
  { name: '안내문', date: '8월 3일', quote: '낭독 봉사 신청 마감은 8월 3일' },
  { name: '회의록', date: '8월 5일', quote: '낭독 봉사 신청 마감을 8월 5일로 변경하기로 결정함' },
  { name: '장보기', date: '8월 7일', quote: '8월 7일에 간식 구입' },
];
const exams = [
  { source: '', ask: '낭독은 며칠?', reply: ' 7일', date: '5일' },
  { source: '낭독은 5일\n', ask: '낭독은 며칠?', reply: ' 5일', date: '5일' },
  { source: '', ask: '그림은 며칠?', reply: ' 5일', date: '7일' },
  { source: '그림은 7일\n', ask: '그림은 며칠?', reply: ' 5일', date: '7일' },
];
