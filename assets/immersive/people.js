// Each choice re-stages an example from the reading. The same object or event
// stays put while the reader changes the wording, evidence, or action.
import { prop } from './props.js';

const mint = '#78ffe0',
  gold = '#ffc35e',
  blue = '#64bfff',
  paper = '#fff1ce',
  coral = '#ff8973',
  navy = '#223e59';
const part = (u, from, to) => {
  const t = Math.max(0, Math.min(1, (u - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
function table(k) {
  k.box('#975534', 0, -1.12, 0, 9.3, 0.27, 2.6);
  k.box(gold, 0, -1.13, 1.31, 9, 0.035, 0.04, true);
  for (const side of [-4, 4]) for (const z of [-0.9, 0.9]) k.box(navy, side, -1.72, z, 0.24, 1.03, 0.24);
}

const flyer = {
  question:
    '강연회에 오실 브라운 선생님은 사람들의 경험을 듣고 연구해요. 그 이야기를 무대에서 들려주기도 해요. 강연 전단에 적을 소개말을 골라 보세요. 선생님이 하는 일 중 무엇이 눈에 들어오나요?',
  choices: [
    {
      label: '연구자',
      result:
        '기록을 모으는 모습이 보이죠. 그런데 그 기록은 어디서 왔을까요? 브라운은 사람을 만나 이야기를 들었어요.',
    },
    {
      label: '이야기꾼',
      result:
        '마이크 앞에서 이야기를 들려주는 모습이 떠올라요. 남의 이야기를 듣고 기록해 온 시간은 잘 드러나지 않죠.',
    },
    {
      label: '두 이름 함께',
      result:
        '브라운은 연구자로서 사람들의 이야기를 듣고 기록했어요. 무대에서는 이야기꾼이 되어 그 안에서 발견한 걸 들려주죠.',
    },
  ],
  draw(k, i, u) {
    table(k);
    const t = part(u, 0, 0.7),
      both = i === 2;
    const x = both ? -2.55 : 0,
      b = both ? 2.55 : 0;
    k.text(['연구자', '이야기꾼', '연구자이자 이야기꾼'][i], 0, 1.85, 0, 0.64, paper);
    if (i !== 0) {
      k.mesh('disk', navy, x, -0.91, 0, 0.65, 0.14, 0.65);
      k.rod(gold, x, -0.91, 0, x, 0.2, 0, 0.08);
      k.mesh('orb', navy, x, 0.37, 0, 0.54, 0.77, 0.54);
      for (let j = -3; j <= 3; j++)
        k.ring(
          j % 2 ? mint : gold,
          x,
          0.37 + j * 0.16,
          0,
          0.55 * Math.sqrt(1 - ((j * 0.16) / 0.77) ** 2),
          true,
          Math.PI / 2,
        );
      for (let j = 0; j < 11; j++) {
        const h = 0.09 + 0.74 * Math.abs(Math.sin(j * 1.2 + u * 7));
        k.box(mint, x - 1.85 + j * 0.105, 0.2, 0, 0.06, h, 0.08, true);
      }
    }
    if (i !== 1)
      for (let j = 0; j < 4; j++)
        prop(k, 'file', b, -0.19 + j * 0.16 + 2 * (1 - t), 0.2 * j, 2.63, (j - 3) * -0.059);
    if (both) {
      for (let j = 0; j < 6; j++) {
        const p = part(u, 0.05 * j, 0.72 + 0.05 * j),
          a = x + (b - x) * p;
        k.ball(mint, a, 0.23 + 0.68 * Math.sin(Math.PI * p), 0.86, 0.085, true);
        k.glow(mint, a, 0.23 + 0.68 * Math.sin(Math.PI * p), 0.86, 0.6);
      }
    }
    k.text(['인터뷰 기록', '이야기를 들려줘요', '이야기가 기록으로'][i], 0, -1.63, 0.5, 0.5, mint);
  },
};

const pitch = {
  question:
    '친구와 처음 컴퓨터를 쓰는 사람을 위한 가게를 열었어요. 손님에게 우리 컴퓨터가 쓰기 쉽다는 걸 알리고 싶어요. 말을 꺼내는 순서를 바꿔 같은 장점이 어떻게 들리는지 비교해 보세요.',
  choices: [
    {
      label: '컴퓨터를 만들어요',
      result: '“쉽게 써요”가 제품의 장점으로 들려요. 다른 회사 제품은 얼마나 편한지 비교하고 싶어질 수 있죠.',
    },
    {
      label: '처음 쓰는 사람을 돕고 싶어요',
      result:
        '처음 쓰는 사람도 해 볼 수 있게 하자는 목표가 앞에 왔어요. “쉽게 써요”가 그 목표를 이룰 방법으로 들리죠. 똑같은 컴퓨터인데 기억에 남는 게 달라졌나요?',
    },
  ],
  draw(k, i, u) {
    const t = part(u, 0, 0.68);
    const x = (i ? 3.18 : -3.18) * t;
    table(k);
    prop(k, 'monitor', x, 0.18, 0, 2.7, 0);
    k.text('컴퓨터', x, 0.28, 0.61, 0.52, paper);
    const other = -x;
    if (t > 0.76) {
      if (i) prop(k, 'person', other, 0, 0, 2.4, 0);
      else {
        k.mesh('disk', gold, other, 0.03, 0, 0.88, 0.24, 0.88, false, Math.PI / 2);
        k.ring(paper, other, 0.03, 0.14, 0.72, true);
        k.text('₩', other, 0.03, 0.17, 0.68, gold);
      }
      for (const a of [-1.57, 1.57]) {
        k.rod(mint, a - 0.32, 0.08, 0.48, a + 0.33, 0.08, 0.48, 0.045, true);
        k.rod(mint, a + 0.08, 0.08, 0.48, a + 0.42, 0.08, 0.48, 0.14, true, true);
      }
      k.text('쉽게 써요', 0, 0.11, 0.56, 0.49, mint, 2.05);
    }
    k.text(i ? '처음 쓰는 분을 위해' : '컴퓨터를 만들어요', -3.1, 1.64, 0, 0.52, gold, 3.42);
    if (t > 0.8) k.text(i ? '그래서 만들었어요' : '사실래요?', 3.1, 1.64, 0, 0.52, paper, 3.42);
  },
};

const evidence = {
  question:
    '실험실에서 한 사람이 그림을 보고 웃었어요. 실험자는 그 모습을 봤고, 웃은 사람은 왜 웃었는지 말해 줬어요. 두 사람이 각각 무엇을 보고 무슨 생각을 했는지 차례로 살펴보세요.',
  choices: [
    {
      label: '실험자가 본 순서',
      result:
        '그림을 보여 준 뒤에 웃었어요. 이 순서를 본 실험자는 그림 때문일 거라고 짐작해요. 순서만으로 원인까지 확정할 수 있을까요?',
    },
    {
      label: '웃은 사람이 한 말',
      result:
        '방금 한쪽 시야에 비친 그림을 말로 설명하기 어려웠어요. 왜 웃었냐고 묻자 눈앞의 넥타이를 떠올렸죠. 이 대답만으로 웃은 이유를 알 수 있을까요?',
    },
  ],
  draw(k, i, u) {
    const t = part(u, 0.32, 0.85),
      x = i ? -2.48 : 2.48,
      other = -x,
      h = i ? 1 : t;
    k.ball(gold, x, 0, 0, 1.13);
    for (const s of [-1, 1]) k.ball(navy, x + s * 0.37, 0.24, 1.05, 0.09);
    const smile = (a) => -0.23 - 0.36 * h * Math.cos((a * Math.PI) / 2);
    for (let j = -8; j < 8; j++)
      k.rod(navy, x + j * 0.066, smile(j / 8), 1.12, x + (j + 1) * 0.066, smile((j + 1) / 8), 1.12, 0.045);
    if (i) {
      const y = 1.9 * (1 - t);
      k.box(coral, other, y + 0.64, 0, 0.57, 0.57, 0.26, false, 0, 0, Math.PI / 4);
      k.surface(
        [
          [other - 0.15, y + 0.4],
          [other + 0.15, y + 0.4],
          [other + 0.44, y - 0.84],
          [other, y - 1.24],
          [other - 0.44, y - 0.84],
        ],
        0.12,
        0.22,
        coral,
      );
    } else {
      k.box(paper, other, 0, 0, 2.9, 2, 0.18);
      k.box(navy, other, 0, 0.12, 2.66, 1.77, 0.12);
      k.ball(gold, other + 0.66, 0.4, 0.24, 0.3, true);
      for (let j = 0; j < 2; j++)
        k.mesh('cone', j ? mint : blue, other - 0.42 + j * 0.87, -0.17, 0.25, 0.78, 1.28 - j * 0.52, 0.24);
    }
    k.text(i ? '웃었어요' : '그림을 보여 줬어요', -2.48, 1.66, 0, 0.53, paper, 4.3);
    if (t > 0.4) k.text(i ? '넥타이 때문이에요' : '웃었어요', 2.48, 1.66, 0, 0.53, gold, 4.3);
    k.text(i ? '본인의 설명' : '실험자가 본 일', 0, -1.78, 0, 0.5, mint);
  },
};

const palace = {
  question:
    '궁전에서만 지낸 왕자는 늙은 사람을 본 적이 없어요. 마침 문밖으로 지팡이를 짚은 어르신이 지나가요. 문을 닫았다가 열고, 왕자에게 보인 모습과 밖에서 실제로 일어난 일을 비교해 보세요.',
  choices: [
    {
      label: '문 닫기',
      result:
        '문이 가려서 왕자 눈에는 어르신이 안 보여요. 문밖에 있는 분에게도 달라진 게 있을까요? 문을 열어 확인해 보세요.',
    },
    {
      label: '문 열기',
      result:
        '아까 그분이 그대로 계세요. 문을 닫으면 왕자가 늙음을 처음 보는 시점은 늦출 수 있어도 사람이 나이 드는 일은 계속돼요.',
    },
  ],
  draw(k, i, u) {
    const t = part(u, 0.06, 0.9),
      gap = 1.66 + 2.96 * (i ? t : 1 - t);
    k.box('#204c5d', 0, -0.06, -1.54, 9.25, 4.32, 0.34);
    prop(k, 'person', 0, -0.37, -0.52, 3.68, 0.13);
    k.rod(gold, 0.91, -1.92, 0, 0.91, -0.37, 0, 0.068);
    k.rod(gold, 0.73, -0.37, 0, 1.1, -0.37, 0, 0.085);
    k.mesh('orb', paper, -0.15, 1.05, -0.5, 0.46, 0.17, 0.44);
    for (const s of [-1, 1]) {
      const x = s * gap;
      k.box('#8a3426', x, -0.12, 0.4, 3.32, 4.13, 0.32);
      for (let j = 0; j < 4; j++)
        k.box('#ad4a30', x + (0.4 + j * 0.81 - 1.62), -0.12, 0.61, 0.76, 3.85, 0.15);
      for (const y of [-1.72, 1.46]) k.box(gold, x, y, 0.73, 3.3, 0.11, 0.18);
      k.ring(gold, x - s * 1.2, -0.14, 0.82, 0.24, true);
    }
    k.box(gold, 0, 2, 0.36, 9.64, 0.21, 0.75);
    if (t > 0.83) k.text(i ? '문밖에 그대로 계세요' : '왕자 눈에는 안 보여요', 0, -1.72, 0.93, 0.52, paper);
  },
};

const novelist = {
  question:
    '소설가가 꿈인 친구가 방과 후에 책상 앞에 앉았어요. 아직 자기 이야기를 한 줄도 써 본 적이 없대요. 오늘 할 일을 하나 골라 저녁에 책상 위에 무엇이 남는지 보세요.',
  choices: [
    {
      label: '읽을 책 세 권 고르기',
      result:
        '책 세 권이 남았어요. 이 중 한 권을 펼쳐 마음에 드는 첫 문장을 찾아보면 다음에 할 일도 생기겠죠.',
    },
    {
      label: '첫 문장 써 보기',
      result:
        '“그날 문이 열렸다.” 짧아도 학생이 쓴 문장이 생겼어요. 이제 누가 들어왔는지 한 줄 더 써 볼 수 있겠죠.',
    },
  ],
  draw(k, i, u) {
    table(k);
    const t = part(u, 0.08, 0.86);
    if (!i) {
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 2.62,
          y = 0.19 + 3.65 * (1 - part(u, j * 0.2, j * 0.2 + 0.58)),
          color = [mint, gold, coral][j];
        k.box(color, x, y, 0, 1.98, 2.25, 0.58);
        k.box(paper, x, y + 0.014, 0.31, 1.85, 2.1, 0.14);
        k.box(color, x, y, 0.44, 1.98, 2.25, 0.12);
        k.text('소설 ' + (j + 1), x, y, 0.55, 0.53, paper);
      }
    } else {
      k.box(paper, 0, 0.26, 0, 6.7, 2.36, 0.23);
      for (let j = 0; j < 4; j++) k.box(blue, 0, 0.64 - j * 0.4, 0.14, 5.86, 0.028, 0.036);
      const x = -2.45 + 4.9 * t;
      k.rod(gold, x, 0.4, 0.4, x + 1.15, 1.83, 0.78, 0.123);
      k.rod(navy, x, 0.39, 0.38, x - 0.18, 0.17, 0.31, 0.115, false, true);
      k.text('그날 문이 열렸다.'.slice(0, Math.floor(t * 10)), (x - 2.45) / 2, 0.23, 0.27, 0.61, mint);
    }
    k.text(i ? '내가 쓴 한 줄' : '내가 고른 세 권', 0, -1.67, 0.4, 0.53, mint);
  },
};

const dinner = {
  question:
    '식당에서 손님이 주문한 요리가 막 나왔어요. 요리사에겐 오늘 이 재료를 고른 특별한 이유가 있어요. 접시를 누가 가져갈지 정해 보고, 손님이 음식과 함께 어떤 이야기를 듣게 되는지 살펴보세요.',
  choices: [
    {
      label: '로봇으로 배달하기',
      result:
        '음식이 손님 앞에 도착했어요. 이 식당에서 접시를 정확히 옮기는 게 목표라면 로봇이 그 일을 해냈네요.',
    },
    {
      label: '요리사가 직접 설명하기',
      result:
        '손님은 요리사가 왜 이 재료를 골랐는지도 들었어요. 같은 접시라도 설명을 들으면 만든 사람의 수고가 보일 수 있어요.',
    },
  ],
  draw(k, i, u) {
    const t = part(u, 0, 0.75),
      x = -3.32 + 5.55 * t,
      y = 0.08 - 0.72 * part(u, 0.61, 0.83);
    k.box('#9c5339', 2.25, -0.86, 0, 3.72, 0.25, 2.3);
    k.rod(navy, 2.25, -2.2, 0, 2.25, -0.95, 0, 0.23);
    prop(k, 'person', 3.68, -0.52, -0.86, 3.4, 0);
    const server = x - 1.12 - 0.68 * part(u, 0.43, 0.84);
    if (i) {
      prop(k, 'person', server, -0.5, -0.32, 3.6, 0);
      k.box(paper, server, 0.99, -0.32, 1.04, 0.44, 0.72);
      for (let j = -1; j <= 1; j++) k.ball(paper, server + j * 0.32, 1.24, -0.32, 0.32);
      k.rod(blue, server + 0.51, -0.4, 0.06, x - 0.45, y - 0.06, 0.25, 0.133);
    } else {
      k.box(navy, server, -1.2, 0, 1.29, 1.66, 1.14);
      k.box(blue, server, -0.17, 0, 1.5, 0.82, 1.21);
      k.box(navy, server, -0.13, 0.63, 1.22, 0.52, 0.04);
      for (const s of [-1, 1]) {
        k.ball(mint, server + s * 0.29, -0.12, 0.67, 0.1, true);
        k.ball(navy, server + s * 0.47, -2, 0.29, 0.24);
      }
      k.rod(blue, server + 0.4, -0.7, 0, x - 0.3, y - 0.09, 0.25, 0.11);
    }
    k.mesh('disk', paper, x, y, 0.58, 0.84, 0.12, 0.84);
    for (let j = -1; j < 2; j++) k.ball(j === 0 ? coral : mint, x + j * 0.4, y + 0.2, 0.53, 0.24);
    if (u > 0.8)
      k.text(
        i ? '오늘 아침 딴 토마토예요. 향이 좋거든요.' : '주문하신 음식이 도착했습니다.',
        0,
        1.93,
        0.24,
        0.51,
        gold,
        9.1,
      );
  },
};

const scenes = { 3: flyer, 4: pitch, 5: evidence, 6: palace, 7: novelist, 8: dinner };
export function people(v) {
  return scenes[v.episode];
}
