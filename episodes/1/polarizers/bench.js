import {startTour} from '../../../assets/labs/optics-tour.js';
const byId = id => document.getElementById(id);
const positions = ['판 두 장만', '첫 판 앞에', '두 판 사이에', '분석판 뒤에'];
const locations = [null, 0, 1, 2];
let arrangement = 0;
let reference = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
reduced.addEventListener('change', () => { if (reduced.matches) { paused = true; updateMotion(); } });

function plate(x, filter) {
  const color = filter.adjustable ? '#e7b87f' : '#a0d9d2';
  return `<g transform="translate(${x},115)">
    <path d="M-4 39V88H5V39" fill="#7f9295"/><path d="M-24 86H21L29 91L14 96H-30Z" fill="url(#metal)"/>
    <ellipse rx="30" ry="64" fill="#21343d" stroke="#607780" stroke-width="5"/>
    <g transform="scale(.43,1)"><circle r="58" fill="${color}" fill-opacity=".25" stroke="${color}" stroke-width="4"/><g transform="rotate(${filter.angle})"><path d="M0 -52V52" stroke="#fff" stroke-width="5"/><path d="M-8 -42L0 -53L8 -42" fill="none" stroke="white" stroke-width="4"/></g></g>
    <text y="-79" text-anchor="middle">${filter.name} ${filter.angle}°</text></g>`;
}

function percent(value) {
  return Number((100 * value).toFixed(2)) + '%';
}

function showProjection(filters) {
  const picker = byId('boundary');
  const old = Number(picker.value);
  picker.replaceChildren();
  for (let i=1; i<filters.length; i++) {
    const option = new Option(filters[i-1].name+' → '+filters[i].name, i);
    picker.add(option);
  }
  picker.value = String(Math.max(1, Math.min(old, filters.length-1)));
  function draw() {
    const i = Number(picker.value);
    const radians = a => a * Math.PI / 180;
    const origin = [140,145];
    const tip = (a,r) => [origin[0]+r*Math.sin(radians(a)), origin[1]-r*Math.cos(radians(a))];
    const a = filters[i-1].angle, b = filters[i].angle;
    const difference = Math.abs(a-b);
    const amplitude = Math.cos(radians(difference));
    const incoming=tip(a,95), transmitted=tip(b,95*amplitude);
    const segment=(p,q,style)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" ${style}/>`;
    byId('vector').innerHTML = `<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z" fill="white"/></marker></defs><circle cx="140" cy="145" r="95" fill="#141e25" stroke="#42575e"/>`+
      segment(tip(b,-97),tip(b,105),'stroke="#d6aa73" stroke-width="2"')+
      segment(origin,incoming,'stroke="white" stroke-width="3" marker-end="url(#tip)"')+
      segment(incoming,transmitted,'stroke="#aebbc0" stroke-width="2" stroke-dasharray="4 6"')+
      segment(origin,transmitted,'stroke="#82eccb" stroke-width="6" opacity=".85"')+
      `<circle cx="${transmitted[0]}" cy="${transmitted[1]}" r="4" fill="#82eccb"/><circle cx="140" cy="145" r="3" fill="white"/>`;
    byId('projection-note').textContent = `두 축의 각도 차이 ${difference}°. 청록색으로 남는 진폭은 직전 진폭의 ${percent(amplitude)}입니다. 세기는 진폭 비율을 제곱한 ${percent(amplitude**2)}가 남습니다.`;
  }
  picker.onchange = draw;
  draw();
}

