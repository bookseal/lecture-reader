import { script } from './theatre.js';
import { set12 } from '../set12.js';
import { set14 } from '../set14.js';
import { experiment, exhibit } from './experiments.js?v=touch1';
import { plan, labWorld } from './physics.js';

let edition;
export async function loadPlays(n) {
  if (n === 2) edition = await import('./context.js');
  if (n >= 3 && n <= 9) edition = await import('./' + n + '.js');
  if (n === 10 || n === 11) edition = await import('./nature.js');
}
export function trialScene(k, v, i, u) {
  if (v.episode === 14) set14(k, v.chapter, i, u);
  else set12(k, v, i, u);
  v.trial.task.draw(k, i, u);
}
export function direct(v) {
  const { el, pair, episode: n } = v;
  const j = pair && el.dataset.kind === 'definition' ? 1 : 0;
  v.ordinal = el.ordinal;
  if (v.lab) {
    v.play = experiment(v);
    return;
  }
  if (n === 1) {
    const model = plan(v);
    if (model) {
      v.play = labWorld(model);
      const effect = ['buoy', 'crest', 'cancel', 'add', 'drift', 'beat', 'packet', 'node'].includes(
        model.mode,
      )
        ? 'drop'
        : 'dial';
      v.play.sounds = ['page', 'click', effect, 'shutter'];
    }
    return;
  }
  if (!v.ordinal) return;
  const i = v.ordinal - 1;
  if (n === 2) v.play = { intro: pair ? edition.pairs[i][j] : edition.seq[i], draw: edition.context };
  else if (n === 10 || n === 11) v.play = { intro: edition.settings[n][i][j], draw: edition.nature };
  else if (n >= 3 && n <= 9) {
    const row = (pair ? edition.pairs : edition.seq)[i];
    const props = row[j + (pair ? 2 : 1)];
    v.play = n === 9 ? exhibit(row[j], props) : script(row[j], props, el.storyCopy, !pair);
    const sounds = {
      clock: 'dial',
      camera: 'shutter',
      car: 'footsteps',
      person: 'footsteps',
      rain: 'drop',
      cup: 'drop',
      boat: 'drop',
      phone: 'type',
      screen: 'click',
      star: 'chime',
      bulb: 'chime',
      heart: 'chime',
      door: 'stamp',
      hand: 'click',
      box: 'stamp',
    };
    v.play.sounds = props.split(' ').map((name) => sounds[name] || 'page');
  }
  if (v.play && n === 2) v.play.sounds = ['page', 'type', 'dial', 'chime'];
  if (v.play && n >= 10)
    v.play.sounds = [
      'page',
      'click',
      /물속|물결|바다|얼음|비가/.test(v.play.intro) ? 'drop' : 'shutter',
      'chime',
    ];
}
