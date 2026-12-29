(() => {
  const header = document.querySelector('main .hero, main > header');
  if (!header || !['http:', 'https:'].includes(location.protocol)) return;

  async function sessionStatus() {
    try {
      const response = await fetch('/api/reader-session', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) return await response.json();
    } catch {}
    return null;
  }

  async function legacyRequest(change) {
    const reader = await session;
    if (!reader?.account) throw new Error('Reader account unavailable');
    const response = await fetch('/api/account/progress', {
      method: change ? 'PATCH' : 'GET',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'X-Reader-Account': reader.account,
        ...(change && { 'Content-Type': 'application/json' }),
      },
      body: change ? JSON.stringify(change) : undefined,
      cache: 'no-store',
      redirect: 'error',
      keepalive: Boolean(change && !change.import),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok && response.status !== 409) throw new Error('Reading records unavailable');
    return { ...await response.json(), conflict: response.status === 409 };
  }

  let syncLabel;
  let latestStatus = '아직 동기화하지 않았습니다.';
  const localTime = value => new Date(value).toLocaleString('ko-KR', {timeZone: 'Asia/Seoul'});
  function report(text) {
    latestStatus = text;
    if (syncLabel) syncLabel.textContent = text;
  }
  async function progressRequest(change) {
    const reader = await session;
    if (!reader?.request) return legacyRequest(change);
    try {
      const result = await reader.request(change);
      report(result.conflict ? '다른 기기의 위치를 유지했습니다.' : '최근 동기화 ' + localTime(Date.now()));
      return result;
    } catch (error) {
      report('동기화 오류 · 연결과 로그인 상태를 확인하세요.');
      throw error;
    }
  }

  const session = sessionStatus().then(async config => {
    if (!config?.supabase) return config;
    try {
      const { connect } = await import('/assets/supabase-reader.js');
      return { ...config, ...await connect(config.supabase) };
    } catch {
      return { available: true, failed: true };
    }
  });
  window.readerAccount = { session, sessionStatus, progressRequest };

  function googleControls(actions, result) {
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    function action(parent, label, fn) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = async () => {
        button.disabled = true;
        try { await fn(); }
        catch { status.textContent = '요청을 마치지 못했습니다. 다시 시도하세요.'; }
        finally { button.disabled = false; }
      };
      parent.append(button);
    }
    if (result.failed) {
      actions.textContent = '로그인 연결 오류 · 이 브라우저에서 읽을 수 있습니다.';
      return;
    }
    if (!result.signedIn) {
      action(actions, 'Google로 로그인', result.login);
      actions.append(status);
      return;
    }
    const details = document.createElement('details');
    details.style.cssText = 'max-width:100%;overflow-wrap:anywhere;line-height:1.8';
    const summary = document.createElement('summary');
    summary.style.cursor = 'pointer';
    summary.textContent = result.name || '내 계정';
    const email = document.createElement('div');
    email.textContent = result.email || '';
    const signedIn = document.createElement('div');
    signedIn.textContent = result.started ? '로그인 ' + localTime(result.started) : '로그인 시각 없음';
    syncLabel = document.createElement('div');
    syncLabel.textContent = latestStatus;
    details.append(summary, email, signedIn, syncLabel);
    if (result.canLinkAccess && !result.legacy) {
      const link = document.createElement('a');
      link.href = '/api/account/login?' + new URLSearchParams({
        next: location.pathname + location.search + location.hash,
      });
      link.textContent = '기존 Access 계정 확인';
      details.append(link);
    }
    if (result.legacy) {
      action(details, '기존 Access 기록 가져오기', async () => {
        if (!confirm('이 브라우저에서 로그인한 Access 기록을 현재 Google 계정으로 복사할까요?')) return;
        const response = await fetch('/api/account/progress', {
          headers:{ 'X-Reader-Account':result.legacy }, cache:'no-store', redirect:'error',
        });
        if (!response.ok) throw new Error('Access verification required');
        for (const row of (await response.json()).records) {
          if (result.syncSlugs.includes(row.slug)) await progressRequest({slug:row.slug, import:row});
        }
        location.reload();
      });
    }
    action(details, '이 브라우저에서 로그아웃', result.logout);
    details.append(status);
    actions.append(details);
  }
  function render(result) {
    if (!result?.available) return;

    const actions = document.createElement('div');
    actions.className = 'reading-account';
    const next = () => location.pathname + location.search + location.hash;
    if (result.supabase || result.failed) googleControls(actions, result);
    else if (result.signedIn) {
      const form = document.createElement('form');
      form.method = 'post';
      form.action = '/api/account/logout';
      const destination = document.createElement('input');
      destination.type = 'hidden';
      destination.name = 'next';
      form.addEventListener('submit', () => { destination.value = next(); });
      const button = document.createElement('button');
      button.textContent = '로그아웃';
      form.append(destination, button);
      actions.append(form);
    } else {
      const login = document.createElement('a');
      login.textContent = '로그인';
      const link = () => '/api/account/login?' + new URLSearchParams({ next: next() });
      login.href = link();
      login.addEventListener('click', () => { login.href = link(); });
      actions.append(login);
    }
    header.querySelector('.reading-account')?.remove();
    header.append(actions);
  }

  session.then(render);
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
})();
