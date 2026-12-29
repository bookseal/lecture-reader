// Local integration only. Exercise the real Reader account client and course UI;
// intercept session and record calls before they reach the static HTTP server.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = new URL(process.env.BASE || 'http://127.0.0.1:18541');
assert.equal(base.protocol, 'http:');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use a loopback test server only');
const home = base.origin + '/courses/llm/';
const slug = 'course-llm-v1';
const records = new Map();
const alpha = 'fixture-learner-a';
const beta = 'fixture-learner-b';
const lesson = '01-01';
const key = (n) => 'q-' + lesson + '-' + n;
const lab = 'lab-' + lesson;
const outbox = 'reader:' + slug + ':pending:' + alpha;
const errors = [];
const log = [];

// Mirror progress.js on Pages: the position uses compare-and-swap, while
// question PATCHes merge individual answers and never erase earned credit.
async function intercept(route, session) {
  const request = route.request(),
    url = new URL(request.url());
  assert.equal(url.origin, base.origin, 'non-local request');
  const account = session.account;
  if (url.pathname === '/api/reader-session') {
    return route.fulfill({ json: { available: true, signedIn: !!account, account, syncSlugs: [slug] } });
  }
  if (!url.pathname.startsWith('/api/')) return route.continue();
  assert.equal(url.pathname, '/api/account/progress');
  assert.ok(account);
  const headers = request.headers();
  assert.equal(headers['x-reader-account'], account);
  assert.equal(headers['x-requested-with'], 'XMLHttpRequest');
  const row = records.get(account);
  if (session.offline) {
    log.push('offline');
    return route.abort('internetdisconnected');
  }
  if (request.method() === 'GET') {
    // The account API returns records for other Reader pages too.
    const episode = { slug: 'episode-14', correctQuizzes: { [key(3)]: true, [lab]: true } };
    return route.fulfill({ json: { records: row ? [episode, row] : [episode] } });
  }
  assert.equal(request.method(), 'PATCH');
  assert.equal(headers.origin, base.origin);
  const data = request.postDataJSON();
  assert.equal(data.slug, slug);
  const record = row || { slug, position: null, positionRevision: 0, correctQuizzes: {}, answers: {} };
  if (data.quiz) {
    const { id, answer, correct } = data.quiz;
    assert.match(id, /^(q-01-01-[123]|lab-01-01)$/);
    assert.match(answer, id === lab ? /^passed$/ : /^[0-3]$/);
    assert.equal(typeof correct, 'boolean');
    record.answers[id] = answer;
    if (correct) record.correctQuizzes[id] = true;
    log.push(account + ':' + id);
  } else {
    assert.ok(data.position);
    if (data.positionRevision !== record.positionRevision) {
      log.push('conflict');
      return route.fulfill({ status: 409, json: { record } });
    }
    record.position = data.position;
    record.positionRevision++;
  }
  records.set(account, record);
  if (session.dropReply) {
    session.dropReply = false;
    log.push('lost-reply');
    return route.abort('connectionreset');
  }
  return route.fulfill({ json: { record } });
}

async function device(browser, account) {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
  const session = { account };
  await context.route('**/*', (route) =>
    intercept(route, session).catch(async (error) => {
      errors.push(error.message);
      await route.abort();
    }),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => errors.push(error.message));
  return { page, session };
}
const synced = (page) => page.locator('#sync').filter({ hasText: '계정에 진도를 저장합니다.' }).waitFor();
const unsent = (page) =>
  page.locator('#sync').filter({ hasText: '아직 계정에 저장하지 못했습니다.' }).waitFor();
const online = (page) => page.evaluate(() => window.dispatchEvent(new Event('online')));
const pending = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key) || '[]'), outbox);
const completion = async (page, value) => {
  assert.equal(await page.locator('[data-count]').first().textContent(), String(value));
};
const score = async (page, n) => {
  assert.equal(await page.locator('.knowledge h2 span').textContent(), '맞힌 문제 ' + n + ' / 3');
};
async function visit(page, id) {
  await page.evaluate((id) => {
    location.hash = id;
  }, id);
  await page.locator('nav [aria-current][href="#' + id + '"]').waitFor({ state: 'attached' });
  await synced(page);
}

