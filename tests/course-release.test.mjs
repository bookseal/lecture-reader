import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parts } from '../courses/llm/curriculum.js';
import { readings, questions, experiments } from '../courses/llm/content.js';
import { arrange } from '../courses/llm/quiz.js';

test('the integrated course has all three activities on every lesson', () => {
  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  assert.equal(ids.length, 74);
  for (const entries of [readings, questions, experiments])
    assert.deepEqual(Object.keys(entries).sort(), ids);
  const bank = Object.values(arrange(ids, questions)).flat();
  assert.equal(bank.length, 222);
  assert.deepEqual(
    [0, 1, 2, 3].map((n) => bank.filter((q) => q.correct === n).length),
    [56, 56, 55, 55],
  );
  assert.equal(new Set(bank.flatMap((q) => q.options.map(([, note]) => note.trim()))).size, 888);
  assert.equal(Object.values(experiments).filter((l) => l.hero).length, 10);
  for (const id of ids) {
    const doc = readFileSync(
      new URL('../courses/llm/labs/' + id.slice(0, 2) + '.md', import.meta.url),
      'utf8',
    );
    assert.ok(doc.includes(id), id + ' design missing');
  }
});
