import { models } from './models.js?v=cast2';

const byId = id => document.getElementById(id);
const station = document.body.dataset.station;
const model = models[station];
// Each line describes the same condition as the drawing and the 3D scene.
const pages = {
  weights: [
    '지원자 셋의 기본 점수부터 봐요. 4점인 ‘가’도 아직 5점 선에 못 미쳐요.',
    '경험 점수의 절반을 보태도 아직 다들 선 아래예요.',
    '경험 점수를 다 보태자 두 사람이 통과했어요!',
    '점수가 더 올랐는데 통과한 사람은 여전히 두 명이네요.',
    '경험을 두 배로 쳐 주니 세 명이 통과했어요. 달라진 건 점수를 매기는 규칙이에요.',
  ],
  bpe: [
    '낱말 세 개가 low로 시작해요. 낱말을 쓴 횟수까지 세면 l과 o가 여섯 번 만나요.',
    'l과 o를 붙여 lo를 만들었어요. 그 옆에 혼자 남은 w가 보여요.',
    'lo 옆에는 늘 w가 있네요. 세 줄 모두 low가 됐어요.',
    '다음 e는 두 줄에만 있어요. 첫 줄은 low, 나머지는 lowe에서 갈라져요.',
  ],
  positions: [
    '‘비 뒤 비 끝’에 비가 두 번 와요. 첫 비의 숫자 [2, 1]을 기억해요.',
    '‘뒤’가 둘째 자리를 차지했어요. 다음 글자는 또 ‘비’예요.',
    '이번 비는 [2, 3]이에요. 글자가 같은데 숫자가 다르네요!',
    '‘끝’까지 읽었어요. 두 비에 서로 다른 자리 정보를 더해서 둘을 구별할 수 있어요.',
  ],
  attention: [
    '첫 번째 원액 2를 가장 큰 비율로 섞어요. 세 원액을 섞은 값은 2.88이에요.',
    '조건을 바꾸니 2와 5의 몫이 같아졌어요. 섞은 값은 4.59예요.',
    '이번에는 9의 몫이 커져서 6을 넘었어요.',
    '마지막엔 7.26이 나왔어요. 재료는 같아도 질문에 따라 섞는 비율이 달라져요.',
  ],
  causal: [
    '첫 낱말 ‘오늘’만 읽었어요. 아직 나머지 세 칸은 가려져 있어요.',
    '‘나는’까지 읽었어요. 두 칸이 절반씩 나눠 가져요.',
    '‘책을’이 보이네요. 이제 세 칸이 나눠 갖고 마지막 칸은 가려져 있어요.',
    '‘읽는다’까지 왔어요. 한 칸씩 읽을 때마다 그 자리까지만 열렸죠.',
  ],
  'layer-norm': [
    '두 줄 다 가운데 수가 양끝의 딱 중간이에요. 눈금을 맞추니 두 줄의 밝은 점이 나란해요.',
    'B에만 4씩 더했어요. 평균도 4만큼 커져서 차이는 같아요.',
    '처음 B를 두 배로 키워도 간격이 함께 늘어 점은 그대로예요.',
    'B의 첫 수만 바꾸니 B의 점만 옮겨 갔어요. 각 줄 안에서 따로 계산하거든요.',
  ],
  loss: [
    '정답에 95%를 걸었어요. 얼마나 빗나갔는지 나타내는 손실은 0에 가까워요.',
    '정답에 70%를 주니 손실이 조금 커졌어요.',
    '40%로 내리니 손실이 1에 가까워져요.',
    '정답이 나올 가능성을 10%로 낮춰 잡자 손실이 2를 훌쩍 넘었어요.',
    '정답에 겨우 1%를 줬더니 손실이 가장 커졌어요. 정답을 거의 믿지 않았으니까요.',
  ],
  sampling: [
    '한 자리만 남겨 두면 가장 앞선 ‘눈이’가 꼭 뽑혀요.',
    '자리를 세 개로 늘리니 다른 말에도 기회가 생겨요.',
    '이번엔 확률을 더해서 60%를 채워 봐요. 두 후보로 충분하네요.',
    '85%를 채우려면 세 번째 후보도 불러야 해요.',
    '95%까지 모으니 네 개예요. 필요한 확률을 정하면 후보 수가 따라 바뀌어요.',
  ],
  instruction: [
    '“도서관은 5월 3일”까지만 적어 줬어요. 모범 답은 뒤에 붙는 “에 쉽니다”예요.',
    '짧게 줄여 달랬더니 날짜와 휴관 소식이 남았어요.',
    '날짜만 물으니 휴관 소식은 쏙 빠져요.',
    '이번엔 말투만 바꿨어요. 같은 공지에서도 부탁에 따라 남겨야 할 내용이 달라요.',
  ],
}[station];
const diagram = byId('diagram');
const condition = byId('condition');
const play = byId('play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const frameDuration = 4600;
const caption = document.createElement('p');
caption.className = 'scene-caption';
caption.setAttribute('aria-live','polite');
diagram.after(caption);
// The theater view hides the side rail. Keep its current line on stage.
const stageLine = document.createElement('p');
stageLine.className = 'stage-line';
function mountLine() {
  document.querySelector('#world-stage .world-caption')?.append(stageLine);
}
document.addEventListener('labviewchange',mountLine);
mountLine();
const turns=document.createElement('div');
turns.className='turns';
play.before(turns);
const stepButton = (label, direction) => {
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>manualSelect(index+direction));
  turns.append(button);
  return button;
};
const back=stepButton('이전 장면',-1);
const next=stepButton('다음 장면',1);
let running = !reduced.matches;
let elapsed = 0;
let previousTime = 0;
let request = 0;
let index = 0;
let visible = true;
let lastProgress = -1;
let previousIndex = -1;

