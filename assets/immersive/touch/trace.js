import { cue } from '../feedback.js?v=touch1';

// Keep native experiments authoritative, including secondary parameters,
// input rounding, units, reset and any existing comparison controls.
export function trace(v, view, native) {
  const { host, canvas, figure } = v;
  const inputs = native ? (v.inputs || [v.slider]).filter(Boolean) : [];
  const panel = document.createElement('div');
  panel.className = 'rx-sketch';
  const note = document.createElement('div');
  note.className = 'rx-sketch-hint';
  panel.append(note);
  view.after(panel);
  const ink = document.createElement('canvas');
  ink.width = ink.height = 1;
  ink.className = 'rx-ink';
  ink.hidden = true;
  ink.setAttribute('aria-label', '예측선을 그릴 곳');
  view.append(ink);
  let ctx;
  function prepare() {
    if (ink.width > 1) return;
    ink.width = 960;
    ink.height = 500;
    ctx = ink.getContext('2d');
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffca53';
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#331600';
  }
  let drawing = false,
    param = inputs[0],
    drag;
  function button(text, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = fn;
    panel.append(b);
    return b;
  }
  function describe(input) {
    const label = input?.closest('label')?.cloneNode(true);
    label?.querySelectorAll('select,output,input').forEach((child) => child.remove());
    return input?.getAttribute('aria-label') || label?.textContent.trim() || '실험값';
  }
  const controls = inputs.map((input, i) =>
    button(describe(input) || '조건 ' + (i + 1), () => {
      param = input;
      drawing = false;
      sync();
    }),
  );
  const predict = button('예측선 그리기', () => {
    drawing = !drawing;
    sync();
  });
  const clear = button('지우기', () => {
    ink.width = ink.height = 1;
    ink.hidden = !drawing;
    clear.disabled = true;
    cue('click');
  });
  clear.disabled = true;
  const readout = document.createElement('output');
  panel.append(readout);
  function sync() {
    note.textContent = drawing
      ? '그림 위에 예상한 위치나 경로를 그린 뒤 ‘그리기 완료’를 누르세요.'
      : param
        ? '그림 위에서 좌우로 끌어 값을 바꿔 보세요. 그려 둔 선은 그대로 남아요.'
        : '먼저 결과를 예상해서 표시해 두고, 그림을 움직여 예상과 비교해 보세요.';
    predict.textContent = drawing ? '그리기 완료' : '예측선 그리기';
    predict.setAttribute('aria-pressed', String(drawing));
    controls.forEach((b, i) => b.setAttribute('aria-pressed', String(!drawing && inputs[i] === param)));
    ink.hidden = clear.disabled && !drawing;
    ink.classList.toggle('rx-drawing', drawing);
    if (param)
      readout.textContent =
        param.tagName === 'SELECT'
          ? param.selectedOptions[0].text
          : param.closest('label')?.querySelector('output')?.textContent ||
            param.getAttribute('aria-valuetext') ||
            '';
  }
  for (const input of inputs)
    input.addEventListener('input', () => {
      param = input;
      sync();
    });
  figure.addEventListener('click', (e) => {
    if (e.target.closest('[data-reset]')) sync();
  });
  function point(e) {
    const r = ink.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * ink.width, ((e.clientY - r.top) / r.height) * ink.height];
  }
  ink.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    prepare();
    ink.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(...point(e));
    ctx.lineTo(...point(e));
    ctx.stroke();
    clear.disabled = false;
  };
  ink.onpointermove = (e) => {
    if (!ink.hasPointerCapture(e.pointerId)) return;
    ctx.lineTo(...point(e));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(...point(e));
  };
  if (param) {
    const change = (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.09) / 0.82));
      const old = param.value;
      if (param.tagName === 'SELECT') param.selectedIndex = Math.round(t * (param.options.length - 1));
      else param.value = Number(param.min) + t * (Number(param.max || 100) - Number(param.min));
      if (param.value !== old) {
        param.dispatchEvent(new Event('input', { bubbles: true }));
        param.dispatchEvent(new Event('change', { bubbles: true }));
        v.refresh();
      }
    };
    canvas.style.cursor = 'ew-resize';
    canvas.title = '좌우로 끌어 조건 바꾸기 · 방향키로 시점 돌리기';
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      change(e);
    };
    canvas.onpointermove = (e) => {
      if (drag === e.pointerId) change(e);
    };
    canvas.onlostpointercapture = () => {
      drag = null;
      cue('click');
    };
  }
  sync();
}
