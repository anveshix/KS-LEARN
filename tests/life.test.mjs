import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { STOPS } from '../src/content/talk-trail.js';
import { LIFE_STRANDS, LIFE_SOURCES, LIFE_ORDER } from '../src/content/life-map.js';
import {
  STOP_IDS, MODES, STAMPS_TOTAL, validateTrail, stamp, stopStamps, stopDone, trailSummary, preferredMode, modeOrder,
  nextStop, nextMode, firstRound, secondRound, grade, fillFrame, sanitizeLife, freshLife,
} from '../src/core/life.js';
import { freshState, sanitize } from '../src/core/store.js';
import { packLife, lifeData } from '../tools/life-pack.mjs';
import { LIFE_UI } from '../src/content/life-text.js';
import { LIFE_UI_CORE } from '../src/content/life-text-core.js';

const DAY = '2026-12-11';
const st = () => ({ life: freshLife() });

test('Talk Trail content is complete, bilingual and well formed', () => {
  assert.deepEqual(validateTrail(STOPS), []);
  assert.equal(STOPS.length, 8);
  assert.equal(new Set(STOPS.map(s => s.value.en)).size, 8, 'each stop carries its own value');
});

test('the checker catches broken content', () => {
  const bad = structuredClone(STOPS);
  bad[0].play[0].o[1][0] = 2; // two best answers
  bad[1].build.frame.hi = bad[1].build.frame.hi.replace('{2}', ''); // Hindi frame loses a slot
  bad[2].why.hi = 'no hindi here';
  const errs = validateTrail(bad).join('\n');
  assert.match(errs, /listen\.play0: needs one best/);
  assert.match(errs, /ask\.build: frame slots/);
  assert.match(errs, /clear\.why: Hindi text has no Devanagari/);
});

test('the skills map has five bilingual strands with talk open first, and named sources', () => {
  assert.deepEqual(LIFE_STRANDS.map(s => s.id), LIFE_ORDER);
  assert.equal(LIFE_STRANDS.filter(s => s.open).map(s => s.id).join(), 'talk');
  for (const s of LIFE_STRANDS) assert.ok(/[ऀ-ॿ]/.test(s.name.hi) && /[ऀ-ॿ]/.test(s.line.hi), s.id);
  assert.ok(LIFE_SOURCES.length >= 4 && LIFE_SOURCES.every(x => !/https?:/.test(x.en + x.hi)), 'sources are named, never linked');
});

test('stamps: first date only, unknown stops and modes refused', () => {
  const s = st();
  assert.equal(stamp(s, 'listen', 'play', DAY), true);
  assert.equal(stamp(s, 'listen', 'play', '2026-12-12'), false);
  assert.equal(s.life.talk.listen.play, DAY);
  assert.equal(stamp(s, 'shout', 'play', DAY), false);
  assert.equal(stamp(s, 'listen', 'dance', DAY), false);
  assert.equal(stamp(s, 'listen', 'build', 'yesterday'), false);
  assert.deepEqual(stopStamps(s, 'listen'), ['play']);
  stamp(s, 'listen', 'build', DAY); stamp(s, 'listen', 'try', DAY);
  assert.equal(stopDone(s, 'listen'), true);
  const sum = trailSummary(s);
  assert.deepEqual([sum.stamps, sum.of, sum.done, sum.started], [3, STAMPS_TOTAL, 1, 1]);
  assert.equal(stamp({}, 'ask', 'try', DAY), true, 'works on an older state with no life field');
});

test('your way: a favourite appears only when it is clearly ahead', () => {
  const s = st();
  assert.equal(preferredMode(s), null);
  assert.deepEqual(modeOrder(s), MODES);
  stamp(s, 'listen', 'build', DAY);
  assert.equal(preferredMode(s), null, 'one is not a pattern');
  stamp(s, 'ask', 'build', DAY);
  assert.equal(preferredMode(s), 'build');
  assert.deepEqual(modeOrder(s), ['build', 'play', 'try']);
  stamp(s, 'clear', 'play', DAY); stamp(s, 'feel', 'play', DAY);
  assert.equal(preferredMode(s), null, 'a tie has no favourite');
});

test('today\'s stop and way: unstarted first, then the emptiest, then nothing', () => {
  const s = st();
  assert.equal(nextStop(s), 'listen');
  assert.equal(nextMode(s, 'listen'), 'play');
  stamp(s, 'listen', 'play', DAY);
  assert.equal(nextStop(s), 'ask');
  assert.equal(nextMode(s, 'listen'), 'build');
  for (const id of STOP_IDS) for (const m of MODES) stamp(s, id, m, DAY);
  assert.equal(nextStop(s), null);
  assert.equal(nextMode(s, 'listen'), null);
  const t = st();
  for (const id of STOP_IDS) stamp(t, id, 'play', DAY);
  stamp(t, 'listen', 'build', DAY);
  assert.equal(nextStop(t), 'ask', 'fewest stamps, in trail order');
});

test('play rounds adapt: best first time moves up to the tricky situation', () => {
  assert.equal(firstRound(false), 0);
  assert.equal(firstRound(true), 1);
  assert.equal(secondRound(0, true), 2);
  assert.equal(secondRound(0, false), 1);
  assert.equal(secondRound(1, false), 0);
  assert.deepEqual([2, 1, 0].map(grade), ['best', 'okay', 'again']);
});

test('sentence frames fill in both languages and show blanks until picked', () => {
  const feel = STOPS.find(s => s.id === 'feel').build;
  const picks = feel.slots.map(c => c[0]);
  assert.equal(fillFrame(feel.frame.en, picks.map(p => p.en)), 'I feel upset when you do not let me finish. Could we take turns to talk?');
  assert.match(fillFrame(feel.frame.hi, picks.map(p => p.hi)), /^जब तुम मेरी बात बीच में काट देते हो, तो मुझे बुरा लगता है।/);
  assert.equal(fillFrame('A {0} B {1}', ['x', null]), 'A x B ___');
});

test('storage keeps only known stops, ways and dates; choices never survive', () => {
  const raw = freshState();
  raw.life = { talk: { listen: { play: DAY, build: 'x', chose: 'b', sentence: 'secret' }, hack: { play: DAY }, ask: 'nope' }, extra: 1 };
  const clean = sanitize(raw).life;
  assert.deepEqual(clean, { talk: { listen: { play: DAY } } });
  assert.deepEqual(sanitizeLife(null), freshLife());
  assert.deepEqual(sanitize({ ...freshState(), life: undefined }).life, freshLife(), 'older backups load with an empty trail');
});

test('the packed trail round-trips and stays small', () => {
  const b64 = packLife();
  const back = JSON.parse(gunzipSync(Buffer.from(b64, 'base64')));
  assert.deepEqual(back, JSON.parse(JSON.stringify(lifeData())));
  assert.deepEqual(back.stops.map(s => s.id), STOP_IDS);
  assert.ok(b64.length < 32 * 1024, `packed trail is ${b64.length} bytes`);
});

test('screen text is bilingual and the early text does not repeat the packed text', () => {
  const walk = (v, where) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}.${i}`));
    if (v && typeof v === 'object' && 'en' in v) return assert.ok(v.en.trim() && /[ऀ-ॿ]/.test(v.hi), where);
    if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${where}.${k}`);
  };
  walk(LIFE_UI, 'ui'); walk(LIFE_UI_CORE, 'core');
  for (const k of Object.keys(LIFE_UI_CORE)) assert.ok(!(k in LIFE_UI), `${k} is in both`);
  for (const g of ['best', 'okay', 'again']) assert.ok(LIFE_UI[g], `reply label for ${g}`);
});
