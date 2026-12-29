import { adam, blankLike, dimensions, initialize, random, run, shapes } from './gpt.js?v=1';

const version = 'reader-tiny-gpt-1';
const maxVocab = 512,
  maxText = 20000,
  maxMerges = 16,
  maxToken = 8;
const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
const validSeed = (seed) => integer(seed, 0, 0xffffffff);
const validText = (s, min, max = maxText) =>
  typeof s === 'string' &&
  s.length <= max * 2 &&
  !/[\uD800-\uDFFF]/u.test(s) &&
  integer(Array.from(s).length, min, max);

function requireValid(condition, message = '모델 파일의 형식이나 값이 올바르지 않습니다.') {
  if (!condition) throw new Error(message);
}

function merge(ids, [a, b, result]) {
  const output = [];
  for (let i = 0; i < ids.length; i++) {
    if (ids[i] === a && ids[i + 1] === b) {
      output.push(result);
      i++;
    } else output.push(ids[i]);
  }
  return output;
}

export function encode({ lexicon, merges }, text) {
  const lookup = new Map(lexicon.map((token, id) => [token, id]));
  const unseen = [...new Set(text)].filter((c) => !lookup.has(c));
  requireValid(
    !unseen.length,
    '사전에 없는 글자가 있습니다. 훈련 글에 추가해 주세요. ' +
      unseen
        .slice(0, 10)
        .map((c) => JSON.stringify(c))
        .join(', '),
  );
  return merges.reduce(
    merge,
    Array.from(text, (c) => lookup.get(c)),
  );
}

function dictionary(text, tokenizer, previous) {
  // New characters get new rows. Existing IDs and merge ranks never move.
  const lexicon = [...new Set([...(previous?.lexicon || []), ...text])];
  requireValid(
    lexicon.length <= maxVocab,
    '사전에는 최대 512개 조각을 넣을 수 있습니다. 서로 다른 글자 수를 줄여 주세요.',
  );
  const merges = previous?.merges || [];
  let ids = encode({ lexicon, merges }, text);
  if (tokenizer === 'subword' && !previous) {
    while (merges.length < maxMerges && lexicon.length < maxVocab && ids.length >= 4) {
      const pairs = new Map();
      for (let i = 1; i < ids.length; i++) {
        const a = ids[i - 1],
          b = ids[i],
          key = maxVocab * a + b;
        pairs.set(key, (pairs.get(key) || 0) + 1);
      }
      let best = null,
        count = 1;
      for (const [key, frequency] of pairs) {
        if (frequency <= count) continue;
        const a = Math.floor(key / maxVocab),
          b = key % maxVocab;
        const term = lexicon[a] + lexicon[b];
        if (term.includes('\n') || !validText(term, 2, maxToken) || lexicon.includes(term)) continue;
        best = [a, b, lexicon.length];
        count = frequency;
      }
      if (!best) break;
      lexicon.push(lexicon[best[0]] + lexicon[best[1]]);
      merges.push(best);
      ids = merge(ids, best);
    }
  }
  return { lexicon, merges, ids };
}

function copyInto(destination, source) {
  for (const key of Object.keys(destination)) destination[key].set(source[key]);
  return destination;
}

export function prepare({ text, tokenizer = 'char', seed = 42 }, previous = null) {
  requireValid(validText(text, 2), '훈련할 글을 2자 이상 20,000자 이하로 적어 주세요.');
  if (previous) {
    tokenizer = previous.tokenizer;
    seed = previous.seed;
  }
  requireValid(
    validSeed(seed) && ['char', 'subword'].includes(tokenizer),
    '사전 방식과 초기값을 확인해 주세요.',
  );
  const { lexicon, merges, ids } = dictionary(text, tokenizer, previous);
  requireValid(ids.length >= 2, '학습할 토큰이 두 개 이상 필요합니다. 훈련할 글을 더 적어 주세요.');
  const weights = initialize(lexicon.length, seed);
  const first = blankLike(weights),
    second = blankLike(weights);
  if (previous) {
    copyInto(weights, previous.weights);
    copyInto(first, previous.first);
    copyInto(second, previous.second);
  }
  const model = {
    version,
    dimensions,
    seed,
    text,
    tokenizer,
    lexicon,
    merges,
    ids,
    weights,
    before: copyInto(blankLike(weights), weights),
    first,
    second,
    steps: previous?.steps ?? 0,
    cursor: previous?.cursor ?? seed,
  };
  refresh(model);
  return model;
}

function windowAt(ids, start) {
  const end = Math.min(start + dimensions.context, ids.length - 1);
  return [ids.slice(start, end), ids.slice(start + 1, end + 1)];
}

function refresh(model) {
  const sample = windowAt(model.ids, 0);
  model.lossBefore = run(model.before, ...sample).loss;
  model.lossAfter = run(model.weights, ...sample).loss;
}

export function step(model) {
  model.cursor = (Math.imul(model.cursor, 1664525) + 1013904223) >>> 0;
  const windows = Math.max(1, model.ids.length - dimensions.context);
  const start = Math.floor((model.cursor / 4294967296) * windows);
  const { loss, gradients } = run(model.weights, ...windowAt(model.ids, start));
  requireValid(Number.isFinite(loss), '손실을 계산하지 못했습니다. 모델을 다시 만들어 주세요.');
  adam(model.weights, gradients, model.first, model.second, ++model.steps);
  return loss;
}

export function finish(model) {
  model.lossAfter = run(model.weights, ...windowAt(model.ids, 0)).loss;
  requireValid(Number.isFinite(model.lossAfter), '학습 결과를 확인할 수 없습니다.');
}

