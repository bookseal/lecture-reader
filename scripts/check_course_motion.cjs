// Check real motion separately from the reduced-motion and no-WebGL checks.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';
async function run() {
  const { experiments } = await import('../courses/llm/content.js');
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  const dir = process.env.CAPTURE;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base);
    for (const [id, lab] of Object.entries(experiments)) {
      if (!lab.hero || (process.env.MODULE && !id.startsWith(process.env.MODULE + '-'))) continue;
      await page.evaluate((id) => (location.hash = id), id);
      await page.waitForSelector('nav [aria-current][href="#' + id + '"]', { state: 'attached' });
      const svg = page.locator('.lab svg');
      await svg.evaluate((s) => s.scrollIntoView({ block: 'center' }));
      const record = page.locator('.lab [data-record]');
      assert.equal(await record.innerText(), '도전 중');
      const audio = page.locator('[data-sound]');
      await audio.click();
      assert.equal(await audio.getAttribute('aria-pressed'), 'true');
      await page.click('[data-zoom]');
      await page.keyboard.press('Escape');
      assert.equal(await record.innerText(), '도전 중');
      await svg.evaluate((s) => s.scrollIntoView({ block: 'center' }));
      const win = lab.steps.findIndex((_, i) => lab.model(i, 0.5).pass);
      const state = () =>
        svg.evaluate((s) =>
          [...s.querySelectorAll('[data-mechanism]')]
            .map((el) => [el.getAttribute('transform'), el.getAttribute('opacity')])
            .flat()
            .join(' '),
        );
      const box = await svg.boundingBox();
      let frame = 0;
      const snap = async () => {
        if (dir)
          await page.screenshot({
            path: dir + '/motion-' + String(frame++).padStart(3, '0') + '.jpg',
            clip: box,
            quality: 88,
          });
      };
      const initial = await state();
      await snap();
      await page
        .locator('.steps button')
        .nth(win)
        .evaluate((b) => b.click());
      await page.waitForFunction(
        (s) =>
          [...document.querySelectorAll('.lab [data-mechanism]')]
            .map((e) => [e.getAttribute('transform'), e.getAttribute('opacity')])
            .flat()
            .join(' ') !== s,
        initial,
      );
      const moving = await state();
      if (dir) for (let i = 0; i < 15; i++) await snap();
      await page.waitForSelector('.lab-reading[data-solved=true]');
      const final = await state();
      assert.notEqual(final, initial, id + ' result');
      assert.notEqual(moving, final, id + ' animation');
      await snap();
      assert.match(await record.innerText(), /성공/);
      if (lab.inputs) {
        await page.selectOption('.lab select', { index: 1 });
        assert.match(await page.innerText('.lab-reading b'), /내일/);
      }
      if (lab.draw) {
        await page.click('[data-draw]');
        await page.waitForSelector('.lab-reading[data-solved=true]');
      }
      await page.click('[data-reset]');
      await svg.evaluate((s) => s.scrollIntoView({ block: 'center' }));
      await svg.press('Home');
      const { x, y, width: w, height: h } = await svg.boundingBox();
      await page.mouse.move(x + 0.04 * w, y + h * 0.5);
      await page.mouse.down();
      await page.mouse.move(x + 0.95 * w, y + h * 0.5, { steps: 15 });
      await page.mouse.up();
      assert.equal(await svg.getAttribute('aria-valuenow'), String(lab.steps.length), id + ' drag');
      assert.match(await record.innerText(), /성공/);
      await audio.click();
      console.log(id, lab.title, await svg.getAttribute('data-parts'), 'parts OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
