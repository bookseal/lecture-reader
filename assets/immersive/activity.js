import { cue, soundButton } from './feedback.js?v=touch1';
import { language } from './language.js?v=cast2';
import { people } from './people.js?v=cast2';
import { science } from './science.js?v=cast2';
import { launch } from './motion.js?v=cast2';

import { intro } from './intro.js?v=cast2';
import { tokens } from './tokens.js?v=cast2';
import { transform } from './transform.js?v=cast2';
import { outputs } from './outputs.js?v=cast2';
import { pretrain } from './pretrain.js?v=cast2';

export const chapters = {
  12: { 1: language({ episode: 12 }), ...pretrain },
  14: { ...intro, ...tokens, ...transform, ...outputs },
};

const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const teal = '#67ffe5',
  gold = '#ffb442';
const force = (p) => (1.85 * p) / 80;

export function lesson(v) {
  if (v.launch) return shooting(v);
  if (v.detector || (v.wave && !v.clip)) return science(v);
  if (chapters[v.episode] && (v.book || v.first)) return chapters[v.episode][v.chapter || 1];
  if (v.first) return language(v) || people(v) || science(v);
}

function shooting(v) {
  return {
    question:
      '공 두 개를 같은 높이에서 오른쪽으로 쏘는 연습장이에요. 두 공은 같은 빠르기로 출발해요. 민트색 공은 그대로 두고 주황색 공만 아래로 당길 수 있어요. 힘을 조절한 뒤 두 공을 발사해 주황색 공을 고리에 넣어 보세요.',
    choices: [{ label: '두 공 발사' }],
    draw(k, i, u) {
      const t = Math.min(1, u / 0.75),
        y = 1.06 - force(v.goal);
      launch(k, v, (2 + t) / 3);
      const success = hits(v);
      const color = success && t === 1 ? teal : gold;
      target(k, v, color);
      if (t === 1 && success) burst(k, 4.04, y, 0.3, (u - 0.75) * 4, color);
    },
  };
}
export function target(k, v, color = gold) {
  const y = 1.06 - force(v.goal);
  for (const r of [0.38, 0.45]) k.ring(color, 4.04, y, 0, r, true, 0, 0.88);
  k.glow(color, 4.04, y, 0.12, 1.64, 0.69);
  k.rod(color, 4.31, y, 0, 4.7, y, 0, 0.036, true);
}
export function hits(v) {
  return Math.abs(force(v.goal) - v.gravity) <= 0.16;
}
export function burst(k, x, y, z, u, c) {
  if (u >= 1) return;
  const r = 0.1 + u * 1.9;
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4,
      d = r * (0.55 + 0.44 * Math.abs(Math.sin(i * 4)));
    k.ball(
      i % 2 ? c : '#fff4af',
      x + d * Math.cos(a),
      y + d * Math.sin(a) - 0.55 * u * u,
      z + u * Math.cos(i * 7),
      0.06 * (1 - u),
      true,
    );
  }
  k.ring(c, x, y, z, r * (1 - u * 0.1), true, 0.45, 0);
  k.glow(c, x, y, z, 3.8 * (1 - u), 0.76);
}
function node(parent, tag, cl, copy) {
  const item = document.createElement(tag);
  if (cl) item.className = cl;
  if (copy) item.textContent = copy;
  parent.append(item);
  return item;
}
function button(parent, copy, fn, cl) {
  const el = node(parent, 'button', cl, copy);
  el.type = 'button';
  el.onclick = fn;
  return el;
}
function say(panel) {
  const label = node(panel, 'div', 'rw-feedback');
  label.setAttribute('role', 'status');
  return label;
}

