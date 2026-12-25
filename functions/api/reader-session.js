import { accessConfigured, privateHeaders, readerIdentity } from '../_reader/access.js';
import { syncSlugs } from '../_reader/progress-config.js';

export async function onRequestGet({ request, env }) {
  const identity = await readerIdentity(request, env, { fromCookie: true });
  const supabase = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(env.READER_SUPABASE_URL)
    && /^sb_publishable_[A-Za-z0-9_-]+$/.test(env.READER_SUPABASE_PUBLISHABLE_KEY);
  if (supabase) return Response.json({
    available: true, syncSlugs, canLinkAccess: accessConfigured(env), legacy: identity?.subject || null,
    supabase: {url: env.READER_SUPABASE_URL, key: env.READER_SUPABASE_PUBLISHABLE_KEY},
  }, { headers: privateHeaders });
  return Response.json({
    available: accessConfigured(env), signedIn: Boolean(identity), account: identity?.subject || null, syncSlugs,
  }, { headers: privateHeaders });
}
