(() => {
  const header = document.querySelector('main .hero, main > header');
  if (!header || !['http:', 'https:'].includes(location.protocol)) return;

  async function render() {
    try {
      const response = await fetch('/api/reader-session', { cache: 'no-store' });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
      const session = await response.json();
      if (!session.available) return;

      const actions = document.createElement('div');
      actions.className = 'reading-account';
      const next = () => location.pathname + location.search + location.hash;
      if (session.signedIn) {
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
    } catch {}
  }

  render();
  addEventListener('pageshow', event => { if (event.persisted) render(); });
})();
