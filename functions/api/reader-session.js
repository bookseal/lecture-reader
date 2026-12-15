import { accessConfigured, privateHeaders, readerIdentity } from '../_reader/access.js';

export async function onRequestGet({ request, env }) {
  const identity = await readerIdentity(request, env, { fromCookie: true });
  return Response.json({ available: accessConfigured(env), signedIn: Boolean(identity) }, { headers: privateHeaders });
}
