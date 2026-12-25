import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPlays, direct, trialScene } from '../assets/immersive/plays/casting.js';
import { chapters } from '../assets/immersive/activity.js';
import { observations } from '../assets/immersive/plays/observations.js';
import { pairs } from '../assets/immersive/plays/physicsLeads.js';

// Titles and the four captions are deliberately excluded from the signature.
function frame(draw) {
  const commands = [];
  const k = new Proxy(
    {},
    {
      get:
        (_, key) =>
        (...args) => {
          if (key === 'text') return;
          for (const arg of args) if (typeof arg === 'number') assert.ok(Number.isFinite(arg), key);
          commands.push([key, ...args]);
        },
    },
  );
  draw(k);
  assert.ok(commands.length > 4);
  return JSON.stringify(commands);
}
function setting(text) {
  assert.ok(text?.length > 13, text);
  assert.doesNotMatch(text.replace(/[‘“][^’”]*[’”]/g, ''), /^[^.?!]*[?？]|undefined|null/);
}
for (let episode = 2; episode <= 11; episode++) {
  test('Every spread and timeline has a setting and four visual beats in episode ' + episode, async () => {
    await loadPlays(episode);
    const atlas = (await import('../assets/immersive/tales/atlas' + episode + '.js')).default;
    const tracks =
      episode <= 8 ? (await import('../assets/immersive/tales/seq' + episode + '.js')).default : [];
    const seen = new Map();
    for (const kind of ['example', 'definition', 'timeline']) {
      const pair = kind !== 'timeline';
      const times = pair ? [0, 1 / 3, 2 / 3, 1] : [0.065, 0.44, 0.715, 1];
      for (const [n, copy] of (pair ? atlas : tracks).entries()) {
        const ordinal = n + 1,
          storyCopy = kind === 'definition' ? copy.slice(4) : copy.slice(0, 4);
        const v = { episode, pair, el: { ordinal, dataset: { kind }, storyCopy }, renderReading() {} };
        direct(v);
        const key = kind + ' ' + ordinal;
        setting(v.play?.intro);
        const visuals = times.map((t) => frame((k) => v.play.draw(k, v, t)));
        assert.equal(new Set(visuals).size, 4, key);
        const fingerprint = visuals.join('\n');
        assert.ok(!seen.has(fingerprint), key + ' duplicates ' + seen.get(fingerprint));
        seen.set(fingerprint, key);
      }
    }
  });
}
test('Physics demonstrations and their repeat visits preserve the primary reading', () => {
  assert.equal(pairs.length, 198);
  assert.equal(observations.length, 100);
  for (const [i, lesson] of observations.entries()) {
    if (!lesson) continue;
    const chapter = Math.ceil(i / 3),
      samples = [];
    for (const visit of [0, 1]) {
      const v = {
        episode: 1,
        chapter,
        el: { storyCopy: [], ordinal: i, visit, dataset: {} },
        figure: { matches: () => false },
        renderReading(k, t) {
          samples.push(t);
        },
      };
      direct(v);
      setting(v.play.intro);
      frame((k) => v.play.draw(k, v, 0.44));
    }
    assert.deepEqual(samples, [0.44, 0.44]);
  }
  for (const both of pairs) if (both) both.forEach(setting);
});
test('Each study branch begins with context and has its own stage', () => {
  for (const episode of [12, 14]) {
    for (const [n, task] of Object.entries(chapters[episode])) {
      setting(task.question);
      const v = { chapter: +n, episode, trial: { task } };
      for (const i of task.choices.keys()) {
        const frames = [0, 1 / 3, 2 / 3, 1].map((t) => frame((k) => trialScene(k, v, i, t)));
        assert.equal(new Set(frames).size, 4, task.title);
      }
    }
  }
});
