const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';
const capture = process.env.CAPTURE;
async function run() {
  const { parts } = await import('../courses/llm/curriculum.js');
  const { questions, experiments, readings } = await import('../courses/llm/content.js');
  const { arrange } = await import('../courses/llm/quiz.js');
  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  assert.equal(ids.length, 74);
  const bank = arrange(ids, questions);
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 860 },
        reducedMotion: 'reduce',
        colorScheme: width === 390 ? 'dark' : 'light',
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const shot = async (name, sel) => {
        if (!capture) return;
        if (sel)
          await page
            .locator(sel)
            .first()
            .evaluate((el) => el.scrollIntoView());
        await page.screenshot({ path: capture + '/' + width + '-' + name + '.jpg', quality: 88 });
      };
      const fits = async () =>
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
      await page.goto(base, { timeout: 60000 });
      await page.waitForSelector('#continue');
      await shot('home');
      await page.click('a[href="#model/python"]');
      await page.waitForSelector('#python:focus');
      await page.goBack();
      await page.click('a[href="#model/project"]');
      await page.waitForSelector('#project:focus');
      await page.goBack();
      await page.click('a[href="#labs"]');
      await page.waitForSelector('.shelves');
      assert.equal(await page.locator('[data-practice]').count(), 74);
      await fits();
      await shot('map');
      await page.click('.shelves a');
      await page.waitForSelector('.lab:focus');
      await shot('first');
      for (const [n, id] of ids.entries()) {
        const lab = experiments[id];
        await page.locator('nav [aria-current][href="#' + id + '"]').waitFor({ state: 'attached' });
        const count = page.locator('[data-count]').first();
        assert.equal(await count.textContent(), String(n), id);
        assert.equal(await page.locator('.lab h2').textContent(), lab.title);
        assert.deepEqual(
          await page.locator('article [id^="text-"] p').allTextContents(),
          readings[id].flatMap((s) => s.paragraphs),
        );
        const win = lab.steps.findIndex((_, i) => lab.model(i, 0.5).pass);
        assert.ok(win > 0, id);
        await page.evaluate(
          ({ answers, win, id, n }) => {
            const click = () => document.querySelectorAll('.lab .steps button')[win].click();
            const solve = () =>
              document
                .querySelectorAll('.knowledge fieldset')
                .forEach((f, i) => f.querySelectorAll('button')[answers[i]].click());
            const first = n % 2 ? solve : click;
            first();
            if (document.querySelector('[data-count]').textContent !== String(n))
              throw Error('early completion ' + id);
            if (n % 2) click();
            else solve();
            const card = document.querySelector('.knowledge fieldset');
            card.querySelectorAll('button')[(answers[0] + 1) % 4].click();
            if (card.dataset.answer !== 'retry') throw Error('retry ' + id);
            solve();
            click();
          },
          { answers: bank[id].map((q) => q.correct), win, id, n },
        );
        assert.equal(await count.textContent(), String(n + 1), id);
        assert.equal(await page.isVisible('[data-diploma]'), n === 73, id);
        await fits();
        if (n === 36) await shot('second', '.knowledge');
        if (n === 36 || n === 73) {
          await page.reload();
          await page.waitForSelector('[data-record]:text-is("실험 성공 기록 있음")');
          assert.equal(await count.textContent(), String(n + 1));
          assert.equal(await page.locator('.knowledge [data-answer="correct"]').count(), 3);
        }
        if (n < 73) await page.locator('.pagination a:last-child').click();
      }
      await page.click('a.crumb');
      await page.waitForSelector('#continue[href="#10-07"]');
      await page.waitForSelector('[data-diploma]:visible');
      await shot('middle', '[data-diploma]');
      await page.click('#expand');
      assert.equal(await page.locator('[data-mark]:text-is("완료")').count(), 74);
      await page.click('a[href="#labs"]');
      await page.waitForSelector('[data-practice]');
      assert.equal(await page.locator('[data-practice]:text-is("실험 성공")').count(), 74);
      assert.deepEqual(errors, []);
      console.log(
        width,
        '74 lessons in order, 222 correct + 74 retries, 74 experiments, graduation and reload OK',
      );
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
