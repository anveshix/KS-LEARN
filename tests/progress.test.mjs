import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, analyze, trend } from '../src/core/coach.js';
import { freshEco, sync, buy, claim, addFamily, resolveClaim, earnedCerts, serial, equip } from '../src/core/economy.js';
import { freshState, sanitize } from '../src/core/store.js';
import { SKILLS } from '../src/content/index.js';

const T = '2026-03-10';
test('classify', () => {
  assert.equal(classify({}, undefined, T), 'new');
  assert.equal(classify({}, { n: 5, p: .3, m: false }, T), 'weak');
  assert.equal(classify({}, { n: 5, p: .95, m: true, due: '2026-03-20', last: T }, T), 'strong');
  assert.equal(classify({}, { n: 5, p: .95, m: true, due: '2026-03-01', last: T }, T), 'fading');
});
test('analyze finds weak and strong strands', () => {
  const m = SKILLS.filter(s => s.strand === 'm' && s.grade <= 4).slice(0, 3), e = SKILLS.filter(s => s.strand === 'e' && s.grade <= 4).slice(0, 3);
  const st = {};
  m.forEach(s => st[s.id] = { n: 9, p: .95, m: true, due: '2026-04-01', last: T });
  e.forEach(s => st[s.id] = { n: 9, p: .3, m: false });
  const a = analyze(SKILLS, { skills: st, log: [] }, T, 4);
  assert.equal(a.strongest[0].strand, 'm'); assert.equal(a.weakest[0].strand, 'e'); assert.ok(a.focus.length);
  assert.equal(a.trend, null);
});
test('trend needs enough data', () => assert.equal(trend({ log: [] }, T), null));
test('coins are idempotent and level bonus is paid once', () => {
  const st = freshState(); st.stars = 60; // level 1
  const n = sync(st); assert.equal(n, 60 + 10); assert.equal(sync(st), 0);
  st.stars = 80; assert.equal(sync(st), 20);
});
test('shop and family rewards', () => {
  const st = freshState(); st.eco.coins = 50;
  assert.ok(buy(st, 'fox')); assert.equal(st.eco.coins, 30); assert.ok(!buy(st, 'fox')); assert.ok(!buy(st, 'crown'));
  assert.ok(equip(st, 'fox')); assert.ok(!equip(st, 'owl'));
  assert.ok(!addFamily(st, '', 50)); assert.ok(addFamily(st, 'Park trip', 30));
  assert.ok(claim(st, st.eco.family[0].id, T)); assert.equal(st.eco.coins, 0);
  resolveClaim(st, 0, false); assert.equal(st.eco.coins, 30);
});
test('certificates and serial', () => {
  const st = freshState(); st.stars = 160; // level 2
  const c = earnedCerts(SKILLS, st, 5, T); assert.deepEqual(c.map(x => x.id), ['lvl1', 'lvl2']);
  assert.equal(serial('Asha', 'lvl1', T), serial('Asha', 'lvl1', T)); assert.notEqual(serial('Asha', 'lvl1', T), serial('Ravi', 'lvl1', T));
});
test('eco survives sanitize and rejects junk', () => {
  const st = freshState(); st.profile = { name: 'A', pin: 'x', cls: 5 }; st.stars = 100; st.eco = { ...freshEco(), seen: 100, coins: 7, owned: { fox: 1, bad: 1 }, avatar: 'bad', certs: { lvl1: { d: T }, evil: { d: T } } };
  const o = sanitize(JSON.parse(JSON.stringify(st))).eco;
  assert.equal(o.coins, 7); assert.deepEqual(o.owned, { fox: 1 }); assert.equal(o.avatar, ''); assert.deepEqual(Object.keys(o.certs), ['lvl1']);
});
