import test from 'node:test';
import assert from 'node:assert/strict';
import { lesson, record, hits } from '../assets/immersive/activity.js';

const scenes = [
  { episode: 1, launch: true, goal: 60, gravity: 1.85, floor: 2.1 },
  { episode: 1, detector: true },
  { episode: 1, wave: true },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14].map((episode) => ({ episode, first: true })),
];

for (const view of scenes) {
  const task = lesson(view);
  test('interactive illustration ' + view.episode + ' ' + task.question, () => {
    const results = new Set();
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
