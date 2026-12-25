import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, lesson, record, hits } from '../assets/immersive/activity.js';

const scenes = [
  { episode: 1, launch: true, goal: 60, gravity: 1.85, floor: 2.1 },
  { episode: 1, detector: true },
  { episode: 1, wave: true },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((episode) => ({ episode, first: true })),
  ...[12, 14].flatMap((episode) =>
    Array.from({ length: episode === 12 ? 22 : 47 }, (_, j) => ({
      episode,
      chapter: j + 1,
      first: !j,
      book: true,
    })),
  ),
];

// The old diagrams changed text on three identical boxes. Ignore every
// label when checking motion, different outcomes, and chapter identity.
function geometry(task, i, t) {
  const scene = record((k) =>
    task.draw(new Proxy(k, { get: (kit, key) => (key === 'text' ? () => {} : kit[key]) }), i, t),
  );
  return scene.signature();
}

for (const view of scenes) {
  const task = lesson(view);
  test('interactive illustration ' + view.episode + ' ' + task.question, () => {
    const results = new Set();
    const shapes = new Set();
    assert.ok(task.choices.length >= (view.launch ? 1 : 2));
    for (const [i, option] of task.choices.entries()) {
      assert.ok(option.label);
      if (!view.launch) assert.ok(option.result.length > 10);
      let snapshot;
      for (let step = 0; step <= 20; step++) {
        snapshot = record((k) => task.draw(k, i, step / 20));
        snapshot(
          new Proxy(
            {},
            {
              get:
                (_, name) =>
                (...args) => {
                  assert.ok(['ball', 'glow', 'box', 'ring', 'mesh', 'text', 'rod', 'surface'].includes(name));
                  for (const arg of args.flat(3))
                    if (typeof arg === 'number') assert.ok(Number.isFinite(arg), name);
                },
            },
          ),
        );
      }
      assert.ok(snapshot.same(record((k) => task.draw(k, i, 1))));
      results.add(snapshot.signature());
      if (view.book) {
        const end = geometry(task, i, 1);
        assert.ok(
          [0, 0.25, 0.5, 0.75].some((t) => geometry(task, i, t) !== end),
          'static choice ' + option.label,
        );
        assert.ok(!shapes.has(end), 'only the words changed in ' + option.label);
        shapes.add(end);
      }
    }
    assert.equal(results.size, task.choices.length);
  });
}
test('each ring has reachable hits and misses on the same five-percent scale as the force slider', () => {
  for (const goal of [60, 90, 35]) {
    const view = { launch: true, goal, floor: 2.1 };
    const task = lesson(view);
    for (let p = 0; p <= 100; p += 5) {
      view.gravity = (p * 1.85) / 80;
      let ball;
      const scene = record((k) => task.draw(k, 0, 1));
      scene(
        new Proxy(
          {},
          {
            get: (_, key) => (c, x, y) => {
              if (key === 'ball' && c === '#ffaf48') ball = [x, y];
            },
          },
        ),
      );
      assert.equal(hits(view), Math.abs(p - goal) <= 5);
      assert.ok(Math.abs(ball[0] - 4.04) < 1e-9);
      assert.equal(ball[1], 1.06 - view.gravity);
    }
  }
});
test('comparison stores the original model when the reader changes the condition', () => {
  const v = { launch: true, goal: 60, gravity: 0, floor: 2.1 };
  const snapshot = () => record((k) => lesson(v).draw(k, 0, 1));
  const before = snapshot();
  v.gravity = 1.85;
  assert.ok(!before.same(snapshot()));
  v.gravity = 0;
  assert.ok(before.same(snapshot()));
});
test('every LLM chapter opens with a distinct physical scene and question', () => {
  const titles = new Set(),
    questions = new Set(),
    opened = new Set();
  for (const book of Object.values(chapters)) {
    for (const task of Object.values(book)) {
      assert.ok(task.title && !titles.has(task.title), task.title);
      assert.ok(task.question && !questions.has(task.question), task.question);
      const model = geometry(task, 0, 1);
      assert.ok(!opened.has(model), task.title);
      titles.add(task.title);
      questions.add(task.question);
      opened.add(model);
    }
  }
  assert.equal(opened.size, 69);
});

import { book12 } from '../assets/immersive/book12.js';
import { bookWords } from '../assets/immersive/bookWords.js';
import { bookReason } from '../assets/immersive/bookReason.js';

function checkStory(lines) {
  assert.equal(lines.length, 4);
  assert.equal(new Set(lines).size, 4);
  for (const line of lines) {
    assert.ok(line.trim().length > 3, line);
    assert.doesNotMatch(line, /undefined|null|<[^>]+>/);
  }
}

test('each language model choice has four distinct captions and four distinct non-text states', () => {
  const books = { 12: book12, 14: { ...bookWords, ...bookReason } };
  let branches = 0;
  for (const view of scenes.filter((v) => v.book)) {
    const task = lesson(view);
    const lines = books[view.episode][view.chapter];
    assert.equal(lines.length, task.choices.length);
    lines.forEach((story, i) => {
      checkStory(story);
      const frames = [0, 1 / 3, 2 / 3, 1].map((t) => geometry(task, i, t));
      assert.equal(new Set(frames).size, 4, [view.episode, view.chapter, i].join('/'));
      branches++;
    });
  }
  assert.equal(branches, 153);
});

test('story rows match the source order including hidden alternatives and source captions', async () => {
  const counts = [198, 15, 17, 16, 31, 23, 20, 36, 19, 54, 27];
  const sequences = [99, 25, 25, 24, 51, 37, 36, 60];
  for (const [i, count] of counts.entries()) {
    const { default: atlas } = await import('../assets/immersive/tales/atlas' + (i + 1) + '.js');
    assert.equal(atlas.length, count);
    for (const [index, row] of atlas.entries()) {
      if (i === 0 && (index === 161 || (index >= 162 && index <= 179) || index === 181)) {
        assert.equal(row, null);
        continue;
      }
      checkStory(row.slice(0, 4));
      checkStory(row.slice(4));
    }
    if (i >= sequences.length) continue;
    const { default: seq } = await import('../assets/immersive/tales/seq' + (i + 1) + '.js');
    assert.equal(seq.length, sequences[i]);
    for (const [j, row] of seq.entries()) {
      if (i === 0 && ((j >= 79 && j <= 89) || j === 91)) assert.equal(row, null);
      else checkStory(row);
    }
  }
});
