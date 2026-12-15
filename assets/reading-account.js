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

  async function progressRequest(change) {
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

  const session = sessionStatus();
  window.readerAccount = { session, sessionStatus, progressRequest };

  function render(result) {
    if (!result?.available) return;

    const actions = document.createElement('div');
    actions.className = 'reading-account';
    const next = () => location.pathname + location.search + location.hash;
    if (result.signedIn) {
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
  addEventListener('pageshow', event => { if (event.persisted) sessionStatus().then(render); });
})();
