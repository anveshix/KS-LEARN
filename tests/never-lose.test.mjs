import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, sanitize, freshState, copies, markVersion, wipeCopies, STORE_KEY, KEEP_MONTHS } from '../src/core/store.js';

const mem = () => { const m = new Map(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const pin = { v: 2, s: 'a'.repeat(32), n: 4000, h: 'b'.repeat(64) };
const child = (day = '2026-06-10', stars = 40) => {
  const s = freshState();
  s.profile = { name: 'Meera', pin, cls: 5, ay0: 2026, lang: 'bi', dailyQ: 18, off: [], autoRead: false, created: day };
  s.stars = stars; s.wellbeing.day = day;
  return s;
};

test('a profile with a bad PIN record keeps the child and all progress', () => {
  const s = child(); s.skills = { x: { p: .5, n: 9, c: 7 } };
  const raw = JSON.parse(JSON.stringify(s)); raw.profile.pin = 'garbage';
  assert.equal(sanitize(raw).profile, null, 'an imported file stays strict');
  const back = sanitize(raw, true);
  assert.equal(back.profile.name, 'Meera');
  assert.equal(back.stars, 40);
  delete raw.profile.name; assert.ok(sanitize(raw, true).profile);
});

test('an empty state never replaces a saved child', () => {
  const st = mem(); save(st, child());
  assert.equal(save(st, freshState()), false);
  assert.equal(load(st).state.profile.name, 'Meera');
});

test('records are brought back when the main key disappears', () => {
  const st = mem(); markVersion(st, '1.0.0');
  save(st, child('2026-06-10', 10)); save(st, child('2026-06-11', 20)); save(st, child('2026-06-12', 30));
  st.m.delete(STORE_KEY);
  const r = load(st);
  assert.equal(r.recovered, true); assert.ok(r.source); assert.ok(r.state.profile);
});

test('the last update copy is kept before a new version runs', () => {
  const st = mem(); save(st, child('2026-06-10', 77));
  markVersion(st, '2.15.7');
  st.m.set(STORE_KEY, '{broken');
  assert.equal(load(st).state.stars, 77);
});

test('an unreadable document is set aside, never overwritten, even three times', () => {
  const st = mem();
  for (let i = 1; i <= 3; i++) { st.m.set(STORE_KEY, `{broken${i}`); load(st); }
  const kept = [...st.m.entries()].filter(([k]) => k.includes('.damaged')).map(([, v]) => v).sort();
  assert.deepEqual(kept, ['{broken1', '{broken2', '{broken3']);
});

test('one copy a month, newest eight kept, so six months always find the records', () => {
  const st = mem();
  for (let m = 1; m <= 12; m++) { const d = `2026-${String(m).padStart(2, '0')}-05`; save(st, child(d, m)); save(st, child(d, m + 100)); }
  const keys = [...st.m.keys()].filter(k => k.startsWith('kslearn.keep.20'));
  assert.equal(keys.length, KEEP_MONTHS);
  assert.ok(keys.includes('kslearn.keep.2026-11')); assert.ok(!keys.includes('kslearn.keep.2026-03'));
  assert.ok(copies(st).length >= 1);
});

test('only an explicit erase removes the copies', () => {
  const st = mem(); markVersion(st, '1'); save(st, child('2026-06-10')); save(st, child('2026-06-11'));
  assert.ok(copies(st).length);
  st.m.delete(STORE_KEY); wipeCopies(st);
  assert.equal(copies(st).length, 0);
  assert.equal(load(st).state.profile, null);
});