byId('condition-label').textContent = model.label;
byId('assumption').textContent = model.assumption;
model.options.forEach((name,i) => condition.add(new Option(name,String(i))));

function svg(scene,label) {
  return `<svg viewBox="0 0 640 300" role="img" aria-label="${label}">${scene}</svg>`;
}

function render() {
  // Keep the last two thirds of each scene still so the reader can inspect the numbers.
  const progress = Math.floor(Math.min(1,elapsed/1650)*36)/36;
  if (lastProgress!==progress || previousIndex!==index) {
    const [drawing,finding,explanation,world] = model.scene(index,progress);
    document.body.worldModelState = {...world,index,progress};
    diagram.innerHTML = svg(drawing,model.options[index]+' · '+finding);
    if (previousIndex!==index) {
      condition.value=String(index);
      back.disabled=index===0;
      next.disabled=index===pages.length-1;
      stageLine.textContent=caption.textContent=(index+1)+' / '+pages.length+'  ·  '+pages[index];
      byId('finding').textContent=finding;
      byId('explanation').textContent=explanation;
    }
    previousIndex=index;
    lastProgress=progress;
  }
  document.body.worldModelState.playing = running;
  const label=running?'일시정지':index===pages.length-1 && elapsed>=1650?'처음부터 다시 보기':'자동 재생';
  if(play.textContent!==label)play.textContent=label;
}

function frame(time) {
  request=0;
  if (previousTime) elapsed+=Math.min(time-previousTime,150);
  previousTime=time;
  if (elapsed>=frameDuration) {
    if (index===pages.length-1) running=false;
    else {
      elapsed=0;
      index++;
    }
  }
  render();
  schedule();
}

function schedule() {
  if (request) cancelAnimationFrame(request);
  request=0;
  if (running && visible && !document.hidden) request=requestAnimationFrame(frame);
  else previousTime=0;
}

function manualSelect(selection) {
  running=false;
  index=selection;
  elapsed=1650;
  render();
  schedule();
}

condition.addEventListener('change',()=>manualSelect(Number(condition.value)));
play.addEventListener('click',()=>{
  if (!running && index===pages.length-1 && elapsed>=1650) {
    index=0;
    elapsed=0;
  }
  running=!running;
  render();
  schedule();
});
byId('reset').addEventListener('click',()=>{
  index=0;
  running=!reduced.matches;
  elapsed=running?0:1650;
  previousTime=0;
  render();
  schedule();
});

const compare = document.createElement('button');
compare.type='button';
compare.textContent='비교용으로 보관';
const snapshot=document.createElement('section');
snapshot.className='saved';
snapshot.setAttribute('aria-label','보관한 비교 기준');
snapshot.hidden=true;
byId('reset').after(compare);
document.querySelector('.reading').after(snapshot);
compare.addEventListener('click',()=>{
  const [drawing,finding,explanation]=model.scene(index,1);
  snapshot.hidden=false;
  snapshot.replaceChildren();
  const title=document.createElement('h2');
  title.textContent='보관한 조건 · '+model.options[index];
  const chart=document.createElement('div');
  chart.innerHTML=svg(drawing,finding);
  const caption=document.createElement('p');
  caption.textContent=finding+' '+explanation;
  const close=document.createElement('button');
  close.textContent='비교 닫기';
  close.onclick=()=>{snapshot.hidden=true;compare.focus();};
  snapshot.append(title,chart,caption,close);
});

document.addEventListener('visibilitychange',schedule);
window.observeLabView(diagram,value=>{visible=value;schedule()});
reduced.addEventListener('change',()=>{
  if (reduced.matches) manualSelect(index);
});
if (!running) elapsed=1650;
render();
schedule();
