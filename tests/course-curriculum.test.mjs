import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parts } from '../courses/llm/curriculum.js';

const modules = parts.flatMap(part => part.modules);
const lessons = modules.flatMap(module => module.lessons);
const number = n => String(n).padStart(2, '0');
const key = ({ episode, chapter }) => episode + '.' + chapter;

test('4개 Part의 수업 수와 고정 ID, 선수 수업의 순서를 지킨다', () => {
  assert.deepEqual(parts.map(part => part.id), [1, 2, 3, 4]);
  assert.deepEqual(parts.map(part => part.modules.map(m => m.lessons.length)), [
    [6, 7, 3, 4], [12, 12], [8, 4], [11, 7],
  ]);
  const seen = new Set();
  for (const [i, module] of modules.entries()) {
    assert.equal(module.id, number(i + 1));
    assert.ok(module.title.trim() && module.goal.trim());
    for (const [j, lesson] of module.lessons.entries()) {
      const { id, prerequisites } = lesson;
      assert.equal(id, module.id + '-' + number(j + 1));
      assert.equal(prerequisites.length > 0, seen.size > 0, id);
      assert.equal(prerequisites.length, new Set(prerequisites).size, id);
      for (const before of prerequisites) assert.ok(seen.has(before), id + ' ← ' + before);
      seen.add(id);
    }
  }
  assert.equal(seen.size, 74);
  for (const field of ['title', 'goal']) {
    const values = lessons.map(lesson => lesson[field].trim());
    assert.ok(values.every(Boolean));
    assert.equal(new Set(values).size, 74, field);
  }
});

// 수업 ID로 진도를 저장하므로 같은 모듈 안에서도 원본을 바꿔 끼우지 않는다.
test('고정 수업 ID마다 지정한 원본 구간을 유지한다', () => {
  assert.deepEqual(modules.map(m => m.lessons.map(l => key(l.source)).join(' ')), [
    '14.1 12.1 12.2 2.2 14.7 14.12',
    '12.3 14.14 14.15 14.16 14.17 12.4 14.10',
    '12.5 14.18 12.6',
    '14.13 14.19 14.20 14.21',
    '2.1 14.22 14.23 14.24 14.25 14.26 14.27 14.28 2.3 12.7 14.29 14.30',
    '14.8 14.9 14.31 14.32 14.33 14.34 14.35 14.36 14.11 14.37 14.38 2.4',
    '14.5 14.4 14.39 14.40 14.41 2.5 12.8 12.12',
    '12.9 12.10 14.42 14.43',
    '14.2 14.44 14.45 14.46 12.11 12.13 12.14 12.15 14.47 12.19 12.20',
    '14.3 12.16 12.17 12.18 12.21 14.6 12.22',
  ]);
});

test('원본 39개 영상의 74개 장을 한 번씩 연결하고 제목과 영상별 시작 시각을 대조한다', () => {
  const remaining = new Map(lessons.map(({ source }) => [key(source), source]));
  assert.equal(remaining.size, 74);
  assert.equal(new Set(lessons.map(l => l.source.video)).size, 39);
  assert.equal(new Set(lessons.map(l => l.source.video + ':' + l.source.seconds)).size, 74);
  for (const episode of [2, 12, 14]) {
    const path = new URL('../episodes/' + episode + '/index.html', import.meta.url);
    const html = readFileSync(path, 'utf8');
    for (const [section, chapter] of html.matchAll(/<section id="c(\d+)"[^>]*>.*?<\/section>/gs)) {
      const ref = key({ episode, chapter });
      const source = remaining.get(ref);
      assert.ok(source, ref);
      assert.equal(source.title, section.match(/<h2>(.*?)<\/h2>/)[1], ref);
      const [, minutes, seconds] = section.match(/영상 (\d+):(\d+)/);
      assert.equal(source.seconds, 60 * Number(minutes) + Number(seconds), ref);
      const link = section.match(/href="(https:\/\/www\.youtube\.com\/watch\?[^"]+)"/)[1];
      const url = new URL(link.replaceAll('&amp;', '&'));
      assert.equal(source.video, url.searchParams.get('v'), ref);
      assert.equal(source.seconds + 's', url.searchParams.get('t'), ref);
      if (episode !== 2) {
        const [, video, start] = section.match(/data-view-video="([^"]+)" data-sec="(\d+)"/);
        assert.equal(source.video, video, ref);
        assert.equal(source.seconds, Number(start), ref);
      }
      remaining.delete(ref);
    }
  }
  assert.deepEqual([...remaining.keys()], []);
});
