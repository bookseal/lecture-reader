const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = (process.env.BASE || 'http://127.0.0.1:18541') + '/courses/llm/';

async function inspectFrames() {
  const { experiments } = await import('./content.js');
  const { parts } = await import('./curriculum.js');
  const { mountLab } = await import('./labs/play.js');
  await document.fonts.ready;

  const ids = parts.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((lesson) => lesson.id)));
  if (new Set(ids).size !== ids.length) throw Error('duplicate lesson IDs');
  const intervals = 40; // 650 ms at roughly 60 Hz, including the midpoint.
  const stats = { labs: ids.length, heroes: 0, views: 0, transitions: 0, frames: 0 };
  const failures = [];
  const article = document.createElement('article');
  document.body.replaceChildren(article);

  for (const id of ids) {
    const lab = experiments[id];
    let at = id;
    try {
      if (lab.hero) stats.heroes++;
      // Obtain the actual bench for each camera from the UI. Keep the checks
      // independent of stored progress and of wall-clock animation timing.
      let bench, paint;
      article.innerHTML = '<div class="source"></div>';
      mountLab(
        article,
        id,
        {
          ...lab,
          build(g) {
            bench = g;
            paint = lab.build(g);
            return paint;
          },
        },
        { state: () => ({ lessons: { [id]: {} } }) },
      );
      const svg = article.querySelector('.bench svg');
      const view = svg.viewBox.baseVal;
      const [min, max] = lab.hero ? [80, 150] : [40, 80];
      const inputs = lab.inputs?.options || [''];
      const draws = lab.draw ? [0, 0.5, 1 - Number.EPSILON] : [0.5];
      const states = [];
      for (const [i, step] of lab.steps.entries()) {
        for (const [variant, input] of inputs.entries()) {
          for (const r of draws) {
            at = id + ' ' + [step, input, lab.draw && 'r=' + r].filter(Boolean).join(' ');
            const model = lab.model(i, r, variant);
            if (Object.values(model).some((n) => typeof n === 'number' && !Number.isFinite(n))) {
              throw Error('non-finite model result');
            }
            states.push({ i, model, name: at });
          }
        }
      }
      if (lab.steps.length < 2 || states.length < 2) throw Error('no transition to check');
      const angles = [...article.querySelectorAll('.angles button')];
      if (lab.spatial && angles.length < 2) throw Error('missing camera controls');
      for (const angle of angles.length ? angles : [null]) {
        const camera = angle?.textContent || 'default';
        at = id + ' ' + camera;
        angle?.click();
        stats.views++;
        const count = bench.count;
        if (!(count >= min && count <= max)) throw Error('parts ' + count + ', expected ' + min + '–' + max);
        const invalid = /NaN|Infinity|undefined/;
        if (invalid.test(svg.outerHTML)) throw Error('invalid initial SVG');
        // Only the transforms and opacity of mechanisms change during playback.
        const groups = [...svg.querySelectorAll('[data-mechanism]')];
        if (!groups.length) throw Error('no moving parts');
        const initial = groups.map((g) => [g.getAttribute('transform'), g.getAttribute('opacity')]);
        let moved = false;
        for (const from of states) {
          for (const to of states) {
            if (from === to) continue;
            stats.transitions++;
            paint(from.i, from.model, (key) => from.model[key]);
            // Match play.js. At t=0 the target has changed but the moving
            // parts are still at their previous positions. Test both directions.
            for (let frame = 0; frame <= intervals; frame++) {
              const t = frame / intervals;
              const a = t * t * (3 - 2 * t);
              at = from.name + ' → ' + to.name + ' (' + camera + ', t=' + t + ')';
              paint(from.i + (to.i - from.i) * a, to.model, (key) => {
                const end = to.model[key];
                return (from.model[key] ?? end) * (1 - a) + end * a;
              });
              if (bench.count !== count) throw Error('parts changed during playback');
              for (const [i, group] of groups.entries()) {
                const transform = group.getAttribute('transform');
                const opacity = group.getAttribute('opacity');
                if (transform !== initial[i][0] || opacity !== initial[i][1]) moved = true;
                if (invalid.test(transform) || invalid.test(opacity)) {
                  throw Error('invalid SVG in ' + group.dataset.mechanism);
                }
              }
              const b = svg.getBBox();
              if (
                !(
                  b.width > 0 &&
                  b.height > 0 &&
                  b.x >= view.x &&
                  b.y >= view.y &&
                  b.x + b.width <= view.x + view.width &&
                  b.y + b.height <= view.y + view.height
                )
              ) {
                throw Error('out of viewBox: ' + JSON.stringify([b.x, b.y, b.width, b.height]));
              }
              stats.frames++;
            }
          }
        }
        if (!moved) throw Error('all inputs leave the scene unchanged');
      }
    } catch (error) {
      failures.push(at + ': ' + error.message);
    }
  }
  return { stats, failures };
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base, { timeout: 60000 });
    const { stats, failures } = await page.evaluate(inspectFrames);
    console.log('Course SVG transitions', stats);
    assert.deepEqual([...errors, ...failures], []);
    assert.equal(stats.labs, 74);
    assert.equal(stats.heroes, 10);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