const extra=['last-axis','source-kind','axis','shots'];
function restoreSource(){
  extra.forEach((key,i)=>byId(key).value=[90,'여러 방향이 섞인 빛',0,100][i]);
}
function render() {
  const last=+byId('last-axis').value, axis=+byId('axis').value;
  const polarized=byId('source-kind').selectedIndex===1;
  const n=+byId('shots').value;
  byId('axis').disabled=!polarized;
  byId('last-val').value=last+'°';
  byId('axis-val').value=polarized?axis+'°':'한 방향을 고르면 조절할 수 있어요';
  byId('n-val').value=n+'개';
  byId('observed').textContent='';
  byId('photons').hidden=true;

  const angle = Number(byId('angle').value);
  const filters = [{name:'세로판',angle:0},{name:'분석판',angle:last}];
  if (arrangement) filters.splice(locations[arrangement], 0, {name:'조절판',angle,adjustable:true});
  const readings = [1];
  for (let i=0; i<filters.length; i++) {
    const gain = i === 0 && !polarized ? .5 : Math.cos((filters[i].angle-(i?filters[i-1].angle:axis))*Math.PI/180)**2;
    readings.push(gain < 1e-12 ? 0 : readings[i]*gain);
  }
  const final = readings.at(-1);
  byId('fire').onclick=()=>{
    const canvas=byId('photons'),ctx=canvas.getContext('2d');
    canvas.hidden=false;
    ctx.clearRect(0,0,600,150);
    const cols=Math.ceil(Math.sqrt(n*4)), rows=Math.ceil(n/cols);
    let count=0;
    for(let i=0;i<n;i++){
      const hit=Math.random()<final;
      if(hit)count++;
      ctx.fillStyle=hit?'#ffcf73':'#435466';
      ctx.fillRect(i%cols*600/cols,Math.floor(i/cols)*150/rows,600/cols-2,150/rows-2);
    }
    byId('observed').textContent='금색 점 '+count+'개 통과 ('+percent(count/n)+'). 이론값은 '+percent(final)+'입니다. 같은 조건으로 한 번 더 쏴 보세요.';
  };
  window.readLabWorld = () => ({filters, readings, boundary: Number(byId('boundary').value), playing: tourActive ? tourMotion : !paused});
  showProjection(filters);
  const centers = filters.length === 2 ? [347,637] : [260,478,696];
  const edges = [120,...centers,842];
  let drawing = '<path d="M65 97H118V134H65Z" fill="url(#metal)" stroke="#829da2"/><ellipse cx="118" cy="115" rx="7" ry="17" fill="#d6ffdc"/><text x="87" y="174" text-anchor="middle">광원</text>';
  for (let i=0; i<readings.length; i++) {
    const left=edges[i], right=edges[i+1], strength=readings[i];
    if (strength > 0) drawing += `<path d="M${left} 115H${right}" fill="none" stroke="#9af3ca" stroke-width="22" opacity="${.12*Math.sqrt(strength)}"/><path d="M${left} 115H${right}" stroke="#baffdc" stroke-width="4" opacity="${Math.sqrt(strength)}" stroke-dasharray="15 15" class="flow"/>`;
    if (strength > 0) {
      // The envelope represents regional light intensity, not a photon trajectory.
      const span=right-left, height=12*Math.sqrt(strength);
      drawing += `<svg x="${left}" y="89" width="${span}" height="52" overflow="hidden"><g stroke="#aaffdb" fill="#71eebe" class="beam-fronts">`;
      for(let x=-68;x<span+68;x+=68) drawing += `<g transform="translate(${x} 26)"><ellipse rx="7" ry="${height}" fill-opacity=".27" stroke-opacity=".8"/><ellipse rx="3" ry="${height*.68}" stroke="none" fill-opacity=".8"/></g>`;
      drawing += '</g></svg>';
    }
    if (i<filters.length) drawing += plate(right,filters[i]);
  }
  drawing += `<g transform="translate(844 115)"><path d="M-4 38V89H4V38" fill="#869797"/><path d="M-24 -43L17 -51V40L-24 49Z" fill="#293d45" stroke="#8aa3ab" stroke-width="4"/><ellipse rx="14" ry="26" fill="url(#spot)" opacity="${Math.sqrt(final)}"/><text y="-72" text-anchor="middle">검출기</text></g>`;
  byId('apparatus').innerHTML = drawing;
  byId('profile').innerHTML = readings.map((v,i)=>`<div class="sample"><span>${i ? filters[i-1].name+' 뒤' : '입사광'} · ${percent(v)}</span><div class="bar"><i style="width:${percent(v)}"></i></div></div>`).join('');
  byId('meter').value = percent(final);
  byId('comparison').hidden = !reference;
  if (reference) {
    const difference = Number(((final - reference.strength) * 100).toFixed(2));
    byId('comparison').textContent = `보관한 배치 · ${reference.label} · ${percent(reference.strength)}　현재와의 차이 · ${difference > 0 ? '+' : ''}${difference}%p`;
  }
  byId('hold').onclick = () => {
    reference = {label: (polarized?axis+'° 편광':'혼합광')+' · 분석판 '+last+'° · '+positions[arrangement] + (arrangement ? ' ' + angle + '°' : ''), strength: final};
    render();
  };
  byId('angleOut').value = angle+'°';
  const reason = filters.map((f,i)=>f.name+' 뒤 '+percent(readings[i+1])).join(' → ')+'. '+
    (!arrangement&&last===90&&!polarized?'두 판 사이에 조절판을 끼우고 45°로 돌려 보세요. 빛이 얼마나 살아날까요?':
    final===0?'흰 선과 빛의 진동 방향이 직각인 곳에서 모두 막혔어요. 그 뒤에 판을 더 끼워도 빛이 나오지 않습니다.':
    '각 판은 자기 흰 선과 나란한 성분만 통과시킵니다. 막대가 가장 많이 줄어드는 곳은 어디인가요?');
  byId('finding').textContent = reason;
  byId('desc').textContent = filters.map(f=>f.name+' '+f.angle+'도').join(', ')+' 순서. '+reason;
  [...byId('positions').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===arrangement)));
}

