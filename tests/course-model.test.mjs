import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dimensions, initialize, run, shapes } from '../courses/llm/model/gpt.js';
import {
  describe,
  encode,
  finish,
  generate,
  prepare,
  restore,
  serialize,
  step,
} from '../courses/llm/model/session.js';

const text = '오늘 비가 와요. 오늘 비가 와요.';
const train = (model, n) => {
  for (let i = 0; i < n; i++) step(model);
  finish(model);
  return model;
};

test('causal masking keeps every earlier logit independent of future tokens', () => {
  const w = initialize(6, 47);
  assert.deepEqual(dimensions, { context: 32, width: 32, heads: 4, layers: 2, hidden: 128 });
  const prefix = [1, 5, 2, 3];
  const a = run(w, prefix).logits;
  const b = run(w, prefix.concat(5, 4)).logits;
  assert.deepEqual(a, b.slice(0, a.length));
  assert.notDeepEqual(a.slice(-6), run(w, [2, 5, 2, 3]).logits.slice(-6));
  assert.throws(() => run(w, [6]));
  assert.throws(() => run(w, Array(33).fill(1)));
});

test('finite differences agree with backprop in every parameter group', () => {
  const w = initialize(5, 73);
  const x = [3, 1, 3, 4, 2],
    y = [1, 3, 4, 2, 3];
  const { gradients } = run(w, x, y);
  for (const key in shapes(5)) {
    const d = gradients[key];
    let i = 0;
    for (let j = 1; j < d.length; j++) if (Math.abs(d[j]) > Math.abs(d[i])) i = j;
    assert.ok(Math.abs(d[i]) > 1e-9, key);
    const initial = w[key][i],
      epsilon = 1e-6;
    w[key][i] = initial + epsilon;
    const high = run(w, x, y).loss;
    w[key][i] = initial - epsilon;
    const low = run(w, x, y).loss;
    w[key][i] = initial;
    assert.ok(Math.abs(d[i] - (high - low) / (2 * epsilon)) < 1e-6, key);
  }
});

test('fixed-seed CPU training learns a Korean continuation and updates both blocks', () => {
  const m = train(prepare({ text, seed: 42 }), 100);
  const info = describe(m);
  assert.equal(info.steps, 100);
  assert.equal(info.tokens, 19);
  assert.equal(info.params, 27008);
  assert.ok(Math.abs(info.lossBefore - 2.1241641836028364) < 1e-10);
  assert.ok(Math.abs(info.lossAfter - 0.016604878628645146) < 1e-7);
  for (const key in m.weights) assert.notDeepEqual(m.weights[key], m.before[key], key);
  const result = generate(m, { prompt: '오늘', count: 8 });
  assert.equal(result.after, ' 비가 와요. ');
  assert.notEqual(result.before, result.after);
  assert.equal(result.top[0].token, ' ');
  assert.ok(result.top[0].probability > 0.95);
  const opts = { prompt: text.repeat(4), temperature: 1.5, count: 16, seed: 4 };
  const long = generate(m, opts);
  assert.ok(long.truncated);
  assert.equal(long.usedTokens, 32);
  assert.equal(long.inputTokens, 76);
  assert.deepEqual(generate(m, opts), long);
  assert.equal(generate(m, { ...opts, prompt: opts.prompt.slice(-32) }).after, long.after);
  assert.throws(() => generate(m, { prompt: '🌸' }), /사전에 없는/);
  assert.throws(() => generate(m, { prompt: '오', temperature: -1 }));
  assert.throws(() => generate(m, { prompt: '오', count: 129 }));
});

test('subwords, astral characters and spaces round-trip; new tokens preserve previous IDs and weights', () => {
  const sample = '🌙 달이 뜬다\n🌙 달이 뜬다';
  const m = train(prepare({ text: sample, tokenizer: 'subword' }), 3);
  assert.ok(m.merges.length);
  assert.ok(m.ids.length < Array.from(sample).length);
  assert.equal(m.ids.map((i) => m.lexicon[i]).join(''), sample);
  const next = prepare({ text: sample + '\n별이 뜬다' }, m);
  assert.deepEqual(next.lexicon.slice(0, m.lexicon.length), m.lexicon);
  assert.deepEqual(encode(next, sample), m.ids);
  for (const key in next.weights) {
    assert.deepEqual(next.weights[key].slice(0, m.weights[key].length), m.weights[key]);
  }
  const restored = restore(serialize(train(next, 2)));
  assert.deepEqual(restored.ids, next.ids);
  assert.deepEqual(restored.merges, next.merges);
});

test('JSON preserves the optimizer, sample cursor, comparison model and exact next step', () => {
  const m = train(prepare({ text: text.repeat(4) }), 6);
  const loaded = restore(serialize(m));
  assert.deepEqual(loaded, m);
  const continued = train(prepare({ text: m.text }, loaded), 4);
  train(m, 4);
  assert.deepEqual(m.weights, continued.weights);
  assert.deepEqual(continued.before, loaded.weights);
  assert.equal(continued.steps, 10);
  assert.equal(continued.lossBefore, loaded.lossAfter);
});

test('reject damaged, oversized or incompatible models before replacing current state', () => {
  assert.throws(() => prepare({ text: '가' }));
  assert.throws(() => prepare({ text: '가'.repeat(20001) }));
  assert.throws(() =>
    prepare({ text: Array.from({ length: 513 }, (_, i) => String.fromCodePoint(1000 + i)).join('') }),
  );
  assert.throws(() => restore('invalid JSON'));
  assert.throws(() => restore(' '.repeat(12 * 1024 * 1024 + 1)), /12 MiB/);
  const saved = serialize(prepare({ text }));
  for (const change of [
    (m) => (m.version = 'next'),
    (m) => (m.dimensions.width = 64),
    (m) => (m.lexicon[0] = m.lexicon[1]),
    (m) => m.merges.push([0, 1, 3]),
    (m) => (m.steps = -1),
    (m) => m.weights.output.pop(),
    (m) => (m.weights.position[0] = null),
    (m) => (m.second.token[0] = -1),
    (m) => (m.before['final.weight'][1] = 1e100),
    (m) => delete m.first.token,
  ]) {
    const broken = JSON.parse(saved);
    change(broken);
    assert.throws(() => restore(JSON.stringify(broken)));
  }
});

import { compare } from '../courses/llm/model/baselines.js';
test('one-layer baseline learns each prefix independently from the observed counts', () => {
  assert.deepEqual(compare(0, 3, 0), { counts: [3, 1], probabilities: [0.5, 0.5] });
  for (let n = 0; n <= 4; n++) {
    assert.ok(Math.abs(compare(0, n, 80).probabilities[0] - n / 4) < 0.015);
    assert.ok(Math.abs(compare(1, n, 80).probabilities[0] - 0.25) < 0.001);
  }
});
