const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/#model';
const dir = process.env.CAPTURE;
async function run(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: width === 1280 ? 860 : 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  const shot = async (name, selector) => {
    await page.locator(selector).evaluate((e) => e.scrollIntoView({ block: 'start' }));
    if (dir) await page.screenshot({ path: dir + '/' + width + '-' + name + '.jpg', quality: 88 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  try {
    await page.goto(base, { timeout: 60000 });
    await page.waitForSelector('#train:enabled');
    await shot('home', '.workshop');
    await page.click('#simpler summary');
    assert.match(await page.innerText('#estimated'), /50.0%/);
    await page.click('#update-ten');
    assert.match(await page.innerText('#estimated'), /온다 7/);
    await shot('simple', '#simpler');
    await page.selectOption('#context-word', { index: 1 });
    assert.match(await page.innerText('#estimated'), /온다 2/);
    await page.click('#simpler summary');
    await page.click('#preview');
    await page.waitForSelector('#samples:visible');
    assert.equal(await page.locator('.pairs tr').count(), 2);
    await shot('pairs', '#samples');
    const [pairs] = await Promise.all([page.waitForEvent('download'), page.click('#pairs-file')]);
    const example = JSON.parse(await fs.readFile(await pairs.path(), 'utf8'));
    assert.deepEqual(example.input.slice(1), example.target.slice(0, -1));
    assert.equal(
      [...example.input, example.target.at(-1)].map((id) => example.lexicon[id]).join(''),
      await page.inputValue('#corpus'),
    );
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.click('#train');
    await page.waitForSelector('#report:visible');
    const losses = await page.locator('#report strong').allTextContents();
    assert.ok(Number(losses[0]) > Number(losses[1]));
    await shot('map', '#report');
    await page.click('#generate');
    await page.waitForSelector('#results:visible');
    const sample = await page.innerText('#after-output');
    await shot('first', '#results');
    await page.click('#test-model');
    await page.waitForSelector('#trials p:nth-child(4)');
    const records = await page.locator('#trials p').allTextContents();
    await shot('second', '#trials');
    console.log(width, losses, sample, records);
    await page.locator('.exam input').first().fill('질문');
    assert.equal(await page.locator('#trials p').count(), 0);
    await page.fill('#prompt', '피자');
    assert.equal(await page.isVisible('#results'), false);
    await page.click('#generate');
    await page.waitForSelector('#model-error:not(:empty)');
    assert.equal(await page.isVisible('#results'), false);
    await page.reload();
    await page.waitForSelector('#generate:enabled');
    assert.deepEqual(await page.locator('#report strong').allTextContents(), losses);
    await page.click('.workshop .back');
    await page.waitForSelector('[data-model-summary]:has-text("훈련 50회")');
    await page.click('.model-link');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
    const path = await download.path();
    const bytes = await fs.readFile(path);
    assert.ok(bytes.length > 10000);
    await page.click('#clear');
    await page.waitForSelector('#generate:disabled');
    await page.waitForSelector('#train:enabled');
    await page.setInputFiles('#model-file', {
      name: 'model.json',
      mimeType: 'application/json',
      buffer: bytes,
    });
    await page.waitForSelector('#generate:enabled');
    await page.click('#generate');
    await page.waitForSelector('#results:visible');
    assert.equal(await page.innerText('#after-output'), sample);
    await shot('middle', '#report');
    await page.fill('#steps', '2000');
    await page.click('#more');
    await page.click('#stop');
    await page.waitForSelector('#more:enabled');
    assert.match(await page.innerText('#worker-state'), /멈췄/);
    await page.selectOption('#tok', 'subword');
    await page.fill('#steps', '10');
    await page.click('#train');
    await page.waitForSelector('#more:enabled');
    assert.equal(await page.innerText('#model-error'), '');
    await page.click('#clear');
    await page.waitForSelector('#train:enabled');
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log(errors, await page.locator('#model-error').allTextContents());
    throw e;
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    for (const width of [1280, 390]) await run(browser, width);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
