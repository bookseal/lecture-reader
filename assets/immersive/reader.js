import { exhibits, mountTouch } from './touch/index.js';
import { trialScene } from './plays/casting.js?v=touch1';
import { attach, burst, target } from './activity.js?v=touch1';
import { prepare, mountFolio } from './folio.js?v=touch1';
import { createStudio } from './studio.js?v=stories3';
import { room, accents } from './rooms.js?v=stories3';
import { launch, waves, spin, detector } from './motion.js?v=cast2';
import { project } from './project.js?v=cast2';

const episode = +document.querySelector('[data-immersive]').dataset.immersive;
const selector =
  '.motion-scene,.atlas-canvas > svg[data-kind],figure.diagram > svg,figure.study-art > .rw-transcript,figure.experiment > svg,figure.result-chart > svg,.reader-lab svg.lab-stage,figure > svg:has(#axis),figure > video:not([data-preview])';
const [, factory] = await Promise.all([prepare(episode), exhibits(episode)]);
const sources = [...document.querySelectorAll(selector)];
const active = new Set(),
  entries = new WeakMap();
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
    const running = v.anim || (!v.touch?.active && !v.trial && v.clip && !v.el.paused);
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
      if (v.anim) {
        const a = v.anim;
        a.start ??= now;
        const t = Math.min(1, Math.max(0, (now - a.start) / a.ms));
        a.tick(t);
        if (t >= 1) v.anim = null;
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
      if (v.touch?.active) {
        v.touch.snapshot?.(engine);
        engine.render(v.ctx, v, v.touch.draw);
        v.host.dataset.ready = 'true';
        v.dirty = false;
        continue;
      }
      let caption = el.getAttribute('aria-label');
      if (v.trial) caption = v.trial.task.question + ' ' + v.trial.task.choices[v.trial.i].label;
      else if (v.launch) {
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
      function render(draw) {
        engine.render(v.ctx, v, (k) => {
          if (!v.trial && (!v.play || v.game)) room(k, v);
          draw(k);
        });
      }
      v.updateBook(engine);
      render(v.draw);
      if (v.saved) {
        v.ctx.save();
        try {
          v.ctx.beginPath();
          v.ctx.rect(0, 0, (w * v.divider) / 100, h);
          v.ctx.clip();
          render(v.saved);
        } finally {
          v.ctx.restore();
        }
      }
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
function pauseClock(v) {
  if (v.anim?.start != null) {
    v.anim.elapsed = performance.now() - v.anim.start;
    v.anim.start = null;
  }
}
function resumeClock(v) {
  if (!document.hidden && v.anim?.elapsed != null) {
    v.anim.start = performance.now() - v.anim.elapsed;
    delete v.anim.elapsed;
  }
}
const observe = new IntersectionObserver((records) => {
  for (const rec of records) {
    const v = entries.get(rec.target);
    if (rec.isIntersecting) {
      active.add(v);
      resumeClock(v);
      if (!v.host) mount(v);
      if (!v.touch?.active)
        v.watch.observe(v.el, { subtree: true, childList: true, attributes: true, characterData: true });
      v.refresh();
    } else {
      active.delete(v);
      pauseClock(v);
      v.watch?.disconnect();
      // Hundreds of panels share a book. Release bitmap memory as each panel leaves.
      if (v.canvas) {
        v.releaseBook();
        v.touch?.release?.();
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
        : v.book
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
  const alternate = v.book ? '실험 노트' : '도해 보기';
  mode.textContent = alternate;
  mode.onclick = () => {
    close();
    // Switching projection is reversible. A subsequent change of the original
    // lesson controls supersedes the active trial instead.
    if (v.anim) {
      v.anim.tick(1);
      v.anim = null;
    }
    v.flat = !v.flat;
    if (v.launch && v.flat) figure.querySelector('.motion-note').textContent = el.getAttribute('aria-label');
    host.classList.toggle('rw-flat', v.flat);
    el.classList.toggle('rw-source', !v.flat);
    el.inert = !v.flat;
    mode.textContent = v.flat ? '입체 보기' : alternate;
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
  if (v.launch) {
    v.gravity = 1.85;
    const field = document.createElement('label');
    field.innerHTML =
      '아래로 당기는 힘 <input type="range" min="0" max="100" value="80" step="5"><output>80%</output>';
    host.append(field);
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
  v.drawRaw = (k, t) => {
    if (v.launch) {
      launch(k, v, t);
      target(k, v);
    } else if (v.wave) waves(k, t);
    else if (v.detector) detector(k, v, t);
    else if (v.spin) spin(k, v);
    else {
      v.storyTime = v.moment();
      if (!v.illustrate || v.game || v.illustrate(k, v, v.storyTime) === false) project(k, v);
    }
  };
  v.draw = (k) => {
    const t = v.clip ? (v.clipMoment ?? el.currentTime / (el.duration || 9)) : Number(el.dataset.time) || 0;
    if (v.trial) {
      const { i, u } = v.trial;
      trialScene(k, v, i, u);
      if (!v.launch && u < 0.63) burst(k, 0, 0, -1, u / 0.63, v.accent);
    } else if (v.play && !v.game) {
      v.play.draw(k, v, v.moment());
    } else v.drawRaw(k, t);
    if (v.spark < 1) burst(k, 0, 0, 1, v.spark, v.accent);
  };
  attach(v);
  mountFolio(v);
  v.touch = mountTouch(v, factory);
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
    chapter: Number(chapter?.slice(1)),
    first: el === sources[0],
    launch,
    wave,
    clip,
    detector: main && chapter === 'c2',
    accent: accents[episode],
    book: figure.matches('.study-art'),
    floor: launch ? 2.1 : wave ? 2.34 : 2.24,
    last: 0,
  };
  entries.set(el, v);
  entries.set(figure, v);
  observe.observe(figure);
}
document.addEventListener('visibilitychange', () => {
  for (const v of active) {
    if (document.hidden) {
      pauseClock(v);
    } else {
      resumeClock(v);
      v.refresh();
    }
  }
});
