// Independent checks for failures that an answer-key-checking-itself cannot catch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BY_ID, MISC } from '../src/content/index.js';
import { rng } from '../src/core/rng.js';
import { check, parseFrac, fracEq } from '../src/core/check.js';
import { auditQuestion, auditQuestionKey } from '../src/core/audit.js';
import { matrix } from '../tools/content-gate.mjs';
import { readFileSync } from 'node:fs';
import { questionKey } from '../src/core/question-key.js';
import { simplerQuestion } from '../src/core/scaffold.js';
import { createSession } from '../src/core/session.js';
import { newSkillState } from '../src/core/mastery.js';
import { freshState } from '../src/core/store.js';

const en = q => typeof q.prompt === 'string' ? q.prompt : q.prompt.en;
const n = s => Number(s.replaceAll(',', ''));

test('generated basic arithmetic has independent correct answers across many seeds', () => {
  const cases = [
    ['m.add3', /^Add: ([\d,]+) \+ ([\d,]+)$/, (a, b) => a + b],
    ['m.sub3', /^Subtract: ([\d,]+) − ([\d,]+)$/, (a, b) => a - b],
    ['m.tables', /^(\d+) × (\d+) = \?$/, (a, b) => a * b],
    ['m.mul1', /^Multiply: ([\d,]+) × (\d+)$/, (a, b) => a * b],
  ];
  for (const [id, pattern, solve] of cases) for (let seed = 1; seed <= 500; seed++) {
    const q = BY_ID[id].gen(rng(seed * 7919 + 13));
    const m = en(q).match(pattern);
    assert.ok(m, `${id}: ${en(q)}`);
    assert.equal(q.answer, solve(n(m[1]), n(m[2])), `${id}: ${en(q)}`);
  }
  for (let seed = 1; seed <= 500; seed++) {
    const q = BY_ID['m.div1'].gen(rng(seed * 7919 + 13));
    const m = en(q).match(/^Divide ([\d,]+) by (\d+)\. What is the (quotient|remainder)\?$/);
    assert.ok(m, en(q));
    const a = n(m[1]), b = n(m[2]);
    assert.equal(q.answer, m[3] === 'quotient' ? Math.floor(a / b) : a % b, en(q));
  }
});

test('rounding gives the right answer and does not call a halfway value nearer', () => {
  let ties = 0;
  const place = { ten: 10, hundred: 100, thousand: 1000 };
  for (let seed = 1; seed <= 2000; seed++) {
    const q = BY_ID['m.round'].gen(rng(seed * 7919 + 13));
    const m = en(q).match(/^Round ([\d,]+) to the nearest (ten|hundred|thousand)\.$/);
    assert.ok(m, en(q));
    const number = n(m[1]), step = place[m[2]], remainder = number % step;
    assert.equal(q.answer, number - remainder + (remainder * 2 >= step ? step : 0));
    if (remainder * 2 === step) {
      ties++;
      assert.match(q.explain.en, /halfway/);
      assert.match(q.explain.hi, /ठीक बीच/);
      assert.doesNotMatch(q.explain.en, /nearer/);
    }
  }
  assert.ok(ties > 0);
});

test('fraction equality is exact and equivalent misconception answers get the same hint', () => {
  assert.equal(parseFrac('9007199254740993/18014398509481984'), null);
  assert.equal(parseFrac('9007199254740992'), null);
  assert.equal(parseFrac('9007199254740991 1/2'), null);
  assert.equal(fracEq({ n: 100000000, d: 100000001 }, { n: 99999999, d: 100000000 }), false);
  assert.equal(fracEq({ n: 9007199254740991, d: 2 }, { n: 9007199254740991, d: 2 }), true);
  const q = { kind: 'frac', answer: { n: 1, d: 2 }, traps: [{ n: 1, d: 4, m: 'frac_add_den' }] };
  assert.deepEqual(check(q, '2/8'), { valid: true, ok: false, trap: 'frac_add_den' });
  assert.equal(check(q, '2/4').ok, true);
});

test('English sentence exercises have distinct row identities and fresh scaffold questions', () => {
  for (const id of ['e.punct', 'e.errfix']) {
    const sk = BY_ID[id], identities = new Map();
    for (let seed = 1; seed <= 150; seed++) {
      const q = sk.gen(rng(seed * 7919 + 13));
      const answer = q.options[q.answer].t.en;
      if (identities.has(q.key)) assert.equal(identities.get(q.key), answer, id);
      identities.set(q.key, answer);
      const scaffold = simplerQuestion(sk, q, seed * 31);
      assert.notEqual(questionKey(scaffold), questionKey(q), id);
    }
    assert.ok(identities.size > 5, id);
  }
});

