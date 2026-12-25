import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, waves, spin, detector } from '../assets/immersive/motion.js';

function record(draw) {
  const calls = [];
  const view = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...args) => {
          for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value), method);
          calls.push([method, ...args]);
        },
    },
  );
  draw(view);
  return calls;
}
test('equal horizontal motion, drop proportional to force and elapsed time squared', () => {
  function positions(u, gravity) {
    const balls = record((k) => launch(k, { floor: 2.1, gravity }, (u + 2) / 3)).filter(
      (e) => e[0] === 'ball',
    );
    const reference = balls.find((e) => e[1] === '#5cfce1');
    const actual = balls.find((e) => e[1] === '#ffaf48');
    if (reference) assert.equal(reference[2], actual[2]);
    return [actual[2], (reference?.[3] ?? 1.06) - actual[3]];
  }
  const [x, drop] = positions(0.5, 1.85);
  assert.ok(Math.abs(drop * 4 - positions(1, 1.85)[1]) < 1e-9);
  assert.equal(positions(0.5, 0)[0], x);
  assert.equal(positions(0.5, 0)[1], 0);
  assert.ok(Math.abs(positions(0.5, 0.925)[1] * 2 - drop) < 1e-9);
});
test('in phase waves add and opposite phases cancel across the full sample', () => {
  for (const t of [0, 0.5, 1]) {
    const lines = record((k) => waves(k, t)).filter((e) => e[0] === 'rod' && e[8] === 0.034);
    assert.equal(lines.length, 252);
    for (let i = 0; i < 84; i++) {
      const a = lines[i][3] - 1.52,
        b = lines[i + 84][3] - 0.09,
        sum = lines[i + 168][3] + 1.34;
      assert.ok(Math.abs(a + b - sum) < 1e-9);
      if (t === 1) assert.ok(Math.abs(sum) < 1e-9);
      if (!t) assert.ok(Math.abs(sum - 2 * a) < 1e-9);
    }
  }
});
test('spin lab converts the existing z-up vectors into the y-up scene', () => {
  const v = {
    figure: { querySelectorAll: () => [{ value: '90' }] },
    spin: ([a]) => {
      assert.equal(a, 90);
      return {
        vectors: [
          { label: 'x', end: [1, 0, 0] },
          { label: 'z', end: [0, 0, 1] },
        ],
      };
    },
  };
  const tips = record((k) => spin(k, v)).filter((e) => e[0] === 'ball' && e[5] === 0.079);
  assert.equal(tips.length, 2);
  assert.equal(tips[0][2] - tips[1][2], 1.8);
  assert.equal(tips[1][3] - tips[0][3], 1.8);
});
test('electron impacts accumulate without paths between detections', () => {
  for (const [t, count] of [
    [0, 0],
    [0.66, 29],
    [1, 58],
  ]) {
    const scene = record((k) => detector(k, { floor: 2.24 }, t));
    assert.equal(scene.filter(([method, c]) => method === 'ball' && c === '#ffaf48').length, count);
    assert.equal(scene.filter(([method, c]) => method === 'rod' && c === '#ffaf48').length, 0);
  }
});

import { crossing } from '../assets/immersive/crossing.js';
import { story9 } from '../assets/immersive/story9.js';
import { define9 } from '../assets/immersive/define9.js';
import { labStory } from '../assets/immersive/labStory.js';
import { filters, flip } from '../assets/immersive/motion.js';

test('four distinct pictures even when a lab has only two choices', () => {
  function pages(draw) {
    const frames = [0, 1 / 3, 2 / 3, 1].map((u) => {
      const commands = record((k) => draw(k, u)).filter(([kind]) => kind !== 'text');
      assert.ok(commands.length > 0);
      return JSON.stringify(commands);
    });
    assert.equal(new Set(frames).size, 4);
  }
  pages(crossing);
  for (const scene of [flip, filters]) pages((k, u) => scene(k, {}, u));
  for (const code of [33, 34, 41, 43, 51, 65, 71, 77, 83, 85]) {
    const v = {
      episode: Math.floor(code / 10),
      figure: { dataset: { chapter: code % 10 } },
      inputs: [{}, { value: 0 }],
    };
    pages((k, u) => labStory(k, v, u));
  }
  for (let i = 0; i < 19; i++) {
    const ch = Math.min(6, Math.floor(i / 3) + 1),
      n = i - 3 * (ch - 1) + 1;
    const v = { pair: { dataset: { ch: String(ch), n: String(n) } } };
    pages((k, u) => story9(k, v, u));
    if ([11, 13, 21, 33, 41, 42, 51, 61, 64].includes(ch * 10 + n)) pages((k, u) => define9(k, v, u));
  }
});
