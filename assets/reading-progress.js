// Stored separately per lecture so a reader can keep several books open.
(async () => {
  const prefix = 'youtube-reading:progress:v1:';
  const read = slug => {
    try {
      const entry = JSON.parse(localStorage.getItem(prefix + slug));
      return entry && typeof entry === 'object' ? entry : {};
    } catch { return {}; }
  };
  let userMoved = false;
  for (const event of ['wheel','pointerdown','keydown','touchstart'])
    addEventListener(event, () => {userMoved = true}, {passive:true,once:true});
  const account = window.readerAccount;
  const session = await account?.session;
  const usesAccount = slug => session?.signedIn && session.syncSlugs?.includes(slug);
  const remoteRecords = new Map();
  let loadedRecords = false;
  async function loadRecords() {
    if (!session?.signedIn) return;
    try {
      const { records } = await account.progressRequest();
      remoteRecords.clear();
      for (const record of records) remoteRecords.set(record.slug, record);
      loadedRecords = true;
    } catch { loadedRecords = false; }
  }
  await loadRecords();
  function accountEntry(record, quizGate, quizTotal) {
    if (!record) return {};
    const completedCount = Object.keys(record.correctQuizzes).length;
    return {
      ...record.position,
      lastPosition: record.position,
      answers: record.answers,
      correctQuizzes: record.correctQuizzes,
      completedCount, quizTotal, quizVersion: 2,
      mode: quizGate ? 'quiz' : 'position',
      done: quizGate ? quizTotal > 0 && completedCount >= quizTotal : record.done,
      updated: record.updated,
    };
  }
  addEventListener('pageshow', async event => {
    if (!event.persisted || !account) return;
    const latest = await account.sessionStatus();
    if (session?.signedIn || latest?.signedIn) location.reload();
  });
  const cards = [...document.querySelectorAll('a.book')];
  if (cards.length) {
    const recent = document.createElement('section');
    recent.className = 'resume-reading';
    recent.setAttribute('aria-labelledby', 'resume-reading-title');
    recent.innerHTML = '<h2 id="resume-reading-title">이어 읽기</h2><ul></ul>';
    document.querySelector('header').after(recent);
    function refresh() {
      const entries = [];
      for (const card of cards) {
        const slug = card.dataset.readingSlug;
        const remote = usesAccount(slug) ? remoteRecords.get(slug) : null;
        let status = card.querySelector('.reading-status');
        if (!status) {
          status = document.createElement('p');
          status.className = 'meta reading-status';
          status.id = 'progress-' + card.dataset.readingSlug;
          card.querySelector('h3').parentElement.append(status);
          card.setAttribute('aria-describedby',status.id);
        }
        const quizGate = card.dataset.readingQuizGate === 'true' || card.dataset.readingSlug === 'quantum-mechanics';
        const entry = usesAccount(slug) ? accountEntry(remote, quizGate, Number(card.dataset.readingQuizTotal)) : read(slug);
        const legacyTopicIds = entry.quizVersion !== 2;
        const visibleCorrect = Object.keys(entry.correctQuizzes || {}).filter(id => !(quizGate && legacyTopicIds && id.startsWith('topic-quiz-')));
        const completedCount = quizGate && legacyTopicIds ? visibleCorrect.length : entry.completedCount;
        const quizTotal = quizGate ? Number(card.dataset.readingQuizTotal || entry.quizTotal || 0) : entry.quizTotal;
        const done = quizGate && legacyTopicIds ? completedCount >= quizTotal : entry.done;
        const hasProgress = remote?.position || (quizGate ? entry.mode === 'quiz' && (completedCount > 0 || entry.quizVersion === 2) : Boolean(entry.updated));
        const location = remote?.position || entry;
        const time = remote?.updated || entry.updated;
        const chapterLabel = location.chapter ? location.chapter + '장' : '도입부';
        const position = location.anchorText
          ? (location.anchorText.startsWith(chapterLabel) ? location.anchorText : chapterLabel + ' · ' + location.anchorText)
          : chapterLabel;
        status.textContent = hasProgress
          ? '마지막으로 읽은 날 ' + new Date(time).toLocaleDateString('ko-KR') +
            ' · ' + (done ? '완독' : quizGate
              ? `${completedCount || 0}/${quizTotal}개 소주제 퀴즈 통과 · ${position}`
              : position + '까지 읽음')
          : '아직 안 읽음';
        if (hasProgress && !done) entries.push({time, card, entry, position, quizGate, completedCount, quizTotal, legacyTopicIds, remote});
      }
      const list = recent.querySelector('ul');
      list.replaceChildren(...entries.sort((a,b) => b.time-a.time).map(({time,card,entry,position,quizGate,completedCount,quizTotal,legacyTopicIds,remote}) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const anchor = quizGate && legacyTopicIds && entry.anchor?.startsWith('topic-quiz-') ? '' : entry.anchor;
        link.href = card.href + (!remote && anchor ? '#' + encodeURIComponent(anchor) : '');
        link.textContent = card.querySelector('h3').textContent;
        const meta = document.createElement('p');
        meta.className = 'meta';
        meta.textContent = card.querySelector('.episode-number').textContent + ' · ' +
          (quizGate ? `${completedCount || 0}/${quizTotal}개 소주제 퀴즈 통과 · ` : '') + position + '까지 읽음 · ' +
          '마지막 저장 ' + new Date(time).toLocaleString('ko-KR');
        item.append(link, meta);
        return item;
      }));
      recent.hidden = entries.length === 0;
    }
    refresh();
    if (session?.signedIn) {
      const imports = [];
      for (const card of cards) {
        const slug = card.dataset.readingSlug;
        if (!usesAccount(slug)) continue;
        const entry = read(slug);
        const quizGate = card.dataset.readingQuizGate === 'true' || slug === 'quantum-mechanics';
        const legacyQuiz = quizGate && entry.quizVersion !== 2;
        const currentIds = value => Object.fromEntries(Object.entries(value || {})
          .filter(([id]) => !legacyQuiz || !id.startsWith('topic-quiz-')));
        const answers = currentIds(entry.answers);
        const correctQuizzes = currentIds(entry.correctQuizzes);
        const resume = entry.lastPosition || entry;
        const position = resume.anchor && !(legacyQuiz && resume.anchor.startsWith('topic-quiz-')) ? {
          anchor: resume.anchor,
          anchorText: String(resume.anchorText || '').slice(0, 300),
          chapter: Number(resume.chapter || resume.anchor.match(/^c(\d+)/)?.[1] || entry.chapter) || 0,
          fraction: Math.min(1, Math.max(0, Number(resume.fraction) || 0)),
        } : undefined;
        const done = !quizGate && typeof entry.done === 'boolean' ? entry.done : undefined;
        if (position || done !== undefined || Object.keys(answers).length || Object.keys(correctQuizzes).length) {
          imports.push({ slug, import: { position, answers, correctQuizzes, done, updated: entry.updated } });
        }
      }
      const actions = document.querySelector('header .reading-account');
      if (actions && imports.length) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = '이 브라우저의 기록 가져오기';
        const message = document.createElement('span');
        message.setAttribute('role', 'status');
        actions.append(button, message);
        button.addEventListener('click', async () => {
          button.disabled = true;
          message.textContent = '브라우저 기록을 계정에 가져오는 중입니다.';
          try {
            for (const change of imports) {
              const { record } = await account.progressRequest(change);
              remoteRecords.set(record.slug, record);
            }
            message.textContent = '브라우저 기록을 계정에 가져왔습니다.';
          } catch {
            button.disabled = false;
            message.textContent = '일부 기록을 가져오지 못했습니다. 다시 시도할 수 있습니다.';
          }
          refresh();
        });
      }
    }
    addEventListener('pageshow', refresh);
    addEventListener('storage', refresh);
    return;
  }

  const main = document.querySelector('main');
  if (!main || !document.querySelector('.sidebar-title')) return;
  const slug = document.documentElement.dataset.readingSlug;
  const syncProgress = usesAccount(slug);
  const quizGate = slug === 'quantum-mechanics' || Boolean(main.querySelector('.topic-quiz'));
  let storageOK = true;
  const status = document.createElement('p');
  status.className = 'reading-record';
  const syncStatus = document.createElement('p');
  syncStatus.className = 'reading-record';
  syncStatus.setAttribute('role', 'status');
  const pending = [];
  let sending = false;
  function enqueue(change) {
    if (change.position && pending.at(-1)?.position) pending.pop();
    pending.push(change);
    syncStatus.textContent = '계정에 읽기 기록을 저장하는 중입니다.';
    void sendChanges();
  }
  async function sendChanges() {
    if (sending) return;
    sending = true;
    if (!loadedRecords) await loadRecords();
    while (loadedRecords && pending.length) {
      const change = pending.shift();
      try {
        const result = await account.progressRequest({ slug, ...change, positionRevision: remoteRecords.get(slug)?.positionRevision || 0 });
        if (result.record) remoteRecords.set(slug, result.record);
        else remoteRecords.delete(slug);
        if (result.conflict) {
          for (let i = pending.length - 1; i >= 0; i--) if (pending[i].position) pending.splice(i, 1);
          syncStatus.textContent = '다른 브라우저에서 저장한 읽기 위치를 유지했습니다.';
        } else {
          syncStatus.textContent = '계정에 읽기 기록을 저장했습니다.';
        }
        renderAccount();
      } catch {
        if (!change.position || !pending.some(item => item.position)) pending.unshift(change);
        break;
      }
    }
    sending = false;
    if (pending.length) syncStatus.textContent = '읽기 기록이 아직 계정에 저장되지 않았습니다.';
  }
  if (syncProgress) {
    main.querySelector('.hero small').after(syncStatus);
    syncStatus.textContent = loadedRecords ? '계정에 읽기 기록을 저장합니다.' : '계정 읽기 기록을 불러오지 못했습니다.';
    addEventListener('online', sendChanges);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && pending.length) void sendChanges(); });
  }
  const quizzes = [...main.querySelectorAll('section[id^="c"] .quiz')];
  const quizTotal = quizzes.length;
  const quizId = quiz => quiz.querySelector('h3[id],h4[id]')?.id;
  const tocProgress = [];
  if (quizTotal) {
    const quizIdsByAnchor = new Map();
    for (const quiz of quizzes) {
      const id = quizId(quiz);
      if (!id) continue;
      for (const anchor of [quiz.closest('section[id]').id, quiz.dataset.topicAnchor, id]) {
        if (!anchor) continue;
        if (!quizIdsByAnchor.has(anchor)) quizIdsByAnchor.set(anchor, []);
        quizIdsByAnchor.get(anchor).push(id);
      }
    }
    for (const link of document.querySelectorAll('#toc-list a[href^="#"]')) {
      const ids = quizIdsByAnchor.get(link.hash.slice(1));
      if (!ids) continue;
      const mark = document.createElement('span');
      mark.className = 'toc-read-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✓';
      mark.hidden = true;
      link.prepend(mark);
      tocProgress.push({link, mark, ids});
    }
  }
  let quizMeter, quizFill, quizCount;
  function renderQuizProgress(entry) {
    if (quizMeter) {
      const completed = Math.min(quizTotal, Math.max(0, Number(entry.completedCount) || 0));
      quizMeter.setAttribute('aria-valuenow', String(completed));
      quizMeter.setAttribute('aria-valuemax', String(quizTotal));
      quizMeter.setAttribute('aria-valuetext', `${quizTotal}개 중 ${completed}개 정답`);
      quizFill.style.transform = `scaleX(${completed / Math.max(1, quizTotal)})`;
      quizCount.textContent = `${completed}/${quizTotal}`;
    }
    for (const {link, mark, ids} of tocProgress) {
      const completed = ids.every(id => entry.correctQuizzes?.[id] === true);
      mark.hidden = !completed;
      if (completed) link.setAttribute('aria-description', '읽기 완료');
      else link.removeAttribute('aria-description');
    }
  }
  const finish = document.createElement('button');
  finish.type = 'button';
  finish.className = 'reading-complete';
  const accountRecord = () => accountEntry(remoteRecords.get(slug), quizGate, quizTotal);
  function renderFinish(entry) {
    finish.textContent = entry.done ? '완독 취소' : '이 편을 다 읽었어요';
    finish.setAttribute('aria-pressed', String(!!entry.done));
  }
  function renderAccount() {
    const entry = accountRecord();
    renderQuizProgress(entry);
    renderFinish(entry);
  }
  function update(change, {touch=true}={}) {
    const entry = read(slug);
    Object.assign(entry, change(entry), touch ? {updated:Date.now()} : {});
    try { localStorage.setItem(prefix + slug, JSON.stringify(entry)); }
    catch { storageOK = false; }
    status.textContent = storageOK
      ? (quizGate ? `${entry.completedCount || 0}/${entry.quizTotal || quizTotal}개 소주제 퀴즈를 맞히면 읽은 구간으로 기록합니다.` : (entry.done ? '완독 · ' : '') + '이 브라우저에 읽던 위치와 퀴즈 선택을 저장합니다.')
      : '이 브라우저에서 읽기 기록을 저장할 수 없습니다.';
    renderQuizProgress(entry);
    renderFinish(entry);
  }
  if (!syncProgress) main.querySelector('.hero small').after(status);
  if (!quizGate) {
    main.append(finish);
    finish.onclick = () => {
      if (!syncProgress) return update(entry => ({done:!entry.done}));
      enqueue({ done: finish.getAttribute('aria-pressed') !== 'true' });
    };
  }

  if (quizGate) {
    document.body.classList.add('reading-quiz-enabled');
    const progress = document.createElement('div');
    progress.className = 'reading-quiz-progress';
    progress.innerHTML = '<div class="reading-quiz-progress__track" role="progressbar" aria-label="맞힌 퀴즈" aria-valuemin="0"><span></span></div><output class="reading-quiz-progress__count" aria-live="polite"></output>';
    document.body.append(progress);
    quizMeter = progress.querySelector('[role="progressbar"]');
    quizFill = progress.querySelector('.reading-quiz-progress__track span');
    quizCount = progress.querySelector('output');
  }
  const saved = syncProgress ? accountRecord() : read(slug);
  const answers = {...(saved.answers || {})};
  const correctQuizzes = {...(saved.correctQuizzes || {})};
  if (quizGate && saved.quizVersion !== 2) {
    for (const id of Object.keys(answers)) if (id.startsWith('topic-quiz-')) delete answers[id];
    for (const id of Object.keys(correctQuizzes)) if (id.startsWith('topic-quiz-')) delete correctQuizzes[id];
  }
  for (const quiz of quizzes) {
    const id = quizId(quiz);
    const answer = answers[id];
    if (answer && [...quiz.querySelectorAll('.options button')].some(button =>
      button.dataset.right === '1' && button.textContent.trim() === answer)) correctQuizzes[id] = true;
  }
  const savedCount = Object.keys(correctQuizzes).length;
  renderQuizProgress({completedCount:savedCount, correctQuizzes});
  if (syncProgress && savedCount > Object.keys(saved.correctQuizzes || {}).length) {
    // Older browser records can contain a correct choice without a completion flag.
    enqueue({ import: { correctQuizzes, updated: saved.updated } });
  }
  if (!syncProgress && !quizGate && savedCount !== Object.keys(saved.correctQuizzes || {}).length) {
    update(entry => ({correctQuizzes:{...entry.correctQuizzes, ...correctQuizzes}}), {touch:false});
  }
  if (!syncProgress && quizGate && (saved.mode === 'quiz' || savedCount) &&
      (saved.mode !== 'quiz' || saved.quizVersion !== 2 || saved.quizTotal !== quizTotal || saved.completedCount !== savedCount ||
       saved.done !== (savedCount >= quizTotal) || savedCount !== Object.keys(saved.correctQuizzes || {}).length))
    update(entry => ({mode:'quiz', quizVersion:2, answers, correctQuizzes, quizTotal, completedCount:savedCount, done:savedCount >= quizTotal,
      ...(entry.anchor?.startsWith('topic-quiz-') ? {anchor:'', anchorText:'', anchorTag:'', chapter:0} : {})}), {touch:false});
  for (const quiz of main.querySelectorAll('.quiz')) {
    const id = quizId(quiz);
    if (!id) continue;
    const options = [...quiz.querySelectorAll('.options button')];
    options.find(b => b.textContent.trim() === answers[id])?.click();
    if (syncProgress) {
      for (const button of options) button.addEventListener('click', () => enqueue({
        quiz: { id, answer: button.textContent.trim(), correct: button.dataset.right === '1' },
      }));
      continue;
    }
    for (const button of options) button.addEventListener('click', () => update(entry => {
      const answers = {...entry.answers,[id]:button.textContent.trim()};
      if (button.dataset.right !== '1') return {answers};
      const correctQuizzes = {...entry.correctQuizzes,[id]:true};
      if (!quizGate) return {answers, correctQuizzes};
      const section = quiz.closest('section[id]');
      const topicHeading = quiz.dataset.topicAnchor ? document.getElementById(quiz.dataset.topicAnchor) : null;
      const chapterTitle = topicHeading?.textContent.trim() || section?.querySelector('h2')?.textContent.trim() || '';
      const completedCount = Object.keys(correctQuizzes).length;
      const percent = Math.round(completedCount / Math.max(1,quizTotal) * 100);
      return {
        answers, correctQuizzes, mode:'quiz', quizVersion:2, completedCount, quizTotal,
        chapter:Number(section?.id.match(/\d+/)?.[0]) || 0,
        anchor:id, anchorText:chapterTitle, anchorTag:topicHeading?.tagName.toLowerCase() || 'h3', fraction:0,
        lastPosition:{anchor:topicHeading?.id || id, anchorText:chapterTitle, fraction:0},
        percent, furthest:Math.max(entry.furthest || 0,percent), done:completedCount >= quizTotal
      };
    }, {touch:!quizGate || button.dataset.right === '1'}));
  }

  const anchors = [...main.querySelectorAll('section[id],section h3[id]')];
  const topMargin = () => {
    const nav = document.querySelector('#contents');
    return matchMedia('(max-width:820px)').matches && nav ? Math.max(12,nav.getBoundingClientRect().bottom + 8) : 40;
  };
  const top = element => element.getBoundingClientRect().top + scrollY;
  const end = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  function checkpoint() {
    const y = scrollY + topMargin();
    let lo = 0, hi = anchors.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (top(anchors[mid]) <= y) lo = mid + 1;
      else hi = mid;
    }
    const anchor = anchors[lo-1], start = anchor ? top(anchor) : 0;
    const next = anchors[lo] ? top(anchors[lo]) : document.documentElement.scrollHeight;
    const heading = anchor?.matches('section') ? anchor.querySelector('h2,h3') : anchor;
    const percent = Math.min(100, Math.max(0,Math.round(scrollY/end()*100)));
    if (syncProgress) {
      enqueue({position: {
        anchor: anchor?.id || '',
        anchorText: (heading?.textContent.trim().replace(/\s+/g, ' ') || '').slice(0, 300),
        fraction: Math.min(1, Math.max(0, (y-start)/Math.max(1,next-start))),
        chapter: Number(anchor?.closest('section[id]')?.id.match(/\d+/)?.[0]) || 0,
      }});
      return;
    }
    if (quizGate) {
      const entry = read(slug);
      try {
        localStorage.setItem(prefix + slug, JSON.stringify({...entry,lastPosition:{
          anchor:anchor?.id || '', anchorText:heading?.textContent.trim().replace(/\s+/g,' ') || '',
          fraction:Math.min(1,Math.max(0,(y-start)/Math.max(1,next-start)))
        }}));
      } catch { storageOK = false; }
      return;
    }
    update(entry => ({
      anchor:anchor?.id || '', anchorText:heading?.textContent.trim().replace(/\s+/g,' ') || '',
      anchorTag:heading?.tagName.toLowerCase() || '',
      chapter:Number(anchor?.closest('section[id]')?.id.match(/\d+/)?.[0]) || 0,
      fraction:Math.min(1,Math.max(0,(y-start)/Math.max(1,next-start))),
      atStart:scrollY < 2, percent, furthest:Math.max(entry.furthest || entry.percent || 0, percent)
    }));
  }
  // An explicit chapter link takes priority. Back/forward keeps browser history's position.
  const historyVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  let dirty = false, timer;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const resume = syncProgress || quizGate ? saved.lastPosition : saved;
    if (!location.hash && !historyVisit && !userMoved && resume && Number.isFinite(resume.fraction)) {
      const index = anchors.findIndex(a => a.id === resume.anchor);
      if (!resume.anchor || index >= 0) {
        const start = index < 0 ? 0 : top(anchors[index]);
        const next = anchors[index+1] ? top(anchors[index+1]) : document.documentElement.scrollHeight;
        scrollTo({top:start + Math.max(0,Math.min(1,resume.fraction))*(next-start) - topMargin(),behavior:'instant'});
      }
    }
    if (syncProgress) renderAccount();
    else update(() => ({}), {touch:!quizGate});
    const flush = () => { clearTimeout(timer); if (dirty) { dirty = false; checkpoint(); } };
    addEventListener('scroll', () => {
      if (syncProgress && !userMoved) return;
      dirty=true; clearTimeout(timer); timer=setTimeout(flush,220);
    }, {passive:true});
    addEventListener('pagehide',flush);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) flush()});
    if (!syncProgress && (location.hash || !saved.updated)) checkpoint();
  }));
})();
