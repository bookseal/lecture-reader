// Sonification is opt-in. No sound samples or microphone permission required.
export function instrumentSound(button) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx,
    enabled = false,
    last = -1;
  if (!Audio) button.hidden = true;
  function ping(value = 0.4, accent = false) {
    if (!enabled || document.hidden || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (!accent && t - last < 0.095) return;
    last = t;
    const note = ctx.createOscillator(),
      env = ctx.createGain();
    const hz = 220 * 2 ** (Math.round(19 * Math.max(0, Math.min(1, value))) / 12);
    note.frequency.setValueAtTime(hz, t);
    note.frequency.exponentialRampToValueAtTime(hz * (accent ? 1.5 : 1.01), t + 0.09);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(accent ? 0.055 : 0.028, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + (accent ? 0.32 : 0.105));
    note.connect(env).connect(ctx.destination);
    note.start(t);
    note.stop(t + 0.35);
  }
  button.setAttribute('aria-pressed', 'false');
  button.onclick = async () => {
    ctx ??= new Audio();
    enabled = !enabled;
    button.textContent = enabled ? '소리 끄기' : '소리 켜기';
    button.setAttribute('aria-pressed', String(enabled));
    if (enabled) {
      await ctx.resume();
      ping(0.45, true);
    } else await ctx.suspend();
  };
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) ctx?.close();
  });
  return ping;
}
