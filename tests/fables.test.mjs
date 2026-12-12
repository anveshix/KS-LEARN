import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { FABLES, fableIndex, packFables } from '../tools/fable-pack.mjs';
import { FABLE_INDEX } from '../src/content/fable-index.js';
import {
  validateFables, markRead, markListen, markSpoke, noteBrave, braveTotal, fableDone, storyOfDay, fableSummary, sanitizeFables, STARS, LISTEN_N,
} from '../src/core/fables.js';
import { freshState, sanitize } from '../src/core/store.js';

const DAY = '2026-12-12';
const A = FABLES[0].id, B = FABLES[1].id;

test('Story Time content is complete, bilingual and well formed', () => {
  assert.deepEqual(validateFables(FABLES), []);
  assert.equal(FABLES.length, 24);
  assert.ok(FABLES.filter(f => f.from === 'pt').length >= 12, 'Panchatantra shelf');
  assert.ok(FABLES.filter(f => f.from === 'hp').length >= 9, 'Hitopadesha shelf');
});

test('the shipped index matches the stories', () => {
  const idx = fableIndex();
  assert.equal(FABLE_INDEX.length, idx.length, 'run node tools/fable-pack.mjs');
  FABLE_INDEX.forEach((f, i) => {
    assert.equal(f.id, idx[i].id); assert.equal(f.from, idx[i].from); assert.equal(f.icon, idx[i].icon);
    assert.equal(f.title.en, idx[i].title.en); assert.equal(f.title.hi, idx[i].title.hi);
  });
});

test('the packed stories unpack to the same data', () => {
  assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packFables(), 'base64')).toString()), JSON.parse(JSON.stringify(FABLES)));
});

test('the checker catches broken content', () => {
  const bad = structuredClone(FABLES);
  bad[0].moral.hi = 'no hindi';
  bad[1].listen.forEach(q => { q.answer = 0; });
  bad[2].listen[0].page = 99;
  bad[3].pages = bad[3].pages.slice(0, 2);
  bad[4].speak = bad[4].speak.slice(0, 1);
  bad[5].id = bad[6].id;
  const errs = validateFables(bad).join('\n');
  assert.match(errs, /moral must be bilingual/);
  assert.match(errs, /right answers all in the same place/);
  assert.match(errs, /page must point at a page/);
  assert.match(errs, /needs 4\.\.8 pages/);
  assert.match(errs, /speaking prompts/);
  assert.match(errs, /duplicate id/);
});

test('stars: reading and speaking pay once, listening pays only for improvement, brave ears pay double', () => {
  const st = { fables: {} };
  assert.equal(markRead(st, A, DAY), STARS.read);
  assert.equal(markRead(st, A, DAY), 0);
  assert.equal(markListen(st, A, DAY, 2), 2 * STARS.right);
  assert.equal(markListen(st, A, DAY, 2), 0, 'same score again earns nothing');
  assert.equal(markListen(st, A, DAY, 1), 0, 'a lower score never takes stars back or pays');
  assert.equal(st.fables[A].best, 2);
  assert.equal(markListen(st, A, DAY, 4, true), 2 * STARS.braveRight, 'brave ears double the new right answers');
  assert.equal(markListen(st, A, DAY, 9), 0, 'score is capped');
  assert.equal(st.fables[A].best, LISTEN_N);
  assert.equal(fableDone(st, A), false);
  assert.equal(markSpoke(st, A, DAY), STARS.speak);
  assert.equal(markSpoke(st, A, DAY), 0);
  assert.equal(fableDone(st, A), true);
  assert.equal(markRead(st, 'not-a-fable', DAY), 0);
});

test('brave tries add up across stories', () => {
  const st = { fables: {} };
  noteBrave(st, A); noteBrave(st, A);
  assert.equal(noteBrave(st, B), 3);
  assert.equal(braveTotal(st), 3);
  assert.equal(braveTotal({}), 0);
});

test('story of the day changes with the day and skips finished stories', () => {
  const st = { fables: {} };
  const today = storyOfDay(st, DAY);
  assert.ok(today && today.id);
  assert.notEqual(storyOfDay(st, '2026-12-13').id, today.id, 'a new day brings a new story');
  markRead(st, today.id, DAY); markListen(st, today.id, DAY, 4); markSpoke(st, today.id, DAY);
  assert.notEqual(storyOfDay(st, DAY).id, today.id, 'a finished story is skipped');
  const s = fableSummary(st);
  assert.deepEqual([s.total, s.read, s.heard, s.spoke, s.done, s.listenPct], [24, 1, 1, 1, 1, 100]);
});

test('saved Story Time data is rebuilt field by field', () => {
  assert.deepEqual(freshState().fables, {});
  const raw = {
    [A]: { read: DAY, best: 7, spoke: 'yesterday', heard: DAY, brave: 3, evil: '<script>' },
    'fable.nope': { read: DAY },
    'bad id': { read: DAY },
    [B]: 'oops',
  };
  const clean = sanitizeFables(raw);
  assert.deepEqual(Object.keys(clean), [A]);
  assert.deepEqual(clean[A], { read: DAY, best: LISTEN_N, spoke: null, heard: DAY, brave: 3 });
  assert.deepEqual(sanitizeFables(null), {});
  const st = sanitize({ ...freshState(), fables: raw });
  assert.deepEqual(st.fables, clean);
});

test('Story Time badges fire from finished stories and brave tries through settle', async () => {
  const { settle } = await import('../src/core/rewards.js');
  const st = freshState();
  st.fables = {};
  markRead(st, A, DAY); markListen(st, A, DAY, 3);
  assert.ok(!settle(st, { day: DAY, streakNow: 0 }).badges.includes('fable1'), 'half a story is not a badge');
  markSpoke(st, A, DAY);
  assert.ok(settle(st, { day: DAY, streakNow: 0 }).badges.includes('fable1'));
  for (let i = 0; i < 10; i++) noteBrave(st, B);
  assert.ok(settle(st, { day: DAY, streakNow: 0 }).badges.includes('braveears'));
});