export function describe(model) {
  const { text, tokenizer, seed, steps, lexicon, lossBefore, lossAfter } = model;
  return {
    text,
    tokenizer,
    seed,
    steps,
    lossBefore,
    lossAfter,
    lexicon,
    vocab: lexicon.length,
    tokens: model.ids.length,
    params: Object.values(model.weights).reduce((n, w) => n + w.length, 0),
  };
}

function probabilities(logits, temperature) {
  const max = Math.max(...logits);
  const p = logits.map((score) => Math.exp((score - max) / temperature));
  const sum = p.reduce((a, b) => a + b);
  return p.map((value) => value / sum);
}

export function generate(model, { prompt, seed = 42, temperature = 0, count = 16 }) {
  requireValid(validText(prompt, 1), '시작할 글을 1자 이상 20,000자 이하로 적어 주세요.');
  requireValid(
    validSeed(seed) &&
      integer(count, 1, 128) &&
      Number.isFinite(temperature) &&
      temperature >= 0 &&
      temperature <= 3,
    '온도는 0~3, 이어 쓸 길이는 1~128토큰으로 정해 주세요.',
  );
  const { lexicon } = model;
  const ids = encode(model, prompt);
  const used = ids.slice(-dimensions.context);
  let top;
  function complete(weights) {
    const next = random(seed);
    const context = used.slice(),
      output = [];
    for (let i = 0; i < count; i++) {
      const scores = run(weights, context).logits.subarray(-lexicon.length);
      if (i === 0 && weights === model.weights) {
        const raw = probabilities(scores, 1);
        top = lexicon
          .map((token, id) => ({ token, id, probability: raw[id] }))
          .sort((a, b) => b.probability - a.probability)
          .slice(0, 5);
      }
      let choice;
      if (temperature === 0) choice = scores.indexOf(Math.max(...scores));
      else {
        const p = probabilities(scores, temperature);
        let draw = next();
        choice = 0;
        while (choice < p.length - 1 && draw >= p[choice]) draw -= p[choice++];
      }
      output.push(lexicon[choice]);
      context.push(choice);
      if (context.length > dimensions.context) context.shift();
    }
    return output.join('');
  }
  const before = complete(model.before),
    after = complete(model.weights);
  return {
    prompt,
    before,
    after,
    top,
    inputTokens: ids.length,
    usedTokens: used.length,
    truncated: ids.length > used.length,
  };
}

const fields = ['weights', 'before', 'first', 'second'];

export function serialize(model) {
  const { seed, text, tokenizer, lexicon, merges, steps, cursor } = model;
  const record = { version, dimensions, seed, text, tokenizer, lexicon, merges, steps, cursor };
  for (const key of fields) record[key] = model[key];
  return JSON.stringify(record, (_, value) => (value instanceof Float64Array ? Array.from(value) : value));
}

export function restore(json) {
  const limit = 12 * 1024 * 1024;
  requireValid(
    typeof json === 'string' && json.length <= limit && new TextEncoder().encode(json).length <= limit,
    '12 MiB 이하의 모델 JSON 파일을 선택해 주세요.',
  );
  let record;
  try {
    record = JSON.parse(json);
  } catch {
    throw new Error('JSON 파일을 읽지 못했습니다.');
  }
  requireValid(
    record?.version === version && Object.entries(dimensions).every(([k, v]) => record.dimensions?.[k] === v),
    '이 코스에서 내보낸 같은 버전의 GPT 파일을 선택해 주세요.',
  );
  const { lexicon, merges, tokenizer, text, seed, cursor, steps } = record;
  requireValid(validSeed(seed) && validSeed(cursor) && integer(steps, 0, 1e9) && validText(text, 2));
  requireValid(
    ['char', 'subword'].includes(tokenizer) &&
      Array.isArray(lexicon) &&
      integer(lexicon.length, 1, maxVocab) &&
      lexicon.every((token) => validText(token, 1, maxToken)) &&
      new Set(lexicon).size === lexicon.length &&
      Array.isArray(merges) &&
      merges.length <= (tokenizer === 'char' ? 0 : maxMerges),
  );
  const defined = new Set();
  for (const pair of merges) {
    requireValid(Array.isArray(pair) && pair.length === 3);
    const [a, b, id] = pair;
    requireValid(
      integer(id, 1, lexicon.length - 1) &&
        integer(a, 0, id - 1) &&
        integer(b, 0, id - 1) &&
        !defined.has(id) &&
        lexicon[id] === lexicon[a] + lexicon[b] &&
        (Array.from(lexicon[a]).length === 1 || defined.has(a)) &&
        (Array.from(lexicon[b]).length === 1 || defined.has(b)),
    );
    defined.add(id);
  }
  requireValid(lexicon.every((term, i) => defined.has(i) || Array.from(term).length === 1));
  const ids = encode(record, text);
  requireValid(ids.length >= 2);
  const model = { version, dimensions, seed, cursor, steps, lexicon, merges, tokenizer, text, ids };
  const schema = shapes(lexicon.length);
  for (const field of fields) {
    const data = record[field];
    requireValid(data && Object.keys(data).length === Object.keys(schema).length);
    model[field] = {};
    for (const [key, [rows, cols]] of Object.entries(schema)) {
      const w = data[key];
      requireValid(
        Array.isArray(w) &&
          w.length === rows * (cols || 1) &&
          w.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e6 && (field !== 'second' || v >= 0)),
      );
      model[field][key] = Float64Array.from(w);
    }
  }
  refresh(model);
  requireValid(Number.isFinite(model.lossAfter) && Number.isFinite(model.lossBefore));
  return model;
}
