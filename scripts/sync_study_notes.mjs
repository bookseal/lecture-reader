// Keep chapter choices and their outcomes available offline and without WebGL.
import { readFileSync, writeFileSync } from 'node:fs';
import { chapters } from '../assets/immersive/activity.js';

import { book12 } from '../assets/immersive/book12.js';
import { bookWords } from '../assets/immersive/bookWords.js';
import { bookReason } from '../assets/immersive/bookReason.js';
const stories = { 12: book12, 14: { ...bookWords, ...bookReason } };
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
for (const [episode, tasks] of Object.entries(chapters)) {
  const path = new URL('../episodes/' + episode + '/index.html', import.meta.url);
  const html = readFileSync(path, 'utf8');
  let count = 0;
  const notes = html.replace(/<figure class="study-art">[\s\S]*?<\/figure>/g, (_, offset) => {
    const id = html.lastIndexOf('<section id="c', offset);
    const n = Number(html.slice(id).match(/^<section id="c(\d+)"/)?.[1]);
    const { title, question, choices } = tasks[n];
    if (++count !== n) throw new Error('Check chapter ' + n);
    const branches = choices
      .map(
        ({ label, result }, i) =>
          '<details><summary>' +
          escape(label) +
          '</summary><ol>' +
          stories[episode][n][i].map((line) => '<li>' + escape(line) + '</li>').join('') +
          '</ol><p>' +
          escape(result) +
          '</p></details>',
      )
      .join('');
    return (
      '<figure class="study-art"><div class="rw-transcript"><strong>' +
      escape(title) +
      '</strong><p>' +
      escape(question) +
      '</p>' +
      branches +
      '</div></figure>'
    );
  });
  if (count !== Object.keys(tasks).length) throw new Error('Check episode ' + episode);
  if (process.argv.includes('--check')) {
    if (notes !== html) throw new Error('Stale notes in episode ' + episode);
  } else if (notes !== html) writeFileSync(path, notes);
}
