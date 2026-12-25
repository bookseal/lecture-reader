import { cue } from '../feedback.js?v=touch1';
import { mint, blue, ink, gold, rose, oat } from '../plays/objects.js';
import { set } from '../plays/theatre.js';

const cols = [0, 1, 2, 3],
  letters = 'ABCD';
const column = (i) => (i - 1.5) * 2.54;

export function mountPuzzle({ v, lab, host, panel, canvas, badge, put, action, pointer, resetView }, model) {
  const { prop, lines, cast, partial } = model;
  const order = [...cols];
  function shuffle() {
    do {
      for (let i = 3; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    } while (order.every((a, i) => a === i));
  }
  const fixed = (i) => partial && (i === 0 || i === 3);
  let highlight = -1,
    slots,
    drag,
    checked = false;
  host.classList.add('rx-puzzle');
  lab.tip = '아래 물건을 위로 끌어 놓으세요. 아래 글을 눌러도 빈칸에 들어가요. 다시 누르면 꺼낼 수 있어요.';
  put(panel, 'div', 'rx-guide', lab.tip);
  const pieces = put(panel, 'div', 'rx-pieces');
  const buttons = cols.map((i) => action(pieces, '', () => place(order[i])));
  const controls = put(panel, 'div', 'rx-controls');
  const judge = action(controls, '순서 확인', check, 'rx-primary');
  action(controls, '단서 보기', hint);
  action(controls, '다시 섞기', reset);
  const message = put(panel, 'div', 'rx-answer');
  message.setAttribute('role', 'status');
  function paint(copy) {
    const count = slots.filter((a) => a != null).length;
    badge.textContent = checked && slots.every((a, i) => a === i) ? '이야기 완성' : count + ' / 4 칸';
    message.textContent = copy;
    buttons.forEach((b, i) => {
      const id = order[i],
        n = slots.indexOf(id);
      b.disabled = fixed(n);
      b.setAttribute('aria-pressed', String(n >= 0));
      b.textContent = letters[i] + (n < 0 ? '' : ' → ' + (n + 1) + '번') + '　' + lines[id];
    });
    judge.textContent = count === 4 ? '순서 확인' : '빈칸 확인';
    v.refresh();
  }
  function reset() {
    lab.finish();
    resetView();
    shuffle();
    slots = cols.map((i) => (fixed(i) ? i : null));
    checked = false;
    paint(
      partial
        ? '처음과 끝을 잇는 두 장면을 찾아봐요.'
        : '무슨 일이 먼저 일어났나요? 첫 번째 물건부터 올려 봐요.',
    );
  }
  function hint() {
    const i = slots.findIndex((a, i) => a !== i);
    if (i < 0) return check();
    paint(i + 1 + '번째에 올 장면을 찾아봐요. “' + lines[i] + '”');
  }
  function check() {
    checked = true;
    const wrong = slots.findIndex((a, i) => a != null && a !== i);
    if (wrong >= 0) {
      cue('miss');
      return paint(
        wrong +
          1 +
          '번에 놓은 장면은 ' +
          (slots[wrong] + 1) +
          '번째에 일어나요. 물건을 끌어 자리를 맞바꿔 보세요.',
      );
    }
    if (slots.includes(null)) {
      cue('click');
      return paint(slots.indexOf(null) + 1 + '번 칸이 비었어요. 아래 물건을 골라 보세요.');
    }
    cue('success');
    paint(lines.join(' '));
    // Follow the assembled chain once, keeping each sentence with its object.
    v.animate(6200, (t) => {
      const index = Math.floor(4 * t);
      if (index === highlight) return;
      highlight = t === 1 ? -1 : index;
      message.textContent = highlight < 0 ? lines.join(' ') : index + 1 + '번 · ' + lines[index];
    });
  }
  function place(id, target) {
    lab.finish();
    if (lab.camera) resetView();
    const from = slots.indexOf(id);
    if (fixed(from) || fixed(target))
      return paint('처음과 끝은 제자리에 있어요. 가운데 두 칸을 채워 보세요.');
    if (target === undefined) target = from < 0 ? slots.indexOf(null) : -1;
    if (target === from) return;
    checked = false;
    if (from >= 0) slots[from] = target < 0 ? null : slots[target];
    if (target >= 0) slots[target] = id;
    cue(target < 0 ? 'click' : 'stamp');
    paint(
      target < 0
        ? '물건을 다시 내려놓았어요.'
        : target +
            1 +
            '번에 놓았어요. ' +
            lines[id] +
            (slots.includes(null) ? '' : ' 이제 순서를 확인해 보세요.'),
    );
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 11.7,
      y = (0.5 - (e.clientY - r.top) / r.height) * 6.094;
    return { x, y, col: Math.max(0, Math.min(3, Math.round(x / 2.54 + 1.5))) };
  }
  pointer.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const p = point(e),
      id = p.y > 0 ? slots[p.col] : order[p.col];
    if (id == null || (p.y <= 0 && slots.includes(id))) return;
    if (fixed(slots.indexOf(id))) return place(id);
    lab.finish();
    drag = { ...p, id, key: e.pointerId, start: p };
    canvas.setPointerCapture(e.pointerId);
    cue('click');
    v.refresh();
  };
  pointer.onpointermove = (e) => {
    if (drag?.key !== e.pointerId) return;
    Object.assign(drag, point(e));
    v.refresh();
  };
  pointer.onpointerup = (e) => {
    if (drag?.key !== e.pointerId) return;
    const { id, start } = drag,
      p = point(e);
    lab.finish();
    const tap = Math.hypot(start.x - p.x, start.y - p.y) < 0.2;
    place(id, tap ? undefined : p.y > 0 ? p.col : -1);
  };
  lab.finish = () => {
    if (highlight >= 0) {
      message.textContent = lines.join(' ');
      highlight = -1;
    }
    v.anim = null;
    drag = null;
    v.refresh();
  };
  pointer.onlostpointercapture = pointer.onpointercancel = () => {
    if (drag) lab.finish();
  };
  pointer.onkeydown = (e) => {
    if (e.key === 'Enter') check();
    else if (/^[a-d]$/i.test(e.key)) place(order[letters.indexOf(e.key.toUpperCase())]);
    else return;
    e.preventDefault();
  };
  lab.draw = (k) => {
    set(k, model.place, 1);
    const drawPiece = (id, x, y, z, d) => {
      prop(k, cast[id], x, y, z, d, id / 3);
      k.text(letters[order.indexOf(id)], x + 0.68, y - 0.39, z + 0.48, 0.36, gold);
    };
    for (const top of [true, false]) {
      const y = top ? 1.07 : -1.21;
      k.box(ink, 0, y - 0.85, -0.14, 10.8, 0.3, 1.68);
      for (const i of cols) {
        const x = column(i),
          id = top ? slots[i] : slots.includes(order[i]) ? null : order[i];
        const over = top && drag && drag.y > 0 && drag.col === i && !fixed(i);
        const focus = top && i === highlight;
        const c =
          over || focus ? gold : !top ? blue : id == null ? '#366176' : checked && id !== i ? rose : mint;
        k.mesh('disk', c, x, y - 0.64, 0, 1.02, 0.13, 0.81, true);
        if (top) {
          k.text(String(i + 1), x, y - 0.9, 0.79, 0.34, oat);
          if (id == null) k.text('＋', x, y, 0.02, 0.55, c === gold ? gold : oat);
        }
        if (id != null && drag?.id !== id) {
          k.glow(c, x, y, -0.86, 2.35, 0.31);
          drawPiece(id, x, y + (focus ? 0.12 : 0), 0.19, focus ? 1.54 : 1.24);
        }
      }
    }
    if (drag) drawPiece(drag.id, drag.x * 0.86, drag.y * 0.86, 1.69, 1.4);
  };
  reset();
}
