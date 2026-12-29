import { createClient } from '@supabase/supabase-js';

const returnKey = 'reader:oauth-destination';

export async function connect(config) {
  const client = createClient(config.url, config.key, {
    auth: { flowType: 'pkce', detectSessionInUrl: false },
  });
  const code = new URL(location.href).searchParams.get('code');
  if (code && sessionStorage.getItem(returnKey)) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    const destination = new URL(sessionStorage.getItem(returnKey), location.origin);
    sessionStorage.removeItem(returnKey);
    if (error || destination.origin !== location.origin) throw new Error('로그인을 마치지 못했습니다.');
    location.replace(destination.href);
  }
  async function login() {
    sessionStorage.setItem(returnKey, location.href);
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google', options: { redirectTo: location.origin + '/' },
    });
    if (error) throw error;
  }
  async function logout() {
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) throw error;
    location.reload();
  }
  const { data: { session }, error } = await client.auth.getSession();
  if (error) throw error;
  const user = session?.user;
  client.auth.onAuthStateChange((event, active) => {
    if (event !== 'INITIAL_SESSION' && active?.user.id !== user?.id) location.reload();
  });
  async function request(change) {
    const current = (await client.auth.getSession()).data.session;
    if (!user || current?.user.id !== user.id) throw new Error('계정이 변경됐습니다.');
    // Bind this request to the same account even if another tab signs in.
    const db = createClient(config.url, config.key, {accessToken: async () => current.access_token});
    if (!change) {
      const { data, error } = await db.from('reader_progress_v2').select('*');
      if (error) throw error;
      return { records: data };
    }
    const { data, error } = await db.rpc('save_reader_change', { change });
    if (error) throw error;
    return data;
  }
  return { login, logout, request, signedIn: !!user, account: user?.id, email: user?.email,
    name: user?.user_metadata?.full_name, started: user?.last_sign_in_at };
}
