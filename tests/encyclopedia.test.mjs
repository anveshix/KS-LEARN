import test from 'node:test';
import assert from 'node:assert/strict';
import { ROWS, CATS } from '../src/content/encyclopedia.js';
import { toEntries, unpack, search, factOfDay, CAT_IDS } from '../src/core/encyclopedia.js';
import { packEncyclopedia } from '../tools/enc-pack.mjs';

const entries = toEntries(ROWS);

test('every entry is complete, bilingual, in a known category, with a unique title and id', () => {
  assert.ok(entries.length >= 60);
  const ids = new Set(), titles = new Set();
  for (const e of entries) {
    assert.ok(CATS[e.cat], e.id);
    for (const f of [e.title, e.body, e.wow]) { assert.ok(f.en.length > 1 && f.hi.length > 1, e.id); assert.ok(/[ऀ-ॿ]/.test(f.hi), `${e.id} needs Hindi`); }
    assert.ok(e.body.en.length <= 330 && e.wow.en.length <= 190, `${e.id} stays short for a child`);
    assert.ok(!ids.has(e.id) && !titles.has(e.title.en), e.id); ids.add(e.id); titles.add(e.title.en);
  }
  for (const c of CAT_IDS) assert.ok(entries.filter(e => e.cat === c).length >= 6, c);
});

test('the packed text unpacks to exactly the source and is much smaller', async () => {
  const b64 = packEncyclopedia();
  assert.deepEqual(await unpack(b64), ROWS);
  assert.ok(b64.length < Buffer.byteLength(JSON.stringify(ROWS)) / 2);
});

test('search matches English and Hindi, narrows by category, and the daily fact rotates', () => {
  assert.ok(search(entries, 'tiger').some(e => e.cat === 'an'));
  assert.ok(search(entries, 'शून्य').some(e => e.cat === 'ma'));
  assert.ok(search(entries, 'a', 'sp').every(e => e.cat === 'sp'));
  assert.equal(search(entries, 'zzzzqq').length, 0);
  assert.equal(factOfDay(entries, '2026-12-04').id, factOfDay(entries, '2026-12-04').id);
  assert.notEqual(factOfDay(entries, '2026-12-04').id, factOfDay(entries, '2026-12-05').id);
});

test('think entries: question and answer in both languages, and every new category is full', () => {
  const t = entries.filter(e => e.think);
  assert.ok(t.length >= 35);
  for (const e of t) {
    for (const f of [e.think.q, e.think.a]) { assert.ok(f.en.length > 10 && /[ऀ-ॿ]/.test(f.hi), e.id); }
  }
  assert.ok(entries.filter(e => e.cat === 'so').length >= 9 && entries.filter(e => e.cat === 'te').length >= 6);
});

import { freshState as freshSt, sanitize as sanitizeSt } from '../src/core/store.js';
test('think progress keeps only well-formed ids and dates', () => {
  const st = freshSt(); st.profile = { name: 'A', pin: 'x', cls: 5 };
  st.enc = { pend: { en1: '2026-03-10', 'bad id': '2026-03-10', so2: 'nope' }, seen: { hi3: '2026-03-09' } };
  const o = sanitizeSt(JSON.parse(JSON.stringify(st))).enc;
  assert.deepEqual(o.pend, { en1: '2026-03-10' }); assert.deepEqual(o.seen, { hi3: '2026-03-09' });
});

import { VISUAL_TITLES } from '../src/ui/enc-visuals.js';
test('every diagram belongs to a real encyclopedia entry', () => {
  const titles = new Set(entries.map(e => e.title.en));
  assert.ok(VISUAL_TITLES.length >= 12);
  for (const t of VISUAL_TITLES) assert.ok(titles.has(t), `no entry titled "${t}"`);
});

test('explorer quiz: four questions a topic, each found on a real card; stars only for beating the best', async () => {
  const { ENC_QUIZ } = await import('../src/content/enc-quiz.js');
  const { ROWS } = await import('../src/content/encyclopedia.js');
  const { toEntries } = await import('../src/core/encyclopedia.js');
  const { validateQuiz, quizCats, markQuiz, sanitizeQuiz, quizSummary, QUIZ_N, QUIZ_TOPICS } = await import('../src/core/enc-quiz.js');
  const { freshState, sanitize } = await import('../src/core/store.js');
  assert.deepEqual(validateQuiz(ENC_QUIZ, toEntries(ROWS)), []);
  assert.equal(quizCats(ENC_QUIZ).length, QUIZ_TOPICS);
  for (const k of [0, 1, 2]) assert.ok(ENC_QUIZ.filter(q => q.answer === k).length >= 15, 'right answers are spread');
  const st = freshState(), day = '2026-12-13';
  assert.equal(markQuiz(st, 'sp', 2, day), 2);
  assert.equal(markQuiz(st, 'sp', 1, day), 0);
  assert.equal(markQuiz(st, 'sp', QUIZ_N, day), 2 + 3);
  assert.equal(markQuiz(st, 'sp', QUIZ_N, day), 0);
  assert.equal(markQuiz(st, 'BAD', 4, day), 0);
  const back = sanitize(JSON.parse(JSON.stringify({ ...st, enc: { ...st.enc, quiz: { ...st.enc.quiz, zz: { best: 99, day }, q1: { best: 1, day: 'x' } } } })));
  assert.deepEqual(back.enc.quiz, { sp: { best: 4, day }, zz: { best: 0, day } });
  assert.deepEqual(sanitizeQuiz(null), {});
  assert.deepEqual(quizSummary(back), { total: QUIZ_TOPICS, done: 2, perfect: 1 });
});
