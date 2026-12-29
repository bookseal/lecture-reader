// Store the three questions and one experiment as four independently earned
// marks. Reader's progress endpoint unions correctQuizzes across devices.
const slug = 'course-llm-v1';
const guestKey = 'reader:' + slug + ':guest';
const questions = [1, 2, 3];
const choices = [0, 1, 2, 3];

function apply(record, change) {
  if (change.position) record.position = change.position;
  else {
    const { id, answer, correct } = change.quiz;
    record.answers[id] = answer;
    if (correct) record.correctQuizzes[id] = true;
  }
}

function copy(record) {
  return {
    position: record?.position,
    answers: { ...record?.answers },
    correctQuizzes: { ...record?.correctQuizzes },
  };
}

export function createProgress(lessonIds, onChange = () => {}) {
  const account = window.readerAccount;
  const pending = [];
  let saved = copy(),
    revision = 0,
    mode = 'loading',
    outbox;
  let sync = '진도를 불러오는 중입니다.';
  let sending = false,
    loaded = false,
    guestDirty = false;

  function state() {
    // Reapply unsent changes over every response, including a conflict result.
    const current = copy(saved);
    for (const change of pending) apply(current, change);
    const lessons = {};
    let completed = 0;
    for (const id of lessonIds) {
      const answers = {},
        correct = [];
      for (const number of questions) {
        const key = 'q-' + id + '-' + number;
        const value = current.answers[key];
        if (/^[0-3]$/.test(value)) answers[number] = Number(value);
        if (current.correctQuizzes[key] === true) correct.push(number);
      }
      const experiment = current.correctQuizzes['lab-' + id] === true;
      const done = experiment && correct.length === questions.length;
      lessons[id] = { answers, correct, experiment, done };
      if (done) completed++;
    }
    const anchor = current.position?.anchor;
    return { last: lessonIds.includes(anchor) ? anchor : null, completed, lessons, sync };
  }

  function guest() {
    try {
      // A quota error may leave storage readable but stale. Keep those marks
      // in memory until the next successful write.
      if (!guestDirty) saved = copy(JSON.parse(window.localStorage.getItem(guestKey)));
      sync = '이 브라우저에 진도를 저장합니다.';
    } catch {
      sync = '브라우저에 저장할 수 없어 이 화면에서만 진도가 유지됩니다.';
    }
    if (pending.length) {
      for (const change of pending.splice(0)) apply(saved, change);
      try {
        window.localStorage.setItem(guestKey, JSON.stringify(saved));
        guestDirty = false;
        sync = '이 브라우저에 진도를 저장했습니다.';
      } catch {
        guestDirty = true;
        sync = '브라우저에 저장할 수 없어 이 화면에서만 진도가 유지됩니다.';
      }
    }
    onChange();
  }

  // Only unsent operations are kept on this tab. Never use another account's
  // queue, automatically import guest records or copy a signed-in record to it.
  function stash() {
    try {
      if (pending.length) window.sessionStorage.setItem(outbox, JSON.stringify(pending));
      else window.sessionStorage.removeItem(outbox);
    } catch {
      /* Account writes still work when browser storage is blocked. */
    }
  }

  function accept(record) {
    if (record && record.slug !== slug) throw new Error('Unexpected course record');
    saved = copy(record);
    revision = record?.positionRevision ?? 0;
  }

  async function send() {
    if (sending) return;
    sending = true;
    try {
      if (!loaded) {
        const { records } = await account.progressRequest();
        accept(records.find((row) => row.slug === slug));
        loaded = true;
      }
      let conflicts = 0;
      while (pending.length) {
        const change = pending[0];
        const result = await account.progressRequest({ slug, ...change, positionRevision: revision });
        if (!result.record && !result.conflict) throw new Error('Missing saved record');
        accept(result.record);
        if (result.conflict) {
          // A newer visit takes priority. Never spin on a contested cursor.
          if (pending.slice(1).some((item) => item.position)) pending.shift();
          else if (++conflicts > 2) throw new Error('Position changed on another device');
        } else {
          conflicts = 0;
          pending.shift();
        }
        stash();
      }
      sync = '계정에 진도를 저장합니다.';
    } catch {
      loaded = false;
      sync = pending.length
        ? '아직 계정에 저장하지 못했습니다. 연결되면 다시 시도합니다.'
        : '계정에서 진도를 불러오지 못했습니다. 연결 상태를 확인해 주세요.';
    } finally {
      sending = false;
      onChange();
    }
  }

  function position(anchor) {
    return { position: { anchor, anchorText: anchor, chapter: lessonIds.indexOf(anchor) + 1, fraction: 0 } };
  }

  function save(change) {
    pending.push(change);
    if (mode === 'guest') return guest();
    if (mode === 'account') {
      stash();
      sync = '계정에 진도를 저장하는 중입니다.';
      void send();
    }
    onChange();
  }

  function resume() {
    if (mode === 'account' && !sending) {
      loaded = false;
      void send();
    }
  }

  async function init() {
    const session = await Promise.resolve(account?.session).catch(() => null);
    if (!session?.signedIn) {
      mode = 'guest';
      window.addEventListener('storage', (event) => {
        if (event.key === guestKey) guest();
      });
      return guest();
    }
    if (!session.account || !session.syncSlugs?.includes(slug)) {
      mode = 'temporary';
      sync = '계정 저장을 사용할 수 없어 이 화면에서만 진도가 유지됩니다.';
      return onChange();
    }
    mode = 'account';
    outbox = 'reader:' + slug + ':pending:' + session.account;
    try {
      const list = JSON.parse(window.sessionStorage.getItem(outbox));
      if (Array.isArray(list)) {
        for (const item of list.reverse()) {
          const anchor = item?.position?.anchor;
          if (lessonIds.includes(anchor)) {
            pending.unshift(position(anchor));
            continue;
          }
          const { id, answer, correct } = item?.quiz || {};
          const question = /^q-(\d\d-\d\d)-[1-3]$/.exec(id);
          const lab = /^lab-(\d\d-\d\d)$/.exec(id);
          if (
            (question &&
              lessonIds.includes(question[1]) &&
              typeof answer === 'string' &&
              /^[0-3]$/.test(answer) &&
              typeof correct === 'boolean') ||
            (lab && lessonIds.includes(lab[1]) && answer === 'passed' && correct === true)
          ) {
            pending.unshift({ quiz: { id, answer, correct } });
          }
        }
      }
    } catch {
      /* Missing or invalid tab storage should not block a remote read. */
    }
    stash();
    window.addEventListener('online', resume);
    window.document.addEventListener('visibilitychange', () => {
      if (!window.document.hidden) resume();
    });
    return send();
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
  });

  return {
    ready: init(),
    state,
    visit(id) {
      if (lessonIds.includes(id) && state().last !== id) save(position(id));
    },
    answer(id, number, choice, correct) {
      if (
        !lessonIds.includes(id) ||
        !questions.includes(number) ||
        !choices.includes(choice) ||
        typeof correct !== 'boolean'
      )
        return;
      save({ quiz: { id: 'q-' + id + '-' + number, answer: String(choice), correct } });
    },
    succeed(id) {
      if (!lessonIds.includes(id) || state().lessons[id].experiment) return;
      save({ quiz: { id: 'lab-' + id, answer: 'passed', correct: true } });
    },
  };
}
