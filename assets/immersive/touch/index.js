import { cue } from '../feedback.js?v=touch1';
import { mountPuzzle } from './puzzle.js';
import { trace } from './trace.js';

export async function exhibits(n) {
  if (n === 1) return (await import('./physics.js')).physics;
  if ([2, 12, 14].includes(n)) return (await import('./language.js')).language;
  if (n === 10 || n === 11) return (await import('./nature.js')).nature;
  return (await import('./people.js')).people;
}

const clamp = (x) => Math.max(0, Math.min(1, x));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fixed = { floor: 2.24, yaw: 0, pitch: 0.085, zoom: 1 };

function put(parent, tag, cl, content) {
  const el = document.createElement(tag);
  el.className = cl;
  if (content) el.textContent = content;
  if (tag === 'button') el.type = 'button';
  parent.append(el);
  return el;
}
function action(parent, copy, run, cl = '') {
  const b = put(parent, 'button', cl, copy);
  b.onclick = run;
  return b;
}
function chip(parent, copy) {
  return put(parent, 'span', 'rx-tag', copy);
}

// The teaching animation and the hands-on apparatus are separate clocks.
// Switching back never writes a physical parameter into a story playhead.
export function mountTouch(v, factory) {
  const { host, canvas, figure, el } = v,
    view = host.querySelector('.rw-view');
  const native = v.lab || figure.matches('.experiment,.result-chart') || el.querySelector('#axis');
  const model = !native && factory?.(v);
  if (!model) {
    trace(v, view, !!native);
    return;
  }
  const aria = canvas.getAttribute('aria-label'),
    title = canvas.title;
  const floor = v.floor;
  const lab = { active: true, camera: false, t: 1, model };
  const bar = host.querySelector('.rw-bar');
  const heading = put(host, 'div', 'rx-head');
  const titleRow = put(heading, 'div', 'rx-title');
  chip(titleRow, '직접 실험');
  put(titleRow, 'strong', '', model.title);
  put(heading, 'div', 'rx-hint', model.hint);
  host.prepend(heading);
  const panel = put(host, 'div', 'rx-panel');
  view.after(panel);
  const tools = put(host, 'div', 'rx-switch');
  bar.before(tools);
  const back = action(tools, '그림 이야기 보기', () => toggle(!lab.active), 'rx-switcher');
  const badge = put(view, 'div', 'rx-badge');
  const oldControls = Object.fromEntries(
    [
      'onpointerdown',
      'onpointermove',
      'onpointerup',
      'onpointercancel',
      'onlostpointercapture',
      'onkeydown',
    ].map((key) => [key, canvas[key]]),
  );
  const home = bar.querySelector('[data-home]');
  const originalHome = home.onclick;
  const pointer = {};
  function resetView() {
    Object.assign(v, fixed);
    lab.camera = false;
    host.classList.remove('rx-camera');
    camera.setAttribute('aria-pressed', 'false');
    camera.textContent = '시점 돌리기';
    v.refresh();
  }
  function aim() {
    lab.camera = true;
    host.classList.add('rx-camera');
    camera.setAttribute('aria-pressed', 'true');
    camera.textContent = '조작으로 복귀';
  }
  const camera = action(tools, '시점 돌리기', () => (lab.camera ? resetView() : aim()), 'rx-camera-btn');
  home.onclick = () => (lab.active ? resetView() : originalHome());
  for (const b of bar.querySelectorAll('[data-in],[data-out]'))
    b.addEventListener(
      'click',
      () => {
        if (lab.active) aim();
      },
      { capture: true },
    );
  function toggle(on) {
    lab.active = on;
    host.classList.toggle('rx-live', on);
    back.textContent = on ? '그림 이야기 보기' : '직접 실험하기';
    camera.hidden = !on;
    if (on) {
      v.watch.disconnect();
      if (v.saved) v.leaveCompare();
      if (v.game) v.endGame();
      if (v.anim) {
        v.anim.tick(1);
        v.anim = null;
      }
      if (v.clip) el.pause();
      resetView();
      canvas.title = lab.tip;
      canvas.setAttribute('aria-label', lab.tip);
    } else {
      lab.finish();
      v.watch.observe(v.el, { subtree: true, childList: true, attributes: true, characterData: true });
      v.floor = floor;
      originalHome();
      v.previous = undefined;
      canvas.title = title;
      canvas.setAttribute('aria-label', aria);
    }
    v.refresh();
  }
  // In flat mode the original player remains interactive.
  const mode = bar.querySelector('[data-mode]');
  mode.addEventListener(
    'click',
    () => {
      if (lab.active) lab.finish();
    },
    { capture: true },
  );
  const io = { v, lab, host, view, panel, canvas, heading, badge, put, action, pointer, resetView, chip };
  if (model.puzzle) mountPuzzle(io, model);
  else mountInstrument(io, model);
  for (const key in oldControls)
    canvas[key] = (e) => {
      if (!lab.active || lab.camera) return oldControls[key]?.(e);
      return pointer[key]?.(e);
    };
  // Controls shared by two illustrations are meaningful in the narration view.
  // Only deliberate use should change modes, never the autoplay input events.
  const original = v.pair || figure;
  function external(e) {
    if (
      e.isTrusted &&
      lab.active &&
      !e.target.closest('.rw') &&
      e.target.closest('.motion-controls,.atlas-controls,.diagram-toggle')
    )
      toggle(false);
  }
  original.addEventListener('click', external, true);
  original.addEventListener('input', external, true);
  toggle(true);
  return lab;
}

