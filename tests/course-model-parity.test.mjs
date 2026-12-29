import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { run } from '../courses/llm/model/gpt.js';
import { finish, generate, prepare, serialize, step } from '../courses/llm/model/session.js';

// uv run --no-project --with torch --with numpy env READER_TORCH_PYTHON=python node --test tests/course-model-parity.test.mjs
const python = process.env.READER_TORCH_PYTHON;
test(
  'PyTorch notebook matches JS logits, all gradients, training and JSON inference',
  {
    skip: python ? false : 'Set READER_TORCH_PYTHON to a Python interpreter with torch installed.',
  },
  (t) => {
    const path = new URL('../courses/llm/model/tiny-gpt.ipynb', import.meta.url);
    const cells = JSON.parse(readFileSync(path, 'utf8')).cells;
    const source = cells
      .filter((c) => c.cell_type === 'code')
      .map((c) => c.source.join(''))
      .join('\n\n');
    const m = prepare({ text: '오늘 비가 와요. 오늘 비가 와요.', seed: 42 });
    const raw = run(m.weights, m.ids.slice(0, -1), m.ids.slice(1));
    for (let i = 0; i < 100; i++) step(m);
    finish(m);
    const check = `
import sys
data = json.load(sys.stdin)
assert ids == encode(data["text"], data["lexicon"], data["merges"])
p = TinyGPT(len(data["lexicon"]))
read_weights(p, data["before"])
x, y = sample(ids)
scores = p(x)
loss = F.cross_entropy(scores, y)
loss.backward()
grads = {("output" if k == "output.weight" else k): v.grad.flatten().tolist()
         for k, v in p.named_parameters()}
read_weights(p, data["weights"])
print(json.dumps(dict(logits=scores.detach().flatten().tolist(), loss=loss.item(),
                      gradients=grads, trained=evaluate(model, ids), restored=evaluate(p, ids),
                      output=greedy(model, PROMPT, 8), imported=greedy(p, PROMPT, 8))))
`;
    const result = spawnSync(python, ['-c', source + '\n' + check], {
      encoding: 'utf8',
      input: serialize(m),
      maxBuffer: 16 * 1024 * 1024,
      timeout: 60000,
    });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, result.stderr);
    const pt = JSON.parse(result.stdout.trim().split('\n').at(-1));
    function maxError(a, b) {
      assert.equal(a.length, b.length);
      return a.reduce((d, value, i) => Math.max(d, Math.abs(value - b[i])), 0);
    }
    const logits = maxError(raw.logits, pt.logits);
    const gradients = Math.max(
      ...Object.keys(raw.gradients).map((k) => maxError(raw.gradients[k], pt.gradients[k])),
    );
    const trained = Math.abs(pt.trained - m.lossAfter);
    t.diagnostic(
      JSON.stringify({ maxLogitError: logits, maxGradientError: gradients, trainedLossError: trained }),
    );
    assert.ok(logits < 1e-9 && gradients < 1e-9);
    assert.ok(Math.abs(pt.loss - raw.loss) < 1e-9);
    assert.ok(trained < 1e-8 && Math.abs(pt.restored - m.lossAfter) < 1e-9);
    assert.equal(pt.output, generate(m, { prompt: '오늘', count: 8 }).after);
    assert.equal(pt.imported, pt.output);
  },
);
