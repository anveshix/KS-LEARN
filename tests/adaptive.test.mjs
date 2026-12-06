import test from 'node:test';
import assert from 'node:assert/strict';
import { practicePattern, questionTags, supportMastery, targetedDraw } from '../src/core/adaptive.js';
import { buildLadder, nextLadderStep } from '../src/core/scaffold.js';
import { narrow } from '../src/core/guidance.js';
import { makeQuestion, createSession } from '../src/core/session.js';
import { newSkillState } from '../src/core/mastery.js';
import { freshState, sanitize } from '../src/core/store.js';
import { refit } from '../src/core/bkt.js';
import { rng } from '../src/core/rng.js';
import { SKILLS, BY_ID, MISC } from '../src/content/index.js';
import { auditQuestion } from '../src/core/audit.js';

const row = (s, ok, m, tags) => ({ d: '2026-11-16', s, ok, ...(m ? { m } : {}), ...(tags ? { tags } : {}) });

test('recent independent patterns are skill-specific, bounded and improve with relevant independent success', () => {
  const id = 'm.add3', other = 'e.plural';
  const log = [row(id, 0, 'carry'), row(other, 0, 'carry'), row(id, 0, 'carry')];
  assert.equal(practicePattern(log, id).target, 'carry');
  assert.equal(practicePattern(log, other).target, null);
  log.push({ ...row(id, 1, null, ['carry']), a: 1 });
  assert.equal(practicePattern(log, id).target, 'carry', 'assisted success is not independent evidence');
  log.push(row(id, 1, null, ['different']));
  assert.equal(practicePattern(log, id).target, 'carry', 'unrelated success does not resolve a misconception');
  log.push(row(id, 1, null, ['carry']));
  assert.equal(practicePattern(log, id).target, null);
  assert.equal(practicePattern([row(id, 0, 'carry'), row(id, 0, 'carry'), ...Array.from({ length: 8 }, () => row(id, 1))], id).target, null, 'legacy rows age out');
  assert.equal(supportMastery(0.9, { recentMisses: 2 }), 0.6);
  assert.equal(supportMastery(0.9, { target: 'carry' }), 0.2);
  assert.equal(supportMastery(0.1, { recentMisses: 2 }), 0.1);
});

test('targeted draws use real tags, avoid recent items, preserve hard mode and fall back safely', () => {
  const gen = r => { const x = Math.floor(r() * 10); return { kind: 'num', key: String(x), answer: x, prompt: String(x), traps: x % 2 ? [{ m: 'gap' }] : [] }; };
  const q = targetedDraw(gen, 12, [], 'gap', rng);
  assert.ok(questionTags(q).includes('gap'));
  const next = targetedDraw(gen, 12, [q.key], 'gap', rng);
  assert.notEqual(next.key, q.key);
  const difficult = targetedDraw(gen, 12, [], 'gap', rng, 12, x => x.answer);
  assert.ok(questionTags(difficult).includes('gap'));
  assert.ok(difficult.answer >= q.answer);
  assert.ok(targetedDraw(gen, 12, [], 'missing', rng));
  const state = { 'm.test': newSkillState(false) };
  const sk = { id: 'm.test', gen };
  const otherState = { 'm.test': newSkillState(false) };
  assert.deepEqual(makeQuestion(sk, state, 12, false, false, 'gap'), makeQuestion(sk, otherState, 12, false, false, null), 'tests do not target');
});

test('narrowing preserves a relevant distractor where one exists', () => {
  const q = { kind: 'mcq', options: [{ t: 'right' }, { t: 'other' }, { t: 'gap', m: 'gap' }], answer: 0 };
  const smaller = narrow(q, rng(3), 'gap');
  assert.equal(smaller.options.length, 2);
  assert.ok(questionTags(smaller).includes('gap'));
  assert.equal(smaller.options[smaller.answer].t, 'right');
});

test('all curriculum domains produce valid ladders with pattern-aware fallbacks', () => {
  const strands = new Set();
  for (const sk of SKILLS) {
    strands.add(sk.strand);
    const missed = sk.gen(rng(17));
    const log = [row(sk.id, 0), row(sk.id, 0)];
    const ladder = buildLadder({ byId: BY_ID, skill: sk, missed, mastery: 0.94, log, misc: MISC });
    assert.equal(ladder.fade, 'single', sk.id);
    for (const st of ladder.steps) assert.deepEqual(auditQuestion(st.skill, st.q, MISC), [], sk.id);
  }
  assert.deepEqual([...strands].sort(), ['c', 'e', 'g', 'h', 'l', 'm', 's', 't']);
});

