import { bench } from './bench.js';

let sound;
function ping(success = false) {
  if (!sound) return;
  const now = sound.currentTime;
  for (const [delay, frequency, length] of success
    ? [
        [0, 523, 0.13],
        [0.095, 784, 0.24],
      ]
    : [[0, 280, 0.085]]) {
    const osc = sound.createOscillator(),
      gain = sound.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now + delay);
    osc.frequency.exponentialRampToValueAtTime(success ? frequency * 1.01 : 118, now + delay + length);
    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.08, now + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + length);
    osc.connect(gain).connect(sound.destination);
    osc.start(now + delay);
    osc.stop(now + delay + length + 0.01);
  }
}

export function mountLab(article, id, lab, progress) {
  const card = document.createElement('section');
  card.className = 'lab';
  card.innerHTML = `<div class="lab-head"><span>직접 실험</span><span data-record></span></div>
 <h2 id="lab-title"></h2><p data-story></p><p class="challenge"></p>
 <div class="bench">
 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 656 482" role="slider" tabindex="0" aria-valuemin="1" aria-orientation="horizontal"></svg>
 <div class="rack"><button data-zoom>크게 보기</button><button data-sound aria-pressed="false">효과음 켜기</button></div>
 </div>
 <div class="pad"><fieldset><legend></legend><div class="steps"></div></fieldset>
 <p class="drag-note">장치를 좌우로 끌거나, 장치에 초점을 두고 ← → 키를 눌러 보세요.</p>
 <div class="lab-reading" role="status" aria-atomic="true"><b></b><p></p></div>
 <div class="lab-tools"><button data-draw>다시 추첨</button><button data-pin>결과 보관</button><button data-reset>처음부터</button></div>
 <p data-compare hidden></p>
 <small></small></div>`;
  const find = (s) => card.querySelector(s);
  const title = find('h2'),
    scene = find('svg'),
    result = find('.lab-reading'),
    frame = find('.bench');
  title.textContent = lab.title;
  find('[data-story]').textContent = lab.story;
  find('.challenge').textContent = lab.task;
  find('legend').textContent = lab.control;
  find('small').textContent = lab.limit;
  if (id === '10-07') {
    const link = document.createElement('a');
    link.href = '#model';
    link.textContent = '나의 언어 모델에서 직접 훈련하기 →';
    find('small').append(' ', link);
  }
  find('[data-draw]').hidden = !lab.draw;
  let variant = 0;
  const last = lab.steps.length - 1;
  if (lab.inputs) {
    const label = document.createElement('label');
    label.textContent = lab.inputs.label + '　';
    const select = document.createElement('select');
    lab.inputs.options.forEach((text) => select.add(new Option(text)));
    select.onchange = () => {
      variant = select.selectedIndex;
      choose(i, true, false, true);
    };
    label.append(select);
    find('fieldset').before(label);
  }
  scene.setAttribute('aria-label', lab.title + ' · ' + lab.control);
  scene.setAttribute('aria-valuemax', last + 1);
  const g = bench(scene);
  let paint = lab.build(g);
  scene.dataset.parts = g.count;
  let i = 0,
    noise = 0.5,
    pos = 0,
    frameId,
    muted = true,
    pin,
    grab = null;
  let model = lab.model(0, noise),
    values = { ...model };
  // Reproject the physical geometry, including moving parts, rather than rotating the flat drawing.
  if (lab.spatial) {
    const angles = document.createElement('fieldset');
    angles.className = 'angles';
    angles.innerHTML = '<legend>좌표를 볼 방향</legend>';
    const views = [
      ['처음 시점', undefined],
      ['가로와 높이', { origin: [328, 330], azimuth: 87, elevation: 9, scale: 1.82 }],
      ['위에서 보기', { origin: [328, 269], azimuth: 83, elevation: 74, scale: 1.76 }],
      ['옆에서 보기', { origin: [328, 320], azimuth: 19, elevation: 23, scale: 1.7 }],
    ];
    views.forEach(([label, view], index) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('aria-pressed', String(!index));
      b.onclick = () => {
        for (const other of angles.querySelectorAll('button'))
          other.setAttribute('aria-pressed', String(b === other));
        scene.replaceChildren();
        paint = lab.build(bench(scene, view));
        paint(pos, model, (key) => values[key]);
      };
      angles.append(b);
    });
    frame.after(angles);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = lab.steps.map((label, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = () => choose(n, true);
    find('.steps').appendChild(b);
    return b;
  });
  const update = () => {
    find('[data-record]').textContent = progress.state().lessons[id].experiment
      ? '실험 성공 기록 있음'
      : '도전 중';
  };
  const render = (settled) => {
    steps.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    scene.setAttribute('aria-valuenow', i + 1);
    scene.setAttribute('aria-valuetext', lab.steps[i]);
    result.querySelector('b').textContent = (model.pass && settled ? '성공 · ' : '') + model.value;
    result.querySelector('p').textContent = model.why;
    result.dataset.solved = String(model.pass && settled);
    find('[data-compare]').hidden = !pin;
    if (pin)
      find('[data-compare]').textContent =
        '보관한 결과　' + pin + '　→　지금　' + lab.steps[i] + ' · ' + model.value;
    update();
  };
  const move = (instant, earned) => {
    cancelAnimationFrame(frameId);
    const previous = pos,
      source = { ...values },
      start = performance.now();
    const tick = (now) => {
      if (!card.isConnected) return;
      const elapsed = instant || reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 650));
      const amount = elapsed * elapsed * (3 - 2 * elapsed);
      pos = previous + (i - previous) * amount;
      for (const [key, n] of Object.entries(model)) {
        if (typeof n === 'number') values[key] = (source[key] ?? n) * (1 - amount) + n * amount;
      }
      paint(pos, model, (key) => values[key]);
      if (elapsed < 1) frameId = requestAnimationFrame(tick);
      else {
        if (earned && model.pass) {
          progress.succeed(id);
          if (!muted) ping(true);
        }
        render(earned);
      }
    };
    tick(start);
  };
  function choose(n, manual, instant = false, redraw = false) {
    n = Math.max(0, Math.min(last, n));
    if (n === i && manual && !redraw) return;
    i = n;
    if (manual && lab.draw) noise = Math.random();
    model = lab.model(i, noise, variant);
    if (!muted && manual) ping();
    render(false);
    move(instant, manual);
  }
  scene.onkeydown = (e) => {
    const next = {
      ArrowLeft: i - 1,
      ArrowDown: i - 1,
      ArrowRight: i + 1,
      ArrowUp: i + 1,
      Home: 0,
      End: last,
    };
    if (Object.hasOwn(next, e.key)) {
      e.preventDefault();
      choose(next[e.key], true);
    }
  };
  scene.onpointerdown = (e) => {
    if (e.button !== 0 || grab) return;
    grab = { x: e.clientX, i, id: e.pointerId };
    scene.setPointerCapture(e.pointerId);
  };
  scene.onpointermove = (e) => {
    if (grab?.id !== e.pointerId) return;
    const slide = (e.clientX - grab.x) / scene.getBoundingClientRect().width;
    choose(grab.i + Math.round(slide * (last + 1)), true, true);
  };
  scene.onlostpointercapture = () => {
    grab = null;
  };
  find('[data-draw]').onclick = () => choose(i, true, false, true);
  find('[data-pin]').onclick = () => {
    pin = lab.steps[i] + ' · ' + model.value;
    render(result.dataset.solved === 'true');
  };
  find('[data-reset]').onclick = () => {
    find('.angles button')?.click();
    variant = 0;
    if (lab.inputs) find('select').selectedIndex = 0;
    noise = 0.5;
    pin = null;
    choose(0, false);
  };
  const zoom = find('[data-zoom]');
  const close = () => {
    card.classList.remove('enlarged');
    zoom.textContent = '크게 보기';
    zoom.setAttribute('aria-expanded', 'false');
    zoom.focus();
  };
  zoom.onclick = () => {
    if (card.classList.contains('enlarged')) return close();
    card.classList.add('enlarged');
    zoom.textContent = '작게 보기';
    zoom.setAttribute('aria-expanded', 'true');
    card.scrollTop = frame.offsetTop;
    scene.focus({ preventScroll: true });
  };
  card.onkeydown = (e) => {
    if (e.key === 'Escape' && card.classList.contains('enlarged')) close();
  };
  const audio = find('[data-sound]');
  audio.onclick = async () => {
    try {
      sound ??= new AudioContext();
      await sound.resume();
      muted = !muted;
      audio.setAttribute('aria-pressed', String(!muted));
      audio.textContent = muted ? '효과음 켜기' : '효과음 끄기';
      if (!muted) ping();
    } catch {
      audio.textContent = '효과음 사용 불가';
      audio.disabled = true;
    }
  };
  article.querySelector('.knowledge,.source').before(card);
  choose(0, false, true);
  return update;
}
