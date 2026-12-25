import { test } from 'node:test';
import assert from 'node:assert/strict';
import { people } from '../assets/immersive/touch/people.js';
import { physics } from '../assets/immersive/touch/physics.js';
import { nature } from '../assets/immersive/touch/nature.js';
import { language } from '../assets/immersive/touch/language.js';
import { loadPlays, direct } from '../assets/immersive/plays/casting.js';

function geometry(m, x, t) {
  const commands = [];
  const kit = new Proxy(
    {},
    {
      get:
        (_, key) =>
        (...args) => {
          for (const value of args)
            if (typeof value === 'number') assert.ok(Number.isFinite(value), m.title + ' ' + key);
          if (key !== 'text') commands.push([key, ...args]);
        },
    },
  );
  m.draw(kit, x, t);
  assert.ok(commands.length > 4, m.title);
  return JSON.stringify(commands);
}

function operate(m) {
  assert.ok(m.title && m.label && m.action && m.hint, m.title);
  assert.ok(Number.isInteger(m.steps) && m.steps >= 1, m.title);
  const choices = Array.from({ length: m.steps + 1 }, (_, i) => i / m.steps);
  const results = new Set(),
    labels = new Set();
  const left = geometry(m, 0, 1);
  let change = false;
  for (const x of choices) {
    const result = m.result(x),
      label = m.value(x);
    assert.ok(result && label && !/NaN|undefined|null/.test(result + label), m.title);
    results.add(result);
    labels.add(label);
    if (geometry(m, x, 1) !== left) change = true;
  }
  geometry(m, 1, 0);
  geometry(m, choices[Math.floor(m.steps / 2)], 0.46);
  assert.ok(change && results.size > 1 && labels.size > 1, m.title);
  for (const [x, title] of m.presets || []) assert.ok(title && choices.includes(x), m.title + ' ' + x);
}

for (let episode = 2; episode <= 11; episode++) {
  test('Playable museum exhibits in episode ' + episode, async () => {
    await loadPlays(episode);
    const atlas = (await import('../assets/immersive/tales/atlas' + episode + '.js')).default;
    const seq = episode <= 8 ? (await import('../assets/immersive/tales/seq' + episode + '.js')).default : [];
    for (const kind of ['example', 'definition', 'sequence']) {
      const pair = kind !== 'sequence';
      for (const [i, row] of (pair ? atlas : seq).entries()) {
        const storyCopy = kind === 'definition' ? row.slice(4) : row.slice(0, 4);
        const v = { episode, pair, el: { ordinal: i + 1, dataset: { kind }, storyCopy } };
        direct(v);
        const m = episode === 2 ? language(v) : episode >= 10 ? nature(v) : people(v);
        if (m.puzzle) {
          assert.equal(m.cast.length, 4);
          assert.equal(new Set(m.lines).size, 4);
          assert.equal(m.partial, pair);
          assert.deepEqual(m.lines, storyCopy);
        } else operate(m);
      }
    }
  });
}
for (const [episode, count] of [
  [12, 22],
  [14, 47],
]) {
  test('Every language lesson has a working control in episode ' + episode, () => {
    for (let chapter = 1; chapter <= count; chapter++) operate(language({ episode, chapter }));
  });
}
test('Mechanical, wave and optical controls drive the model across all settings', () => {
  for (const chapter of [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 32, 33,
  ]) {
    for (let n = 1; n <= 6; n++)
      for (const kind of ['example', 'definition']) {
        operate(physics({ chapter, pair: { dataset: { n } }, el: { dataset: { kind } } }));
      }
  }
});
