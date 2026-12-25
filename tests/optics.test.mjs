import { test } from 'node:test';
import assert from 'node:assert/strict';
import { density, makeSampler } from '../episodes/1/double-slit/model.js';

const intensity = (mm, options = {}, mode = 'both') => density(mm / 15, 540, 0.3, mode, options);
test('Changing detector distance scales the whole intensity profile', () => {
  for (const x of [-5, 0, 1.35, 2.7, 6]) assert.equal(intensity(x), intensity(2 * x, { lengthM: 3 }));
  assert.ok(intensity(1.35) < 1e-8);
  assert.ok(intensity(1.35, { lengthM: 3 }) > 0.4);
});
test('A half-cycle moves the central maximum to a minimum only for coherent paths', () => {
  assert.equal(intensity(0), 1);
  assert.equal(intensity(0, { offset: 180 }), 0);
  assert.equal(intensity(0, { visibility: 0, offset: 180 }), 0.5);
  for (const mode of ['left', 'right', 'which']) assert.equal(intensity(0, { offset: 180 }, mode), 1);
});
test('Changing aperture width changes the single-slit envelope', () => {
  assert.ok(intensity(6.75, { widthMM: 0.12 }, 'left') < 1e-7);
  assert.ok(intensity(6.75, { widthMM: 0.06 }, 'left') > 0.38);
});
test('Detector samples remain within the active surface at range limits', () => {
  for (const lengthM of [1, 4])
    for (const widthMM of [0.04, 0.14])
      for (const wavelength of [450, 650]) {
        const sample = makeSampler(wavelength, 0.2, 'both', { lengthM, widthMM, offset: 180 });
        for (let i = 0; i < 100; i++) {
          const [x, y] = sample();
          assert.ok(Math.abs(x) <= 1 && Math.abs(y) <= 1);
        }
      }
});
