import { createStudio } from './studio.js';
import { room, accents } from './rooms.js';
import { launch, waves, spin, detector } from './motion.js';
import { project } from './project.js';

const episode = +document.querySelector('[data-immersive]').dataset.immersive;
const selector =
  '.motion-scene,.atlas-canvas > svg[data-kind],figure.diagram > svg,figure.study-art > svg,figure.experiment > svg,figure.result-chart > svg,.reader-lab svg.lab-stage,figure > svg:has(#axis),figure > video:not([data-preview])';
const sources = [...document.querySelectorAll(selector)];
const active = new Set(),
  entries = new WeakMap();
const opening = {
  2: '‘은행’ 앞에 ‘돈을 맡긴’을 붙여 보세요. 두 가지 뜻 중 어느 쪽이 더 자연스러워졌나요?',
  3: '같은 사람을 ‘연구자’라고 소개할 때와 ‘이야기꾼’이라고 소개할 때, 어떤 이야기가 기대되나요?',
  4: '조건이 비슷한 두 회사가 있어요. 어느 쪽 이야기를 듣고 제품을 한 번 써 보고 싶어지나요?',
  5: '처음 보여 준 그림과 나중에 환자가 댄 이유를 따로 기억해 보세요. 둘이 꼭 맞아떨어질까요?',
  6: '달력에 약속을 적을 때 이미 당연하다고 여기는 게 있어요. 다음 주에도 서로 만날 수 있다는 거예요.',
  7: '소설가가 되고 싶다는 마음에서 출발해 볼까요? 오늘 책상에 앉아 할 수 있는 일 하나를 떠올려 보세요.',
  8: '일을 마친 사람에게 돈을 건넸어요. 일한 시간과 그 사람이 만든 결과 중 무엇에 값을 매긴 걸까요?',
  9: '책에 적힌 말과 진행자의 생각을 구분해 볼까요? 방금 들은 말이 누구의 말인지부터 짚어 보세요.',
  10: '집을 지은 뒤 수도관만 바꿨다면 어떨까요? 수도관에 찍힌 연도로는 집의 나이를 알기 어렵겠죠.',
  11: '두 사람이 동시에 뛰어내려도 물에 닿는 자리는 둘이에요. 한 사람씩 눈으로 따라가 보세요.',
  12: '‘Dobby is’에서 잠깐 멈춰 보세요. 다음에 올 말이 여러 개라면 모델은 그중 하나를 어떻게 고를까요?',
  14: '글을 숫자로 바꾸고, 그 숫자를 처리할 모델을 만들어요. 이제 학습으로 조정한 숫자들을 넣으면 어떤 글이 이어질까요?',
};
let engine,
  frame,
  failed = false,
  expanded;
