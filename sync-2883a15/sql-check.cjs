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

const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(':memory:');
for (const file of fs
  .readdirSync('migrations')
  .filter((f) => f.endsWith('.sql'))
  .sort())
  db.exec(fs.readFileSync('migrations/' + file, 'utf8'));
const env = {
  ACCESS_ISSUER: 'https://reader-fixture.cloudflareaccess.com',
  ACCESS_AUDIENCE: 'local-fixture',
  READER_DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...params) {
          const bind = /\?1/.test(sql)
            ? [Object.fromEntries(params.map((v, i) => ['?' + (i + 1), v]))]
            : params;
          return { first: () => stmt.get(...bind) ?? null, all: () => ({ results: stmt.all(...bind) }) };
        },
      };
    },
  },
};
const identities = new Map();
const fixture = async () => {
  const { generateKeyPair, exportJWK, SignJWT } = require(process.cwd() + '/node_modules/jose');
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = await exportJWK(publicKey);
  globalThis.fetch = async (address) => {
    assert.equal(String(address), env.ACCESS_ISSUER + '/cdn-cgi/access/certs');
    return Response.json({ keys: [{ ...jwk, alg: 'RS256', kid: 'fixture' }] });
  };
  for (const account of [alpha, beta, 'full-course']) {
    identities.set(
      account,
      await new SignJWT({ email: 'test@example.invalid', type: 'app' })
        .setIssuer(env.ACCESS_ISSUER)
        .setSubject(account)
        .setAudience(env.ACCESS_AUDIENCE)
        .setProtectedHeader({ alg: 'RS256', kid: 'fixture' })
        .setExpirationTime('20m')
        .sign(privateKey),
    );
  }
  db.prepare('INSERT INTO reading_progress(account_id,slug,updated,correct_quizzes) VALUES(?,?,?,?)').run(
    alpha,
    'build-an-llm',
    10,
    JSON.stringify({ [key(3)]: true, [lab]: true }),
  );
};
async function intercept(route, session) {
  const req = route.request(),
    url = new URL(req.url());
  assert.equal(url.origin, base.origin);
  if (!url.pathname.startsWith('/api/')) return route.continue();
  const account = session.account;
  const login = url.pathname === '/api/reader-session';
  if (!login) {
    assert.equal(url.pathname, '/api/account/progress');
    assert.ok(account);
    if (session.offline) {
      log.push('offline');
      return route.abort('internetdisconnected');
    }
  }
  const headers = new Headers(req.headers());
  if (account) {
    if (login) headers.set('Cookie', 'CF_Authorization=' + identities.get(account));
    else headers.set('Cf-Access-Jwt-Assertion', identities.get(account));
  }
  const request = new Request(url, { method: req.method(), headers, body: req.postData() });
  const handler = await import(process.cwd() + '/functions' + url.pathname + '.js');
  const patch = req.method() === 'PATCH';
  const response = await handler[patch ? 'onRequestPatch' : 'onRequestGet']({ request, env });
  const json = await response.json();
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  if (login) assert.equal(json.signedIn, !!account);
  if (patch) {
    if (response.status === 409) log.push('conflict');
    else assert.equal(response.status, 200);
    records.set(account, json.record);
    const data = req.postDataJSON();
    if (data.quiz) log.push(account + ':' + data.quiz.id);
    if (session.dropReply) {
      session.dropReply = false;
      log.push('lost-reply');
      return route.abort('connectionreset');
    }
  }
  return route.fulfill({ status: response.status, json });
}
async function course(browser) {
  const { parts } = await import(process.cwd() + '/courses/llm/curriculum.js');
  const { questions, experiments } = await import(process.cwd() + '/courses/llm/content.js');
  const { arrange } = await import(process.cwd() + '/courses/llm/quiz.js');
  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  const bank = arrange(ids, questions);
  const { page } = await device(browser, 'full-course');
  await page.goto(home);
  await synced(page);
  for (const [n, id] of ids.entries()) {
    await visit(page, id);
    const lab = experiments[id],
      win = lab.steps.findIndex((_, i) => lab.model(i, 0.5).pass);
    await page.evaluate(
      ({ answers, win }) => {
        document.querySelectorAll('.lab .steps button')[win].click();
        document
          .querySelectorAll('.knowledge fieldset')
          .forEach((f, i) => f.querySelectorAll('button')[answers[i]].click());
      },
      { answers: bank[id].map((q) => q.correct), win },
    );
    await synced(page);
    await completion(page, n + 1);
    assert.equal(Object.keys(records.get('full-course').correctQuizzes).length, 4 * (n + 1));
  }
  await page.context().close();
  const { page: mobile } = await device(browser, 'full-course');
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(home);
  await synced(mobile);
  await completion(mobile, 74);
  assert.equal(await mobile.locator('#continue').getAttribute('href'), '#' + ids.at(-1));
  await mobile.locator('#continue').click();
  await synced(mobile);
  await score(mobile, 3);
  assert.equal(await mobile.locator('[data-record]').textContent(), '실험 성공 기록 있음');
  assert.equal(await mobile.isVisible('[data-diploma]'), true);
  assert.deepEqual(errors, []);
  console.log(
    'SQLite + Pages handlers: full 74/74, all 296 marks, fresh 390px context resume ' +
      ids.at(-1) +
      ', diploma OK',
  );
}
async function device(browser, account) {
  const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
  const session = { account };
  await context.route('**/*', (route) =>
    intercept(route, session).catch(async (error) => {
      console.error(error);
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
  const { questions } = await import(process.cwd() + '/courses/llm/content.js');
  const { parts } = await import(process.cwd() + '/courses/llm/curriculum.js');
  const { arrange } = await import(process.cwd() + '/courses/llm/quiz.js');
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
    await fixture();
    await run(browser);
    await course(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
