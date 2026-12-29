// The original first option is correct. Persist the displayed index with a
// stable, balanced permutation so revisiting a lesson never moves an answer.
function randomSource() {
  let seed = 75123;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function shuffle(items, next) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
export function arrange(ids, questions) {
  const next = randomSource();
  const keys = shuffle(
    Array.from({ length: ids.length * 3 }, (_, i) => i % 4),
    next,
  );
  const result = {};
  ids.forEach((id, i) => {
    const order = Array.from({ length: 3 }, (_, j) => {
      const positions = shuffle([1, 2, 3], next);
      positions.splice(keys[3 * i + j], 0, 0);
      return positions;
    });
    if (!questions[id]) return;
    result[id] = questions[id].map(([prompt, section, ...options], j) => ({
      prompt,
      section,
      correct: keys[3 * i + j],
      options: order[j].map((index) => options[index]),
    }));
  });
  return result;
}

function element(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

export function mountQuiz(article, id, items, reading, progress) {
  const quiz = element('section', undefined, 'knowledge');
  quiz.setAttribute('aria-labelledby', 'quiz-heading');
  const heading = element('h2', '이해 확인');
  heading.id = 'quiz-heading';
  const score = element('span');
  heading.append(score);
  quiz.append(
    heading,
    element('p', '보기를 하나 고르면 해설이 나옵니다. 다시 풀어도 이미 맞힌 기록은 남습니다.'),
  );
  const rows = items.map(({ prompt, section, options, correct }, i) => {
    const card = element('fieldset');
    const question = element('legend', prompt);
    question.prepend(element('span', ['개념', '적용', '오해 풀기'][i]));
    card.append(question);
    const feedback = element('p', undefined, 'answer-note');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const buttons = options.map(([label], n) => {
      const b = element('button', label);
      b.type = 'button';
      b.prepend(element('span', String(n + 1)));
      b.onclick = () => progress.answer(id, i + 1, n, n === correct);
      card.append(b);
      return b;
    });
    const back = element('a', '다시 읽기 · ' + reading[section].title);
    back.href = '#' + id + '/text-' + section;
    card.append(feedback, back);
    quiz.append(card);
    let last = null;
    return (mark) => {
      const chosen = mark.answers[i + 1];
      if (last === chosen) return;
      last = chosen;
      buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(chosen === n)));
      feedback.hidden = chosen === undefined;
      back.hidden = chosen === undefined;
      if (chosen !== undefined) {
        card.dataset.answer = chosen === correct ? 'correct' : 'retry';
        feedback.replaceChildren(
          element('strong', chosen === correct ? '정답입니다. ' : '다시 골라 보세요. '),
          options[chosen][1],
        );
      } else delete card.dataset.answer;
    };
  });
  article.querySelector('.source').before(quiz);
  return (mark) => {
    score.textContent = '맞힌 문제 ' + mark.correct.length + ' / 3';
    rows.forEach((render) => render(mark));
  };
}