function stopSource(v) {
  const toggle = v.figure.querySelector('.play,.diagram-toggle');
  if (toggle && /멈|정지/.test(toggle.textContent)) toggle.click();
  if (v.pair) {
    const range = v.pair.querySelector('.atlas-controls input');
    range.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (v.clip) v.el.pause();
}
// Cues follow what moves in each set, e.g. keys, turning dials, page
// rustles, latching plugs and stamps. Several opening and final scenes
// define a specific cue directly on the task.
const soundtrack = {
  12: 'dial page page type type page stamp page dial dial plug page type type type stamp dial page stamp dial type plug'.split(
    ' ',
  ),
  14: 'type stamp page dial stamp page page plug type page type plug click stamp type plug click page plug type plug plug page dial plug dial click plug stamp page plug dial dial dial plug dial click'.split(
    ' ',
  ),
};

// Chapters have their own first frame. Replaying, seeking or leaving the
// notebook must keep the selected intervention and its observed outcome.
function chapterStory(v, panel, task) {
  const { host } = v;
  const heading = node(host, 'div', 'rw-intro');
  host.prepend(heading);
  node(heading, 'strong', '', task.title);
  node(heading, 'div', 'rw-question', task.question);
  const badge = host.querySelector('.rw-badge');
  const row = node(panel, 'div', 'rw-options');
  const buttons = task.choices.map(({ label }, i) => button(row, label, () => play(i), 'rw-choice'));
  const feedback = say(panel);
  const hint = node(panel, 'div', 'rw-next');
  const transport = node(panel, 'div', 'rw-transport');
  const pause = button(
    transport,
    '멈춤',
    () => {
      if (v.anim) freeze();
      else play(v.trial.i, v.trial.u === 1 ? 0 : v.trial.u);
    },
    'rw-back',
  );
  const time = node(transport, 'label', 'rw-time', '과정');
  const slider = node(time, 'input');
  slider.type = 'range';
  slider.min = 0;
  slider.max = 100;
  const viewed = new Set();
  function freeze() {
    v.anim = null;
    pause.textContent = v.trial.u === 1 ? '다시 보기' : '계속 보기';
  }
  function show(u) {
    const { i } = v.trial;
    v.trial.u = u;
    slider.value = Math.round(u * 100);
    if (u === 1) {
      viewed.add(i);
      feedback.textContent = task.choices[i].result;
      const next = buttons.findIndex((_, j) => !viewed.has(j));
      hint.textContent = next < 0 ? '' : '다음 비교  →  ' + task.choices[next].label;
      buttons.forEach((b, j) => b.classList.toggle('rw-seen', viewed.has(j)));
      pause.textContent = '다시 보기';
    } else {
      if (feedback.textContent) feedback.textContent = '';
      if (hint.textContent) hint.textContent = '';
    }
  }
  v.seekTrial = (t) => {
    show(t);
    freeze();
  };
  slider.onpointerdown = freeze;
  slider.oninput = () => {
    show(Number(slider.value) / 100);
    freeze();
    v.refresh();
  };
  function play(i, from = 0, manual = true) {
    const option = task.choices[i];
    v.trial = { task, i, u: from };
    badge.textContent = option.label;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const sound = task.sound || soundtrack[v.episode][v.chapter - 1] || 'start';
    if (manual) cue(sound);
    pause.textContent = '멈춤';
    show(from);
    if (!manual && reduced?.matches) return freeze();
    v.animate(12800 * (1 - from), (t) => {
      const u = from + (1 - from) * t;
      if (manual && !reduced?.matches) {
        if (t === 1) cue(viewed.size === buttons.length - 1 && !viewed.has(i) ? 'success' : 'next');
        else if (v.trial.u < 0.54 && u >= 0.54) cue(sound === 'stamp' ? 'stamp' : 'click');
      }
      show(t === 1 ? 1 : u);
    });
  }
  play(0, 0, false);
}

function story(v, panel, task) {
  const { host } = v;
  const heading = node(host, 'div', 'rw-intro');
  host.prepend(heading);
  node(heading, 'div', 'rw-question', task.question);
  const row = node(panel, 'div', 'rw-options');
  let last = -1;
  const choices = task.choices.map(({ label }, i) => button(row, label, () => choose(i), 'rw-choice'));
  const reset = button(row, '원래 그림', () => v.leave(), 'rw-back');
  reset.hidden = true;
  const feedback = say(panel);
  const timeline = node(panel, 'label', 'rw-time', '실험 과정');
  timeline.hidden = true;
  const scrub = node(timeline, 'input');
  scrub.type = 'range';
  scrub.min = 0;
  scrub.max = 100;
  // Taking hold at an endpoint may not change its value, so the browser
  // won't necessarily emit an input event. Stop playback on intent as well.
  scrub.onpointerdown = () => {
    v.anim = null;
  };
  scrub.onkeydown = (event) => {
    if (/^(Arrow(Left|Right|Up|Down)|Home|End|PageUp|PageDown)$/.test(event.key)) v.anim = null;
  };
  scrub.oninput = () => {
    if (!v.trial) return;
    v.anim = null;
    v.trial.u = +scrub.value / 100;
    feedback.textContent = v.trial.u === 1 ? task.choices[last].result : '';
    v.refresh();
  };
  let next;
  if (v.launch) {
    v.goal = 60;
    v.landing = () =>
      hits(v)
        ? '주황 공이 고리를 통과했어요!'
        : v.gravity > force(v.goal)
          ? '고리 아래로 떨어졌어요. 다음엔 힘을 줄여 볼까요?'
          : '고리 위를 지났어요. 다음엔 힘을 키워 볼까요?';
    const field = host.querySelector(':scope > label');
    timeline.remove();
    row.before(field);
    field.querySelector('input').oninput = (e) => {
      v.gravity = force(+e.target.value);
      field.querySelector('output').value = e.target.value + '%';
      ready();
    };
    next = button(row, '다른 높이', () => {
      v.goal = { 60: 90, 90: 35, 35: 60 }[v.goal];
      ready();
    });
    next.hidden = true;
    function ready() {
      if (!v.trial) stopSource(v);
      choices[0].removeAttribute('aria-pressed');
      v.anim = null;
      host.classList.add('rw-solving');
      v.trial = { task, i: 0, u: 0 };
      next.hidden = true;
      reset.hidden = false;
      feedback.textContent = '힘을 정했으면 두 공을 쏴 보세요. 민트색 공은 곧장 날아가요.';
      v.refresh();
    }
  }
  function choose(i, manual = true) {
    if (!v.trial) stopSource(v);
    if (manual) cue(v.launch ? 'fire' : 'start');
    last = i;
    v.trial = { task, i, u: 0 };
    reset.hidden = false;
    if (next) next.hidden = true;
    choices.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    timeline.hidden = v.launch;
    feedback.textContent = '';
    scrub.value = 0;
    host.classList.add('rw-solving');
    if (!manual && reduced?.matches) return;
    v.animate(v.launch ? 5600 : 11200, (t) => {
      v.trial.u = t;
      scrub.value = Math.round(100 * t);
      if (t === 1) {
        if (v.launch) {
          const success = hits(v);
          next.hidden = !success;
          cue(success ? 'success' : 'miss');
          feedback.textContent = success
            ? '통과했어요! 가로로 간 거리는 같은데 주황색 공만 아래로 떨어졌어요. 고리 높이를 바꿔 다시 쏴 볼까요?'
            : v.gravity > force(v.goal)
              ? '공이 고리 아래로 지나갔어요. 아래로 당기는 힘을 줄여 다시 쏴 보세요.'
              : '공이 고리 위로 지나갔어요. 아래로 당기는 힘을 더 키워 보세요.';
        } else {
          feedback.textContent = task.choices[i].result;
          if (manual && !reduced?.matches) cue('next');
        }
      }
    });
  }
  v.seekTrial = (t) => {
    if (!v.launch) {
      scrub.value = Math.round(t * 100);
      scrub.oninput();
      return;
    }
    v.anim = null;
    v.trial.u = t;
    feedback.textContent =
      t === 1
        ? hits(v)
          ? '두 공이 같은 시간에 도착했어요. 주황 공은 고리를 통과했어요.'
          : v.gravity > force(v.goal)
            ? '아래로 너무 많이 떨어졌어요. 당기는 힘을 줄여 보세요.'
            : '고리 위를 지났어요. 아래로 당기는 힘을 키워 보세요.'
        : '';
    next.hidden = t !== 1 || !hits(v);
  };
  v.leave = () => {
    v.anim = null;
    v.trial = null;
    feedback.textContent = '';
    reset.hidden = timeline.hidden = true;
    if (next) next.hidden = true;
    host.classList.remove('rw-solving');
    choices.forEach((b) => b.removeAttribute('aria-pressed'));
    v.refresh();
  };
  // Start with a worked example. Paired illustrations must stay in sync
  // until a reader explicitly chooses to run a different experiment.
  if (v.first && !v.launch && !v.pair) choose(0, false);
  // Keep the diagram and its own controls available at any time.
  const controls = v.pair || v.figure;
  for (const evt of ['click', 'input'])
    controls.addEventListener(evt, (e) => {
      if (v.trial && !e.target.closest('.rw') && e.target.closest('button,input,select')) v.leave();
    });
}

// A reversible intervention: save the drawing commands at one time, then let the
// reader move a vertical divider. Render both from the same camera even after orbit.
export function record(draw) {
  const commands = [];
  draw(
    new Proxy(
      {},
      {
        get:
          (_, name) =>
          (...args) =>
            commands.push([name, args]),
      },
    ),
  );
  const replay = (kit) => {
    for (const [name, args] of commands) kit[name](...args);
  };
  replay.same = (other) => other.signature() === replay.signature();
  replay.signature = () =>
    JSON.stringify(commands, (_, x) => (typeof x === 'number' ? Math.round(x * 100) : x));
  return replay;
}

function comparison(v, row, panel) {
  const { figure, pair } = v;
  const range =
    pair?.querySelector('.atlas-controls input') || figure.querySelector('input[type=range]:not(.rw input)');
  const stages = v.steps;
  const change = (value) => {
    if (stages.length === 3) stages[value ? 2 : 0].click();
    else if (range && !v.lab) {
      range.value = value ? range.max || 100 : range.min || 0;
      range.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (v.clip) v.clipMoment = value ? 0.87 : 0.11;
  };
  const compare = button(
    row,
    v.lab ? '지금 결과 고정' : stages.length === 3 ? '처음과 끝 비교' : '두 장면 비교',
    () => {
      if (v.saved) {
        finish();
        return;
      }
      cue('page');
      v.endGame?.();
      stopSource(v);
      change(0);
      v.saved = record(v.draw);
      v.divider = 50;
      change(1);
      // A wave can be back at its starting position by the end of a cycle.
      if (range && !v.lab && v.saved.same(record(v.draw))) {
        const min = Number(range.min),
          max = Number(range.max || 100);
        for (const n of [0.5, 0.38, 0.72, 0.17, 0.54, 0.86]) {
          range.value = min + n * (max - min);
          range.dispatchEvent(new Event('input', { bubbles: true }));
          if (!v.saved.same(record(v.draw))) break;
        }
      }
      compare.textContent = '비교 끝내기';
      const slide = node(v.host.querySelector('.rw-view'), 'input', 'rw-divider');
      slide.type = 'range';
      slide.min = 0;
      slide.max = 100;
      slide.value = 50;
      slide.setAttribute('aria-label', '두 장면의 경계선');
      const overlay = node(v.host.querySelector('.rw-view'), 'div', 'rw-split');
      node(overlay, 'span', '', v.lab ? '고정' : '처음');
      node(overlay, 'span', '', '현재');
      slide.oninput = () => {
        v.divider = Number(slide.value);
        overlay.style.left = slide.value + '%';
        overlay.style.setProperty(
          '--handle',
          'clamp(-' + slide.value + 'cqw + 19px,0px,' + (100 - slide.value) + 'cqw - 19px)',
        );
        v.refresh();
      };
      const tip = node(
        panel,
        'div',
        'rw-hint',
        pair
          ? '화살표를 밀어 처음과 지금 모습을 비교해 보세요. 두 그림 아래 시간 막대로 오른쪽 장면을 바꿀 수 있어요.'
          : v.lab
            ? '아래에서 조건을 바꿔 보세요. 경계선을 밀면 바꾸기 전과 후를 비교할 수 있어요.'
            : '그림 가운데 선을 좌우로 밀어 보세요. 왼쪽에 처음 모습이 남아 있어요.',
      );
      // Keep the observation and its explanation together. Readers can
      // uncover the change themselves before revealing the answer.
      const outcome =
        stages.length === 3
          ? stages[2].dataset.note || stages[2].title
          : pair?.querySelector('.atlas-bridge')?.textContent.trim();
      const why = outcome && node(panel, 'details', 'rw-reveal');
      if (why) {
        node(why, 'summary', '', pair ? '두 그림은 어떻게 이어질까요?' : '마지막에 무엇이 달라졌나요?');
        node(why, 'div', '', outcome);
        why.ontoggle = () => {
          if (why.open) cue('next');
        };
      }
      v.clearCompare = () => {
        if (why) why.remove();
        slide.remove();
        overlay.remove();
        tip.remove();
      };
      v.refresh();
    },
    'rw-compare',
  );
  const original = compare.textContent;
  function finish() {
    v.saved = null;
    v.clipMoment = null;
    v.clearCompare?.();
    v.clearCompare = null;
    compare.textContent = original;
    v.refresh();
  }
  v.leaveCompare = finish;
  if (v.clip)
    for (const event of ['input', 'click']) v.host.querySelector('label').addEventListener(event, finish);
}

// Pick a description to actually reveal the corresponding frame. Captions and
// frame indexes come from the same buttons that drive the original illustration.
function sequence(v, row, panel) {
  const captions = v.steps.map((b) => b.dataset.note || b.title);
  const open = button(
    row,
    '순서 맞추기',
    () => {
      if (v.game) {
        v.endGame();
        return;
      }
      cue('start');
      v.leaveCompare();
      v.steps[0].click();
      v.game = node(panel, 'div', 'rw-game');
      open.textContent = '그만하기';
      let index = 0;
      const prompt = node(
        v.game,
        'div',
        'rw-question',
        '첫 장면이에요. 지금 그림과 맞는 설명을 고르면 다음 장면이 열려요.',
      );
      const opts = node(v.game, 'div', 'rw-options');
      const feedback = say(v.game);
      const arrangements = [
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
        [0, 2, 1],
      ];
      const order = arrangements[Math.floor(Math.random() * arrangements.length)];
      for (const i of order) {
        const b = button(opts, captions[i], () => {
          if (i !== index) {
            cue('miss');
            feedback.textContent = '그 일은 조금 뒤에 일어나요. 지금 그림과 맞는 설명을 다시 골라 보세요.';
            return;
          }
          index++;
          v.steps[Math.min(index, 2)].click();
          b.disabled = true;
          b.textContent = index + ' ✓  ' + captions[i];
          v.pulse();
          cue(index === 3 ? 'success' : 'next');
          feedback.textContent =
            index === 3
              ? '마지막에 달라진 점을 확인해 보세요. ' + captions[2]
              : index + '단계가 맞아요. 이제 ' + (index + 1) + '단계 그림을 보세요.';
          prompt.textContent =
            index === 3
              ? '세 장면을 차례로 이었어요.'
              : '지금 보이는 ' + (index + 1) + '단계에서는 무엇이 달라졌나요?';
          if (index === 3)
            for (const j of [0, 1, 2]) opts.append(opts.querySelector('[data-step="' + j + '"]'));
        });
        b.dataset.step = i;
      }
    },
    'rw-practice',
  );
  v.endGame = () => {
    v.game?.remove();
    v.game = null;
    open.textContent = '순서 맞추기';
  };
}

function clue(v, row, panel) {
  const other = v.pair?.querySelector(
    '.atlas-view[data-kind="' + (v.el.dataset.kind === 'example' ? 'definition' : 'example') + '"]',
  );
  const here = v.figure.querySelector('figcaption')?.textContent.trim();
  const there = other?.querySelector('figcaption')?.textContent.trim();
  const words = [
    ...new Set([...v.el.querySelectorAll('text')].map((t) => t.textContent.trim()).filter(Boolean)),
  ];
  if (!there && words.length < 2) return;
  const open = button(
    row,
    there ? '그림 설명 고르기' : '빈칸 채우기',
    () => {
      if (v.game) {
        v.endGame();
        return;
      }
      cue('start');
      v.leaveCompare();
      stopSource(v);
      v.game = node(panel, 'div', 'rw-game');
      open.textContent = '그만하기';
      const correct = there ? here : words[Math.floor(Math.random() * words.length)];
      const candidates = there
        ? [correct, there]
        : [correct, ...words.filter((t) => t !== correct).slice(0, 2)];
      const labels = [...v.el.querySelectorAll('text')].filter((t) => t.textContent.trim());
      if (!there) v.missing = labels.findLast((t) => t.textContent.trim() === correct);
      const readable =
        !there &&
        node(
          v.game,
          'div',
          'rw-readout',
          labels.map((t) => (t === v.missing ? '【 ? 】' : t.textContent.trim())).join('  ·  '),
        );
      const prompt = node(
        v.game,
        'div',
        'rw-question',
        there
          ? '위 그림과 짝을 이루는 문장은 어느 쪽일까요?'
          : '그림에서 물음표로 가린 곳에 들어갈 말을 골라 보세요.',
      );
      const opts = node(v.game, 'div', 'rw-options');
      const feedback = say(v.game);
      const slot = Math.floor(Math.random() * candidates.length);
      [candidates[0], candidates[slot]] = [candidates[slot], candidates[0]];
      for (const word of candidates) {
        button(opts, word, () => {
          if (word !== correct) {
            cue('miss');
            feedback.textContent = there
              ? '그 문장은 짝이 되는 다른 그림의 설명이에요. 두 그림에서 무엇이 달라졌는지 보세요.'
              : '이 말은 그림의 다른 자리에 있어요. 연결된 곳을 살펴보세요.';
            return;
          }
          if (readable) readable.remove();
          v.missing = null;
          v.pulse();
          cue('success');
          prompt.textContent = there ? '두 그림을 연결해 볼까요?' : '정답은 ‘' + correct + '’입니다.';
          feedback.textContent = there
            ? here + ' ' + (v.pair.querySelector('.atlas-bridge')?.textContent || there)
            : here;
          opts.remove();
        });
      }
      v.refresh();
    },
    'rw-practice',
  );
  v.endGame = () => {
    v.game?.remove();
    v.game = null;
    v.missing = null;
    open.textContent = there ? '그림 설명 고르기' : '빈칸 채우기';
    v.refresh();
  };
}

export function attach(v) {
  const task = lesson(v);
  const { host, figure } = v;
  v.lab = figure.matches('.reader-lab');
  v.pair = figure.closest('.atlas-pair');
  v.steps = [...figure.querySelectorAll('.motion-controls [role=group] button')];
  v.animate = (ms, tick) => {
    if (reduced?.matches) {
      tick(1);
      v.anim = null;
    } else v.anim = { ms, tick, start: null };
    v.refresh();
  };
  v.pulse = () => v.animate(820, (t) => (v.spark = t));
  const panel = document.createElement('div');
  panel.className = 'rw-activity';
  host.querySelector('.rw-view').after(panel);
  if (task) {
    if (v.book) chapterStory(v, panel, task);
    else story(v, panel, task);
  } else {
    const row = node(panel, 'div', 'rw-options');
    if (v.steps.length === 3) sequence(v, row, panel);
    else if (v.pair) clue(v, row, panel);
    comparison(v, row, panel);
    figure.addEventListener('click', (e) => {
      if (e.isTrusted && v.game && e.target.closest('.motion-controls,.diagram-toggle')) v.endGame();
    });
  }
  soundButton(host);
  // Only deliberate actions should make sound. The player invokes the same
  // controls programmatically to seek and to prepare comparisons.
  figure.addEventListener('click', (e) => {
    if (!e.isTrusted || e.target.closest('.rw')) return;
    if (e.target.closest('.motion-controls [role=group] button,.lab-controls button')) cue('click');
    else if (e.target.closest('.play')) cue('start');
  });
  host.dataset.activity = task ? 'story' : v.steps.length === 3 ? 'sequence' : v.pair ? 'pair' : 'compare';
}
