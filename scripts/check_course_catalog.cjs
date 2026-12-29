const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:18541';
const capture = process.env.CAPTURE;
async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 860 : 844 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name, selector) => {
    const target = page.locator(selector).first();
    await target.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    if (capture) await page.screenshot({ path: capture + '/' + width + '-' + name + '.jpg', quality: 88 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await page.goto(base + '/', { timeout: 60000 });
  await page.waitForSelector('.course-card');
  await shot('home', '#courses');
  const episodes = page.locator('#catalog + ul .book');
  assert.equal(await episodes.count(), 13);
  for (const id of [2, 12, 14]) {
    const episode = page.locator('a.book[href="episodes/' + id + '/"]');
    assert.equal(await episode.count(), 1);
  }
  await page.locator('.course-card').press('Enter');
  await page.waitForSelector('#continue');
  assert.equal(await page.locator('meta[name=robots][content*=noindex]').count(), 0);
  await shot('map', '.hero');
  await page.click('a[href="#labs"]');
  await page.waitForSelector('.shelves');
  await shot('first', '.shelves');
  await page.click('.shelves a');
  await page.waitForSelector('.lab:focus');
  await shot('second', '.lab');
  await page.locator('a.crumb').click();
  await page.locator('.model-link').click();
  await page.waitForSelector('#train:enabled');
  await shot('middle', '.workshop');
  assert.deepEqual(errors, []);
  console.log(width, 'catalog, 13 source links, lab and model OK');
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
