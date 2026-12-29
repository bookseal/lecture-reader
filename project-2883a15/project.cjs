const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const url = new URL('/courses/llm/#model', process.env.BASE || 'http://127.0.0.1:18541');
const corpus = [
  '모임은 며칠? 3일',
  '공연은 며칠? 6일',
  '수업은 며칠? 8일',
  '수업은 8일',
  '공연은 6일',
  '모임은 3일',
].join('\n');
const exam = ['공연 모임은 며칠?', '공연 모임은 8일', '8일', '수업 모임은 며칠?', '수업 모임은 6일', '6일'];
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    let result, file;
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.goto(url.href);
      await page.waitForSelector('#train:enabled');
      if (!file) {
        await page.fill('#corpus', corpus);
        await page.fill('#steps', '120');
        await page.click('#train');
      } else {
        await page.setInputFiles('#model-file', {
          name: 'model.json',
          mimeType: 'application/json',
          buffer: file,
        });
      }
      await page.waitForSelector('#generate:enabled');
      assert.equal(await page.inputValue('#corpus'), corpus);
      const loss = await page.locator('#report strong').allTextContents();
      assert.ok(+loss[0] > +loss[1]);
      await page.fill('#prompt', exam[0]);
      await page.click('#generate');
      await page.waitForSelector('#results:visible');
      const generation = await page.locator('#results output').allTextContents();
      for (const [i, word] of exam.entries()) {
        assert.ok(!corpus.includes(word) || i % 3 === 2);
        await page.locator('.exam input').nth(i).fill(word);
      }
      await page.click('#test-model');
      await page.waitForSelector('#trials p:nth-child(4)');
      const trials = await page.locator('#trials p').allTextContents();
      assert.equal(trials.length, 4);
      assert.ok(trials.some((t) => t.includes('다름')));
      assert.equal(await page.innerText('#model-error'), '');
      assert.deepEqual(errors, []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (!file) {
        result = { loss, generation, trials };
        const [d] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
        file = await fs.readFile(await d.path());
      } else assert.deepEqual({ loss, generation, trials }, result);
      console.log(JSON.stringify({ width, loss, generation, trials }));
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
