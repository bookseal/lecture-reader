// A single opt-in audio bus for this reading tab. Sounds are generated locally.
// No timers: the simulation triggers events and the audio clock shapes the sound.
let audio,
  bus,
  noise,
  enabled = false;
function setup() {
  audio = new AudioContext();
  bus = audio.createGain();
  bus.gain.value = 0.6;
  bus.connect(audio.destination);
  noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.35), audio.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
}
function voice(source, output, offset, duration, level, attack = 0.005) {
  const t = audio.currentTime + offset,
    volume = audio.createGain();
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.exponentialRampToValueAtTime(level, t + attack);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  output.connect(volume).connect(bus);
  source.start(t);
  source.stop(t + duration + 0.005);
}
function note(hz, end, offset, duration, level = 0.067, wave = 'sine') {
  const tone = audio.createOscillator();
  tone.type = wave;
  tone.frequency.setValueAtTime(hz, audio.currentTime + offset);
  tone.frequency.exponentialRampToValueAtTime(end, audio.currentTime + offset + duration);
  voice(tone, tone, offset, duration, level);
}
function brush(hz, end, offset, duration, level) {
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(hz, audio.currentTime + offset);
  filter.frequency.exponentialRampToValueAtTime(end, audio.currentTime + offset + duration);
  source.connect(filter);
  voice(source, filter, offset, duration, level, duration * 0.16);
}
const melodies = {
  start: [330, 495],
  miss: [262, 220],
  success: [523, 659, 784],
  next: [523, 784],
  plug: [220, 440, 880],
};
let recording;
export function cue(type, volume = 1) {
  if (!enabled || document.hidden || audio?.state !== 'running') return;
  if (type === 'recording') {
    recording?.disconnect();
    if (!volume) return;
    recording = audio.createGain();
    recording.gain.value = volume;
    recording.connect(bus);
    const main = bus;
    bus = recording;
    try {
      [392, 440, 523, 440, 392, 330, 392].forEach((hz, i) => {
        brush(460, 910, i * 0.25, 0.33, 0.18);
        note(hz, hz, i * 0.25, 0.32, 0.12);
      });
    } finally {
      bus = main;
    }
    return;
  }
  if (type === 'drop') {
    note(411, 1034, 0, 0.139, 0.12);
    note(686, 418, 0.119, 0.231, 0.064);
    brush(480, 2680, 0.013, 0.26, 0.06);
  } else if (type === 'footsteps') {
    for (const t of [0, 0.167]) {
      brush(531, 116, t, 0.119, 0.163);
      note(138, 67, t, 0.09, 0.101, 'triangle');
    }
  } else if (type === 'shutter') {
    for (const t of [0, 0.076]) {
      brush(6104, 524, t, 0.064, 0.26);
      note(553, 73, t, 0.058, 0.092, 'triangle');
    }
  } else if (type === 'chime') {
    for (const [t, hz] of [
      [0, 436],
      [0.103, 654],
      [0.194, 872],
    ])
      note(hz, hz, t, 0.45, 0.054);
  } else if (type === 'page') {
    brush(800, 5300, 0, 0.32, 0.22);
    brush(3900, 680, 0.13, 0.19, 0.14);
  } else if (type === 'stamp' || type === 'fire') {
    brush(1500, 260, 0, 0.19, 0.28);
    note(205, 47, 0, 0.21, 0.19, 'triangle');
    if (type === 'fire') brush(480, 3400, 0.04, 0.34, 0.19);
    else note(337, 104, 0.085, 0.085, 0.07);
  } else if (type === 'type' || type === 'click') {
    for (const t of type === 'click' ? [0] : [0, 0.081, 0.19]) {
      brush(4100, 1350, t, 0.054, 0.22);
      note(660 - t * 1200, 250, t, 0.067, 0.08, 'triangle');
    }
  } else if (type === 'dial') {
    for (let i = 0; i < 5; i++) note(410 + i * 128, 210 + i * 128, i * 0.056, 0.075, 0.086, 'triangle');
  } else {
    melodies[type].forEach((hz, i) => note(hz, hz, i * 0.092, 0.33));
  }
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
      if (!audio) setup();
      enabled = !enabled;
      if (enabled) {
        await audio.resume();
        if (enabled) cue('start');
      } else {
        // Disconnect already scheduled tails as well as future notes.
        bus.disconnect();
        bus = audio.createGain();
        bus.gain.value = 0.6;
        bus.connect(audio.destination);
      }
    } catch {
      enabled = false;
      button.disabled = true;
    }
    document.querySelectorAll('.rw-sound').forEach(label);
  };
  host.querySelector('.rw-view').append(button);
}
