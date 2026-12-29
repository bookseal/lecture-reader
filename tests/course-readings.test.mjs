import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parts } from '../courses/llm/curriculum.js';
import { readings, questions, experiments } from '../courses/llm/content.js';

test('published readings have complete sections and belong to one module each', () => {
  const ids = new Set(),
    seen = new Set();
  for (const mod of parts.flatMap((p) => p.modules)) {
    const published = mod.lessons.filter((l) => Object.hasOwn(readings, l.id));
    if (!published.length) continue;
    assert.equal(published.length, mod.lessons.length, mod.id);
    for (const { id } of published) {
      ids.add(id);
      assert.ok(readings[id].length >= 2, id);
      for (const { title, paragraphs } of readings[id]) {
        assert.ok(title.trim() && paragraphs.length, id);
        for (const p of paragraphs) {
          assert.ok(p.trim() && !seen.has(p), id + ' ' + p);
          seen.add(p);
        }
      }
    }
  }
  assert.equal(ids.size, Object.keys(readings).length);
  if (ids.size < 74) assert.deepEqual(questions, {});
  if (Object.values(questions).flat().length < 222) assert.deepEqual(experiments, {});
});