test('question identity survives option shuffling and narrowing, and distinguishes code', () => {
  const q = { kind: 'mcq', prompt: 'Choose', options: [{ t: 'A' }, { t: 'B' }, { t: 'C' }], answer: 0 };
  assert.equal(questionKey(q), questionKey({ ...q, options: [q.options[1], q.options[0]], answer: 1 }));
  assert.notEqual(questionKey(q), questionKey({ ...q, answer: 1 }));
  assert.notEqual(questionKey({ prompt: 'Output?', code: 'x = 1' }), questionKey({ prompt: 'Output?', code: 'x = 2' }));
});

test('content audit detects missing or duplicate translated options', () => {
  const sk = { id: 's.sample' };
  const q = { kind: 'mcq', prompt: { en: 'Pick one', hi: 'एक चुनें' }, explain: { en: 'Explanation', hi: 'कारण' },
    options: [{ t: { en: 'A', hi: 'एक' } }, { t: { en: 'B', hi: 'एक' } }], answer: 0 };
  assert.ok(auditQuestion(sk, q, MISC).some(x => x.includes('duplicate hi options')));
  q.options[1].t.hi = '';
  assert.ok(auditQuestion(sk, q, MISC).some(x => x.includes('missing')));
});

test('content audit catches shared generic keys for different answer rows', () => {
  const seen = new Map();
  const q = { kind: 'mcq', key: 'generic', prompt: 'Which sentence?', options: [{ t: 'first' }, { t: 'other' }], answer: 0 };
  assert.equal(auditQuestionKey(q, seen), null);
  assert.equal(auditQuestionKey({ ...q, options: [q.options[1], q.options[0]], answer: 1 }, seen), null);
  assert.match(auditQuestionKey({ ...q, options: [{ t: 'second' }, { t: 'other' }] }, seen), /reused/);
});

test('published coverage table stays in step with the actual curriculum', () => {
  const doc = readFileSync(new URL('../docs/CONTENT.md', import.meta.url), 'utf8');
  const coverage = matrix();
  for (let cls = 3; cls <= 8; cls++) {
    const r = coverage[cls], prefix = `| ${cls} | ${r.total} | ${Object.keys(r.strands).length} | ${r.maths} | ${r.language} |`;
    assert.ok(doc.includes(prefix), `class ${cls}: expected ${prefix}`);
  }
});

function sessionFixture(plan, opts = {}) {
  const sk = { ...BY_ID['m.add3'], pre: [] };
  const state = freshState(); state.profile = { cls: 3, ay0: 2026, dailyQ: 8, off: [] };
  state.skills[sk.id] = newSkillState(false);
  state.skills[sk.id].seen = true;
  const app = { state, skills: [sk], byId: { [sk.id]: sk }, misc: MISC, now: () => new Date('2026-11-16T10:00:00'), day: () => '2026-11-16' };
  return { state, sk, s: createSession(app, plan(sk.id), { seed: 4, ...opts }) };
}

test('the same first answer cannot be graded twice, and malformed input does not consume it', () => {
  const { state, s } = sessionFixture(id => [{ kind: 'skill', skill: id }]);
  const q = s.next().q;
  assert.equal(s.answer('').valid, false);
  assert.equal(s.answer(String(q.answer)).ok, true);
  const snapshot = JSON.stringify(state);
  assert.equal(s.answer(String(q.answer)).valid, false);
  assert.equal(JSON.stringify(state), snapshot);
});

test('stuck skills are set aside even if they are the only option or explicitly scheduled', () => {
  for (const kind of ['learn', 'skill', 'review']) {
    const { state, sk, s } = sessionFixture(id => Array.from({ length: 8 }, () => kind === 'learn' ? { kind, strand: 'm' } : { kind, skill: id }), { mission: true, goal: 8 });
    for (let i = 0; i < 3; i++) {
      const q = s.next().q;
      assert.equal(s.answer(String(q.answer + 1)).ok, false);
    }
    assert.equal(s.next().type, 'done', kind);
    s.finish();
    assert.equal(state.skills[sk.id].help, true);
    assert.equal(state.days['2026-11-16'].mq, 3);
    assert.equal(state.days['2026-11-16'].done, false, 'a short plan must not complete the daily goal');
  }
});

test('test-session support and parent flags cannot mutate saved progress', () => {
  const { state, sk, s } = sessionFixture(id => [{ kind: 'skill', skill: id }], { test: true });
  const q = s.next().q, snapshot = JSON.stringify(state);
  assert.equal(s.assisted({ skill: sk.id, ok: true, guess: 0.02 }), null);
  assert.equal(s.askParent(), false);
  s.answer(String(q.answer));
  assert.equal(JSON.stringify(state), snapshot);
});
