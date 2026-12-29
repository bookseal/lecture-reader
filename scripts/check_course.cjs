const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';
const out = process.env.CAPTURE;
async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 860 : 844 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name) => {
    if (out) await page.screenshot({ path: out + '/' + width + '-' + name + '.jpg', quality: 88 });
  };
  const fit = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
  await page.goto(base);
  await page.waitForSelector('#continue');
  await fit();
  await shot('home');
  await page.click('#expand');
  assert.equal(await page.locator('details[open]').count(), 10);
  const ids = await page.locator('a.row').evaluateAll((nodes) => nodes.map((n) => n.hash));
  assert.equal(new Set(ids).size, 74);
  await page.locator('.maphead').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.maphead').scrollIntoView());
  await shot('map');
  await page.click('.row');
  await page.waitForSelector('article');
  await page.focus('.skip');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, ids[0]);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'ARTICLE');
  await page.evaluate(() => scrollTo(0, 0));
  await shot('first');
  await page.click('.pagination a:last-child');
  await page.waitForURL(base + ids[1]);
  await page.waitForSelector('nav [aria-current="page"][href="' + ids[1] + '"]');
  await shot('second');
  await page.click('.crumb');
  await page.reload();
  await page.waitForSelector('#continue[href="' + ids[1] + '"]');
  await page.click('#continue');
  await page.waitForSelector('article');
  await page.click('#theme');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  for (const hash of ids) {
    await page.evaluate((hash) => {
      location.hash = hash;
    }, hash);
    await page.waitForSelector('nav [aria-current="page"][href="' + hash + '"]', { state: 'attached' });
    await fit();
    assert.equal(await page.locator('.source a').count(), 2);
    if (hash === ids[36]) await shot('middle');
  }
  await page.click('.pagination a:last-child');
  await page.waitForSelector('.workshop');
  await fit();
  await page.click('footer a[href="#review"]');
  await page.fill('#query', '10-07');
  await page.waitForSelector('a.row[href="#10-07"]');
  assert.equal(await page.locator('a.row').count(), 1);
  await fit();
  assert.deepEqual(errors, []);
  console.log(width, ids.length, 'lessons OK', base);
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    for (const width of [1280, 390, 320]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
