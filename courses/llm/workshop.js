import { compare } from './model/baselines.js';
// Keep one worker and one form alive when the learner returns to a lesson.
let view;
const sample = [
  '낭독은 책방',
  '그림은 공원',
  '독서는 5일',
  '독서는 며칠? 5일',
  '산책은 7일',
  '산책은 며칠? 7일',
].join('\n');

export function modelWorkshop() {
  if (view) return view;
  view = document.createElement('article');
  view.className = 'workshop';
  view.innerHTML = `<a class="back" href="#home">← 코스 홈</a>
 <div class="eyebrow">모델 실험실　 /　 GPT</div>
 <h1>나의 언어 모델</h1>
 <p>책방 모임을 담은 예문 여섯 줄로 시작해 봅시다. ‘새 모델 훈련’을 한 번 누르고, 끝나면 ‘이어 쓰기’를 눌러 학습 전후를 비교하세요. 예문 대신 직접 쓴 짧은 글을 넣어도 됩니다.</p>
 <p class="before">실제 계산은 이 기기에서 합니다. 자료와 모델은 이 브라우저에만 저장됩니다. 공용 PC에서는 작업한 파일을 따로 보관하고 모델을 지우세요.</p>
 <div class="model-strip"><b>GPT</b> 문맥 32토큰 · 토큰당 수 32개 · 헤드 4개 · 블록 2개</div>
 <details class="model-unit" id="simpler"><summary>GPT를 훈련하기 전에 두 가지 간단한 방법 비교하기</summary>
 <p>‘비가’로 시작하는 문장 네 개와 ‘눈이’로 시작하는 문장 네 개를 모았습니다. 뒤에는 ‘온다’와 ‘그친다’만 옵니다. ‘눈이 온다’는 한 번, ‘눈이 그친다’는 세 번 나왔습니다.</p>
 <label>‘비가 온다’가 나온 횟수<select id="frequency"><option>0</option><option>1</option><option>2</option><option selected>3</option><option>4</option></select></label>
 <p>네 번 중 남은 자리는 ‘비가 그친다’로 채웁니다.</p>
 <label>살펴볼 앞말<select id="context-word"><option>비가</option><option>눈이</option></select></label>
 <p>빈도표는 앞말 뒤에 어떤 말이 몇 번 나왔는지 셉니다. 한 층짜리 신경망은 처음에는 두 말에 반씩 기회를 줍니다. 훈련할 때마다 여덟 문장에서 맞힐 확률을 높이는 쪽으로 점수를 조절합니다.</p>
 <div class="model-pair" role="status"><div>빈도표<p id="counted"></p></div><div>한 층 신경망<p id="estimated"></p></div></div>
 <div class="actions"><button id="update-once">한 번 훈련</button><button id="update-ten">열 번 훈련</button><button id="restart-small">점수 초기화</button></div>
 <p>‘열 번 훈련’을 한 번 누르고 두 칸을 비교해 보세요. 앞말을 바꾸면 그 말에 해당하는 결과가 보입니다. 횟수를 바꾸면 새 자료로 처음부터 시작합니다.</p>
 <small>여기서는 바로 앞 한 단어만 봅니다. 아래에서 훈련할 GPT는 앞의 여러 조각을 함께 봅니다. 두 실험의 자료와 가중치는 따로 둡니다.</small></details>
 <section class="model-unit"><h2>1. 연습할 글 준비하기</h2>
 <label>훈련용 글<textarea rows="6" id="corpus" spellcheck="false"></textarea></label>
 <small>2~20,000자 · 사전은 512개까지 · 이름과 연락처는 빼 주세요.</small>
 <div class="settings">
 <label>글 조각 나누기<select id="tok"><option value="char">한 글자씩</option><option value="subword">자주 나란히 오는 조각 합치기</option></select></label>
 <label>가중치 갱신 횟수<input type="number" min="1" max="2000" value="50" id="steps" required></label></div>
 <div class="actions"><button id="preview">새 사전과 학습 자료 만들기</button></div>
 <div id="samples" hidden>
 <p id="sample-count" role="status"></p>
 <p>글 조각마다 처음 나온 순서대로 0번부터 번호를 붙입니다. ␣는 공백, ↵는 줄바꿈입니다.</p>
 <p id="sample-words"></p>
 <p>아랫줄은 윗줄보다 한 칸 앞서갑니다. 윗줄에서 한 칸을 읽고 그 바로 아래 칸을 맞히는 연습입니다. 처음 32칸까지 볼 수 있습니다.</p>
 <div class="pairs" tabindex="0" role="region" aria-label="입력과 한 칸 뒤 정답 비교"><table><tbody></tbody></table></div>
 <button id="pairs-file">사전과 전체 학습 자료 내려받기</button>
 <small>이 파일로 원문을 복원할 수 있습니다. 기존 모델에 이어서 훈련하면 이전 사전을 유지해 번호가 다를 수 있습니다.</small>
 </div>
 <div class="actions"><button id="train" class="primary">새 모델 훈련</button><button id="more">이어서 훈련</button><button id="stop">훈련 중지</button><button id="example">예문 복원</button></div>
 <progress id="training" value="0" max="100" aria-label="훈련 진행"></progress>
 <p role="status" id="worker-state">이 브라우저에 저장한 모델을 찾고 있습니다.</p>
 <p role="alert" id="model-error"></p>
 <div id="report" hidden><h3>같은 글에서 비교한 손실</h3>
 <div class="model-pair"><div>훈련 전<strong id="loss-a"></strong></div><div>훈련 후<strong id="loss-b"></strong></div></div>
 <small>이번에 쓴 글의 첫 32개 예측 자리까지 비교합니다. ‘이어서 훈련’을 눌렀다면 훈련 전은 이번에 이어서 학습하기 직전입니다. 연습 손실이 줄어도 새 질문에는 틀릴 수 있습니다.</small>
 <p id="info"></p>
 <details><summary>토큰 사전 펼치기</summary><p>공백은 ␣로, 줄바꿈은 ↵로 표시합니다.</p><ol start="0" id="lexicon"></ol></details>
 </div></section>
 <section class="model-unit"><h2>2. 다음 말을 직접 뽑아 보기</h2>
 <p>같은 글을 학습 전후의 모델에 넣어 봅시다. 훈련 자료에 나온 글자로 시작하세요.</p>
 <label>시작할 글<textarea rows="2" id="prompt"></textarea></label>
 <div class="settings"><label>온도<input id="temp" type="number" min="0" max="3" step="0.1" value="0" required></label>
 <label>이어 쓸 토큰 수<input id="length" type="number" min="1" max="128" value="3" required></label></div>
 <p><small>온도 0은 매번 1등을 고릅니다. 0보다 크면 확률에 따라 뽑습니다. 같은 입력과 설정을 비교하려고 추첨에 쓰는 난수도 같은 값에서 시작합니다.</small></p>
 <button class="primary" id="generate">이어 쓰기</button>
 <div id="results" hidden aria-live="polite"><p id="used"></p>
 <div class="model-pair"><div>훈련 전<output id="before-output"></output></div><div>훈련 후<output id="after-output"></output></div></div>
 <h3>첫 조각을 뽑기 전의 후보</h3><small>훈련 후 점수로 구한 확률입니다. 아직 온도를 적용하지 않았습니다.</small><div id="candidates"></div></div>
 </section>
 <section id="project" class="model-unit"><h2>3. 졸업 실험</h2>
 <p><a href="#10-07">10-07 안내</a>에 맞춰 처음에는 질문만 넣고, 다음에는 찾은 근거를 질문 위에 붙입니다. 글자 단위로 훈련한 모델이 두 번 다 1등을 세 글자씩 고릅니다. 예상 답은 채점할 때만 씁니다.</p>
 ${['낭독', '그림']
   .map(
     (word, i) => `<fieldset class="exam"><legend>시험 ${i + 1}</legend>
 <label>질문<input value="${word}은 며칠?" required></label>
 <label>직접 찾은 근거<input value="${word}은 ${i ? 7 : 5}일" required></label>
 <label>예상 답<input value="${i ? 7 : 5}일" required></label></fieldset>`,
   )
   .join('')}
 <button class="primary" id="test-model">네 번 시험하기</button>
 <div id="trials" aria-live="polite"></div>
 <p>␣는 공백, ↵는 줄바꿈입니다. 실제 답의 앞뒤 공백을 뺀 뒤 예상 답과 비교합니다. 성공한 경우와 틀린 경우를 골라, 어떤 자료를 줬을 때 무슨 답이 나왔는지 자기 말로 설명해 보세요.</p>
 </section>
 <section class="model-unit"><h2>4. 모델 보관하기</h2>
 <p>파일에는 훈련에 쓴 원문과 가중치가 함께 들어갑니다. 훈련 후 입력 칸만 고쳤다면 그 변경은 파일에 들어가지 않습니다. 다른 기기에서는 이 파일을 불러오세요.</p>
 <div class="actions"><button id="download">모델 파일 내보내기</button><button id="upload">모델 불러오기</button><input id="model-file" type="file" accept=".json" hidden><button id="clear">이 기기에서 지우기</button></div>
 <p role="status" id="files-status"></p>
 <h3 id="python">Python으로 재현하기</h3>
 <p>선택 실습입니다. 노트북을 내려받아 첫 셀부터 순서대로 실행하세요.</p>
 <a href="./model/tiny-gpt.ipynb" download>PyTorch 노트북 내려받기 ↓</a>
 </section>`;
  const el = (id) => view.querySelector('#' + id);
  const write = (id, text) => {
    el(id).textContent = text;
  };
  const signal = (text) => {
    write('worker-state', text);
    write('files-status', text);
  };
  const visible = (s) => s.replaceAll(' ', '␣').replaceAll('\n', '↵');
  function node(tag, content) {
    const n = document.createElement(tag);
    n.textContent = content;
    return n;
  }
  let info = null,
    queue = [],
    active = null,
    worker;
  function saveFile(name, json) {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
  function clearSamples() {
    el('samples').hidden = true;
    el('pairs-file').onclick = null;
    el('sample-words').replaceChildren();
    view.querySelector('.pairs tbody').replaceChildren();
  }
  function showSamples({ lexicon, ids }) {
    const input = ids.slice(0, -1),
      target = ids.slice(1);
    clearSamples();
    el('samples').hidden = false;
    write(
      'sample-count',
      `새 사전 ${lexicon.length}개 · 글 조각 ${ids.length}개 · 입력과 정답 ${input.length}쌍`,
    );
    write('sample-words', lexicon.map((token, id) => id + '번 ' + visible(token)).join(' · '));
    const table = view.querySelector('.pairs tbody');
    for (const [name, series] of [
      ['입력', input],
      ['정답', target],
    ]) {
      const row = table.insertRow();
      const label = node('th', name);
      label.scope = 'row';
      row.append(label);
      for (const id of series.slice(0, 32)) {
        const cell = row.insertCell();
        cell.append(node('b', visible(lexicon[id])), node('small', id + '번'));
      }
    }
    el('pairs-file').onclick = () =>
      saveFile('reader-examples.json', JSON.stringify({ lexicon, input, target }));
    signal('학습 자료를 만들었습니다. 이제 새 모델을 훈련해 보세요.');
  }
  el('corpus').oninput = el('tok').onchange = clearSamples;
  el('preview').onclick = () =>
    send({ type: 'preview', text: el('corpus').value, tokenizer: el('tok').value });
  function clearOutputs() {
    clearSamples();
    el('results').hidden = true;
    el('trials').replaceChildren();
    el('candidates').replaceChildren();
    for (const id of ['before-output', 'after-output', 'used']) write(id, '');
  }
  function reset() {
    info = null;
    view.querySelectorAll('.exam input').forEach((input) => (input.value = input.defaultValue));
    el('corpus').value = sample;
    el('prompt').value = '독서는 며칠?';
    el('tok').value = 'char';
    el('report').hidden = true;
    el('lexicon').replaceChildren();
    el('training').value = 0;
    clearOutputs();
  }
  function refresh() {
    for (const field of view.querySelectorAll('button, input, textarea, select')) field.disabled = !!active;
    for (const id of ['more', 'generate', 'download', 'clear', 'test-model'])
      el(id).disabled = !!active || !info;
    el('stop').disabled = active !== 'train';
  }
  function send(data) {
    if (active) return;
    write('model-error', '');
    active = data.type;
    refresh();
    worker.postMessage(data);
  }
  function showInfo(next) {
    info = next;
    el('report').hidden = false;
    el('tok').value = info.tokenizer;
    el('corpus').value = info.text;
    write('loss-a', info.lossBefore.toFixed(4));
    write('loss-b', info.lossAfter.toFixed(4));
    write(
      'info',
      `사전 ${info.vocab}개 · 입력 ${info.tokens}토큰 · 가중치 ${info.params.toLocaleString('ko-KR')}개 · 누적 ${info.steps}회`,
    );
    el('lexicon').replaceChildren(...info.lexicon.map((token) => node('li', visible(token))));
  }
  function generated(data) {
    const task = queue.shift();
    if (task) {
      const row = node(
        'p',
        task.title + ' · ' + (data.after.trim() === task.target.trim() ? '맞음' : '다름'),
      );
      row.append(node('code', visible(data.prompt) + ' → ' + visible(data.after)));
      el('trials').append(row);
      if (queue.length) return generateTrial();
      signal('모두 시험했습니다. ␣는 공백, ↵는 줄바꿈입니다.');
    } else {
      el('results').hidden = false;
      write(
        'used',
        `입력 ${data.inputTokens}토큰 중 ${data.usedTokens}토큰 사용` +
          (data.truncated ? ' · 앞부분이 잘렸습니다' : '') +
          '. 아래는 이어 쓴 부분입니다. ␣는 공백, ↵는 줄바꿈입니다.',
      );
      write('before-output', visible(data.before));
      write('after-output', visible(data.after));
      const rows = data.top.map(({ token, probability, id }) => {
        const row = node('div', id + '번　' + visible(token));
        const bar = document.createElement('meter');
        bar.max = 1;
        bar.value = probability;
        bar.setAttribute('aria-label', visible(token) + ' 확률');
        row.append(bar, node('span', (100 * probability).toFixed(2) + '%'));
        return row;
      });
      el('candidates').replaceChildren(...rows);
      signal('학습 전후의 결과를 비교할 수 있습니다.');
    }
  }
  function error(text) {
    write('model-error', text);
    write('files-status', text);
    write('worker-state', '작업을 마치지 못했습니다.');
    if (view.isConnected) el('model-error').scrollIntoView({ block: 'center' });
    active = null;
    queue = [];
    refresh();
  }
  function onData({ data }) {
    if (data.type === 'progress') {
      el('training').max = data.total;
      el('training').value = data.step;
      write('worker-state', `훈련 중 · ${data.step} / ${data.total}회`);
      return;
    }
    if (data.type === 'warning') {
      write('model-error', data.message);
      return;
    }
    if (data.type === 'error') return error(data.message);
    active = null;
    if (data.info) showInfo(data.info);
    if (data.saved || data.type === 'empty') showModelSummary();
    switch (data.type) {
      case 'samples':
        showSamples(data);
        break;
      case 'ready':
        signal('저장한 모델을 불러왔습니다.');
        break;
      case 'empty': {
        const hadModel = !!info;
        reset();
        signal(
          hadModel
            ? '이 브라우저에 저장한 모델과 훈련 자료를 지웠습니다.'
            : '예문을 준비했습니다. 새 모델을 훈련해 보세요.',
        );
        break;
      }
      case 'stopped':
        signal('훈련을 멈췄습니다. 지금까지 학습한 모델을 사용할 수 있습니다.');
        break;
      case 'done':
        el('training').value = el('training').max;
        signal('훈련을 마쳤습니다. 아래에서 이어 쓰기를 해 보세요.');
        break;
      case 'generated':
        generated(data);
        break;
      case 'saved':
        signal('이 브라우저에 저장했습니다.');
        break;
      case 'imported':
        clearOutputs();
        signal('파일에서 모델을 불러왔습니다.');
        break;
      case 'exported': {
        saveFile('reader-gpt.json', data.json);
        signal('모델 파일 다운로드를 요청했습니다.');
        break;
      }
    }
    refresh();
  }
  function train(reset) {
    if (!el('steps').reportValidity()) return;
    if (reset && info && !confirm('지금 저장한 모델을 새로 훈련한 모델로 바꿀까요?')) return;
    if (!reset && el('tok').value !== info.tokenizer)
      return error('이어서 훈련할 때는 이전과 같은 글 조각 나누기 방식을 선택하세요.');
    clearOutputs();
    el('training').max = el('steps').valueAsNumber;
    el('training').value = 0;
    signal('훈련을 준비합니다.');
    send({
      type: 'train',
      text: el('corpus').value,
      tokenizer: el('tok').value,
      steps: el('steps').valueAsNumber,
      seed: 42,
      reset,
    });
  }
  function generateTrial() {
    send({ type: 'generate', prompt: queue[0].prompt, temperature: 0, count: 3, seed: 42 });
  }
  let updates = 0;
  function baseline(n) {
    updates = n;
    const index = el('context-word').selectedIndex;
    const { counts, probabilities } = compare(index, Number(el('frequency').value), n);
    const show = (p) => (p * 100).toFixed(1) + '%';
    write(
      'counted',
      `온다 ${counts[0]}회 · 그친다 ${counts[1]}회. ‘온다’의 몫은 ${show(counts[0] / 4)}입니다.`,
    );
    write('estimated', `훈련 ${n}회 · 온다 ${show(probabilities[0])} · 그친다 ${show(probabilities[1])}`);
  }
  el('update-once').onclick = () => baseline(updates + 1);
  el('update-ten').onclick = () => baseline(updates + 10);
  el('restart-small').onclick = el('frequency').onchange = () => baseline(0);
  el('context-word').onchange = () => baseline(updates);
  baseline(0);
  el('train').onclick = () => train(true);
  el('more').onclick = () => train(false);
  el('stop').onclick = () => {
    worker.postMessage({ type: 'stop' });
    el('stop').disabled = true;
  };
  for (const id of ['prompt', 'temp', 'length']) {
    el(id).oninput = () => {
      el('results').hidden = true;
    };
  }
  for (const field of view.querySelectorAll('.exam input')) {
    field.oninput = () => {
      el('trials').replaceChildren();
    };
  }
  el('example').onclick = () => {
    clearOutputs();
    el('corpus').value = sample;
    el('tok').value = 'char';
    el('prompt').value = '독서는 며칠?';
  };
  el('generate').onclick = () => {
    el('results').hidden = true;
    if (el('length').reportValidity() && el('temp').reportValidity())
      send({
        type: 'generate',
        prompt: el('prompt').value,
        temperature: el('temp').valueAsNumber,
        count: el('length').valueAsNumber,
        seed: 42,
      });
  };
  el('test-model').onclick = () => {
    if (info.tokenizer !== 'char') return error('세 글자를 비교하려면 한 글자씩 나누는 방식으로 훈련하세요.');
    const fields = [...view.querySelectorAll('.exam input')];
    if (!fields.every((field) => field.reportValidity())) return;
    if (fields.some((field) => !field.value.trim()))
      return error('시험에 쓸 질문과 근거, 예상 답을 채워 주세요.');
    el('trials').replaceChildren();
    queue = [];
    for (let i = 0; i < 2; i++) {
      const [question, evidence, target] = fields.slice(3 * i, 3 * i + 3).map((field) => field.value);
      if ([...target.trim()].length > 3)
        return error('세 글자로 답할 수 있는 질문을 고르고 예상 답은 세 글자 이내로 적어 주세요.');
      if ([...(evidence + '\n' + question)].length + 3 > 32)
        return error('답 세 글자까지 32칸 안에 들어오도록 근거와 질문을 줄여 주세요.');
      queue.push(
        { title: `시험 ${i + 1} · 질문만`, prompt: question, target },
        { title: `시험 ${i + 1} · 근거 포함`, prompt: evidence + '\n' + question, target },
      );
    }
    generateTrial();
  };
  el('download').onclick = () => send({ type: 'export' });
  el('upload').onclick = () => el('model-file').click();
  el('model-file').onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) return error('12 MiB 이하인 모델 파일을 선택하세요.');
    if (info && !confirm('저장된 모델을 선택한 파일의 모델로 바꿀까요?')) return;
    try {
      send({ type: 'import', json: await file.text() });
    } catch {
      error('파일을 읽지 못했습니다.');
    }
  };
  el('clear').onclick = () => {
    if (confirm('이 브라우저에서 모델과 훈련 원문을 지울까요? 내려받은 파일은 남습니다.'))
      send({ type: 'clear' });
  };
  reset();
  try {
    worker = new Worker(new URL('./model/worker.js?v=1', import.meta.url), { type: 'module' });
    worker.onmessage = onData;
    worker.onerror = () => error('학습 프로그램을 열지 못했습니다. 저장한 뒤 페이지를 새로고침하세요.');
    send({ type: 'init' });
  } catch {
    error('이 브라우저에서는 학습 프로그램을 열 수 없습니다.');
  }
  return view;
}

// The home page only needs two numbers. Don't load the corpus or weights here.
export function showModelSummary() {
  const summary = document.querySelector('[data-model-summary]');
  if (!summary) return;
  const unavailable = () => {
    summary.textContent = '이 브라우저의 저장 상태를 확인하지 못했습니다.';
  };
  try {
    const req = indexedDB.open('reader-tiny-gpt', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('models');
    req.onerror = req.onblocked = unavailable;
    req.onsuccess = () => {
      const db = req.result;
      const read = db.transaction('models').objectStore('models').get('summary');
      read.onerror = unavailable;
      read.onsuccess = () => {
        const saved = read.result;
        summary.textContent = saved
          ? `이 브라우저에 저장한 GPT · 사전 ${saved.vocab}개 · 훈련 ${saved.steps}회`
          : '아직 이 브라우저에 저장한 모델이 없습니다.';
      };
      db.close();
    };
  } catch {
    unavailable();
  }
}
