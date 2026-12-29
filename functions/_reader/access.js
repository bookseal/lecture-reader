import { createRemoteJWKSet, jwtVerify } from 'jose';

const keySets = new Map();
export const privateHeaders = { 'Cache-Control': 'private, no-store' };

export function accessConfigured(env) {
  return Boolean(env.ACCESS_AUDIENCE && /^https:\/\/[a-z\d-]+\.cloudflareaccess\.com$/.test(env.ACCESS_ISSUER));
}

export async function readerIdentity(request, env, { fromCookie = false } = {}) {
  if (!accessConfigured(env)) return null;
  const token = fromCookie
    ? request.headers.get('Cookie')?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1]
    : request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;

  const issuer = env.ACCESS_ISSUER;
  if (!keySets.has(issuer)) {
    keySets.set(issuer, createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer)));
  }
  try {
    const { payload } = await jwtVerify(token, keySets.get(issuer), {
      algorithms: ['RS256'],
      issuer,
      audience: env.ACCESS_AUDIENCE,
      requiredClaims: ['exp', 'sub'],
    });
    return payload.type === 'app' && payload.sub && typeof payload.email === 'string'
      ? { subject: payload.sub }
      : null;
  } catch {
    return null;
  }
}

export function readerDestination(request, value) {
  const origin = new URL(request.url).origin;
  try {
    const next = new URL(value || '/', origin);
    if (next.origin === origin && /^(?:\/|\/index\.html|\/(?:episodes\/\d+|courses\/llm)(?:\/(?:index\.html)?)?)$/.test(next.pathname)) {
      return next.pathname + next.search + next.hash;
    }
  } catch {}
  return '/';
}
