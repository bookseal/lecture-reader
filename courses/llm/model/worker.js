import { describe, finish, generate, prepare, restore, serialize, step } from './session.js?v=1';

let model = null,
  stopRequested = false;
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

function storage(action, json) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('reader-tiny-gpt', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('models');
    request.onerror = request.onblocked = () => reject(new Error('브라우저 저장소를 열지 못했습니다.'));
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction('models', action === 'load' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('models');
        const op =
          action === 'load'
            ? store.get('latest')
            : action === 'save'
              ? store.put(json, 'latest')
              : store.delete('latest');
        if (action === 'save') {
          const { steps, vocab } = describe(model);
          store.put({ steps, vocab }, 'summary');
        } else if (action === 'clear') store.delete('summary');
        tx.oncomplete = () => resolve(op.result);
        tx.onabort = () => reject(new Error('브라우저 저장소 작업을 마치지 못했습니다.'));
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

async function persist(type) {
  let saved = false;
  try {
    await storage('save', serialize(model));
    saved = true;
  } catch {
    if (type === 'saved') throw new Error('저장하지 못했습니다. 모델 파일을 내보내 주세요.');
  }
  postMessage({ type, info: describe(model), saved });
  if (!saved)
    postMessage({
      type: 'warning',
      message: '이 브라우저에 저장하지 못했습니다. 모델 파일을 내보내 주세요.',
    });
}

async function train(request) {
  const total = request.steps;
  if (!Number.isInteger(total) || total < 1 || total > 2000)
    throw new Error('학습 횟수를 1~2,000 사이의 정수로 적어 주세요.');
  if (!request.reset && !model) throw new Error('이어서 학습하려면 모델을 먼저 만들거나 불러와 주세요.');
  stopRequested = false;
  const active = prepare(request, request.reset ? null : model);
  let completed = 0;
  // Yield regularly so the worker can receive a stop message mid-training.
  while (completed < total && !stopRequested) {
    const start = performance.now();
    let loss;
    do {
      loss = step(active);
      completed++;
    } while (completed < total && performance.now() - start < 45);
    postMessage({ type: 'progress', info: describe(active), step: completed, total, loss });
    if (completed < total) await pause();
  }
  finish(active);
  model = active;
  await persist(completed < total ? 'stopped' : 'done');
}

async function handle(request) {
  switch (request.type) {
    case 'init': {
      let json;
      try {
        json = await storage('load');
      } catch {
        postMessage({ type: 'empty' });
        postMessage({
          type: 'warning',
          message: '브라우저 저장소를 열 수 없습니다. 학습 후 파일을 내보내 주세요.',
        });
        return;
      }
      if (!json) return postMessage({ type: 'empty' });
      model = restore(json);
      return postMessage({ type: 'ready', info: describe(model) });
    }
    case 'clear':
      try {
        await storage('clear');
      } catch {
        throw new Error('저장된 모델을 삭제하지 못했습니다. 브라우저의 저장 설정을 확인해 주세요.');
      }
      model = null;
      return postMessage({ type: 'empty' });
    case 'preview': {
      const { lexicon, ids } = prepare(request);
      return postMessage({ type: 'samples', lexicon, ids });
    }
    case 'train':
      return train(request);
    case 'import':
      model = restore(request.json);
      return persist('imported');
  }
  if (!model) throw new Error('먼저 모델을 학습시키거나 파일에서 불러와 주세요.');
  switch (request.type) {
    case 'save':
      return persist('saved');
    case 'export':
      return postMessage({ type: 'exported', json: serialize(model) });
    case 'generate':
      return postMessage({ type: 'generated', ...generate(model, request) });
    default:
      throw new Error('지원하지 않는 모델 작업입니다.');
  }
}

// Serialize changes (including storage commits), but never queue a stop
// behind the long-running training command that needs to receive it.
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  if (data.type === 'stop') {
    stopRequested = true;
    return;
  }
  queue = queue
    .then(() => handle(data))
    .catch((error) => postMessage({ type: 'error', message: error.message }));
};
