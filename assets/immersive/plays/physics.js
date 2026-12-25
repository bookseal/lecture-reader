import { pairs } from './physicsLeads.js';
import { observations } from './observations.js';
// Each chapter has a starting situation, six pairs of objects, and the
// apparatus of the six companion models. These are authored in atlas order.
// The lower bench models the demonstration. Readings belong to the calibrated
// model above it, which shares the same clock and the same controls.
import { object, ease, clamp, blue, mint, rose, ink, oat, gold, wood, leaf } from './objects.js';
const exhibits = [
  null,
  [
    '마트에서 손수레를 밀고 바닥에 출발선을 그었어요. 지금 위치와 움직이는 방향을 알면 다음 위치를 짚을 수 있어요.',
    'car.clock bicycle.flag boat.bridge hand.box car.bag sun.earth',
    'uniform accelerate opposite tug inertia eclipse',
  ],
  [
    '아주 작은 전자가 어디에 닿았는지 사진처럼 한 점씩 남길 수 있어요. 공을 찍은 연속 사진과 나란히 놓고 차이를 살펴봐요.',
    'ball.camera target.ball table.ball eye.screen ball.ball shoe.table',
    'throw marks release zoom collide balance',
  ],
  [
    '수면에 돌 두 개를 던졌어요. 물결 둘이 같은 곳에 오면 그 자리의 물 높이가 달라져요.',
    'boat.rain headset.speaker clock.speaker ball.rain speaker.person window.sun',
    'add cancel crest buoy delay slit',
  ],
  [
    '금속 안에 있던 작은 전자를 빛으로 꺼내는 실험이에요. 빛의 색과 밝기를 따로 바꿀 수 있어요.',
    'ticket.door card.gift box.hand bag.ladder ball.flag camera.file',
    'threshold flash photon ladder brake marks',
  ],
  [
    '촉촉한 모래 위에 자를 놓았어요. 물결의 두 마루 사이를 잰 길이를 파장이라고 해요. 작은 입자의 파장도 비교할 수 있어요.',
    'hand.flag ruler.shoe person.ball bicycle.clock bridge.sun ball.box',
    'crest slit inertia accelerate spread equal',
  ],
  [
    '비가 내리기 전에 종이를 펼쳤어요. 빗방울이 많이 찍힌 곳을 찾듯이 작은 입자가 자주 발견되는 구역을 찾아봐요.',
    'rain.file bulb.meter rain.cup ball.box hand.flag camera.card',
    'marks square interval bins node phase',
  ],
  [
    '기체가 든 작은 통을 식혀요. 빠르게 움직이던 입자들이 느려지면 입자마다 나타나는 물결의 폭도 달라져요.',
    'rain.file microphone.speaker ball.clock person.house box.ball camera.screen',
    'spread settle thermal crowd inertia zoom',
  ],
  [
    '두 사람이 같은 노래에 맞춰 손뼉을 쳐요. 한 사람이 조금씩 늦어지면 한 번으로 들리던 소리가 갈라져요.',
    'boat.person hand.hand clock.clock person.hand bulb.bulb camera.clock',
    'sync drift beat cancel flash exposure',
  ],
  [
    '줄무늬가 그려진 띠를 둥글게 말아 팔찌를 만들어요. 끝이 만나는 자리에 무늬가 어떻게 이어지는지 살펴봐요.',
    'wheel.card wheel.shoe ball.wheel wheel.coin clock.compass ruler.wheel',
    'loop phase beads radius reverse join',
  ],
  [
    '한 음만 길게 내던 악기에 다른 소리를 더해요. 소리가 유난히 크게 들리는 짧은 구간이 생겨요.',
    'speaker.headset camera.ruler speaker.microphone hand.guitar microphone.person pencil.file',
    'packet zoom beat node drift interval',
  ],
  [
    '같은 빛을 두 갈래로 나눠 보냈다가 다시 한곳에 모아요. 두 길에서 온 물결이 겹치는 자리에 검출기를 뒀어요.',
    'spoon.box speaker.person coin.bag speaker.speaker flag.door ticket.map',
    'split phase bins add slit recombine',
  ],
  [
    '원자에 있는 스핀은 방향을 정해 재는 성질이에요. 같은 준비를 여러 번 해서 두 곳 중 어디에 표시가 쌓이는지 비교해요.',
    'screen.file compass.meter ticket.door ball.ladder meter.ball camera.clock',
    'marks axis bins opposite balance exposure',
  ],
  [
    '선글라스에 쓰는 편광판은 한 방향으로 흔들리는 빛을 통과시켜요. 판에 그은 줄이 그 방향을 알려 줘요.',
    'bridge.pencil window.lens pencil.lens ruler.screen map.flag lens.lens',
    'axis plates project square rotate half',
  ],
  [
    '색종이 위에 도장을 찍고 구멍을 뚫어요. 같은 도구라도 쓰는 순서가 달라지면 남는 모양이 달라져요.',
    'hand.card lens.window ball.box key.door speaker.screen window.ruler',
    'order stop bins axis cancel project',
  ],
  [
    '자판기에 동전을 넣고 버튼을 누르면 음료가 나와요. 작은 컴퓨터도 준비하고 바꾸고 읽는 과정을 나누어 볼 수 있어요.',
    'coin.cup coin.file map.flag speaker.clock card.card book.cup',
    'switch marks split add reverse bins',
  ],
  [
    '두 곳에서 한 쌍의 입자를 하나씩 맡아 방향을 재요. 각자 적어 둔 결과를 나중에 한 줄씩 맞춰 봐요.',
    'hand.box file.pencil speaker.speaker bulb.file microphone.speaker camera.compass',
    'twin bins sync half split axis',
  ],
  [
    '전등마다 1점, 2점, 4점, 8점이라는 이름을 붙였어요. 켜진 자리의 점수를 합치면 숫자를 적을 수 있어요.',
    'coin.coin box.card chair.ticket file.hand bulb.screen egg.box',
    'bits shift width carry switch pair',
  ],
  [
    '두 사람이 각각 깃발을 올리거나 내려요. 올라간 깃발 수를 두 칸짜리 숫자판에 적어 보려 해요.',
    'flag.flag card.file bulb.bulb file.file screen.pencil box.ball',
    'pair carry odd both shift width',
  ],
  [
    '전구와 전지를 잇는 길에 스위치가 있어요. 손잡이를 눌러 전기가 흐를 길이 이어지는지 봐요.',
    'door.door house.bridge hand.cup door.bridge sun.meter bulb.bulb',
    'both either switch order threshold odd',
  ],
  [
    '스위치를 두 개 달고 둘을 모두 눌렀을 때만 꺼지는 전등을 만들었어요. 이런 동작을 NAND라고 불러요.',
    'bulb.meter hand.bulb camera.file umbrella.umbrella puzzle.box screen.bulb',
    'nand invert both either order bits',
  ],
  [
    '작은 양자 정보 한 칸을 큐비트라고 해요. 같은 방법으로 여러 번 읽으면 0과 1이 각각 얼마나 나오는지 알 수 있어요.',
    'speaker.speaker compass.clock guitar.speaker rain.ball camera.box book.guitar',
    'phase sync ladder thermal axis rotate',
  ],
  [
    '자전거를 타고 원을 돌아요. 속력계 숫자가 같아도 핸들을 꺾으면 가는 방향은 계속 바뀌어요.',
    'wheel.person bicycle.hand bag.coin car.flag door.hand wheel.compass',
    'circle radius invert brake lever rotate',
  ],
  [
    '문을 밀어 보니 손을 대는 위치에 따라 열리는 정도가 달라져요. 물체를 돌리는 힘의 효과를 관찰해 봐요.',
    'wheel.hand bulb.hand door.key person.clock book.hand hand.cup',
    'lever switch rotate beat axis reverse',
  ],
  [
    '두 칸짜리 스위치가 있어요. 왼쪽 칸을 보고 오른쪽을 뒤집을지 정해요. 왼쪽 칸은 그대로 둬요.',
    'map.ticket card.card bag.flag bulb.bulb ticket.hand train.train',
    'switch reverse bits odd order pair',
  ],
  [
    '두 줄의 장치에 똑같은 신호를 보내요. 앞쪽 스위치가 다른 두 줄에서 뒤쪽 표시가 어떻게 달라지는지 봐요.',
    'pencil.key train.train key.door book.guitar door.file sun.lens',
    'lever twin switch add marks split',
  ],
  [
    '두 칸을 한 번에 읽고 나온 두 숫자를 한 쌍으로 적어요. 같은 준비를 되풀이해 자주 나오는 짝을 찾아요.',
    'ticket.ticket flag.meter file.pencil button.button box.hand ticket.coin',
    'twin switch marks half reverse bins',
  ],
  [
    '편지를 친구에게만 안전하게 보내고 싶어요. 잠글 때 쓰는 것과 열 때 간직할 것을 나눠서 살펴봐요.',
    'envelope.key card.envelope seal.envelope key.file key.screen key.box',
    'order split pair twin axis stop',
  ],
  null,
  null,
  null,
  [
    '두 스피커에서 나온 소리가 한곳에서 만나요. 각각의 소리를 듣고 두 소리가 겹친 순간도 들어 봐요.',
    'speaker.speaker card.file compass.compass door.ticket flag.file bridge.rain',
    'add order phase bins marks recombine',
  ],
  [
    '배달을 기다리는 집들이 지도 위에 있어요. 한 번씩 들르되 먼저 가는 집을 바꿔 이동한 길을 비교해요.',
    'car.house house.map envelope.house map.bridge ruler.map person.flag',
    'route loop reverse stop interval order',
  ],
  [
    '실험실을 닫기 전에 오늘 써 본 장치들을 다시 펼쳤어요. 처음에 준비한 것과 마지막에 남은 표시를 짝지어 봐요.',
    'camera.lens book.file file.pencil rain.meter ticket.chair cup.bulb',
    'plates order marks add bins switch',
  ],
];
// The two close-ups per chapter change the apparatus, not just its label.
const closeups = [
  null,
  'accelerate eclipse',
  'collide balance',
  'cancel photon',
  'split slit',
  'uniform equal',
  'square interval',
  'thermal settle',
  'beat order',
  'loop packet',
  'crest interval',
  'cancel marks',
  'axis crowd',
  'axis project',
  'both ladder',
  'bins route',
  'buoy twin',
  'phase carry',
  'shift bits',
  'bits lever',
  'invert both',
  'phase sync',
  'circle lever',
  'rotate beat',
  'switch nand',
  'rotate pair',
  'twin reverse',
  null,
  null,
  null,
  null,
  'order bits',
  'route loop',
  'add plates',
];
const tools = [
  ['camera', '첫 장면과 마지막 장면을 사진처럼 나란히 놓아 봐요.'],
  ['pencil', '중간에 멈추고 다음에 무슨 일이 생길지 종이에 그려 봐요.'],
  ['eye', '처음과 끝에서 그대로 남는 것 하나를 찾아봐요.'],
  ['hand', '두 번째 그림을 눌러서 무엇을 바꿨는지 짚어 봐요.'],
  ['lens', '세 번째 장면을 크게 펼쳐서 달라진 곳을 살펴봐요.'],
  ['notebook', '끝까지 본 다음, 처음 생각과 달랐던 점을 하나 적어 봐요.'],
  ['clock', '천천히 뒤로 돌려서 언제 달라지기 시작했는지 찾아봐요.'],
  ['speech', '처음 보는 친구에게 결과를 한마디로 들려줘요.'],
  ['file', '그림 순서대로 벌어진 일을 한 줄씩 적어 봐요.'],
  ['book', '첫 장면으로 돌아가서 마지막 모습을 떠올려 봐요.'],
  ['screen', '결과부터 펼치고 바로 앞 장면의 단서를 찾아봐요.'],
  ['flag', '가장 중요한 변화가 보이는 장면을 골라 봐요.'],
];
export function plan(v) {
  const ch = v.chapter || Number(v.figure.dataset.lab || v.figure.dataset.chart || 13);
  const chapter = exhibits[ch];
  if (!chapter || (!v.el.storyCopy && v.ordinal)) return;
  const [setting, subjects, experiments] = chapter;
  const example = v.el.dataset.kind === 'example';
  const visit = v.el.visit || 0;
  const frame = (v.ordinal - 1) % 3;
  const chart = v.figure.matches('.result-chart');
  const index = v.pair ? +v.pair.dataset.n - 1 : v.ordinal ? frame : chart ? 1 : 0;
  const scene = !v.pair && observations[v.ordinal];
  const toolsForScene = scene && visit ? tools[(visit - 1) % tools.length] : null;
  let intro = v.pair ? pairs[v.ordinal - 1]?.[example ? 0 : 1] : scene?.[1];
  const parts = scene ? scene[0].split('.') : subjects.split(' ')[index].split('.');
  let mode = experiments.split(' ')[index];
  if (scene) {
    if (frame) mode = closeups[ch]?.split(' ')[frame - 1] || mode;
    if (toolsForScene) intro += ' ' + toolsForScene[1];
  } else if (!v.pair) {
    if (chart) intro = setting + ' 바꾼 값과 그때 얻은 결과를 점으로 이었어요.';
    if (v.clip) intro = exhibits[3][0];
    if (v.el.querySelector('#axis')) intro = observations[37][1];
  }
  return { intro: intro || setting, parts, mode, example, ch, index, tool: toolsForScene?.[0], visit };
}
const pi = Math.PI,
  tau = pi * 2,
  sides = [-1, 1];
