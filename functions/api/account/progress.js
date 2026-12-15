import { privateHeaders, readerIdentity } from '../../_reader/access.js';

const response = (body, status = 200) => Response.json(body, { status, headers: privateHeaders });
const fields = 'slug, position, position_revision, updated';
const record = row => ({
  slug: row.slug,
  position: JSON.parse(row.position),
  positionRevision: row.position_revision,
  updated: row.updated,
});

function readingPosition(value) {
  if (!value || typeof value.anchor !== 'string' || !/^[\w-]{0,128}$/.test(value.anchor) ||
      typeof value.anchorText !== 'string' || value.anchorText.length > 300 ||
      !Number.isFinite(value.fraction) || value.fraction < 0 || value.fraction > 1 ||
      !Number.isInteger(value.chapter) || value.chapter < 0 || value.chapter > 1000) return null;
  const { anchor, anchorText, fraction, chapter } = value;
  return { anchor, anchorText, fraction, chapter };
}

export async function onRequestGet({ request, env }) {
  const identity = await readerIdentity(request, env);
  if (!identity) return response({}, 401);
  if (!env.READER_DB) return response({}, 503);
  const { results } = await env.READER_DB.prepare(`SELECT ${fields} FROM reading_progress WHERE account_id = ?`)
    .bind(identity.subject).all();
  return response({ records: results.map(record) });
}

export async function onRequestPatch({ request, env }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return response({}, 403);
  const identity = await readerIdentity(request, env);
  if (!identity) return response({}, 401);
  if (!env.READER_DB) return response({}, 503);
  const data = await request.json().catch(() => null);
  const position = readingPosition(data?.position);
  const revision = data?.positionRevision;
  if (data?.slug !== 'llm-attention' || !position || !Number.isSafeInteger(revision) || revision < 0) {
    return response({}, 400);
  }

  const row = await env.READER_DB.prepare(`
    INSERT INTO reading_progress (account_id, slug, position, position_revision, updated)
    SELECT ?1, ?2, ?3, 1, ?5
    WHERE ?4 = 0 OR EXISTS (SELECT 1 FROM reading_progress WHERE account_id = ?1 AND slug = ?2)
    ON CONFLICT (account_id, slug) DO UPDATE SET
      position = excluded.position, position_revision = reading_progress.position_revision + 1,
      updated = excluded.updated
    WHERE reading_progress.position_revision = ?4
    RETURNING ${fields}
  `).bind(identity.subject, data.slug, JSON.stringify(position), revision, Date.now()).first();
  if (row) return response({ record: record(row) });
  const current = await env.READER_DB.prepare(`SELECT ${fields} FROM reading_progress WHERE account_id = ? AND slug = ?`)
    .bind(identity.subject, data.slug).first();
  return response({ record: current ? record(current) : null }, 409);
}
