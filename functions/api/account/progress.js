import { privateHeaders, readerIdentity } from '../../_reader/access.js';
import { manualCompletion, syncSlugs } from '../../_reader/progress-config.js';

const response = (body, status = 200) => Response.json(body, { status, headers: privateHeaders });
const fields = 'slug, position, position_revision, updated, answers, correct_quizzes, done';
const quizIdPattern = /^[a-z][\w-]{0,127}$/i;
const validAnswer = answer => typeof answer === 'string' && answer.length > 0 && answer.length <= 2000;
const record = row => ({
  slug: row.slug,
  position: JSON.parse(row.position),
  positionRevision: row.position_revision,
  updated: row.updated,
  answers: JSON.parse(row.answers),
  correctQuizzes: JSON.parse(row.correct_quizzes),
  done: Boolean(row.done),
});

function readingPosition(value) {
  if (!value || typeof value.anchor !== 'string' || !/^[\w-]{0,128}$/.test(value.anchor) ||
      typeof value.anchorText !== 'string' || value.anchorText.length > 300 ||
      !Number.isFinite(value.fraction) || value.fraction < 0 || value.fraction > 1 ||
      !Number.isInteger(value.chapter) || value.chapter < 0 || value.chapter > 1000) return null;
  const { anchor, anchorText, fraction, chapter } = value;
  return { anchor, anchorText, fraction, chapter };
}

function quizMap(value, validValue) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).slice(0, 1000)
    .filter(([key, item]) => quizIdPattern.test(key) && validValue(item)));
}

async function importRecord(db, accountId, slug, value) {
  const position = readingPosition(value.position);
  const answers = quizMap(value.answers, validAnswer);
  const correctQuizzes = quizMap(value.correctQuizzes, correct => correct === true);
  const completionSet = manualCompletion.has(slug) && typeof value.done === 'boolean';
  const now = Date.now();
  const updated = Number.isSafeInteger(value.updated) && value.updated > 0 ? Math.min(value.updated, now) : now;
  if (!position && !Object.keys(answers).length && !Object.keys(correctQuizzes).length && !completionSet) return null;

  return db.prepare(`
    INSERT INTO reading_progress
      (account_id, slug, position, position_revision, updated, answers, correct_quizzes, done, completion_set)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT (account_id, slug) DO UPDATE SET
      position_revision = reading_progress.position_revision +
        CASE WHEN reading_progress.position IS NULL AND excluded.position IS NOT NULL THEN 1 ELSE 0 END,
      position = coalesce(reading_progress.position, excluded.position),
      answers = json_patch(excluded.answers, reading_progress.answers),
      correct_quizzes = json_patch(reading_progress.correct_quizzes, excluded.correct_quizzes),
      done = CASE WHEN reading_progress.completion_set = 1 THEN reading_progress.done ELSE excluded.done END,
      completion_set = max(reading_progress.completion_set, excluded.completion_set),
      updated = max(reading_progress.updated, excluded.updated)
    RETURNING ${fields}
  `).bind(accountId, slug, position ? JSON.stringify(position) : null, Number(Boolean(position)), updated,
    JSON.stringify(answers), JSON.stringify(correctQuizzes), Number(completionSet && value.done), Number(completionSet)).first();
}

export async function onRequestGet({ request, env }) {
  const identity = await readerIdentity(request, env);
  if (!identity) return response({}, 401);
  if (request.headers.get('X-Reader-Account') !== identity.subject) return response({}, 403);
  if (!env.READER_DB) return response({}, 503);
  const { results } = await env.READER_DB.prepare(`SELECT ${fields} FROM reading_progress WHERE account_id = ?`)
    .bind(identity.subject).all();
  return response({ records: results.map(record) });
}

export async function onRequestPatch({ request, env }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return response({}, 403);
  const identity = await readerIdentity(request, env);
  if (!identity) return response({}, 401);
  if (request.headers.get('X-Reader-Account') !== identity.subject) return response({}, 403);
  if (!env.READER_DB) return response({}, 503);
  if (Number(request.headers.get('Content-Length')) > 262144) return response({}, 413);
  const data = await request.text().then(text => text.length <= 262144 ? JSON.parse(text) : null).catch(() => null);
  if (!syncSlugs.includes(data?.slug)) return response({}, 400);

  if (data.import && typeof data.import === 'object') {
    const row = await importRecord(env.READER_DB, identity.subject, data.slug, data.import);
    return row ? response({ record: record(row) }) : response({}, 400);
  }
  if (data.quiz) {
    const { id, answer, correct } = data.quiz;
    if (typeof id !== 'string' || !quizIdPattern.test(id) || !validAnswer(answer) || typeof correct !== 'boolean') {
      return response({}, 400);
    }
    const row = await env.READER_DB.prepare(`
      INSERT INTO reading_progress (account_id, slug, answers, correct_quizzes, updated)
      VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT (account_id, slug) DO UPDATE SET
        answers = json_patch(reading_progress.answers, excluded.answers),
        correct_quizzes = json_patch(reading_progress.correct_quizzes, excluded.correct_quizzes),
        updated = excluded.updated
      RETURNING ${fields}
    `).bind(identity.subject, data.slug, JSON.stringify({ [id]: answer }),
      JSON.stringify(correct ? { [id]: true } : {}), Date.now()).first();
    return response({ record: record(row) });
  }
  if (typeof data.done === 'boolean') {
    if (!manualCompletion.has(data.slug)) return response({}, 400);
    const row = await env.READER_DB.prepare(`
      INSERT INTO reading_progress (account_id, slug, done, updated, completion_set) VALUES (?1, ?2, ?3, ?4, 1)
      ON CONFLICT (account_id, slug) DO UPDATE SET done = excluded.done, updated = excluded.updated, completion_set = 1
      RETURNING ${fields}
    `).bind(identity.subject, data.slug, Number(data.done), Date.now()).first();
    return response({ record: record(row) });
  }

  const position = readingPosition(data?.position);
  const revision = data?.positionRevision;
  if (!position || !Number.isSafeInteger(revision) || revision < 0) {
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