async function run(browser) {
  const { questions } = await import('../courses/llm/content.js');
  const { parts } = await import('../courses/llm/curriculum.js');
  const { arrange } = await import('../courses/llm/quiz.js');
  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  const bank = arrange(ids, questions)[lesson];
  const answer = (page, n, correct = true) => {
    const choice = (bank[n - 1].correct + (correct ? 0 : 1)) % 4;
    return page
      .locator('.knowledge fieldset')
      .nth(n - 1)
      .locator('button')
      .nth(choice)
      .click();
  };

  const a = await device(browser, null),
    b = await device(browser, alpha);
  const A = a.page,
    B = b.page;
  // Guest credit remains browser-local and cannot leak into a signed-in account.
  await A.goto(home + '#' + lesson);
  await A.locator('.reading-account a').waitFor();
  await answer(A, 3);
  await score(A, 1);
  assert.equal(records.size, 0);
  a.session.account = alpha;
  await A.goto(home);
  await A.reload();
  await B.goto(home);
  await Promise.all([synced(A), synced(B)]);
  await visit(A, lesson);
  await score(A, 0);
  await answer(A, 1);
  await synced(A);
  await score(A, 1);

  // B read the old position before A visited the first lesson. A real HTTP
  // 409 must be reconciled with its newer revision without losing A's quiz.
  await visit(B, '01-02');
  assert.equal(log.filter((e) => e === 'conflict').length, 1);
  assert.equal(records.get(alpha).position.anchor, '01-02');
  assert.equal(records.get(alpha).positionRevision, 2);
  await visit(B, lesson);
  await score(B, 1);
  await answer(B, 2);
  await synced(B);
  await score(B, 2);

  // Accumulate operations in a tab that temporarily cannot reach progress.
  a.session.offline = true;
  await answer(A, 3);
  await unsent(A);
  await A.locator('.lab .steps button').nth(1).click();
  await unsent(A);
  assert.deepEqual(
    (await pending(A)).map((change) => change.quiz.id),
    [key(3), lab],
  );
  assert.deepEqual(Object.keys(records.get(alpha).correctQuizzes).sort(), [key(1), key(2)]);
  await completion(A, 0);
  await completion(B, 0);

  // Reload the same tab under a second identity. The first learner's outbox
  // survives but must not be submitted or displayed for that second learner.
  a.session.offline = false;
  a.session.account = beta;
  await A.reload();
  await synced(A);
  await score(A, 0);
  await completion(A, 0);
  assert.equal(await A.locator('[data-record]').textContent(), '도전 중');
  await answer(A, 1, false);
  await synced(A);
  assert.equal((await pending(A)).length, 2);
  assert.deepEqual(records.get(beta).correctQuizzes, {});
  assert.deepEqual(Object.keys(records.get(beta).answers), [key(1)]);

  // Return to an account while its progress service is still unavailable.
  // The browser's online event reloads the latest server state and flushes
  // the quiz and experiment once, combining work done on both devices.
  a.session.account = alpha;
  a.session.offline = true;
  await A.reload();
  await unsent(A);
  assert.deepEqual(
    (await pending(A)).filter((x) => x.quiz).map((x) => x.quiz.id),
    [key(3), lab],
  );
  a.session.offline = false;
  await online(A);
  await synced(A);
  assert.deepEqual(await pending(A), []);
  await score(A, 3);
  await completion(A, 1);
  assert.equal(await A.locator('[data-record]').textContent(), '실험 성공 기록 있음');
  assert.deepEqual(Object.keys(records.get(alpha).correctQuizzes).sort(), [lab, key(1), key(2), key(3)]);
  await B.reload();
  await synced(B);
  await score(B, 3);
  await completion(B, 1);
  assert.equal(await B.locator('[data-record]').textContent(), '실험 성공 기록 있음');
  assert.equal(await B.locator('fieldset[data-answer="correct"]').count(), 3);

  // Re-solve the lab, then retry a question incorrectly. Simulate a response
  // lost after commit to make the client replay the same attempted answer.
  await B.locator('.lab .steps button').nth(1).click();
  assert.equal(log.filter((e) => e === alpha + ':' + lab).length, 1);
  b.session.dropReply = true;
  await answer(B, 1, false);
  await unsent(B);
  assert.equal((await pending(B)).length, 1);
  await online(B);
  await synced(B);
  assert.deepEqual(await pending(B), []);
  assert.equal(log.filter((e) => e === alpha + ':' + key(1)).length, 3);
  await A.reload();
  await synced(A);
  assert.equal(await A.locator('.knowledge fieldset').first().getAttribute('data-answer'), 'retry');
  await score(A, 3);
  await completion(A, 1);
  await visit(B, '01-02');
  await A.goto(home);
  await A.reload();
  await synced(A);
  assert.equal(await A.locator('#continue').getAttribute('href'), '#01-02');
  assert.equal(await A.locator('[data-mark="01-01"]').first().textContent(), '완료');

  a.session.account = null;
  await A.reload();
  await A.locator('.reading-account a').waitFor();
  await A.locator('#continue').click();
  await score(A, 1);
  await completion(A, 0);
  assert.equal(await A.locator('.knowledge fieldset').nth(2).getAttribute('data-answer'), 'correct');
  assert.equal(records.size, 2);
  assert.deepEqual(errors, []);
  console.log(
    'Course sync OK: two contexts, guest & account isolation, HTTP 409, offline queue, reconnect, replay, completion and resume',
  );
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    await run(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
