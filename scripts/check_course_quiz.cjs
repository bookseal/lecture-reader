const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';
const output = process.env.CAPTURE;
async function check(browser, width, bank) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 860 : 844 },
    reducedMotion: 'reduce',
    colorScheme: 'light',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base, { timeout: 60000 });
  const shot = async (name) => {
    if (output) await page.screenshot({ path: output + '/' + width + '-' + name + '.jpg', quality: 88 });
  };
  const fit = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
  const ids = Object.keys(bank).filter(
    (id) => !process.env.MODULE || id.startsWith(process.env.MODULE + '-'),
  );
  assert.ok(ids.length);
  for (const [i, id] of ids.entries()) {
    await page.evaluate((id) => (location.hash = id), id);
    await page.locator('nav a[aria-current][href="#' + id + '"]').waitFor({ state: 'attached' });
    await page.locator('.knowledge').waitFor();
    await fit();
    if (i === 0) {
      const item = bank[id][0];
      const card = page.locator('.knowledge fieldset').first();
      await page.locator('.knowledge').evaluate((e) => e.scrollIntoView());
      await shot('home');
      const wrong = card.locator('button').nth((item.correct + 1) % 4);
      if (output) require('node:fs').writeFileSync(output + '/choice.txt', item.options[(item.correct + 1) % 4][0]);
      await wrong.press('Enter');
      await page.locator('fieldset[data-answer="retry"]').waitFor();
      await shot('map');
      await card.locator('a').click();
      await page.waitForSelector('#text-' + item.section + ':focus');
      await shot('first');
      await page.goBack();
      await page.locator('fieldset[data-answer="retry"]').waitFor();
      await page.locator('.knowledge').evaluate((e) => e.scrollIntoView());
      await card.locator('button').nth(item.correct).press('Space');
      await page.locator('fieldset[data-answer="correct"]').waitFor();
      await shot('second');
    }
    // Check the link and feedback for all four choices, including wrong after right.
    await page.evaluate((items) => {
      const cards = [...document.querySelectorAll('.knowledge fieldset')];
      if (cards.length !== 3) throw Error('question count');
      items.forEach(({ prompt, options, correct, section }, index) => {
        const card = cards[index];
        if (!card.querySelector('legend').textContent.endsWith(prompt)) throw Error('prompt');
        const buttons = card.querySelectorAll('button');
        for (const n of [0, 1, 2, 3, correct]) {
          buttons[n].click();
          if (
            !buttons[n].textContent.endsWith(options[n][0]) ||
            buttons[n].getAttribute('aria-pressed') !== 'true' ||
            card.dataset.answer !== (n === correct ? 'correct' : 'retry') ||
            !card.querySelector('[role=status]').innerText.endsWith(options[n][1]) ||
            !card.querySelector('a').href.endsWith('/text-' + section)
          )
            throw Error('feedback ' + location.hash + ' ' + index + ' ' + n);
        }
      });
    }, bank[id]);
    assert.equal(await page.locator('.knowledge h2 span').textContent(), '맞힌 문제 3 / 3');
    await fit();
    if (i === 0) {
      await page.locator('.knowledge').evaluate((e) => e.scrollIntoView());
      await shot('middle');
      await page.reload();
      await page.waitForSelector('fieldset[data-answer="correct"]');
      assert.equal(await page.locator('[data-answer=correct]').count(), 3);
      assert.equal(await page.locator('[data-count]').first().textContent(), '0');
    }
  }
  assert.deepEqual(errors, []);
  console.log(width, ids.length * 3, 'questions', ids.length * 12, 'choices OK');
  await page.close();
}
(async () => {
  const { questions } = await import('../courses/llm/content.js');
  const { parts } = await import('../courses/llm/curriculum.js');
  const { arrange } = await import('../courses/llm/quiz.js');
  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  const bank = arrange(ids, questions);
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    for (const width of [1280, 390]) await check(browser, width, bank);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
