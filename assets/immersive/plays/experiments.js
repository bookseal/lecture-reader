import { mint, gold, ink, oat, blue, ease } from './objects.js';
import { instrument, equipment } from './physics.js';

// Keep each experiment linked to its original controls and measurements.
const labs = {
  1.6: [
    '상자 속 작은 입자가 어디에 나타나는지 찾고 있어요. 상자 일부를 덮는 센서에 들어오면 불이 켜져요.',
    'box lens meter bulb',
  ],
  1.12: [
    '작은 입자가 지닌 성질 한 가지를 스핀이라고 해요. 같은 방법으로 준비한 입자를 하나씩 꺼내 눈금자를 다른 방향으로 대 봐요.',
    'box compass lens meter',
  ],
  2.3: [
    '두 친구가 서로 다른 자리에서 줄 하나를 잡고 있어요. 줄 위의 구슬은 어느 쪽 말을 더 많이 담았는지 보여 줘요.',
    'person hand ball person',
  ],
  2.4: [
    'AI가 문장 끝에 붙일 글 조각을 고르고 있어요. 후보마다 점수가 달라요. ‘온도’는 그 차이를 얼마나 크게 반영할지 정하는 손잡이예요.',
    'book card wheel pencil',
  ],
  3.3: [
    '내일 발표할 자료가 아직 비어 있어요. 혼자서는 늦을 것 같아서 친구에게 문자를 쓰고 있어요.',
    'clock notebook phone speech',
  ],
  3.4: [
    '친구가 속상한 일을 털어놓았어요. 잠시 말이 끊겼어요. 이제 내가 대답할 차례예요.',
    'person speech heart person',
  ],
  4.1: [
    '동네 사람들이 고장 난 물건을 들고 모이는 날이에요. 처음 오는 사람에게 줄 초대장을 써요.',
    'house box pencil envelope',
  ],
  4.3: [
    '우리 가게에서 처음으로 물건이 팔렸어요. 다음 손님을 맞기 전에 첫 손님이 남긴 이야기를 살펴봐요.',
    'box coin person notebook',
  ],
  5.1: [
    '교실 앞에서 친구에게 방향을 알려 주려 해요. 같은 곳을 가리켜도 손을 바꿔 보면 다르게 느껴져요.',
    'person hand flag hand',
  ],
  5.9: [
    '연습을 마친 뒤 한 번 더 해 보기로 했어요. 익숙한 문제와 낯선 문제를 한 장씩 꺼냈어요.',
    'book pencil card notebook',
  ],
  6.3: [
    '가게 문을 닫고 오늘 들어온 돈을 장부에 적었어요. 그 뒤에 일어난 일은 아직 빈칸이에요.',
    'door coin notebook clock',
  ],
  6.5: [
    '비 오는 길에 우산 없는 친구를 만났어요. 우산을 건네고 집에 돌아온 뒤 그 친구 생각이 났어요.',
    'rain umbrella person house',
  ],
  7.1: [
    '어제 저녁에 쓰던 책상을 아침에 다시 봤어요. 펼친 책과 연필이 그대로 남아 있어요.',
    'clock table book pencil',
  ],
  7.7: [
    '브라질에 가서 공부하고 싶은 학생이 있어요. 짐을 싸기 전에 그곳 생활이 궁금해서 물어보려 해요.',
    'map bag speech notebook',
  ],
  8.3: [
    '고객이 직접 들려준 이야기가 긴 보고서 한 장으로 줄었어요. 처음 들은 말이 어디에 남았는지 찾아봐요.',
    'person speech file pencil',
  ],
  8.5: [
    '점심시간 카페 앞에 긴 줄이 생겼어요. 손님이 들어와서 커피를 받아 갈 때까지 해야 할 일을 살펴봐요.',
    'clock person coin cup',
  ],
  9.5: [
    '이삿짐 상자 열두 개를 새집으로 보내요. 차 한 대에 몇 개씩 실을지는 우리가 정할 수 있어요.',
    'box car box house',
  ],
  9.6: [
    '평일과 주말에 잠자리에 든 시각과 일어난 시각을 적었어요. 두 시각의 한가운데에 별을 그려요.',
    'notebook clock moon clock',
  ],
  10.6: [
    '겨울 바다에 하얀 얼음이 조금씩 퍼지고 있어요. 햇빛이 물과 얼음에 닿으면 일부는 하늘로 돌아가요.',
    'sun boat lens sun',
  ],
  10.13: [
    '한 덩어리였던 땅이 천천히 갈라져요. 땅 양쪽에 깃발을 꽂고 먼 훗날까지 시계를 돌려 봐요.',
    'flag clock map flag',
  ],
  11.2: [
    '물속에서 작은 동물이 꼬리를 흔들어요. 출발한 곳에 표식을 남기고 몸과 꼬리가 지나간 자리를 각각 따라가 봐요.',
    'flag fish clock fish',
  ],
  11.5: [
    '아주 작은 생명의 방을 세포라고 해요. 처음에는 한 방이던 자리가 둘로 나뉘는 모습을 돋보기로 봐요.',
    'lens ball ball lens',
  ],
};
export function experiment(v) {
  const row = labs[v.episode + '.' + v.figure.dataset.chapter];
  if (!row) return;
  return exhibit(row[0], row[1]);
}
export function exhibit(intro, props) {
  const cast = props.split(' ');
  return {
    cast,
    intro,
    draw(k, v, t, sample) {
      const p = t * 3;
      k.box('#142b42', 0, 0.5, -5, 21, 12, 0.3);
      for (const s of [-1, 1]) {
        k.box('#22566b', s * 5.32, 0.17, -2.12, 0.55, 7, 0.52);
        k.box(mint, s * 5.32, 0.12, -1.84, 0.072, 5, 0.045, true);
      }
      v.renderReading(instrument(k), t, sample);
      k.box('#427581', 0, -2.12, 0, 11.4, 0.18, 1.91);
      cast.forEach((item, i) => {
        const x = (i - 1.5) * 2.54,
          lift = ease(1 - Math.abs(p - i));
        const c = p >= i ? mint : blue;
        k.mesh('disk', ink, x, -1.92, 0.47, 0.829, 0.217, 0.71);
        k.mesh('disk', c, x, -1.8, 0.47, 0.754, 0.044, 0.657, true);
        if (lift > 0) k.glow(gold, x, -1.185, -0.46, 2.83, lift * 0.32);
        equipment(k, item, x, -1.376 + lift * 0.209, 0.52, 0.84 + 0.606 * lift, t, (1 - lift) * 0.12);
        if (i < 3) k.rod(oat, x + 0.77, -1.891, 0.45, x + 1.77, -1.891, 0.45, 0.042);
      });
    },
  };
}
