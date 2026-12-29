const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';
const dir = process.env.CAPTURE;
async function check(browser, width, exercises) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 860 : 844 },
    reducedMotion: 'reduce',
    colorScheme: width === 1280 ? 'light' : 'dark',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base, { timeout: 60000 });
  const shot = async (name) => {
    if (dir) await page.screenshot({ path: dir + '/' + width + '-' + name + '.jpg', quality: 88 });
  };
  let total = 0;
  for (const [id, lab] of Object.entries(exercises)) {
    if (process.env.MODULE && !id.startsWith(process.env.MODULE + '-')) continue;
    await page.evaluate((id) => (location.hash = id), id);
    await page.locator('nav [aria-current][href="#' + id + '"]').waitFor({ state: 'attached' });
    await page.waitForSelector('.lab svg');
    const svg = page.locator('.lab svg');
    const parts = Number(await svg.getAttribute('data-parts'));
    assert.ok(parts >= (lab.hero ? 80 : 40), id + ' ' + parts + ' parts');
    if (lab.spatial) {
      const positions = await page.evaluate(() =>
        [...document.querySelectorAll('.angles button')].map((b) => {
          b.click();
          const { x, y, width, height } = document.querySelector('.lab svg').getBBox();
          if (x < 0 || y < 0 || x + width > 656 || y + height > 482) throw Error('camera bounds');
          return Math.round(width * 100);
        }),
      );
      assert.equal(new Set(positions).size, 4);
      assert.equal(await page.locator('.lab [data-record]').innerText(), '도전 중');
      await page.click('[data-reset]');
    }
    const capture = lab.hero && process.env.MODULE;
    assert.equal(await page.locator('.lab [data-sound]').getAttribute('aria-pressed'), 'false');
    assert.equal(await page.locator('.lab [data-record]').innerText(), '도전 중');
    if (capture) {
      await page.locator('.lab').evaluate((el) => el.scrollIntoView());
      await shot('home');
      await page.click('.lab [data-zoom]');
      await shot('map');
      await page.keyboard.press('Escape');
      await page.click('.lab [data-pin]');
      await svg.press('ArrowRight');
      await svg.evaluate((el) => el.scrollIntoView());
      await shot('first');
      await page.waitForSelector('.lab [data-compare]');
      await page.click('.lab [data-reset]');
    }
    const states = await page.evaluate(() => {
      const el = document.querySelector('.lab svg');
      return [...document.querySelectorAll('.lab .steps button')].map((b) => {
        b.click();
        const { x, y, width: w, height: h } = el.getBBox();
        const frame = el.viewBox.baseVal;
        const inside =
          x >= frame.x - 1 &&
          y >= frame.y - 1 &&
          x + w <= frame.x + frame.width + 1 &&
          y + h <= frame.y + frame.height + 1;
        const changes = [...el.querySelectorAll('[data-mechanism]')]
          .map((g) => g.getAttribute('transform') + g.getAttribute('opacity'))
          .join(';');
        return {
          inside,
          changes,
          box: [x, y, w, h].map(Math.round),
          value: document.querySelector('.lab-reading b').textContent,
          fits: document.documentElement.scrollWidth <= innerWidth,
          ok: document.querySelector('.lab-reading').dataset.solved === 'true',
        };
      });
    });
    assert.equal(states.length, lab.steps.length, id);
    assert.ok(new Set(states.map((s) => s.changes)).size > 1, id + ' motion');
    for (const [i, s] of states.entries()) {
      total++;
      assert.ok(s.fits && s.inside, id + ' ' + i + ' bounds ' + s.box);
      if (!lab.draw) {
        const result = lab.model(i, 0.5);
        assert.ok(s.value.endsWith(String(result.value)), id + ' readout');
        assert.equal(s.ok, !!result.pass, id + ' success');
      }
    }
    await page.waitForSelector('.lab [data-record]:text-is("실험 성공 기록 있음")');
    if (capture) {
      await page.click('.lab [data-pin]');
      const winner = states.findIndex((s) => s.ok);
      await page.locator('.lab .steps button').nth(winner).click();
      await svg.evaluate((el) => el.scrollIntoView());
      await shot('second');
      await page.locator('.pad').evaluate((el) => el.scrollIntoView());
      await shot('middle');
      await page.reload();
      await page.waitForSelector('.lab [data-record]:text-is("실험 성공 기록 있음")');
    }
  }
  console.log(width, total, 'controls', errors);
  assert.ok(total > 0);
  assert.deepEqual(errors, []);
  await page.close();
}
(async () => {
  const { experiments } = await import('../courses/llm/content.js');
  const browser = await chromium.launch({ channel: process.env.CHANNEL, args: ['--disable-webgl'] });
  try {
    for (const width of [1280, 390]) await check(browser, width, experiments);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
