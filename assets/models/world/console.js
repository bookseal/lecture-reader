import * as T from '../life-atlas/three.js';
import { instrumentSound } from '../../labs/audio.js';
import { installBench } from './instruments.js';
import { toolkit } from './bench.js';

export function consoleKit(stage, scene, group, camera, key, inline, refresh) {
  const signal = installBench(T, scene, toolkit(scene));
  const panel = document.createElement('div');
  panel.className = 'world-tools lab-tools';
  panel.innerHTML =
    '<button type="button">소리 켜기</button><button type="button" aria-pressed="false">야간 조명</button><button type="button" aria-pressed="false">이름표 숨기기</button>';
  stage.querySelector('.world-bar').children[0].after(panel);
  const [sound, light, tags] = panel.children;
  const ping = instrumentSound(sound);
  sound.title = '조작과 값의 변화를 짧은 전자음으로 알려 줍니다';
  const spot = new T.DirectionalLight(0x58daff, 0);
  spot.position.set(-2, 2, 3);
  scene.add(spot);
  const lamps = scene.children.filter((o) => o.isLight && o !== spot).map((o) => [o, o.intensity]);
  light.onclick = () => {
    const night = !spot.intensity;
    spot.intensity = night ? 1.1 : 0;
    for (const [o, v] of lamps) o.intensity = v * (night ? 0.22 : 1);
    light.setAttribute('aria-pressed', night);
    light.textContent = night ? '주간 조명' : '야간 조명';
    refresh();
  };
  let hide = false;
  tags.onclick = () => {
    hide = !hide;
    tags.setAttribute('aria-pressed', hide);
    tags.textContent = hide ? '이름표 보기' : '이름표 숨기기';
    refresh();
  };
  const canvas = stage.querySelector('canvas'),
    ray = new T.Raycaster();
  let start;
  canvas.addEventListener('pointerdown', (e) => {
    start = [e.clientX, e.clientY];
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!start || Math.hypot(start[0] - e.clientX, start[1] - e.clientY) > 5) return;
    start = null;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      { x: (2 * (e.clientX - r.left)) / r.width - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
      camera,
    );
    const targets = [];
    group.traverseVisible((o) => {
      if (o.isMesh || o.isSprite) targets.push(o);
    });
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit) return;
    const object = hit.object;
    if (object.userData.pick) object.userData.pick();
    else if (inline) {
      const field = inline.element.querySelector('input[type=range],select');
      if (!field) return;
      inline.stop();
      if (field.tagName === 'SELECT') field.selectedIndex = (field.selectedIndex + 1) % field.options.length;
      else {
        const step = Number(field.step) || 1;
        field.value =
          +field.value >= +field.max
            ? field.min
            : Math.min(+field.max, +field.value + Math.max(step, (field.max - field.min) / 8));
      }
      field.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (key.startsWith('ep14-')) {
      const control = document.getElementById('condition');
      control.selectedIndex = (control.selectedIndex + 1) % control.options.length;
      control.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (!inline && key.startsWith('ep12-')) document.getElementById('next')?.click();
    else if (!inline && key === 'ep1-polarizers') document.getElementById('positions').children[2].click();
    else return;
    ping(0.6, true);
    refresh();
  });
  // Feedback comes from the control panel, never from a particle path.
  const host = inline?.element || document.body;
  function chime(e) {
    if (stage.contains(e.target) || !e.target.closest('button,select,input')) return;
    const v = e.target;
    ping(v.type === 'range' ? (+v.value - v.min) / (+v.max - v.min || 1) : 0.45);
  }
  for (const type of ['input', 'click']) host.addEventListener(type, chime);
  window.addEventListener(
    'pagehide',
    () => {
      for (const type of ['input', 'click']) host.removeEventListener(type, chime);
    },
    { once: true },
  );
  let last = '';
  return (state) => {
    scene.backgroundIntensity = spot.intensity ? 0.115 : 0.47;
    scene.environmentIntensity = spot.intensity ? 0.25 : 0.65;
    group.traverse((o) => {
      if (o.isSprite) o.layers.mask = hide ? 0 : 1;
    });
    const values = state?.p || state?.readings || state?.probs;
    const index = Number.isInteger(state?.target) ? state.target : 0;
    if (Array.isArray(values) && values.length) {
      const title =
        key === 'ep2-lab'
          ? 'P1 ' + (100 * values[0]).toFixed(1) + '%'
          : state.readings
            ? 'OUT ' + (100 * values.at(-1)).toFixed(1) + '%'
            : 'P ' + (100 * values[index]).toFixed(1) + '%';
      signal(title, values, state.target);
      if (last && last !== title) ping(state.readings ? values.at(-1) : values[index]);
      last = title;
    } else if (key === 'series' && state) {
      signal(
        'INPUT',
        state.tokens.map((_, i) => (i >= state.step && i < state.step + state.span ? 1 : 0.05)),
        state.step + state.span,
      );
    } else if (inline && Number.isFinite(state?.t)) {
      signal(
        'CONTROL',
        Array.from({ length: 24 }, (_, i) => (i / 24 < state.t ? 0.85 : 0.05)),
      );
    } else
      signal(
        'LAB   /   03',
        Array.from({ length: 38 }, (_, i) => (i % 5 === 0 ? 0.68 : 0.24)),
      );
  };
}

// A short ballistic shower above each output represents sampled answers.
// Integrate gravity and lossy collisions against the tray, in model units.
export function samplingEffect(scene, key) {
  if (!['fine', 'pre'].includes(key)) return () => false;
  const balls = [],
    geometry = new T.SphereGeometry(0.045, 10, 8);
  const inks = [0x4af5dd, 0xffc457, 0x80caff].map(
    (color) => new T.MeshBasicMaterial({ color, toneMapped: false }),
  );
  let last = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.body.addEventListener('lab-sample', ({ detail }) => {
    if (reduced.matches || !document.body.classList.contains('world-layout')) return;
    let j = 0;
    for (const [i, n] of detail.entries())
      for (let k = 0; k < n; k++) {
        const ball = balls[j] ?? new T.Mesh(geometry, inks[i]);
        if (!balls[j]) {
          balls.push(ball);
          scene.add(ball);
        }
        j++;
        ball.visible = true;
        ball.material = inks[i];
        ball.position.set(key === 'pre' ? 1.8 * (i - 1) : 1.38 * (2 * i - 1), 2.12, 0.22);
        ball.scale.setScalar(n === 1 ? 2 : 1);
        ball.userData = {
          vx: Math.random() * 1.25 - 0.625,
          vy: Math.random() * 2.6,
          vz: 0.65 + Math.random() * 0.6,
          born: performance.now(),
        };
      }
    for (const b of balls.slice(j)) b.visible = false;
  });
  return (now) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    let active = false;
    for (const b of balls) {
      if (!b.visible) continue;
      active = true;
      const v = b.userData;
      if (reduced.matches || now - v.born > 1450) {
        b.visible = false;
        continue;
      }
      v.vy -= 9.81 * dt;
      b.position.x += v.vx * dt;
      b.position.y += v.vy * dt;
      b.position.z += v.vz * dt;
      if (b.position.y < 0.05) {
        b.position.y = 0.05;
        v.vy = Math.abs(v.vy) * 0.44;
        v.vz *= 0.4;
      }
    }
    return active;
  };
}