let tourActive = true, tourMotion = false, stageVisible = false;
function updateMotion() {
  document.body.classList.toggle('halt', (tourActive ? !tourMotion : paused) || !stageVisible);
  byId('pause').textContent = paused ? '빛의 흐름 재생' : '빛의 흐름 멈추기';
}
positions.forEach((label,i)=>{
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=()=>{arrangement=i;render();};
  byId('positions').append(b);
});
for(const key of extra)byId(key).oninput=render;
byId('angle').oninput=()=>{if(!arrangement)arrangement=2;render()};
byId('reset').onclick=()=>{restoreSource();arrangement=0;reference=null;byId('angle').value=45;render();};
byId('pause').onclick=()=>{paused=!paused;updateMotion();};
document.addEventListener('visibilitychange', updateMotion);
render();
updateMotion();

startTour({
  stage: document.querySelector('.instrument'),
  steps: [
    {position:0, angle:45, caption:'세로판 뒤에는 입사광의 절반이 남습니다. 가로판 뒤의 검출기는 0%입니다.'},
    {position:2, angle:45, caption:'두 판 사이에 45° 판을 끼웠습니다. 세로판 뒤 50%, 가운데 판 뒤 25%, 검출기에는 12.5%가 남습니다.'},
    {position:3, angle:45, caption:'같은 45° 판을 가로판 뒤로 옮겼습니다. 가로판에서 이미 빛이 막혀 검출기는 다시 0%입니다.'},
    {position:2, angle:0, caption:'조절판을 다시 가운데 두고 세로로 맞췄습니다. 가로판과 90° 차이가 나서 검출기는 어둡습니다.'},
    {position:2, angle:45, caption:'가운데 판만 45°로 돌렸습니다. 양옆 판과의 각도 차이가 각각 45°가 되어 검출기에 다시 빛이 닿습니다.'},
  ],
  show(step) {
    restoreSource();arrangement = step.position;
    byId('angle').value = step.angle;
    render();
  },
  motion(active, animate, visible) {
    tourActive = active;
    tourMotion = animate;
    stageVisible = visible;
    updateMotion();
  }
});
