import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, READINGS } from '../src/content/word-garden.js';
import { searchWords, suggestedActivity } from '../src/core/word-garden.js';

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

test('reading checks use valid distinct options, explanations and known vocabulary', () => {
  for (const r of READINGS) {
    assert.ok(r.sentences.length >= 3 && r.help && r.explanation && r.explanationHi);
    assert.ok(r.answer >= 0 && r.answer < r.options.length);
    assert.equal(new Set(r.options).size, r.options.length);
    assert.ok(r.words.every(id => WORDS.some(w => w.id === id)));
    assert.ok(r.words.every(id => r.sentences.join(' ').toLowerCase().includes(id)));
  }
});
