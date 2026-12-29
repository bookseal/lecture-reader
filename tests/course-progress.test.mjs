import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as tick } from 'node:timers/promises';
import { readerDestination } from '../functions/_reader/access.js';
import { manualCompletion, syncSlugs } from '../functions/_reader/progress-config.js';
import { createProgress } from '../courses/llm/progress.js';

const slug = 'course-llm-v1';
const ids = ['01-01', '01-02'];

function storage() {
  const data = new Map();
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
}

function setup(t) {
  const localStorage = storage(), sessionStorage = storage();
  t.after(() => { delete globalThis.window; });
  return {
    localStorage,
    open(readerAccount, lessons = ids) {
      globalThis.window = Object.assign(new EventTarget(), {
        localStorage, sessionStorage, readerAccount, document: new EventTarget(),
      });
      return createProgress(lessons);
    },
  };
}

function server(account = 'test', initial = {}) {
  const requests = [];
  const record = { slug, positionRevision: 0, correctQuizzes: {}, answers: {}, ...initial };
  return {
    session: Promise.resolve({ signedIn: true, account, syncSlugs }),
    requests, record,
    async progressRequest(change) {
      if (!change) return { records: [{ slug: 'build-an-llm' }, structuredClone(record)] };
      requests.push(change);
      if (change.slug !== slug) throw Error('wrong slug');
      if (change.quiz) {
        const { id, answer, correct } = change.quiz;
        record.answers[id] = answer;
        if (correct) record.correctQuizzes[id] = true;
      } else if (change.positionRevision === record.positionRevision) {
        record.position = change.position;
        record.positionRevision++;
      } else return { conflict: true, record: structuredClone(record) };
      return { record: structuredClone(record) };
    },
  };
}

test('one independent course slug and a local login return URL', () => {
  assert.equal(syncSlugs.filter(item => item === slug).length, 1);
  assert.equal(manualCompletion.has(slug), false);
  const request = new Request('https://reader.example/api/account/login');
  for (const url of ['/courses/llm/#01-01', '/episodes/14/#c1', '/index.html']) {
    assert.equal(readerDestination(request, url), url);
  }
  for (const url of ['//other.example/courses/llm/', '/courses/other/', '/courses/llm/extra']) {
    assert.equal(readerDestination(request, url), '/');
  }
});

test('guest reload and review retain earned marks but show the latest choice', async t => {
  const { open, localStorage } = setup(t);
  localStorage.setItem('reader:build-an-llm', 'untouched');
  const a = open();
  a.visit(ids[0]);
  await a.ready;
  a.answer(ids[0], 2, 3, true);
  a.answer(ids[0], 1, 0, true);
  a.answer(ids[0], 3, 1, false);
  a.succeed(ids[0]);
  assert.equal(a.state().completed, 0);
  a.answer(ids[0], 3, 2, true);
  a.answer(ids[0], 1, 3, false);
  a.succeed(ids[0]);
  a.visit(ids[1]);
  a.visit('invalid');
  a.answer(ids[1], 1, -1, true);
  a.answer(ids[1], 0, 0, true);
  a.succeed('invalid');
  const b = open();
  await b.ready;
  const { completed, lessons, last } = b.state();
  assert.equal(last, ids[1]);
  assert.equal(completed, 1);
  assert.deepEqual(lessons[ids[0]], {
    answers: { 1: 3, 2: 3, 3: 2 }, correct: [1, 2, 3], experiment: true, done: true,
  });
  assert.deepEqual(lessons[ids[1]].answers, {});
  assert.equal(localStorage.getItem('reader:build-an-llm'), 'untouched');
});

test('guest memory survives a readable but full storage area and retries on next write', async t => {
  const { open, localStorage } = setup(t);
  const a = open();
  await a.ready;
  a.visit(ids[0]);
  const set = localStorage.setItem;
  localStorage.setItem = () => { throw Error('quota'); };
  a.answer(ids[0], 1, 1, true);
  a.answer(ids[0], 2, 0, true);
  assert.deepEqual(a.state().lessons[ids[0]].correct, [1, 2]);
  assert.match(a.state().sync, /이 화면에서만/);
  localStorage.setItem = set;
  a.succeed(ids[0]);
  const b = open();
  await b.ready;
  assert.deepEqual(b.state().lessons[ids[0]].correct, [1, 2]);
  assert.equal(b.state().lessons[ids[0]].experiment, true);
});

test('all 74 lessons require three correct answers plus an experiment', async t => {
  const all = [6, 7, 3, 4, 12, 12, 8, 4, 11, 7].flatMap((count, module) =>
    Array.from({ length: count }, (_, i) =>
      String(module + 1).padStart(2, '0') + '-' + String(i + 1).padStart(2, '0')));
  const { open } = setup(t);
  const a = open(undefined, all);
  await a.ready;
  for (const id of all) for (const n of [1, 2, 3]) a.answer(id, n, 0, true);
  assert.equal(a.state().completed, 0);
  for (const id of all) a.succeed(id);
  assert.equal(a.state().completed, 74);
});

test('parallel account edits merge across devices and stay independent of guest marks', async t => {
  const { open } = setup(t);
  const guest = open();
  await guest.ready;
  guest.succeed(ids[1]);
  const api = server();
  const a = open(api);
  a.visit(ids[0]);
  await a.ready;
  assert.equal(a.state().lessons[ids[1]].experiment, false);
  api.record.positionRevision++;
  api.record.correctQuizzes['q-01-01-1'] = true;
  a.visit(ids[1]);
  a.answer(ids[0], 2, 2, true);
  a.answer(ids[0], 3, 3, true);
  a.succeed(ids[0]);
  a.succeed(ids[0]);
  await tick();
  assert.deepEqual(api.requests.filter(c => c.position).map(c => c.positionRevision), [0, 1, 2]);
  assert.equal(api.requests.filter(c => c.quiz).length, 3);
  assert.equal(a.state().completed, 1);
  const device = setup(t).open(api);
  await device.ready;
  assert.equal(device.state().last, ids[1]);
  assert.equal(device.state().completed, 1);
  const b = open();
  await b.ready;
  assert.equal(b.state().completed, 0);
  assert.equal(b.state().lessons[ids[1]].experiment, true);
});

test('offline edits survive reload, retry online and never follow another login', async t => {
  const { open } = setup(t);
  const api = server();
  const offline = { ...api, progressRequest: async () => { throw Error('offline'); } };
  const a = open(offline);
  await a.ready;
  a.answer(ids[1], 1, 0, true);
  await tick();
  assert.match(a.state().sync, /저장하지 못했습니다/);
  const other = server('other');
  const b = open(other);
  await b.ready;
  assert.deepEqual(b.state().lessons[ids[1]].correct, []);
  assert.equal(other.requests.length, 0);
  const c = open(offline);
  await c.ready;
  assert.deepEqual(c.state().lessons[ids[1]].correct, [1]);
  offline.progressRequest = api.progressRequest;
  window.dispatchEvent(new Event('online'));
  await tick();
  assert.equal(api.record.answers['q-01-02-1'], '0');
  assert.equal(api.record.correctQuizzes['q-01-02-1'], true);
  const d = open(api);
  await d.ready;
  assert.equal(api.requests.length, 1);
});