export function equipment(k, name, x, y, z, d, t, angle = 0) {
  const part = (c, u, v, w, h, r) =>
    k.box(c, x + u * d, y + v * d, z, w * d, h * d, 0.09 * d, false, 0, 0, r || 0);
  switch (name) {
    case 'ladder':
      for (const i of sides) part(wood, 0.24 * i, 0, 0.06, 0.9);
      for (let j = 0; j < 5; j++) part(oat, 0, j * 0.175 - 0.35, 0.5, 0.04);
      break;
    case 'ruler':
      part(oat, 0, 0, 0.98, 0.24);
      for (let j = -5; j <= 5; j++)
        k.box(
          ink,
          x + j * 0.084 * d,
          y + 0.031 * d,
          z + 0.067 * d,
          0.015 * d,
          (j % 5 ? 0.081 : 0.158) * d,
          0.031 * d,
        );
      break;
    case 'button':
    case 'seal':
    case 'egg':
    case 'shoe':
      if (name === 'egg') k.mesh('orb', oat, x, y, z, 0.277 * d, 0.39 * d, 0.283 * d);
      if (name === 'shoe') {
        part(oat, 0, -0.158, 0.79, 0.063);
        part(rose, -0.12, 0.014, 0.54, 0.27);
        part(rose, 0.219, -0.038, 0.31, 0.18);
      }
      if (name === 'button' || name === 'seal') {
        k.mesh('disk', name === 'seal' ? wood : blue, x, y - 0.16 * d, z, 0.31 * d, 0.157 * d, 0.31 * d);
        k.ball(rose, x, y + 0.097 * d, z, 0.21 * d);
      }
      break;
    case 'spoon':
    case 'guitar':
      k.mesh('orb', name === 'spoon' ? oat : gold, x - 0.218 * d, y, z, 0.21 * d, 0.16 * d, 0.069 * d);
      part(wood, 0.145, 0, 0.53, 0.062);
      if (name === 'guitar') {
        k.ball(ink, x - 0.174 * d, y, z + 0.057 * d, 0.066 * d);
        part(gold, 0.404, 0, 0.115, 0.144);
      }
      break;
    case 'earth':
    case 'sun':
      k.ball(name === 'earth' ? blue : gold, x, y, z, d * 0.327, name === 'sun');
      if (name === 'sun') k.glow(gold, x, y, z + 0.1, 1.36 * d, 0.66);
      else
        for (let j = 0; j < 9; j++) {
          const b = j * 3 + t * tau;
          k.ball(
            leaf,
            x + 0.244 * d * Math.cos(b),
            y + 0.133 * d * Math.sin(j * 2.31),
            z + 0.244 * d * Math.sin(b),
            d * (0.075 + 0.04 * (j % 2)),
          );
        }
      break;
    case 'meter':
    case 'target':
    case 'lens':
      for (let i = 0; i < (name === 'target' ? 3 : 1); i++)
        k.ring(i % 2 ? rose : oat, x, y, z, d * (0.398 - 0.12 * i), true, 0, name === 'lens' ? 0.66 : 0);
      if (name === 'meter')
        k.rod(rose, x, y, z, x - 0.34 * d * Math.cos(t * pi), y + 0.34 * d * Math.sin(t * pi), z, 0.031 * d);
      if (name === 'lens')
        for (let j = -2; j <= 2; j++) {
          const h = d * 0.105 * j;
          k.rod(mint, x + h, y - 0.31 * d, z, x + h, y + 0.31 * d, z, 0.013 * d, true);
        }
      break;
    default:
      object(k, name, x, y, z, d, t, angle);
  }
}
// Move the original, exact readout to the back of the bench. All primitives,
// including text, arrowheads and discontinuous graphs share one transform.
export function instrument(k) {
  const s = 0.76,
    X = (x) => s * x,
    Y = (y) => s * y + 0.72,
    Z = (z) => s * z - 1.15;
  return {
    mesh: (m, c, x, y, z, w, h, d, ...rot) => k.mesh(m, c, X(x), Y(y), Z(z), s * w, s * h, s * d, ...rot),
    box: (c, x, y, z, w, h, d, ...rot) => k.box(c, X(x), Y(y), Z(z), s * w, s * h, s * d, ...rot),
    rod: (c, x, y, z, a, b, h, r = 0.02, ...etc) =>
      k.rod(c, X(x), Y(y), Z(z), X(a), Y(b), Z(h), r * s, ...etc),
    ball: (c, x, y, z, r, l) => k.ball(c, X(x), Y(y), Z(z), r * s, l),
    ring: (c, x, y, z, r, ...rot) => k.ring(c, X(x), Y(y), Z(z), r * s, ...rot),
    text: (str, x, y, z, size = 0.33, c, limit = 9) =>
      k.text(str, X(x), Y(y), Z(z), size * 0.89, c, limit * s),
    surface: (points, z, h, c) =>
      k.surface(
        points.map(([x, y]) => [X(x), Y(y)]),
        Z(z),
        s * h,
        c,
      ),
    glow: (c, x, y, z, w, l) => k.glow(c, X(x), Y(y), Z(z), s * w, l),
  };
}
function ripple(k, mode, t, index, y) {
  const n = (index % 3) + 2;
  const value = (p, row) => {
    const phase = p * n * tau - t * tau;
    const offset =
      mode === 'cancel'
        ? pi
        : mode === 'drift' || mode === 'phase'
          ? t * tau
          : mode === 'beat'
            ? p * 4
            : mode === 'delay'
              ? pi / 2
              : 0;
    const A = Math.sin(phase),
      B = Math.sin(phase + offset);
    if (mode === 'packet') return A * Math.exp(-46 * (p - 0.26 - 0.5 * t) ** 2);
    if (mode === 'square') return A * A;
    if (mode === 'node') return Math.sin(n * pi * p) * Math.cos(t * tau);
    if (mode === 'buoy') return A;
    return row ? B : A;
  };
  for (let lane = 0; lane < 2; lane++) {
    let last;
    for (let i = 0; i <= 60; i++) {
      const p = i / 60,
        x = 5.84 * p - 2.92,
        h = y + 0.33 * value(p, lane),
        z = 0.27 + lane * 0.45;
      if (last) k.rod(lane ? mint : gold, ...last, x, h, z, 0.028, true);
      if (i % 4 === 0) k.ball(lane ? mint : gold, x, h, z, 0.047);
      last = [x, h, z];
    }
  }
  if (['add', 'cancel', 'beat', 'sync', 'phase', 'drift'].includes(mode)) {
    for (let j = 0; j < 16; j++) {
      const sum = (value(j / 15, 0) + value(j / 15, 1)) * 0.23;
      k.rod(oat, (j - 7.5) * 0.38, y, 1.081, (j - 7.5) * 0.38, y + sum, 1.081, 0.039, true);
    }
  }
}
function apparatus(k, mode, t, j, y) {
  const rail = (from, to, dy = 0) => k.rod('#678296', from, y + dy, 0.26, to, y + dy, 0.26, 0.043);
  const dot = (x, dy, c = mint, r = 0.145, z = 0.45) => k.ball(c, x, y + dy, z, r);
  const bar = (x, dy, w, h, c, rz = 0) => k.box(c, x, y + dy, 0.29, w, h, 0.21, false, 0, 0, rz);
  const wheel = (x, r, angle, c = gold) => {
    k.ring(c, x, y, 0.38, r, true);
    for (let i = 0; i < 6; i++) {
      const b = angle + (i * pi) / 3;
      k.rod(oat, x, y, 0.34, x + r * Math.cos(b), y + r * Math.sin(b), 0.35, 0.026);
    }
    dot(x + r * Math.cos(angle), r * Math.sin(angle), rose, 0.091);
  };
  switch (mode) {
    case 'accelerate':
    case 'inertia':
    case 'brake':
    case 'uniform':
    case 'equal':
    case 'opposite':
    case 'release':
    case 'throw':
    case 'collide':
    case 'tug': {
      for (let i = 0; i < 13; i++) bar((i - 6) * 0.48, -0.44, 0.024, i % 3 ? 0.1 : 0.23, oat);
      rail(-3, 3, -0.367);
      if (mode === 'collide') {
        dot(-0.2 - 2.35 * Math.max(0, 1 - 2 * t), -0.15, gold, 0.207);
        dot(0.2 + 2.35 * Math.max(0, 2 * t - 1), -0.15, mint, 0.207);
      } else if (mode === 'throw' || mode === 'release') {
        const loc = (a) => -0.239 + (mode === 'throw' ? 3.39 * a * (1 - a) : 0.753 * (1 - a * a));
        for (let i = 0; i <= 10 * t; i++) dot(-2.76 + 0.552 * i, loc(i / 10), oat, 0.043);
        dot(-2.76 + 5.52 * t, loc(t), gold, 0.152);
      } else if (mode === 'tug') {
        const x = t - 0.5;
        rail(x - 2.11, x + 1.25);
        bar(x, 0, 0.63, 0.525, wood);
        dot(x - 2.11, 0, blue);
        dot(x + 1.25, 0, rose);
      } else {
        const pos = mode === 'brake' ? t * (2 - t) : mode === 'accelerate' || mode === 'inertia' ? t * t : t;
        const x = -2.55 + pos * 5.1;
        if (mode === 'uniform') {
          const a = -2.55 + pos * 2.55;
          bar(a, 0.421, 0.68, 0.192, rose);
          for (const s of sides) dot(a + s * 0.191, 0.29, ink, 0.084);
        }
        bar(x, 0.023, 0.86, 0.236, mint);
        for (const s of sides) wheel(x + 0.27 * s, 0.128, -pos * 9);
        if (mode === 'opposite' || mode === 'inertia' || mode === 'equal')
          dot(mode === 'opposite' ? -x : mode === 'equal' ? x : -2.55 + pos * 2.55, 0.45, gold, 0.161);
      }
      break;
    }
    case 'eclipse':
      equipment(k, 'sun', -2.1, y, 0.3, 1.29, t);
      equipment(k, 'earth', 1.65, y, 0.3, 1, t);
      dot(1.65 + 0.86 * Math.cos(t * pi), 0.531 * Math.sin(t * pi), oat, 0.127);
      break;
    case 'balance':
    case 'lever': {
      const b = mode === 'lever' ? 0.34 * Math.sin(pi * t) : 0.24 * (1 - t);
      k.mesh('cone', wood, 0, y - 0.264, 0.26, 0.31, 0.528, 0.29);
      bar(0, 0, 3.97, 0.107, gold, b);
      for (const s of sides)
        dot(1.74 * s * Math.cos(b), 1.74 * s * Math.sin(b) + 0.236, s < 0 ? blue : rose, 0.19);
      break;
    }
    case 'loop':
    case 'circle':
    case 'axis':
    case 'project':
    case 'rotate':
    case 'radius':
    case 'beads':
    case 'join':
    case 'reverse':
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.96,
          angle = (mode === 'reverse' ? -1 : 1) * tau * t * (1 + (i * (j + 1)) / 6);
        const r = mode === 'radius' ? 0.306 + 0.126 * i : 0.49;
        if (mode === 'beads' || mode === 'loop') {
          for (let m = 0; m <= 8 + i; m++) {
            const b = (m * tau) / (9 + i) + angle;
            dot(x + r * Math.cos(b), r * Math.sin(b), m ? mint : rose, 0.078);
          }
        } else if (['axis', 'rotate', 'project'].includes(mode)) {
          k.ring(blue, x, y, 0.26, r);
          k.rod(gold, x, y, 0.29, x + r * Math.cos(angle), y + r * Math.sin(angle), 0.29, 0.048, true);
          if (mode === 'project') dot(x + r * Math.cos(angle), 0, mint, 0.079);
        } else wheel(x, r, angle, i % 2 ? mint : gold);
      }
      break;
    case 'split':
    case 'recombine':
    case 'slit':
    case 'threshold':
    case 'photon':
    case 'flash':
    case 'exposure':
    case 'plates':
    case 'stop':
    case 'half':
    case 'spread':
      for (const s of sides) bar(0, s * 0.408, 0.103, 0.32, ink);
      for (let lane = -2; lane <= 2; lane++) {
        const x = -2.72 + 5.44 * t,
          h = mode === 'recombine' ? Math.sin(pi * t) : mode === 'stop' ? 0 : Math.max(0, x / 2.72);
        if (mode === 'stop' && x > 0) continue;
        const dy = 0.23 * h * lane;
        if (mode === 'slit' || mode === 'spread' || mode === 'recombine' || mode === 'split') {
          k.rod(mint, 0, y, 0.31, 2.72, y + 0.23 * lane, 0.34, 0.012, true);
          dot(x, dy, gold, 0.071);
        } else if (lane === 0) {
          k.rod(gold, -2.72, y, 0.3, mode === 'stop' ? Math.min(0, x) : x, y, 0.3, 0.042, true);
          k.glow(gold, x, y, 0.39, 0.84, 0.76);
          dot(x, 0, oat, 0.115);
          if (mode === 'plates' || mode === 'half')
            for (const n of [-1, 0, 1]) equipment(k, 'lens', 1.43 * n, y, 0.35, 1.24, t);
        }
      }
      break;
    case 'thermal':
    case 'crowd':
    case 'settle':
    case 'zoom':
    case 'marks':
    case 'bins':
    case 'interval':
      for (let i = 0; i < 26; i++) {
        const p = ((i * 17) % 29) / 29;
        if (['bins', 'marks', 'interval'].includes(mode)) {
          if (i > 25 * t) continue;
          const cell = i % 7;
          dot((cell - 3) * 0.653, 0.228 * Math.floor(i / 7) - 0.352, cell === j ? rose : mint, 0.086);
        } else {
          const spread = mode === 'settle' ? 1 - 0.772 * t : 1;
          dot(
            2.62 * spread * Math.sin(4 * i + p * t * 5),
            0.413 * spread * Math.cos(i * 7 + t * (1 + p) * tau),
            i % 2 ? gold : blue,
            0.072 + 0.019 * (i % 3),
            0.33 + p * 0.64,
          );
        }
      }
      break;
    case 'route': {
      const nodes = [
        [-2.54, -0.23],
        [-1.02, 0.447],
        [1.22, -0.33],
        [2.62, 0.303],
      ];
      nodes.forEach(([x, h], i) => {
        dot(x, h, i ? mint : gold, 0.132);
        if (i === 3) return;
        const [X, H] = nodes[i + 1],
          f = clamp(3 * t - i);
        k.rod(oat, x, y + h, 0.43, x + (X - x) * f, y + h + (H - h) * f, 0.43, 0.025, true);
      });
      break;
    }
    case 'switch':
    case 'order':
    case 'invert':
    case 'nand':
    case 'both':
    case 'odd':
    case 'either':
    case 'bits':
    case 'width':
    case 'carry':
    case 'pair':
    case 'shift':
    case 'twin':
    case 'ladder': {
      const count = ['bits', 'width', 'shift', 'carry'].includes(mode) ? 4 : 2;
      const n = Math.round(t * ((1 << count) - 1));
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 1.054 - 0.86,
          up = !!(n & (1 << (count - i - 1)));
        bar(x, 0, 0.702, 1.009, ink);
        k.box(up ? mint : rose, x, y + (up ? 0.208 : -0.208), 0.473, 0.54, 0.316, 0.131, true);
      }
      const lamp = { nand: n !== 3, both: n === 3, odd: n === 1 || n === 2, either: n > 0, invert: !(n & 1) }[
        mode
      ];
      if (lamp != null) {
        dot(1.7, 0, lamp ? gold : ink, 0.345);
        if (lamp) k.glow(gold, 1.7, y, 0.73, 1.71, 0.65);
      } else {
        for (let i = 0; i < count; i++) dot(1.24 + i * 0.44, 0, n & (1 << i) ? gold : ink, 0.14);
      }
      break;
    }
    default:
      ripple(k, mode, t, j, y);
  }
}

