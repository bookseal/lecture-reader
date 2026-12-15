import { privateHeaders, readerDestination, readerIdentity } from '../../_reader/access.js';

export async function onRequestGet({ request, env }) {
  if (!await readerIdentity(request, env)) return new Response(null, { status: 401, headers: privateHeaders });
  const next = readerDestination(request, new URL(request.url).searchParams.get('next'));
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: next } });
}
