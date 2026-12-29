import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parts } from '../courses/llm/curriculum.js';
import { readings, questions } from '../courses/llm/content.js';
import { arrange } from '../courses/llm/quiz.js';

const modules = parts.flatMap((p) => p.modules);
const ids = modules.flatMap((m) => m.lessons.map((l) => l.id));
const rendered = arrange(ids, questions);
test('three distinct questions with four explanations and a passage per question', () => {
  assert.equal(Object.keys(readings).length, 74);
  assert.deepEqual(Object.keys(rendered), Object.keys(questions));
  const prompts = new Set(),
    notes = new Set();
  for (const mod of modules) {
    const published = mod.lessons.filter((l) => questions[l.id]);
    if (!published.length) continue;
    assert.equal(published.length, mod.lessons.length);
    for (const { id } of published) {
      assert.equal(rendered[id].length, 3, id);
      rendered[id].forEach(({ prompt, section, options, correct }, i) => {
        const key = id + '/' + (i + 1);
        assert.ok(prompt.trim() && !prompts.has(prompt.trim()), key);
        prompts.add(prompt.trim());
        assert.ok(Number.isInteger(section) && readings[id][section], key);
        assert.equal(questions[id][i].length, 6, key);
        assert.equal(options.length, 4, key);
        assert.equal(new Set(options.map((o) => o[0].trim())).size, 4, key);
        assert.deepEqual(options[correct], questions[id][i][2], key);
        for (const choice of options) {
          assert.equal(choice.length, 2, key);
          assert.ok(choice[0].trim() && choice[1].trim(), key);
          assert.ok(!notes.has(choice[1].trim()), key + ' duplicate feedback ' + choice[1]);
          notes.add(choice[1].trim());
        }
      });
    }
  }
  assert.equal(notes.size, 12 * Object.keys(questions).length);
});

test('fixed answer positions stay balanced across all 222 questions during rollout', () => {
  const option = ['option', 'note'];
  const example = ['prompt', 0, option, option, option, option];
  const all = arrange(ids, Object.fromEntries(ids.map((id) => [id, [example, example, example]])));
  const count = [0, 0, 0, 0];
  for (const id of ids) {
    for (const q of all[id]) count[q.correct]++;
    if (questions[id]) assert.deepEqual(arrange(ids, { [id]: questions[id] })[id], rendered[id]);
  }
  assert.deepEqual(count, [56, 56, 55, 55]);
});