test('targeted question draws remain valid for every authored skill', () => {
  for (const sk of SKILLS) {
    const sample = sk.gen(rng(41));
    const target = questionTags(sample)[0] || 'unavailable_tag';
    const q = targetedDraw(sk.gen, 97, [], target, rng);
    assert.deepEqual(auditQuestion(sk, q, MISC), [], sk.id);
  }
});

test('a missed rung rebuilds the next step with current prerequisite estimates and respects the depth cap', () => {
  const sk = BY_ID['m.addsub5'], [a, b] = sk.pre, missed = sk.gen(rng(19));
  const opts = { byId: BY_ID, skill: sk, missed, states: { [a]: { p: 0.1 }, [b]: { p: 0.3 } }, misc: MISC, seed: 7, mastery: 0.2 };
  const first = buildLadder(opts).steps[0];
  assert.equal(first.skill.id, a);
  opts.states[a].p = 0.8;
  opts.states[b].p = 0.1;
  const next = nextLadderStep(opts, first);
  assert.equal(next.skill.id, b);
  assert.equal(next.level, 2);
  assert.deepEqual(auditQuestion(next.skill, next.q, MISC), []);
});

test('session records only bounded tags for graded answers and restores them; test mode remains read-only', () => {
  const state = freshState(), sk = BY_ID['m.add3'];
  state.profile = { name: 'Test', cls: 4, ay0: 2026, pin: 'a'.repeat(64) };
  state.skills[sk.id] = newSkillState(false);
  const app = { state, skills: [sk], byId: { [sk.id]: sk }, misc: MISC, now: () => new Date('2026-11-16T10:00:00'), day: () => '2026-11-16' };
  const s = createSession(app, [{ kind: 'skill', skill: sk.id }], { seed: 3 });
  const cur = s.next();
  const q = cur.q;
  const raw = q.kind === 'mcq' ? q.answer : q.kind === 'num' ? String(q.answer) : q.answer;
  assert.equal(s.answer(raw).valid, true);
  assert.deepEqual(state.log[0].tags || [], questionTags(q));
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(state))).log[0].tags || [], questionTags(q));
  const before = JSON.stringify(state);
  const t = createSession(app, [{ kind: 'skill', skill: sk.id }], { seed: 7, test: true });
  const tq = t.next().q;
  t.answer(tq.kind === 'mcq' ? tq.answer : tq.kind === 'num' ? String(tq.answer) : tq.answer);
  assert.equal(JSON.stringify(state), before);
});

test('practice sessions use the gap to draw a targeted question and independent success reduces it', () => {
  const gen = r => {
    const tagged = r() < 0.5;
    return { kind: 'mcq', prompt: { en: tagged ? 'Tagged' : 'Other', hi: tagged ? 'Tagged' : 'Other' },
      options: [{ t: { en: 'yes', hi: 'yes' } }, { t: { en: 'no', hi: 'no' }, ...(tagged ? { m: 'gap' } : {}) }],
      answer: 0, explain: { en: 'yes', hi: 'yes' } };
  };
  const sk = { id: 's.test', strand: 's', grade: 4, pre: [], gen, tip: { en: 'tip', hi: 'tip' } };
  const state = freshState(); state.profile = { cls: 4, ay0: 2026 }; state.skills[sk.id] = newSkillState(false);
  state.log.push(row(sk.id, 0, 'gap'), row(sk.id, 0, 'gap'));
  const app = { state, skills: [sk], byId: { [sk.id]: sk }, misc: {}, now: () => new Date('2026-11-16T10:00:00'), day: () => '2026-11-16' };
  const s = createSession(app, [{ kind: 'skill', skill: sk.id }], { seed: 12 });
  const q = s.next().q;
  assert.ok(questionTags(q).includes('gap'));
  assert.equal(s.answer(q.answer).ok, true);
  assert.deepEqual(state.log.at(-1).tags, ['gap']);
  assert.equal(practicePattern(state.log, sk.id).target, null);
});

test('refitting ignores assisted answers, just as live adaptation does', () => {
  const st = { 'm.add3': newSkillState(false) };
  refit(st, [ { s: 'm.add3', p0: 0.9, ok: 0 }, { s: 'm.add3', p0: 0.9, ok: 0, a: 1 } ]);
  assert.equal(st['m.add3'].hn, 1);
  assert.equal(st['m.add3'].he, 1);
});
