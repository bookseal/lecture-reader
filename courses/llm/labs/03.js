const line = ['유나는', '문을', '살짝', '열었다', '.'];
const ids = [7, 2, 9, 4, 1];
const shifts = [0, 1, 2];
const story = [...line, '작은', '고양이가', '빨간', '방석', '위에서', '자고', '있었다', '.'];

function frame(g, x, y, z, w, h, c) {
  for (const u of [-1, 1]) {
    g.box(x + (u * (w - 2)) / 2, y, z, 2, 3, h, c);
    g.box(x, y, z + (u > 0 ? h - 2 : 0), w - 4, 3, 2, c);
  }
}

export default {
  '03-01': {
    title: '이야기 극장의 가림막',
    hero: false,
    story:
      '방문 너머에서 울음소리가 납니다. 원문은 “유나는 / 문을 / 살짝 / 열었다 / .”입니다. 여기서 앞부분만 읽어 주고 다음 말 한 조각을 맞히게 해 봅시다.',
    task: '왼쪽부터 가림막을 올려 보세요. 아직 가려진 첫 칸에 금색 테두리가 보입니다. ‘열었다’가 바로 그 칸에 오게 해 보세요.',
    control: '읽어 줄 길이',
    steps: line.slice(0, -1).map((s, j) => j + 1 + '칸 · ' + s),
    limit:
      '모델에는 열린 칸만 보여 줍니다. 정답은 채점할 때 확인합니다. 사전 번호는 연습용이며 마침표는 1번으로 정했습니다.',
    model(i) {
      const n = i + 1;
      return {
        n,
        pass: line[n] === '열었다',
        value: '입력 [' + ids.slice(0, n).join(', ') + '] · 정답 ' + ids[n],
        why:
          '‘' +
          line.slice(0, n).join(' ') +
          '’ 바로 뒤에 ‘' +
          line[n] +
          '’ 조각이 있습니다. ' +
          [
            '아직 ‘문을’도 읽지 않았습니다. 가림막을 더 올려 보세요.',
            '‘살짝’까지 읽어 주면 그다음 말이 정답이 됩니다.',
            '‘살짝’의 번호 9에 1을 더하면 10입니다. 정답 번호 4는 원문에서 바로 뒤에 나온 ‘열었다’를 사전에서 찾아 얻습니다.',
            '‘열었다’까지 읽어 줬더니 마침표만 남았습니다. 정답으로 삼으려던 말이 이미 보입니다.',
          ][i],
      };
    },
    build(g) {
      g.feet(98, 22);
      g.box(0, 0, 5, 224, 62, 11, 'ink', 6);
      g.box(0, 0, 16, 234, 70, 5, 'gold', 5);
      g.box(0, -12, 21, 200, 9, 79, 'steel', 3);
      for (const x of [-104, 104]) {
        g.box(x, 0, 21, 20, 35, 8, 'blue', 3);
        g.cyl(x, 0, 29, 8, 73, 'blue');
        g.cyl(x, 0, 98, 11, 4, 'gold');
      }
      line.forEach((s, j) => {
        const x = 38 * (j - 2);
        g.box(x, -4, 23, 37, 7, 34, 'chalk');
        g.text(x, 0, 45, s, 11, 'ink');
        g.text(x, 0, 31, String(ids[j]), 11, 'ink');
        g.box(x, 1, 57, 3, 3, 44, 'ink');
        g.group('curtain' + j, () => {
          g.box(x, 4, 22, 37, 5, 36, 'red');
          for (const dx of [-12, 0, 12]) g.cyl(x + dx, 6, 23, 3, 34, 'red');
          g.box(x, 6, 22, 37, 7, 4, 'gold');
          g.group('question' + j, () => g.text(x, 9, 42, '?', 15, 'chalk'));
        });
      });
      g.group('answer', () => frame(g, -73, 11, 22, 38, 39, 'gold'));
      g.box(0, 0, 102, 227, 32, 10, 'blue', 3);
      for (const x of [-104, -57, -19, 19, 57, 104]) g.bolt(x, 0, 112, 2.6);
      return (_, m, t) => {
        const n = t('n');
        line.forEach((_, j) => {
          const reveal = Math.max(0, Math.min(n - j, 1));
          g.move('curtain' + j, 0, 0, 41 * reveal);
          g.fade('question' + j, 1 - reveal);
        });
        g.move('answer', 38 * n);
      };
    },
  },
  '03-02': {
    title: '학습 데이터 컨베이어',
    hero: true,
    story:
      '“유나는 문을 살짝 열었다.”를 두 줄에 옮겼습니다. 마침표 다음에는 맞힐 말이 없습니다. 그래서 입력으로 쓸 윗줄에서만 마침표를 뺐습니다. 아래에는 마침표까지 다섯 칸이 있고 마지막 칸은 오른쪽 덮개 뒤에 있습니다.',
    task: '윗줄의 ‘유나는’ 밑에 원문의 다음 말인 ‘문을’이 오도록 아랫줄을 밀어 보세요. 나머지 세 칸도 다음 말이 맞으면 초록불 네 개가 켜집니다.',
    control: '아랫줄을 왼쪽으로',
    steps: shifts.map((n) => n + '칸'),
    limit:
      '위는 입력, 아래는 정답입니다. 모델은 위에서 자기 자리까지 읽습니다. 아래와 오른쪽의 말은 미리 볼 수 없습니다.',
    model(i) {
      const shift = shifts[i],
        lower = line.slice(shift, shift + 4);
      const matches = lower.filter((s, j) => s === line[j + 1]).length;
      return {
        shift,
        matches,
        pass: matches === 4,
        value: '다음 말이 맞는 칸 ' + matches + '개 / 4개',
        why:
          '아랫줄은 ‘' +
          lower.join(' / ') +
          (lower.length < 4 ? ' / 빈칸' : '') +
          '’입니다. ' +
          [
            '위아래에 같은 조각이 있습니다. 첫 번째 문제에서 ‘유나는’을 읽었다면 정답은 바로 다음인 ‘문을’입니다.',
            '‘유나는’ 밑에는 ‘문을’, ‘살짝’ 밑에는 ‘열었다’가 왔습니다. ‘열었다’ 밑의 마침표까지 네 번을 연습할 수 있습니다.',
            '‘유나는’ 밑에 ‘살짝’이 왔습니다. ‘문을’을 건너뛰었고 맨 끝에 정답 한 칸도 비었습니다.',
          ][i],
      };
    },
    build(g) {
      g.feet(100, 28);
      g.box(0, 0, 5, 232, 75, 10, 'ink', 6);
      g.box(0, 0, 15, 224, 68, 4, 'steel', 4);
      for (const x of [-103, 103]) {
        g.box(x, 0, 19, 18, 43, 87, 'blue', 3);
        for (const y of [-26, 26]) g.bolt(x, y, 19);
        g.box(x, 0, 106, 22, 46, 5, 'gold', 3);
        for (const y of [-14, 14]) g.bolt(x, y, 111);
      }
      for (const [row, z] of [87, 42].entries()) {
        const lower = row === 1;
        g.box(0, -4, z - 17, 206, 19, 34, 'ink', 3);
        for (const side of [-1, 1]) {
          g.rod([-101, 7, z + 17 * side], [101, 7, z + 17 * side], 2, 'steel');
          g.box(0, 3, z + 17 * side - 1, 206, 12, 2, 'steel');
        }
        line.slice(0, lower ? 5 : 4).forEach((s, j) => {
          const x = (j - 1.5) * 41;
          const type = () => {
            g.box(x, 10, z - 14, 39, 8, 28, lower ? 'mint' : 'chalk', 3);
            g.text(x, 14.1, z, s, s.length === 1 ? 18 : 12, 'ink');
            g.box(x, 9, z + 14, 13, 5, 2, 'gold');
          };
          if (lower) g.group('key' + j, type);
          else type();
        });
        for (const x of [-104, 104]) {
          g.box(x, 17, z - 19, 44, 11, 38, 'steel', 4);
          g.wheel(x, 25, z, 16, 6, lower ? 'gold' : 'blue');
          if (lower) g.group('knob' + x, () => g.rod([x, 28, z], [x, 33, z], 2.6, 'red'));
        }
      }
      g.box(0, 16, 62, 168, 9, 5, 'blue');
      for (let j = 0; j < 4; j++) {
        const x = (j - 1.5) * 41;
        g.box(x, 16, 62, 4, 13, 5, 'gold');
        g.group('lamp' + j, () => g.box(x, 22, 62, 26, 3, 5, 'mint'));
      }
      return (_, m, t) => {
        const dx = t('shift');
        line.forEach((_, j) => {
          const pos = j - dx;
          g.move('key' + j, -41 * Math.min(j + 1, dx));
          g.fade('key' + j, Math.min(pos + 1, 4 - pos));
          if (j < 4) g.fade('lamp' + j, t('matches') / 4);
        });
        for (const x of [-104, 104]) g.move('knob' + x, 13 * Math.sin(dx * 2.6), 0, 13 * Math.cos(dx * 2.6));
      };
    },
  },
  '03-03': {
    title: '여덟 칸 책갈피 자',
    hero: false,
    story:
      '“유나는 문을 살짝 열었다. 작은 고양이가 빨간 방석 위에서 자고 있었다.”를 마침표까지 열세 칸으로 나눴습니다. 파란 표시 1~8번을 먼저 읽었습니다.',
    task: '초록색 테두리가 여덟 칸짜리 자입니다. 자를 옮겨 파란 표시와 겹치는 곳을 네 칸만 남겨 보세요. 금색 한 칸은 마지막에 맞힐 조각입니다.',
    control: '시작점을 오른쪽으로',
    steps: ['0칸', '1칸', '2칸', '3칸', '4칸'],
    limit:
      '눈금은 원문 속 위치입니다. 시작점을 옮기는 칸 수를 보폭이라고 합니다. 보폭이 달라져도 각 자리의 정답은 바로 다음 한 칸입니다.',
    model(i) {
      const start = i + 1,
        end = start + 7,
        overlap = 8 - i;
      return {
        start,
        pass: overlap === 4,
        value: start + '~' + end + '번 · ' + overlap + '칸 겹침',
        why:
          '처음 읽은 ' +
          start +
          '~8번을 다시 읽습니다. 이번에 읽은 마지막 조각은 ‘' +
          story[end - 1] +
          '’이고 정답은 ' +
          (end + 1) +
          '번 ‘' +
          story[end] +
          '’입니다. ' +
          (overlap === 4
            ? '5~8번 ‘. / 작은 / 고양이가 / 빨간’이 겹칩니다. 시작점을 네 칸 옮겨도 5번에서 맞힐 말은 바로 오른쪽 6번 ‘작은’입니다.'
            : '시작점을 한 칸 더 옮기면 겹치는 칸이 하나 줄어듭니다.'),
      };
    },
    build(g) {
      g.feet(105, 22);
      g.box(0, 0, 5, 235, 64, 13, 'ink', 5);
      g.box(0, -11, 18, 231, 14, 59, 'steel', 4);
      for (const x of [-112, 112]) {
        g.box(x, 0, 18, 9, 34, 69, 'blue');
        g.bolt(x, 0, 87);
      }
      story.forEach((s, j) => {
        const x = (j - 6) * 16;
        g.box(x, -1, 31, 15.5, 7, 27, 'chalk');
        g.text(x, 2.6, 45, String(j + 1), j > 8 ? 10 : 12, 'ink');
        g.box(x, -1, 62, 15, 7, 11, j < 8 ? 'blue' : 'steel');
        g.line([x, 2.6, 62], [x, 2.6, 73], 1, 'ink');
      });
      for (const z of [24, 82]) g.rod([-112, 4, z], [112, 4, z], 3, 'gold');
      g.group('window', () => {
        frame(g, -40, 7, 28, 129, 33, 'mint');
        frame(g, 32, 7, 28, 16, 33, 'gold');
        g.box(-40, 5, 59, 14, 8, 23, 'mint');
        g.cyl(-40, 5, 82, 8, 7, 'ink');
        g.cyl(-40, 5, 89, 12, 13, 'red');
        g.bolt(-40, 5, 102);
        for (const x of [-97, 17]) g.box(x, 5, 20, 13, 10, 10, 'steel');
      });
      return (_, m, t) => g.move('window', (t('start') - 1) * 16 + 3);
    },
  },
};
