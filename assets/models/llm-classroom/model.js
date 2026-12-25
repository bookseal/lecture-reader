// Three small teaching models; the values are deliberately exposed in the controls.
(() => {
  const id = (s) => document.getElementById(s),
    kind = document.body.dataset.lesson;
  const series = kind === 'series',
    fine = kind === 'fine';
  const cfg = {
    pre: {
      title: '겨울 일기의 마지막 한마디',
      intro:
        '지우가 겨울 일기를 쓰고 마지막 말을 가렸어요. “창밖에 눈이…”를 읽은 AI는 ‘녹는다’에 가장 큰 점수를 줬어요. 지우가 쓴 말은 ‘내린다’예요. 한 번 연습시켜 두 막대를 비교해 봐요.',
      label: '학습 횟수',
      max: 8,
      unit: '회',
      notes:
        '각 말의 점수(로짓)를 확률로 바꾸는 계산을 소프트맥스라고 합니다. 예문의 다음 말에 낮은 확률을 줄수록 벌점(손실)이 커져요. 여기서는 점수 세 개를 직접 고칩니다. 실제 모델에서는 수많은 문장을 보며 여러 층의 가중치를 조정합니다.',
    },
    fine: {
      title: '가게 문 여는 시간을 묻는 편지',
      intro:
        '가게에 손님의 편지가 왔어요. “오늘 몇 시에 문을 열어요?” 답장을 쓰는 AI에게 예시를 보여 줄 거예요. ‘아침 9시요’라고 답한 예시와 질문을 그대로 따라 쓴 예시를 번갈아 가르쳐 봐요.',
      label: '학습 횟수',
      max: 7,
      unit: '회',
      notes:
        '질문을 두 수 [1, 0.5]로 나타내고, 각 후보의 두 가중치와 곱해 더합니다. 두 점수를 확률로 바꾼 뒤 네 가중치를 고칩니다. 실제 모델의 성적과는 관계없는 작은 계산 예시입니다.',
    },
    series: {
      title: '한 문장으로 만든 낱말 맞히기',
      intro:
        '지우가 아침에 창가를 보며 쓴 글로 AI가 다음 말을 맞히는 연습을 해요. ‘아침’까지 읽으면 다음에 나오는 ‘햇살이’가 첫 정답이에요. 윗줄에서 읽은 말과 아랫줄의 정답을 한 쌍씩 따라가 봐요.',
      label: '앞에서 건너뛴 칸',
      max: 4,
      unit: '칸',
      notes:
        '여기서는 띄어쓰기 단위로 조각을 나눴어요. 실제 토큰은 단어보다 작을 수도 있습니다. 각 자리에서는 그 자리까지 읽고 바로 다음 조각을 맞힙니다.',
    },
  }[kind];
  const canvas = id('scene'),
    ctx = canvas.getContext('2d'),
    motion = matchMedia('(prefers-reduced-motion: reduce)');
  id('title').textContent = document.title = cfg.title;
  id('intro').textContent = cfg.intro;
  id('label').textContent = cfg.label;
  id('notes').textContent = cfg.notes;
  let step = 0,
    phase = 0,
    running = !motion.matches,
    visible = false,
    last = 0,
    frame;
  const slider = id('step');
  slider.max = cfg.max;
  slider.value = 0;
  const sentences = [
    '아침 햇살이 작은 창문을 지나 책상 위로 든다',
    '오늘 우리 반 친구들은 운동장에 모여 축구를 했다',
    '고양이가 살금살금 걸어와 내 무릎 위에 몸을 웅크렸다',
  ];
  const source = fine ? ['질문에 답하기', '질문 반복하기'] : ['내린다', '녹는다', '달린다'];
  let tokens = sentences[0].split(' '),
    span = 3,
    stride = 1,
    target = 0,
    rate = 0.5,
    temp = 1;
  const desk = document.createElement('section');
  desk.className = 'adjust';
  document.querySelector('.controls').after(desk);
  const choice = (name, label, options) =>
    '<label>' +
    label +
    '<select id="' +
    name +
    '">' +
    options.map((v, i) => '<option value="' + i + '">' + v + '</option>').join('') +
    '</select></label>';
  const range = (name, label, min, max, value, step) =>
    '<label><span>' +
    label +
    ' <output id="' +
    name +
    'Out"></output></span><input type="range" id="' +
    name +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    value +
    '" step="' +
    step +
    '"></label>';
  desk.innerHTML =
    (series
      ? choice(
          'sample',
          '읽을 문장',
          sentences.map((s) => s.split(' ').slice(0, 3).join(' ') + ' …'),
        ) +
        range('span', '한 번에 볼 문제', 1, 3, 3, 1) +
        range('stride', '다음 단계로 이동할 칸', 1, 3, 1, 1)
      : choice('target', '예문에 나온 답', source) +
        range('rate', '학습률 · 한 번에 고치는 폭', 0, 1, 0.5, 0.1) +
        range('temp', '뽑기 온도 · 높을수록 고르게', 0.2, 2, 1, 0.1) +
        '<p>100번 뽑아 보고 예상 확률과 비교하세요. 온도를 바꿔도 학습한 점수는 그대로예요.</p><div><button id="drawOne">한 번 뽑기</button> <button id="drawMany">100번 뽑기</button></div><p id="samples" role="status"></p>') +
    '<div><button id="save">비교할 값 보관</button> <button id="reset">처음으로</button></div><p id="saved"></p>';
  const soft = (z) => {
    const v = z.map(Math.exp),
      sum = v.reduce((a, b) => a + b, 0);
    return v.map((x) => x / sum);
  };
  function values(n) {
    const weights = fine ? [0.15, -0.1, -0.1, 0.2] : [0, 0.4, -0.3],
      x = [1, 0.5];
    const scores = () => (fine ? [weights[0] + weights[1] * x[1], weights[2] + weights[3] * x[1]] : weights);
    for (let j = 0; j < n; j++) {
      const p = soft(scores());
      weights.forEach((_, i) => {
        const k = fine ? Math.floor(i / 2) : i;
        weights[i] -= rate * (p[k] - Number(k === target)) * (fine ? x[i % 2] : 1);
      });
    }
    return { weights, p: soft(scores().map((v) => v / temp)), loss: -Math.log(soft(scores())[target]) };
  }
  function sample(n) {
    running = false;
    phase = 1700;
    sync();
    const { p } = values(step),
      counts = p.map(() => 0);
    for (let i = 0; i < n; i++) {
      let r = Math.random(),
        k = 0;
      while (k < p.length - 1 && r >= p[k]) r -= p[k++];
      counts[k]++;
    }
    id('samples').dataset.key = [step, target, temp, rate].join();
    id('samples').textContent = source.map((word, i) => word + ' ' + counts[i] + '번').join(' · ');
    document.body.dispatchEvent(new CustomEvent('lab-sample', { detail: counts }));
  }
  if (!series) {
    id('drawOne').onclick = () => sample(1);
    id('drawMany').onclick = () => sample(100);
  }
  function adjust() {
    running = false;
    phase = 1700;
    if (series) {
      span = +id('span').value;
      stride = +id('stride').value;
      tokens = sentences[+id('sample').value].split(' ');
      slider.max = cfg.max = tokens.length - span - 1;
      step = Math.min(step, cfg.max);
    } else {
      target = +id('target').value;
      rate = +id('rate').value;
      temp = +id('temp').value;
    }
    sync();
  }
  desk.oninput = adjust;
  id('reset').onclick = () => {
    desk.querySelectorAll('input').forEach((v) => (v.value = v.defaultValue));
    desk.querySelector('select').selectedIndex = 0;
    step = 0;
    id('saved').textContent = '';
    if (!series) id('samples').textContent = '';
    adjust();
  };
  id('save').onclick = () => {
    id('saved').textContent =
      '보관한 값 · ' +
      (series
        ? tokens.slice(step, step + span).join(' ') +
          ' → ' +
          tokens.slice(step + 1, step + span + 1).join(' ')
        : '학습률 ' + rate + ' · 온도 ' + temp + ' · ' + id('caption').textContent);
  };
  document.addEventListener('lab-pick', (e) => {
    if (series) {
      slider.value = Math.min(e.detail, cfg.max);
      slider.oninput();
    } else {
      id('target').selectedIndex = e.detail;
      adjust();
    }
  });
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fill();
  };
  const txt = (x, y, s, size = 20, col = '#edf4ef') => {
    ctx.fillStyle = col;
    ctx.font = '550 ' + size + 'px system-ui,sans-serif';
    ctx.fillText(s, x, y);
  };
  function line(x, y, a, b, t) {
    ctx.strokeStyle = '#56737e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + (a - x) * t, y + (b - y) * t, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#eaca86';
    ctx.fill();
  }
  function draw() {
    ctx.clearRect(0, 0, 840, 400);
    ctx.fillStyle = '#11202a';
    ctx.fillRect(0, 0, 840, 400);
    const t = Math.min(1, phase / 1700),
      c = '#8adebf';
    if (kind === 'series') {
      txt(25, 55, '원문', 19);
      tokens.forEach((s, i) => {
        const x = 22 + i * 101;
        box(x, 83, 95, 56, i >= step && i < step + span ? '#2e5a54' : '#263640');
        txt(x + 10, 119, s, 20);
      });
      txt(48, 208, '입력', 19);
      txt(48, 318, '정답', 19);
      for (let i = 0; i < span; i++) {
        const x = 160 + i * 215;
        box(x, 165, 145, 55, '#294848');
        box(x, 286, 145, 55, '#4f4738');
        txt(x + 25, 199, tokens[step + i]);
        txt(x + 25, 321, tokens[step + i + 1]);
        line(x + 72, 223, x + 72, 283, t);
      }
    } else {
      const { weights, p, loss } = values(step),
        prev = values(Math.max(0, step - 1)).p;
      txt(30, 50, kind === 'pre' ? '입력 문맥' : '질문 신호', 21);
      box(25, 75, 220, 128, '#253b46');
      txt(42, 127, kind === 'pre' ? '창밖에 눈이 …' : '질문 → 대답', 26);
      txt(44, 168, kind === 'pre' ? '다음 토큰은?' : '입력 특징 [1, 0.5]', 17, '#b7cbd2');
      const labels = kind === 'pre' ? source : ['질문에 답하기', '질문 반복하기'];
      labels.forEach((s, i) => {
        const y = 70 + 95 * i;
        line(247, 142, 390, y + 20, t);
        txt(407, y, s, 20);
        box(405, y + 12, 310, 24, '#273842');
        const prob = prev[i] + (p[i] - prev[i]) * Math.min(1, phase / 600);
        box(405, y + 12, Math.max(2, 310 * prob), 24, i === target ? c : '#91a8c7');
        txt(733, y + 32, (prob * 100).toFixed(1) + '%', 17);
      });
      txt(
        31,
        355,
        kind === 'pre'
          ? '학습 손실  −ln p = ' + loss.toFixed(3)
          : '가중치 네 개   ' + weights.map((x) => x.toFixed(2)).join('     '),
        21,
        c,
      );
    }
  }
  function update() {
    document.body.worldModelState = {
      step,
      playing: running,
      ...(series ? { tokens, span } : { target, ...values(step) }),
    };
    slider.value = step;
    id('value').textContent = step + cfg.unit;
    desk.querySelectorAll('input').forEach((v) => (id(v.id + 'Out').value = v.value));
    if (series) {
      const i = step + span;
      id('caption').textContent =
        '마지막 문제에서 “' +
        tokens.slice(step, i).join(' ') +
        '”까지 읽었어요. 바로 다음 말은 ‘' +
        tokens[i] +
        '’입니다.';
    } else {
      if (id('samples').dataset.key !== [step, target, temp, rate].join()) id('samples').textContent = '';
      const pct = (n) => (100 * values(n).p[target]).toFixed(1) + '%';
      id('caption').textContent =
        '학습 ' +
        step +
        '회 · ‘' +
        source[target] +
        '’를 뽑을 확률 ' +
        (step ? pct(step - 1) + ' → ' : '') +
        pct(step) +
        (rate === 0 ? ' · 학습률이 0이라 점수가 그대로예요.' : '');
    }
    id('play').textContent = running ? '멈춤' : step === cfg.max ? '처음부터 보기' : '재생';
    id('next').disabled = step === cfg.max;
    draw();
  }
  function tick(now) {
    phase += last ? Math.min(100, now - last) : 0;
    last = now;
    if (phase >= 2400) {
      if (step === cfg.max) {
        running = false;
        update();
        return;
      }
      step = Math.min(cfg.max, step + stride);
      phase = 0;
      update();
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    update();
    if (running && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  slider.oninput = () => {
    step = Number(slider.value);
    running = false;
    phase = 1700;
    sync();
  };
  id('next').onclick = () => {
    step = Math.min(cfg.max, step + stride);
    running = false;
    phase = 1700;
    sync();
  };
  id('play').onclick = () => {
    if (!running && step === cfg.max) {
      step = 0;
      phase = 0;
    }
    running = !running;
    sync();
  };
  window.observeLabView(canvas, (value) => {
    visible = value;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      running = false;
      sync();
    }
  });
  sync();
})();
