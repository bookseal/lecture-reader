import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/api/reader-session.js';

const request = new Request('https://example.org/api/reader-session');
async function config(key) {
  const env = { READER_SUPABASE_URL:'https://demo.supabase.co', READER_SUPABASE_PUBLISHABLE_KEY:key };
  return (await onRequestGet({request, env})).json();
}
test('private keys and absent configurations preserve the existing guest path', async () => {
  for (const key of [undefined, 'sb_secret_example', 'invalid']) {
    const body = await config(key);
    assert.equal(body.available, false);
    assert.equal(body.supabase, undefined);
  }
});
test('publishable configuration enables Google without an Access session', async () => {
  const body = await config('sb_publishable_demo');
  assert.equal(body.available, true);
  assert.equal(body.legacy, null);
  assert.equal(body.supabase.key, 'sb_publishable_demo');
});
