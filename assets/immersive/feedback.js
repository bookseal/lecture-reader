// Keep sound off until explicitly enabled. One context and switch for the
// current page, no downloads and no background music.
let audio,
  enabled = false;

export function cue(type) {
  if (!enabled || document.hidden || audio?.state !== 'running') return;
  const notes = {
    start: [330, 495],
    fire: [330, 132, 66],
    miss: [262, 220],
    success: [523, 659, 784],
    next: [523],
  };
  notes[type].forEach((hz, i) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const t = audio.currentTime + i * 0.078;
    tone.type = type === 'fire' ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(hz, t);
    tone.frequency.exponentialRampToValueAtTime(type === 'fire' ? hz / 2 : hz, t + 0.15);
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(0.045, t + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    tone.connect(volume).connect(audio.destination);
    tone.start(t);
    tone.stop(t + 0.26);
  });
}

function label(button) {
  button.textContent = enabled ? '소리 켬' : '소리 끔';
  button.setAttribute('aria-pressed', String(enabled));
}

export function soundButton(host) {
  if (!window.AudioContext) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'rw-sound';
  button.setAttribute('aria-label', '실험 효과음');
  label(button);
  button.onclick = async () => {
    try {
      audio ??= new AudioContext();
      enabled = !enabled;
      if (enabled) await audio.resume();
      if (enabled) cue('start');
    } catch {
      enabled = false;
      button.disabled = true;
    }
    document.querySelectorAll('.rw-sound').forEach(label);
  };
  host.querySelector('.rw-view').append(button);
}
