import { accessConfigured, privateHeaders, readerIdentity } from '../_reader/access.js';
import { syncSlugs } from '../_reader/progress-config.js';

export async function onRequestGet({ request, env }) {
  const identity = await readerIdentity(request, env, { fromCookie: true });
  return Response.json({
    available: accessConfigured(env), signedIn: Boolean(identity), account: identity?.subject || null, syncSlugs,
  }, { headers: privateHeaders });
}
