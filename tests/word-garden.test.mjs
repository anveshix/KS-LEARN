import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, READINGS } from '../src/content/word-garden.js';
import { THEMES, WORDS_MORE, READINGS_MORE } from '../src/content/word-garden-more.js';
import {
  searchWords, suggestedActivity, buildGarden, filterWords, wordOfDay, challenge, markReading, markKnown,
  checkOwnSentence, markWod, GARDEN_SIZE, wgSummary, sanitizeWordGarden, readToday, knownToday,
} from '../src/core/word-garden.js';
import { freshState, sanitize } from '../src/core/store.js';

test('curated vocabulary has unique words, bilingual meanings, examples and contextual similar words', () => {
  assert.equal(new Set(WORDS.map(w => w.id)).size, WORDS.length);
  for (const w of WORDS) {
    assert.match(w.id, /^[a-z]+$/);
    assert.ok(w.meaning && /[ऀ-ॿ]/.test(w.hindi) && w.example && /[ऀ-ॿ]/.test(w.exampleHi));
    assert.ok(w.near.length && w.example.toLowerCase().includes(w.id), w.id);
  }
});

test('search handles case, Hindi, related words and missing terms', () => {
  assert.deepEqual(searchWords(' CURIOUS ').map(w => w.id), ['curious']);
  assert.ok(searchWords('नन्हा').some(w => w.id === 'tiny'));
  assert.ok(searchWords('courageous').some(w => w.id === 'brave'));
  assert.deepEqual(searchWords('not-a-word'), []);
});

test('recommendations use existing independent evidence and remain read-only', () => {
  assert.equal(suggestedActivity({}), 'start');
  const state = { 'e.read': { n: 4, p: .2 }, 'e.vocab': { n: 4, p: .8 } }, before = JSON.stringify(state);
  assert.equal(suggestedActivity(state), 'reading');
  state['e.read'].p = .9;
  assert.equal(suggestedActivity(state), 'words');
  state['e.read'].p = .2;
  assert.equal(JSON.stringify(state), before);
  assert.equal(suggestedActivity({ 'e.read': { n: 0, p: .1 } }), 'start');
});

const G = buildGarden({ themes: THEMES, words: WORDS_MORE, readings: READINGS_MORE });

test('the full garden: 148 unique words in 10 themes and 3 levels, every word in its own example', () => {
  assert.equal(G.words.length, 148);
  assert.deepEqual(GARDEN_SIZE, { words: G.words.length, readings: G.readings.length });
  assert.equal(new Set(G.words.map(w => w.id)).size, G.words.length);
  assert.equal(Object.keys(G.themes).length, 10);
  for (const w of G.words) {
    assert.match(w.id, /^[a-z]+$/);
    assert.ok(G.themes[w.theme], `${w.id}: theme`);
    assert.ok([1, 2, 3].includes(w.level), `${w.id}: level`);
    assert.ok(['noun', 'verb', 'adjective', 'adverb'].includes(w.pos), `${w.id}: pos`);
    assert.ok(w.meaning && /[ऀ-ॿ]/.test(w.hindi) && /[ऀ-ॿ]/.test(w.exampleHi), w.id);
    assert.ok(w.near.length >= 1 && w.near.length <= 3 && w.opposite.length <= 2, w.id);
    assert.ok(w.example.toLowerCase().includes(w.id.slice(0, Math.max(3, w.id.length - 2))), `${w.id}: example uses it`);
  }
  for (const t of Object.keys(G.themes)) assert.ok(G.words.filter(w => w.theme === t).length >= 13, t);
});