function restore(v) {
  if (expanded === v) v.close();
  active.delete(v);
  observe.unobserve(v.figure);
  if (v.host) resize.unobserve(v.host);
  v.watch?.disconnect();
  v.host?.remove();
  v.el.classList.remove('rw-source');
  v.el.inert = false;
}
function fallback() {
  failed = true;
  observe.disconnect();
  resize.disconnect();
  for (const el of sources) {
    const v = entries.get(el);
    if (v?.host) restore(v);
  }
}
function schedule() {
  if (!frame && !document.hidden && !failed && active.size) frame = requestAnimationFrame(paint);
}
function paint(now) {
  frame = 0;
  let again = false;
  for (const v of active) {
    if (v.flat || v.el.hasAttribute('hidden')) continue;
    const running = v.clip ? !v.el.paused : v.smil && !v.el.animationsPaused();
    if (running) again = true;
    if (!v.dirty && !running) continue;
    if (now - v.last < 50) {
      again = true;
      continue;
    }
    v.last = now;
    try {
      if (!engine) {
        engine = createStudio();
        engine.canvas.addEventListener('webglcontextlost', fallback);
      }
      const { el, canvas } = v;
      const ratio = Math.min(devicePixelRatio, 1.8, 1400 / Math.max(1, canvas.clientWidth));
      const w = Math.round(canvas.clientWidth * ratio),
        h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) continue;
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      const t = v.clip ? el.currentTime / (el.duration || 9) : Number(el.dataset.time) || 0;
      v.ctx ??= canvas.getContext('2d', { alpha: false });
      let caption = el.getAttribute('aria-label');
      if (v.launch) {
        const current =
          v.gravity === 0 && t >= 2 / 3
            ? '두 공에 아래로 작용하는 힘이 없어서 같은 자리에 도착해요.'
            : caption;
        const note = v.figure.querySelector('.motion-note');
        if (note.textContent !== current) note.textContent = current;
        caption = current;
      }
      if (caption && caption !== v.previous) {
        v.previous = caption;
        canvas.setAttribute('aria-label', caption + ' 드래그 또는 방향키로 회전할 수 있어요.');
      }
      engine.render(v.ctx, v, (k) => {
        room(k, v);
        if (v.launch) launch(k, v, t);
        else if (v.wave) waves(k, t);
        else if (v.detector) detector(k, v, t);
        else if (v.spin) spin(k, v);
        else project(k, v);
      });
      v.dirty = false;
      v.host.dataset.ready = 'true';
      if (v.clip) v.seek.value = t * 100;
    } catch (error) {
      console.warn('원래 그림으로 전환합니다.', error);
      if (!engine) {
        fallback();
        return;
      }
      restore(v);
    }
  }
  if (again) schedule();
}
const resize = new ResizeObserver((records) => {
  for (const r of records) entries.get(r.target).refresh();
});
const observe = new IntersectionObserver((records) => {
  for (const rec of records) {
    const v = entries.get(rec.target);
    if (rec.isIntersecting) {
      active.add(v);
      if (!v.host) mount(v);
      v.watch.observe(v.el, { subtree: true, childList: true, attributes: true, characterData: true });
      v.refresh();
    } else {
      active.delete(v);
      v.watch?.disconnect();
      // Hundreds of panels share a book. Release bitmap memory as each panel leaves.
      if (v.canvas) {
        v.canvas.width = 1;
        v.canvas.height = 1;
        delete v.host.dataset.ready;
      }
    }
  }
});
function mount(v) {
  const { el, figure } = v;
  v.place = el.querySelector('use[href^="#atlas-place-"]')?.getAttribute('href').slice(13);
  if (figure.matches('.reader-lab')) {
    v.spin = window.readingExperiments?.find((q) => q.ch === Number(figure.dataset.chapter))?.three;
  }
  const host = (v.host = document.createElement('div'));
  host.className = 'rw';
  const caption = v.launch
    ? '3단계에서 힘을 바꿔 보세요. 두 공은 오른쪽으로 나란히 가는데, 왜 주황색 공만 아래로 떨어질까요?'
    : v.detector
      ? '왼쪽 점은 공 한 개를 여러 번 찍은 사진이에요. 오른쪽 점 하나는 전자 한 개가 도착한 자리예요.'
      : v.wave
        ? '두 물결의 높이를 같은 자리에서 더해 보세요. 한쪽이 올라가고 다른 쪽이 똑같이 내려가면 합은 0이에요.'
        : el === sources[0]
          ? opening[episode]
          : null;
  host.innerHTML =
    '<div class="rw-view"><canvas tabindex="0" role="img"></canvas><div class="rw-badge"></div></div><div class="rw-bar"><button type="button" data-mode>도해 보기</button><button type="button" data-home>시점 복원</button><button type="button" aria-label="축소" data-out>−</button><button type="button" aria-label="확대" data-in>＋</button><button type="button" data-wide>크게 보기</button></div>';
  const canvas = (v.canvas = host.querySelector('canvas'));
  canvas.width = canvas.height = 1;
  const refresh = (v.refresh = () => {
    v.dirty = true;
    schedule();
  });
  v.watch = new MutationObserver(refresh);
  const badge = host.querySelector('.rw-badge');
  badge.textContent = v.launch
    ? '운동 실험실   /   01'
    : v.detector
      ? '검출 실험실'
      : v.wave
        ? '파동 실험실'
        : v.smil
          ? '언어 모델 실험실'
          : v.spin
            ? '스핀 실험실'
            : el.dataset.kind === 'example'
              ? '생활 속 장면'
              : el.dataset.kind === 'definition'
                ? '개념 모형'
                : '제' + episode + '편  ·  입체 모형';
  const label =
    el.getAttribute('aria-label') ||
    figure.querySelector('figcaption,.lab-result')?.textContent ||
    badge.textContent;
  canvas.setAttribute(
    'aria-label',
    label + '. 드래그 또는 방향키로 회전하고 더하기와 빼기 키로 확대하거나 축소합니다.',
  );
  canvas.title = '드래그로 둘러보기 · ＋ / − 로 확대·축소';
  const bar = host.querySelector('.rw-bar');
  const home = () => {
    v.yaw = v.launch ? -0.12 : v.spin ? -0.44 : 0.07;
    v.pitch = v.launch ? 0.15 : v.spin ? 0.24 : 0.116;
    v.zoom = 1;
    refresh();
  };
  home();
  const wide = bar.querySelector('[data-wide]');
  const mode = bar.querySelector('[data-mode]');
  bar.querySelector('[data-home]').onclick = home;
  bar.querySelector('[data-in]').onclick = () => rotate(0, 0, 0.88);
  bar.querySelector('[data-out]').onclick = () => rotate(0, 0, 1.13);
  const paired = el.closest('.atlas-pair');
  const dialog = document.createElement('dialog'),
    anchor = document.createComment('model');
  dialog.setAttribute('aria-label', badge.textContent);
  dialog.className = 'rw-big';
  const close = (v.close = () => {
    if (expanded !== v) return;
    expanded = null;
    dialog.close();
    anchor.replaceWith(figure);
    dialog.remove();
    document.body.classList.remove('rw-locked');
    wide.textContent = '크게 보기';
    wide.focus({ preventScroll: true });
    refresh();
  });
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  if (paired) wide.remove(); // The reader already enlarges the synchronised pair as a unit.
  wide.onclick = () => {
    if (expanded === v) {
      close();
      return;
    }
    expanded = v;
    figure.before(anchor);
    document.body.append(dialog);
    dialog.append(figure);
    document.body.classList.add('rw-locked');
    dialog.showModal();
    wide.textContent = '돌아가기';
    canvas.focus({ preventScroll: true });
    refresh();
  };
  mode.onclick = () => {
    close();
    v.flat = !v.flat;
    if (v.launch && v.flat) figure.querySelector('.motion-note').textContent = el.getAttribute('aria-label');
    host.classList.toggle('rw-flat', v.flat);
    el.classList.toggle('rw-source', !v.flat);
    el.inert = !v.flat;
    mode.textContent = v.flat ? '입체 보기' : '도해 보기';
    refresh();
  };
  function rotate(x, y, zoom = 1) {
    v.yaw = Math.max(-1.15, Math.min(1.15, v.yaw + x));
    v.pitch = Math.max(-0.024, Math.min(0.95, v.pitch + y));
    v.zoom = Math.max(0.57, Math.min(1.45, v.zoom * zoom));
    refresh();
  }
  let drag;
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      rotate((drag[0] - e.clientX) * 0.006, (e.clientY - drag[1]) * 0.005);
      drag = [e.clientX, e.clientY];
    }
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onkeydown = (e) => {
    const keys = {
      ArrowLeft: [-0.1, 0],
      ArrowRight: [0.1, 0],
      ArrowUp: [0, 0.08],
      ArrowDown: [0, -0.08],
      '+': [0, 0, 0.88],
      '=': [0, 0, 0.88],
      '-': [0, 0, 1.13],
    };
    if (e.key === 'Home') {
      e.preventDefault();
      home();
    } else if (keys[e.key]) {
      e.preventDefault();
      rotate(...keys[e.key]);
    }
  };
  if (caption) {
    const note = document.createElement('p');
    note.textContent = caption;
    note.className = 'rw-note';
    host.append(note);
  }
  if (v.launch) {
    v.gravity = 1.85;
    const field = document.createElement('label');
    field.innerHTML =
      '아래로 당기는 힘 <input type="range" min="0" max="100" value="80" step="5"><output>80%</output>';
    const range = field.querySelector('input');
    range.oninput = () => {
      v.gravity = (+range.value * 1.85) / 80;
      field.querySelector('output').value = range.value + '%';
      host.querySelector('.rw-note').textContent = +range.value
        ? '3단계에서 주황색 공에만 아래로 힘을 줘요. 오른쪽으로 나란히 가면서 높이 차이가 점점 커져요.'
        : '3단계에서 아래로 당기는 힘이 0이면 두 공이 똑같이 움직여서 하나로 포개져 보여요.';
      figure.querySelector('.motion-controls [role=group] button:last-child').click();
      refresh();
    };
    host.querySelector('.rw-note').after(field);
  }
  if (v.clip) {
    const controls = document.createElement('label');
    controls.innerHTML =
      '<button type="button">재생</button><input type="range" min="0" max="100" aria-label="파동 재생 위치">';
    host.append(controls);
    v.seek = controls.querySelector('input');
    const play = controls.querySelector('button');
    play.onclick = () => (el.paused ? el.play() : el.pause());
    v.seek.oninput = () => {
      el.pause();
      el.currentTime = +v.seek.value * 0.01 * (el.duration || 9);
    };
    for (const event of ['play', 'pause', 'seeked', 'ended', 'timeupdate'])
      el.addEventListener(event, () => {
        play.textContent = el.paused ? '재생' : '멈춤';
        refresh();
      });
  }
  if (v.smil) {
    figure.querySelector('.diagram-toggle')?.addEventListener('click', refresh);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', refresh);
  }
  el.before(host);
  el.classList.add('rw-source');
  el.inert = true;
  entries.set(host, v);
  resize.observe(host);
}
for (const el of sources) {
  const figure = el.closest('figure,.reader-lab');
  if (!figure) continue;
  const chapter = el.closest('section[id]')?.id;
  const main = el.matches('.motion-scene') && !figure.dataset.detail;
  const launch = main && chapter === 'c1',
    clip = el.localName === 'video';
  const wave = clip || (main && chapter === 'c3');
  const v = {
    el,
    figure,
    episode,
    launch,
    wave,
    clip,
    detector: main && chapter === 'c2',
    accent: accents[episode],
    smil: figure.matches('.study-art'),
    floor: launch ? 2.1 : wave ? 2.34 : 2.24,
    last: 0,
  };
  entries.set(el, v);
  entries.set(figure, v);
  observe.observe(figure);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) for (const v of active) v.refresh();
});
