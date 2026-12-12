// Talk Time: content is complete and bilingual, stars are paid once, and storage stays tiny.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TALK_CARDS, TALK_LEVELS, validateTalk, markTalk, talkProgress, talkSummary, sanitizeTalk, talkById, SAID_STARS, BRAVE_STARS } from '../src/core/talk.js';
import { freshState, sanitize } from '../src/core/store.js';

test('24 talk cards in three levels, bilingual, with English models', () => {
  assert.deepEqual(validateTalk(), []);
  assert.equal(TALK_CARDS.length, 24);
  for (const lv of TALK_LEVELS) assert.equal(TALK_CARDS.filter(c => c.level === lv.id).length, 8, lv.id);
  assert.equal(talkById('nope'), null);
  assert.ok(validateTalk([{ id: 'BAD', level: 'x', model: 'हिंदी', starters: [] }]).length >= 4);
});

test('said pays 1 star once, brave pays 2 once and also counts as said', () => {
  const st = freshState();
  assert.equal(markTalk(st, 'me', 'said', '2026-12-12'), SAID_STARS);
  assert.equal(markTalk(st, 'me', 'said', '2026-12-13'), 0);
  assert.equal(markTalk(st, 'family', 'brave', '2026-12-12'), BRAVE_STARS);
  assert.equal(markTalk(st, 'family', 'brave', '2026-12-13'), 0);
  assert.deepEqual(talkProgress(st, 'family'), { said: '2026-12-12', brave: '2026-12-12' });
  assert.equal(markTalk(st, 'nope', 'said', '2026-12-12'), 0);
  assert.equal(markTalk(st, 'me', 'shout', '2026-12-12'), 0);
  assert.equal(markTalk(st, 'school', 'said', 'today'), 0);
  assert.deepEqual(talkSummary(st), { total: 24, said: 2, brave: 1 });
});

test('saved talk data is rebuilt from known ids and dates only', () => {
  assert.deepEqual(sanitizeTalk({ me: { said: '2026-12-12', words: 'hello' }, family: { brave: '2026-12-11' }, nope: { said: '2026-12-12' }, school: { said: 'x' }, __proto__: { said: '2026-01-01' } }),
    { me: { said: '2026-12-12' }, family: { said: '2026-12-11', brave: '2026-12-11' } });
  assert.deepEqual(sanitizeTalk(null), {});
  assert.deepEqual(sanitizeTalk([1, 2]), {});
  const st = sanitize({ ...freshState(), talk: { me: { said: '2026-12-12' } } });
  assert.deepEqual(st.talk, { me: { said: '2026-12-12' } });
  assert.deepEqual(freshState().talk, {});
});