function mountInstrument(
  { v, lab, host, view, panel, canvas, badge, put, action, pointer, resetView },
  model,
) {
  const steps = model.steps || 50;
  const snap = (x) => Math.round(clamp(x) * steps) / steps;
  const initial = snap(model.initial ?? 0.4);
  let x = initial,
    held,
    drag,
    played = false,
    dirty = false,
    previousCue = 0;
  const handle = put(view, 'span', 'rx-knob');
  handle.setAttribute('aria-hidden', 'true');
  handle.innerHTML = '<i></i>';
  lab.tip =
    model.title + ' · ' + model.label + ' 조절. 좌우로 끌거나 방향키를 눌러 보세요. Enter 키로 실험합니다.';
  const field = put(panel, 'div', 'rx-parameter');
  put(field, 'strong', '', model.label);
  const val = put(field, 'output', '');
  const slider = put(field, 'input', 'rx-range');
  slider.type = 'range';
  slider.min = 0;
  slider.max = steps;
  slider.step = 1;
  slider.setAttribute('aria-label', model.label);
  const switches = put(panel, 'div', 'rx-options');
  const presets = model.presets || [
    [0, '최솟값'],
    [1, '최댓값'],
  ];
  const choices = presets.map(([a, label]) =>
    action(switches, label, () => {
      select(a);
      run();
    }),
  );
  const controls = put(panel, 'div', 'rx-controls');
  const fire = action(controls, model.action, run, 'rx-primary');
  const pin = action(controls, '결과 고정', remember);
  action(controls, '초기화', () => {
    held = null;
    updateHold();
    select(initial);
    resetView();
    cue('click');
  });
  const summary = put(panel, 'div', 'rx-answer');
  const observed = put(summary, 'div', 'rx-current');
  observed.setAttribute('role', 'status');
  const compare = put(summary, 'div', 'rx-held');
  const photo = put(compare, 'canvas', '');
  photo.width = 1;
  photo.height = 1;
  photo.setAttribute('aria-hidden', 'true');
  const legend = put(compare, 'div', '');
  function updateHold() {
    compare.hidden = held == null;
    pin.setAttribute('aria-pressed', String(held != null));
    pin.textContent = held == null ? '결과 고정' : '고정 풀기';
    if (held != null) {
      legend.textContent = '고정 · ' + model.value(held) + '　' + model.result(held);
      dirty = true;
    } else photo.width = photo.height = 1;
  }
  function remember() {
    lab.finish();
    held = held == null ? x : null;
    updateHold();
    cue(held == null ? 'click' : 'shutter');
    v.refresh();
  }
  function refresh() {
    const value = model.value(x);
    val.textContent = value;
    badge.textContent = value;
    slider.value = String(Math.round(x * steps));
    slider.setAttribute('aria-valuetext', value);
    slider.style.setProperty('--at', 100 * x + '%');
    for (const [i, b] of choices.entries()) b.setAttribute('aria-pressed', String(snap(presets[i][0]) === x));
    observed.textContent = model.result(x);
    const [a, b] = model.anchor?.(x) ?? [7 * x - 3.5, -1.57];
    // The front camera covers 11.7 world units. Its slight tilt adds depth.
    handle.style.left = 50 + (100 * a) / 11.7 + '%';
    handle.style.top = 50 - (100 * b) / 6.094 + '%';
    v.refresh();
  }
  function select(a) {
    lab.finish();
    if (lab.camera) resetView();
    const next = snap(a);
    if (next !== x && performance.now() - previousCue > 110) {
      cue('click');
      previousCue = performance.now();
    }
    x = next;
    refresh();
  }
  lab.finish = () => {
    if (!played) return;
    v.anim = null;
    played = false;
    lab.t = 1;
    host.classList.remove('rx-running');
    fire.textContent = model.action;
    v.refresh();
  };
  function run() {
    if (lab.camera) resetView();
    cue(model.recording ? 'recording' : 'start', x);
    played = true;
    host.classList.add('rx-running');
    fire.textContent = '다시 ' + model.action;
    lab.t = 0;
    v.animate(1850, (t) => {
      lab.t = t;
      if (t === 1) {
        lab.finish();
        if (!reduced.matches && !model.recording) cue('chime');
      }
    });
  }
  slider.oninput = () => select(+slider.value / steps);
  function at(e) {
    const rect = canvas.getBoundingClientRect();
    const a = (model.anchor?.(0)?.[0] ?? -3.5) / 11.7 + 0.5;
    const b = (model.anchor?.(1)?.[0] ?? 3.5) / 11.7 + 0.5;
    return ((e.clientX - rect.left) / rect.width - a) / (b - a || 0.6);
  }
  pointer.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const pos = at(e);
    drag = { id: e.pointerId, start: e.clientX, dx: Math.abs(pos - x) < 0.065 ? x - pos : 0 };
    canvas.setPointerCapture(e.pointerId);
    select(pos + drag.dx);
  };
  pointer.onpointermove = (e) => {
    if (drag?.id === e.pointerId) select(at(e) + drag.dx);
  };
  pointer.onpointerup = (e) => {
    if (drag?.id === e.pointerId && Math.abs(e.clientX - drag.start) < 5) run();
  };
  pointer.onlostpointercapture = () => {
    drag = null;
  };
  pointer.onkeydown = (e) => {
    const step = e.shiftKey ? Math.max(1, Math.round(steps / 10)) : 1;
    const keys = {
      Home: 0,
      End: 1,
      ArrowLeft: x - step / steps,
      ArrowRight: x + step / steps,
      ArrowUp: x + step / steps,
      ArrowDown: x - step / steps,
    };
    if (Object.hasOwn(keys, e.key)) select(keys[e.key]);
    else if (e.key === 'Enter' || e.key === ' ') run();
    else return;
    e.preventDefault();
  };
  lab.draw = (k) => model.draw(k, x, lab.t);
  lab.snapshot = (engine) => {
    if (held == null || !dirty) return;
    photo.width = 300;
    photo.height = 156;
    engine.render(photo.getContext('2d'), fixed, (k) => model.draw(k, held, 1));
    dirty = false;
  };
  lab.release = () => {
    photo.width = photo.height = 1;
    dirty = held != null;
  };
  updateHold();
  refresh();
}