export function labWorld(model) {
  const { intro, parts, mode, index } = model;
  return {
    intro,
    draw(k, v, t, sample) {
      const y = -1.366;
      const trim = model.example ? gold : mint;
      k.box('#11263b', 0, 0, -4.6, 22, 13, 0.34);
      for (const s of sides) {
        k.box('#264258', s * 5.44, 0, -2, 0.7, 9, 0.625);
        for (let i = 0; i < 7; i++)
          k.box(i <= 6 * t ? trim : ink, s * 5.44, i * 0.58 - 1.2, -1.66, 0.362, 0.18, 0.08, true);
      }
      v.renderReading(instrument(k), t, sample);
      k.box('#3d5769', 0, -2.093, 0.062, 10.8, 0.193, 1.97);
      k.box(ink, 0, y, -0.25, 6.44, 1.322, 0.26);
      const lift = ease(t);
      for (const s of sides) {
        const x = s * 4.069;
        const amount = s < 0 ? 1 - lift : lift;
        k.mesh('disk', ink, x, -1.966, 0.38, 0.86, 0.21, 0.86);
        k.mesh('disk', trim, x, -1.875, 0.38, 0.79, 0.052, 0.79, true);
        equipment(
          k,
          parts[s < 0 ? 0 : 1],
          x,
          y + 0.219 * amount,
          0.5,
          1.107 + 0.556 * amount,
          t,
          0.085 * s * Math.sin(pi * t),
        );
      }
      if (model.tool) {
        // A return to a previous experiment is a new observation assignment.
        const x = 3.76 * t - 1.88;
        for (let j = 0; j < 4; j++) {
          const active = Math.round(t * 3) === j;
          k.box(active ? gold : '#375c70', (j - 1.5) * 1.26, y - 0.464, 0.43, 1.1, 0.074, 0.18, true);
        }
        equipment(k, model.tool, x, y + 0.132, 0.67, 1.1, t, -0.26 * Math.sin(t * pi));
      } else if (v.launch || v.detector || v.wave) {
        apparatus(k, v.launch ? 'throw' : v.detector ? 'marks' : 'add', t, index, y);
      } else apparatus(k, mode, t, index, y);
    },
  };
}