test('21 graded readings, three checks each (find, think, word), known vocabulary only', () => {
  assert.equal(G.readings.length, 21);
  assert.equal(new Set(G.readings.map(r => r.id)).size, 21);
  for (const n of [1, 2, 3]) assert.ok(G.readings.filter(r => r.level === n).length >= 6, `level ${n}`);
  const ids = new Set(G.words.map(w => w.id));
  for (const r of G.readings) {
    assert.match(r.id, /^[a-z]{1,16}$/);
    assert.ok(r.sentences.length >= 4 && r.help && /[ऀ-ॿ]/.test(r.help) && r.title, r.id);
    assert.deepEqual(r.qs.map(q => q.type), ['find', 'think', 'word'], r.id);
    for (const q of r.qs) {
      assert.equal(q.options.length, 3, r.id);
      assert.equal(new Set(q.options).size, 3, r.id);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3, r.id);
      assert.ok(q.q && /[ऀ-ॿ]/.test(q.qHi) && q.why && /[ऀ-ॿ]/.test(q.whyHi), r.id);
    }
    assert.ok(r.words.length && r.words.every(id => ids.has(id)), r.id);
    const text = r.sentences.join(' ').toLowerCase();
    assert.ok(r.words.every(id => text.includes(id)), r.id);
  }
  const answers = G.readings.flatMap(r => r.qs.map(q => q.answer));
  for (const k of [0, 1, 2]) assert.ok(answers.filter(a => a === k).length >= 15, 'right answers are spread');
});

test('filter, word of the day and the challenge', () => {
  assert.ok(filterWords(G.words, { theme: 'feel' }).every(w => w.theme === 'feel'));
  assert.ok(filterWords(G.words, { level: 3 }).every(w => w.level === 3));
  assert.deepEqual(filterWords(G.words, { query: 'curious', theme: 'feel' }).map(w => w.id).slice(0, 1), ['curious']);
  const a = wordOfDay(G.words, '2026-12-13'), b = wordOfDay(G.words, '2026-12-14');
  assert.ok(a.level >= 2 && b.level >= 2 && a.id !== b.id);
  assert.equal(wordOfDay(G.words, '2026-12-13').id, a.id);
  let seed = 1; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const known = { [G.words.find(w => w.theme === 'food').id]: '2026-01-01' };
  const items = challenge(G.words, { theme: 'food', known, n: 5, rand });
  assert.equal(items.length, 5);
  for (const it of items) {
    assert.equal(it.word.theme, 'food');
    assert.equal(it.options.length, 3);
    assert.equal(it.options[it.answer].en, it.word.meaning);
    assert.equal(new Set(it.options.map(o => o.en)).size, 3);
  }
  assert.ok(!items.some(it => known[it.word.id]), 'unknown words come first');
});

test('stars: readings pay only for beating the best, level 3 doubles, words and the word of the day pay once', () => {
  const st = freshState(), day = '2026-12-13';
  const r1 = G.readings.find(r => r.level === 1), r3 = G.readings.find(r => r.level === 3);
  assert.equal(markReading(st, r1, 2, day), 2);
  assert.equal(markReading(st, r1, 2, day), 0, 'same score again: nothing');
  assert.equal(markReading(st, r1, 3, day), 1 + 2, 'one better plus the full bonus');
  assert.equal(markReading(st, r3, 3, day), 6 + 2, 'level 3 doubles');
  assert.equal(readToday(st, day), 2);
  const w1 = G.words.find(w => w.level === 1), w3 = G.words.find(w => w.level === 3);
  assert.equal(markKnown(st, w1, day), 1);
  assert.equal(markKnown(st, w1, day), 0);
  assert.equal(markKnown(st, w3, day), 2);
  assert.equal(knownToday(st, day), 2);
  assert.equal(markWod(st, day), 2);
  assert.equal(markWod(st, day), 0);
  assert.equal(wgSummary(st, G).perfect, 2);
  const brave = G.words.find(w => w.id === 'discover');
  assert.equal(checkOwnSentence(brave, 'I discover'), 'short');
  assert.equal(checkOwnSentence(brave, 'We found a nest today'), 'missing');
  assert.equal(checkOwnSentence(brave, 'Yesterday we discovered a hidden nest.'), 'ok');
  const kept = sanitize(JSON.parse(JSON.stringify({ ...st, wg: { ...st.wg, read: { ...st.wg.read, BAD: { best: 9, day } }, known: { ...st.wg.known, x: 'nope' }, said: 'my secret sentence' } })));
  assert.deepEqual(kept.wg, sanitizeWordGarden(st.wg));
  assert.equal(JSON.stringify(kept.wg).includes('secret'), false, 'no sentence is ever stored');
});
