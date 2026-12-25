import { loadPlays, direct, trialScene } from './plays/casting.js?v=touch1';
// One page-turn control over the actual lesson clock. The four miniatures are
// evaluated from the model, never by seeking the live player or saving images.
import { cue } from './feedback.js?v=touch1';
import { project } from './project.js?v=cast2';
import { launch, waves, detector, spin, filters, flip } from './motion.js?v=cast2';
import { bench } from './tales/bench.js';
import { opening } from './tales/openings.js';
import { book12 } from './book12.js';
import { bookWords } from './bookWords.js?v=cast2';
import { bookReason } from './bookReason.js';

let story9, define9, labStory, crossing;
const readings = { 12: book12, 14: { ...bookWords, ...bookReason } };
const marks = [0, 1 / 3, 2 / 3, 1];
const tracks = [0.065, 0.44, 0.715, 1];
const stageNames = ['처음', '시도', '변화', '결말'];

const at = (list, u) =>
  list.reduce((best, t, i) => (Math.abs(t - u) < Math.abs(list[best] - u) ? i : best), 0);
const clamp = (x) => Math.max(0, Math.min(1, x));
function make(parent, tag, css, text) {
  const el = document.createElement(tag);
  el.className = css;
  if (text) el.textContent = text;
  if (tag === 'button') el.type = 'button';
  parent.append(el);
  return el;
}
// Repeated paragraphs in the physics book share the same playhead and
// wording but retain their own local entry point. Resolve before any dialog
// can move a figure. The Atlas order includes initially hidden alternatives.
export async function prepare(episode) {
  if (readings[episode]) return;
  await loadPlays(episode);
  if (episode === 9) {
    ({ story9 } = await import('./story9.js'));
    ({ define9 } = await import('./define9.js'));
  }
  if (episode === 7) ({ crossing } = await import('./crossing.js'));
  if (episode >= 3 && episode <= 8) ({ labStory } = await import('./labStory.js'));
  const pairs = [...document.querySelectorAll('.atlas-pair')];
  const seen = new Map(),
    visits = new Map();
  const [atlas, seq] = await Promise.all([
    import('./tales/atlas' + episode + '.js').then((m) => m.default),
    episode <= 8 ? import('./tales/seq' + episode + '.js').then((m) => m.default) : [],
  ]);
  pairs.forEach((pair, n) => {
    for (const el of pair.querySelectorAll('svg[data-kind]')) {
      const start = el.dataset.kind === 'definition' ? 4 : 0;
      el.ordinal = n + 1;
      el.storyCopy = atlas[n]?.slice(start, start + 4);
    }
  });
  for (const el of document.querySelectorAll('.motion-scene,figure.diagram > svg')) {
    const buttons = [...el.closest('figure').querySelectorAll('.motion-controls [role=group] button')];
    const key = buttons[0]?.dataset.note || buttons[0]?.title;
    if (!key) continue;
    if (!seen.has(key)) seen.set(key, seen.size);
    el.ordinal = seen.get(key) + 1;
    el.storyCopy = seq[seen.get(key)];
    el.visit = visits.get(key) || 0;
    visits.set(key, el.visit + 1);
  }
}
function controlValue(control, t) {
  if (control.tagName === 'SELECT')
    return +control.options[Math.round(t * (control.options.length - 1))].value;
  const min = +control.min,
    step = Number(control.step) || 1;
  return min + Math.round((t * (+control.max - min)) / step) * step;
}
function positionAt(control, t) {
  return (controlValue(control, t) - Number(control.min)) / (Number(control.max) - Number(control.min) || 1);
}
function position(control) {
  if (control.tagName === 'SELECT') return control.selectedIndex / Math.max(1, control.options.length - 1);
  return (+control.value - +control.min) / (+control.max - +control.min || 1);
}
function change(control, t) {
  control.value = controlValue(control, t);
  control.dispatchEvent(new Event('input', { bubbles: true }));
}
function illustration(v) {
  if (v.episode === 1 && v.figure.dataset.lab === '15') return flip;
  if (v.episode === 1 && v.figure.dataset.lab === '33') return filters;
  if (v.inputs?.[0]?.tagName === 'SELECT' && labStory) return labStory;
  if (!v.pair) return;
  const example = v.el.dataset.kind === 'example';
  if (v.episode === 9) return example ? story9 : define9;
  if (v.episode === 7 && example && v.pair.dataset.ch === '4' && v.pair.dataset.n === '3')
    return (k, view, t) => crossing(k, t);
}
function renderSource(v, k, t, raw = false) {
  if (!raw && v.play) return v.play.draw(k, v, t, true);
  if (v.illustrate && v.illustrate(k, v, t) !== false) return;
  const { el } = v;
  if (v.launch) return launch(k, v, t);
  if (v.wave || v.clip) return waves(k, t);
  if (v.detector) return detector(k, v, t);
  const copy = el.cloneNode(false);
  copy.removeAttribute('id');
  copy.removeAttribute('hidden');
  copy.style.cssText =
    'position:absolute!important;inset:0;opacity:0!important;pointer-events:none;max-width:100%;';
  copy.classList.remove('rw-source');
  if (v.lab) {
    const values = v.inputs.map((x) => +x.value);
    values[0] = controlValue(v.inputs[0], t);
    if (v.spin) return spin(k, { ...v, spin: () => v.spec.three(values) });
    copy.innerHTML = v.spec.render(values, {});
  } else if (el.storyFrame) copy.innerHTML = el.storyFrame(v.slider ? positionAt(v.slider, t) : t);
  else {
    // Single polarizer wheel controlled by the angle slider.
    copy.innerHTML = el.innerHTML;
    copy.querySelector('#axis')?.setAttribute('transform', 'rotate(' + Math.round(t * 90) + ')');
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  }
  // SVG geometry and computed colours require a connected coordinate space.
  // A sibling copy inherits the same styles without altering saved results.
  el.after(copy);
  try {
    project(k, { ...v, el: copy, storyTime: t });
  } finally {
    copy.remove();
  }
}
function storyText(v) {
  if (v.trial) {
    const lines = readings[v.episode]?.[v.chapter]?.[v.trial.i];
    return lines || opening(v);
  }
  if (v.el.storyCopy) {
    if (v.launch && !v.gravity)
      return [
        ...v.el.storyCopy.slice(0, 2),
        '이번엔 아래로 당기는 힘이 없어요.',
        '두 공이 갈라지지 않고 같은 자리에 도착했어요.',
      ];
    return v.el.storyCopy;
  }
  if (v.clip)
    return [
      '두 물결을 같은 자리에 포개 볼까요?',
      '처음엔 두 마루가 만나 더 높아져요.',
      '한쪽을 밀자 마루와 골이 가까워져요.',
      '같은 높이로 반대쪽을 향하니 합이 0이 됐어요.',
    ];
  if (v.steps.length)
    return [
      v.figure.closest('section').querySelector('h2').textContent,
      ...v.steps.map((b) => b.dataset.note || b.title),
    ];
  if (v.pair) {
    const here = v.figure,
      there = [...v.pair.querySelectorAll('.atlas-view')].find((e) => e !== here);
    return [
      here.querySelector('h4,h3').textContent,
      here.querySelector('figcaption').textContent,
      there.querySelector('h4,h3').textContent,
      v.pair.querySelector('.atlas-bridge').textContent,
    ];
  }
  return bench(v);
}
export function mountFolio(v) {
  const { el, host, figure } = v;
  if (v.lab) {
    v.inputs = [...figure.querySelectorAll('.lab-controls input,.lab-controls select')];
    v.spec = window.readingExperiments.find((q) => q.ch === +figure.dataset.chapter);
  }
  const slider = (v.slider =
    v.inputs?.[0] ||
    v.pair?.querySelector('.atlas-controls input') ||
    figure.querySelector('input[type=range]:not(.rw input)'));
  v.illustrate = illustration(v);
  v.renderReading = (k, t, sample) => (sample ? renderSource(v, k, t, true) : v.drawRaw(k, t));
  direct(v);
  const taskIntro = host.querySelector('.rw-intro');
  let context;
  if (v.play) {
    context = document.createElement('div');
    context.className = 'rw-intro rw-setting';
    context.textContent = v.play.intro;
    host.prepend(context);
  }
  v.moment = () => {
    if (v.trial) return v.trial.u;
    if (v.clip) return el.currentTime / (el.duration || 9);
    if (!slider) return Number(el.dataset.time) || 0;
    const u = position(slider);
    return turn?.at === u ? points[turn.page] : u;
  };
  const surface = host.querySelector('.rw-view');
  // In the expanded spread the reader can reach the choices after the
  // stage has scrolled behind the sticky contents bar.
  host.addEventListener('click', (e) => {
    if (!e.isTrusted || !e.target.closest('.rw-choice,.rw-frame')) return;
    if (e.target.closest('.rw-frame') && book.classList.contains('rw-open')) return;
    const header =
      window.innerWidth <= 820 && !host.closest('dialog') ? document.querySelector('#contents') : null;
    const top = header?.getBoundingClientRect().bottom || 0;
    if (surface.getBoundingClientRect().top < top) {
      surface.style.scrollMarginTop = Math.max(0, top) + 8 + 'px';
      surface.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });
  const book = document.createElement('div');
  book.className = 'rw-folio';
  surface.after(book);
  const page = make(book, 'div', 'rw-page');
  const index = make(page, 'span', 'rw-index');
  const copy = make(page, 'div', 'rw-caption');
  const unfold = make(page, 'button', 'rw-unfold', '모두 읽기');
  unfold.setAttribute('aria-expanded', 'false');
  unfold.onclick = () => {
    const open = book.classList.toggle('rw-open');
    unfold.setAttribute('aria-expanded', String(open));
    unfold.textContent = open ? '한 컷씩' : '모두 읽기';
    cue('page');
  };
  const deck = make(book, 'div', 'rw-strip');
  deck.setAttribute('role', 'group');
  deck.setAttribute('aria-label', '장면을 누르면 그 순간에서 멈춥니다');
  const cards = marks.map((_, j) => {
    const button = make(deck, 'button', 'rw-frame');
    const picture = make(button, 'canvas', 'rw-mini');
    picture.width = picture.height = 1;
    picture.setAttribute('aria-hidden', 'true');
    make(button, 'span', 'rw-number', String(j + 1));
    const caption = make(button, 'span', 'rw-line');
    button.onclick = () => jump(j);
    button.onkeydown = (e) => {
      let other = { ArrowLeft: j - 1, ArrowRight: j + 1, Home: 0, End: 3 }[e.key];
      if (other === undefined) return;
      e.preventDefault();
      other = Math.max(0, Math.min(3, other));
      cards[other].button.focus({ preventScroll: true });
      jump(other);
    };
    return { button, picture, caption };
  });
  let current = -1,
    key,
    lines,
    points,
    rendered,
    turn;
  // A two-position switch can have two story pages at the same setting.
  // Keep the page the reader chose until the underlying setting changes.
  slider?.addEventListener('input', () => {
    turn = undefined;
  });
  function jump(j) {
    const t = points[j];
    if (v.game) v.endGame();
    if (v.saved) v.leaveCompare();
    if (v.trial) v.seekTrial(t);
    else if (el.storySeek) el.storySeek(t);
    else if (v.clip) {
      el.pause();
      el.currentTime = t * (el.duration || 9);
    } else if (slider) {
      change(slider, t);
      turn = { at: position(slider), page: j };
    }
    cue(v.play?.sounds?.[j] || 'page');
    v.refresh();
  }
  function redraw(engine) {
    // Compare just the miniature foreground. Preserve fully animated stories
    // and experiments. Tiny differences often come from a single moving dot.
    let previous,
      quiet = 0;
    const inspect =
      !v.trial &&
      !v.play &&
      !v.illustrate &&
      v.pair &&
      v.episode !== 1 &&
      v.el.dataset.kind === 'example' &&
      !v.popupChecked;
    const trial = v.trial;
    const view = { floor: v.floor, yaw: 0.04, pitch: 0.08, zoom: 0.97 };
    for (const [j, { picture }] of cards.entries()) {
      picture.width = 268;
      picture.height = 140;
      const ctx = picture.getContext('2d', { alpha: false });
      engine.render(ctx, view, (k) => {
        if (trial) trialScene(k, v, trial.i, points[j]);
        else renderSource(v, k, points[j]);
      });
      if (inspect) {
        const pixels = ctx.getImageData(0, 0, 268, 140).data;
        let changes = 0;
        if (previous) {
          for (let i = 0; i < pixels.length; i += 4) {
            if (
              Math.abs(previous[i] - pixels[i]) +
                Math.abs(previous[i + 1] - pixels[i + 1]) +
                Math.abs(previous[i + 2] - pixels[i + 2]) >
              82
            )
              changes++;
          }
          if (changes < 660) quiet++;
        }
        previous = pixels;
      }
    }
    if (inspect) {
      v.popupChecked = true;
      // A central subject with no left-hand clue must stay visible on
      // page one. The two hand-positioned openings use a row layout.
      const hasLead = [...v.el.querySelectorAll('use,rect,text')].some((node) => {
        const bounds = node.getBBox();
        const box = v.el.viewBox.baseVal;
        return bounds.width > 0 && bounds.x + bounds.width / 2 < box.x + 0.256 * box.width;
      });
      if (quiet >= 2 && hasLead) {
        v.popup = true;
        redraw(engine);
      }
    }
  }
  v.updateBook = (engine) => {
    const trial = v.trial;
    const nextKey = trial
      ? ['trial', trial.i, v.goal, v.gravity].join(':')
      : 'source' +
        (v.gravity || 0) +
        ':' +
        (v.inputs
          ?.slice(1)
          .map((x) => x.value)
          .join(',') || '');
    if (nextKey !== key) {
      key = nextKey;
      current = -1;
      rendered = false;
      points = trial ? marks : v.steps.length ? tracks : marks;
      lines = storyText(v);
      for (const [j, { caption, button }] of cards.entries()) {
        caption.textContent = lines[j];
        button.setAttribute('aria-label', j + 1 + '장면 · ' + stageNames[j] + ' · ' + lines[j]);
      }
    }
    const j = at(points, clamp(v.moment()));
    if (j !== current) {
      current = j;
      cards.forEach(({ button }, n) => button.setAttribute('aria-current', String(n === j)));
      index.textContent = j + 1 + ' / 4';
      copy.textContent = lines[j];
      book.dataset.page = j + 1;
    }
    if (context) {
      context.hidden = !!trial;
      if (taskIntro) taskIntro.hidden = !trial;
    }
    book.hidden = !!(v.game || v.saved);
    if (!rendered && !book.hidden) {
      redraw(engine);
      rendered = true;
    }
  };
  v.releaseBook = () => {
    for (const { picture } of cards) picture.width = picture.height = 1;
    rendered = false;
  };
}
