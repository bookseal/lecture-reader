import { mountLab } from './labs/play.js';
import { modelWorkshop, showModelSummary } from './workshop.js';
import { parts } from './curriculum.js';
import { readings, questions, experiments } from './content.js';
import { arrange, mountQuiz } from './quiz.js';
import { createProgress } from './progress.js';

const $ = (s) => document.querySelector(s);
const panel = $('#content');
const theme = $('#theme');
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
function paintTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
  theme.textContent = dark ? '밝게 보기' : '어둡게 보기';
  theme.onclick = () => {
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('reader-course-theme', root.dataset.theme);
    } catch {}
    paintTheme();
  };
}
paintTheme();
system.onchange = paintTheme;
const lessons = parts.flatMap((part) =>
  part.modules.flatMap((mod) => mod.lessons.map((l) => ({ ...l, mod, part }))),
);
const byId = new Map(lessons.map((l) => [l.id, l]));
const ids = [...byId.keys()];
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const two = (n) => String(n).padStart(2, '0');
const time = (n) => Math.floor(n / 60) + ':' + two(n % 60);
const quizzes = arrange(ids, questions);
let reportAnswers, reportLab;
const progress = createProgress(ids, update);
function update() {
  const { completed, lessons: marks, sync, last } = progress.state();
  reportAnswers?.(marks);
  reportLab?.();
  for (const el of document.querySelectorAll('[data-diploma]')) {
    el.hidden = completed !== ids.length;
  }
  for (const el of document.querySelectorAll('[data-practice]')) {
    const state = marks[el.dataset.practice];
    el.textContent = state.experiment ? '실험 성공' : '실험하기';
  }
  $('#sync').textContent = sync;
  for (const el of document.querySelectorAll('[data-count]')) el.textContent = completed;
  for (const el of document.querySelectorAll('.meter progress')) el.value = completed;
  for (const el of document.querySelectorAll('[data-mark]')) {
    const id = el.dataset.mark;
    el.textContent = marks[id].done
      ? '완료'
      : quizzes[id]
        ? marks[id].correct.length === 3
          ? '실험 남음'
          : '정답 ' + marks[id].correct.length + '/3'
        : readings[id]
          ? '읽기'
          : '준비 중';
  }
  const link = $('#continue');
  if (link) {
    link.href = '#' + (last || ids[0]);
    link.textContent = last
      ? '이어서 보기 · ' + last + ' ' + byId.get(last).title + ' →'
      : readings[ids[0]]
        ? '첫 수업 시작하기 →'
        : '첫 수업 살펴보기 →';
  }
}
function courseTitle() {
  return '<div class="meter"><span>완료　<b data-count>0</b> / 74</span><progress value="0" max="74" aria-label="수업 완료 수"></progress><strong data-diploma hidden role="status">코스 수료 · 74개 실험과 퀴즈 222문제를 모두 마쳤습니다.</strong></div>';
}
function entry(l) {
  return (
    '<a class="row" href="#' +
    l.id +
    '"><span>' +
    l.id +
    '</span><strong>' +
    esc(l.title) +
    '</strong><small data-mark="' +
    l.id +
    '">준비 중</small></a>'
  );
}
function directory() {
  return parts
    .map(
      (part) =>
        '<section class="part" id="part-' +
        part.id +
        '"><h2><span>PART ' +
        two(part.id) +
        '</span>' +
        esc(part.title) +
        '</h2>' +
        part.modules
          .map(
            (mod) =>
              '<details class="module" ' +
              (mod.id === '01' ? 'open' : '') +
              '><summary><b>' +
              mod.id +
              '</b><span>' +
              esc(mod.title) +
              '</span><small>' +
              mod.lessons.length +
              '강</small></summary><p>' +
              esc(mod.goal) +
              '</p>' +
              mod.lessons.map(entry).join('') +
              '</details>',
          )
          .join('') +
        '</section>',
    )
    .join('');
}
function gallery() {
  return `<a class="back" href="#home">← 코스 홈</a>
  <h1>실험실</h1>
  <p>궁금한 장치를 열어 직접 조작해 보세요. 각 실험에서 무엇을 바꾸고 어떤 결과를 찾을지 안내합니다.</p>
  <div class="shelves">${parts
    .map(
      (part) => `<section><h2>${part.id}부　${esc(part.title)}</h2>
  ${part.modules
    .map(
      (mod) => `<h3>${mod.id}　${esc(mod.title)}</h3>
  ${mod.lessons
    .map(
      ({ id }) => `<a class="row" href="#${id}/lab"><span>${id}</span>
    <strong>${esc(experiments[id].title)}</strong><small data-practice="${id}"></small></a>`,
    )
    .join('')}`,
    )
    .join('')}
  </section>`,
    )
    .join('')}</div>`;
}
function home() {
  return `<div class="hero">
 <div><div class="eyebrow">언어 모델 입문　 /　74강</div>
 <h1>LLM을 처음부터<br>직접 만들어 보기</h1>
 <p>휴대폰에 ‘오늘 비가’라고 쓰자 ‘와서’가 추천어로 떴습니다. 이렇게 앞말을 보고 다음 말을 예상하는 프로그램을 언어 모델이라고 합니다. 대규모 언어 모델을 줄여 LLM이라고 부릅니다. 여기서는 내 문장으로 작은 모델을 만들어 봅니다.</p>
 <a class="start" id="continue" href="#01-01">첫 수업 살펴보기 →</a></div>
 <img src="cover.svg" width="520" height="356" alt="‘오늘 비가 와서’까지 적힌 종이 아래에 ‘우’, ‘산’, ‘을’ 글쇠가 놓인 타자기">
 </div>
 <div class="home-grid">
 <aside><h2>나의 학습</h2>${courseTitle()}
 <p>각 수업에서 퀴즈 세 문제를 맞히고 실험에 성공하면 한 강을 마칩니다.</p>
 <nav aria-label="파트 바로가기">${parts.map((p) => '<a href="#part-' + p.id + '"><b>' + two(p.id) + '</b> ' + esc(p.title) + '</a>').join('')}</nav>
 <a href="#model" class="model-link">나의 언어 모델 훈련하기 →</a><p class="note" data-model-summary></p>
 <div class="shortcuts"><a href="#labs">실험실</a><a href="#model/python">Python 실습</a><a href="#model/project">졸업 실험</a></div>
 </aside>
 <div><div class="maphead"><h2>전체 수업</h2><button id="expand" type="button">모두 펼치기</button></div>
 <p class="note">4개 파트 · 10개 모듈 · 74강 모두 필수<br>원하는 수업부터 열 수 있습니다. 각 수업 끝에서 원본 영상도 이어 보세요.</p>
 ${directory()}</div></div>`;
}
function lesson(l) {
  const i = ids.indexOf(l.id);
  const { source: s, mod, part } = l;
  const reading = readings[l.id];
  const prerequisites = l.prerequisites
    .map((id) => '<a href="#' + id + '">' + esc(byId.get(id).title) + '</a>')
    .join(' · ');
  return `<div class="lesson-grid"><aside>
 <a class="back" href="#part-${part.id}">← 전체 수업</a>
 ${courseTitle()}
 <h2>${mod.id}　${esc(mod.title)}</h2>
 <nav aria-label="모듈 수업">${mod.lessons.map((x) => '<a ' + (x.id === l.id ? 'aria-current="page"' : '') + ' href="#' + x.id + '"><b>' + x.id + '</b> ' + esc(x.title) + '</a>').join('')}</nav>
 </aside>
 <article><div class="eyebrow">PART ${two(part.id)}　/　수업 ${l.id}　·　${i + 1} / 74</div>
 <h1>${esc(l.title)}</h1><p class="goal">${esc(l.goal)}</p>
 ${prerequisites ? '<p class="before">먼저 알아두면 좋아요　' + prerequisites + '</p>' : ''}
 ${reading ? reading.map(({ title, paragraphs }, n) => '<section id="text-' + n + '"><h2>' + esc(title) + '</h2>' + paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('') + '</section>').join('') : '<div class="pending"><h2>이 수업은 준비 중입니다</h2><p>아래 원본 강의에서 이 주제를 먼저 살펴볼 수 있습니다. 지금은 읽은 위치만 저장합니다.</p></div>'}
 <section class="source"><h2>원본 강의</h2>
 <p>${esc(s.title)}</p>
 <div><a href="../../episodes/${s.episode}/#c${s.chapter}">Reader ${s.episode}편 ${s.chapter}장 읽기</a><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${s.video}&amp;t=${s.seconds}s">영상 ${time(s.seconds)}부터 보기 ↗</a></div></section>
 <nav class="pagination" aria-label="수업 이동">
 ${i ? '<a href="#' + ids[i - 1] + '">← 이전 수업</a>' : '<a href="#home">← 코스 홈</a>'}
 <a href="#home">목차</a>
 ${i + 1 < ids.length ? '<a href="#' + ids[i + 1] + '">다음 수업 →</a>' : '<a href="#model">나의 모델 →</a>'}
 </nav></article></div>`;
}
function review() {
  return `<a class="back" href="#home">← 코스 홈</a><h1>전체 수업 찾기</h1>
 <p>본문 ${Object.keys(readings).length}/74　 퀴즈 ${Object.values(questions).flat().length}/222　 실험 ${Object.keys(experiments).length}/74</p>
 <label for="query">수업 번호나 제목으로 찾기</label>
 <input id="query" type="search" placeholder="예시　은행" autocomplete="off">
 <p role="status" id="hits"></p>
 <div id="review-list"></div>`;
}
function route() {
  const [key, anchor] = location.hash.slice(1).split('/');
  reportAnswers = null;
  reportLab = null;
  const l = byId.get(key);
  document.title = (l?.title || 'LLM을 처음부터 직접 만들어 보기') + ' · Reader';
  const partLink = /^part-[1-4]$/.test(key);
  if (l) progress.visit(l.id);
  panel.innerHTML =
    key === 'labs' ? gallery() : l ? lesson(l) : key === 'review' ? review() : key === 'model' ? '' : home();
  if (key === 'model') panel.append(modelWorkshop());
  if ($('[data-model-summary]')) showModelSummary();
  if (l && quizzes[key]) {
    const render = mountQuiz($('article'), key, quizzes[key], readings[key], progress);
    reportAnswers = (marks) => render(marks[key]);
  }
  if (l && experiments[key]) reportLab = mountLab($('article'), key, experiments[key], progress);
  if ($('#expand')) {
    const exp = $('#expand');
    const modules = [...panel.querySelectorAll('.module')];
    const all = () => modules.every((d) => d.open);
    const label = () => (exp.textContent = all() ? '모두 접기' : '모두 펼치기');
    exp.onclick = () => {
      const open = !all();
      for (const d of modules) d.open = open;
      label();
    };
    modules.forEach((d) => (d.ontoggle = label));
  }
  if ($('#query')) {
    const search = $('#query');
    search.oninput = () => {
      const found = lessons.filter((l) =>
        (l.id + ' ' + l.title + ' ' + l.source.title).includes(search.value.trim()),
      );
      $('#review-list').innerHTML = found.map(entry).join('');
      $('#hits').textContent = found.length + '개 수업';
      update();
    };
    search.oninput();
  }
  update();
  const passage = l && /^text-\d+$/.test(anchor) && document.getElementById(anchor);
  const destination =
    (l && anchor === 'lab' && $('.lab')) ||
    (key === 'model' && ['python', 'project'].includes(anchor) && document.getElementById(anchor));
  const target =
    destination || passage || (partLink ? document.getElementById(key) : l ? $('article') : panel);
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  if (partLink || passage || destination) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}
$('.skip').onclick = (event) => {
  event.preventDefault();
  const target = $('article') || panel;
  target.tabIndex = -1;
  target.focus();
  target.scrollIntoView();
};
window.addEventListener('hashchange', route);
route();
