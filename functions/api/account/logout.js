import { privateHeaders, readerDestination } from '../../_reader/access.js';

export async function onRequestPost({ request }) {
  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403, headers: privateHeaders });
  const form = await request.formData();
  const next = readerDestination(request, form.get('next'));
  const headers = new Headers({ ...privateHeaders, Location: next });
  // Clear this site's application cookie without ending the user's other Access sessions.
  const expired = 'CF_Authorization=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Lax';
  headers.append('Set-Cookie', expired);
  headers.append('Set-Cookie', `${expired}; Domain=${url.hostname}`);
  return new Response(null, { status: 303, headers });
}
