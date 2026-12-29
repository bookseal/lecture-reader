import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parts } from '../courses/llm/curriculum.js';
import { readings, questions, experiments } from '../courses/llm/content.js';

test('unique instruments with a deliberate input, feedback and one detailed mechanism per module', () => {
  const titles = new Set(),
    actions = new Set(),
    targets = new Set();
  assert.equal(Object.keys(readings).length, 74);
  assert.equal(Object.values(questions).flat().length, 222);
  for (const m of parts.flatMap((p) => p.modules)) {
    const published = m.lessons.filter((l) => experiments[l.id]);
    if (!published.length) continue;
    assert.equal(published.length, m.lessons.length);
    assert.equal(published.filter((l) => experiments[l.id].hero).length, 1, m.id);
    for (const { id } of published) {
      const lab = experiments[id];
      for (const s of [lab.title, lab.control, lab.task, lab.story, lab.limit]) assert.ok(s.trim(), id);
      titles.add(lab.title);
      actions.add(lab.build.toString());
      targets.add(lab.task);
      assert.equal(new Set(lab.steps).size, lab.steps.length, id);
      assert.ok(lab.steps.length >= 2, id);
      const states = lab.steps.map((_, i) => lab.model(i, 0.5));
      assert.ok(!states[0].pass, id);
      assert.ok(
        states.some((s) => s.pass),
        id,
      );
      for (const s of states) {
        assert.ok(s.why && s.value !== undefined, id);
        for (const v of Object.values(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), id);
      }
      assert.ok(new Set(states.map((s) => JSON.stringify([s.value, s.why]))).size > 1, id);
    }
  }
  for (const set of [titles, actions, targets]) assert.equal(set.size, Object.keys(experiments).length);
});
