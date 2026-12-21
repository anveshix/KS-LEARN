import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS, TOPICS } from '../src/content/olympiad-bank.js';
import { olympiadQuestion } from '../src/content/olympiad-gen.js';
import { classifyEvidence, swoc } from '../src/core/swoc.js';
import { freshOlympiad, sanitizeOlympiad, diagnosticPlan, buildPlan, commitSession, unlockedDomains, confidenceStep, nextDifficulty, curriculumCue } from '../src/core/olympiad-orchestrator.js';
import { freshState, sanitize, exportText, parseImport } from '../src/core/store.js';
const day = '2026-12-21';
const row = (domain, subskill, ok = true, ratio = 1, help = false) => ({ domain, subskill, ok, ratio, help });
const good = (d, s, n = 4) => Array.from({ length: n }, () => row(d, s));

test('every original blueprint generates bilingual, four distinct options and valid answer over tiers and seeds', () => {
  for (const [id, meta] of Object.entries(TOPICS)) for (let seed = 1; seed <= 200; seed++) for (let tier = 1; tier <= 5; tier++) {
    const q = olympiadQuestion(id, seed, tier, seed % 101);
    assert.equal(q.domain, meta.domain); assert.equal(q.subskill, id); assert.equal(q.tier, tier);
    assert.ok(q.prompt.en && q.prompt.hi && q.explanation.en && q.explanation.hi);
    assert.equal(q.hintSteps.length, 2); assert.ok(q.hintSteps.every(h => h.en && h.hi));
    assert.ok(q.targetTimeSec > 0 && q.examTag.length);
    assert.equal(q.options.length, 4); assert.ok(q.answer >= 0 && q.answer < 4);
    for (const lang of ['en', 'hi']) assert.equal(new Set(q.options.map(x => x[lang])).size, 4, `${id} ${seed} ${lang}`);
    if (id === 'number_series') { const n = q.prompt.en.match(/next\? (\d+), (\d+), (\d+), (\d+)/).slice(1).map(Number); assert.equal(+q.options[q.answer].en, n[3] + n[1] - n[0]); }
    if (id === 'equal_groups') { const n = q.prompt.en.match(/(\d+) boxes have (\d+)/); assert.equal(+q.options[q.answer].en, n[1] * n[2]); }
    if (id === 'perimeter') { const n = q.prompt.en.match(/is (\d+) cm wide and (\d+) cm long/); assert.equal(+q.options[q.answer].en, 2 * (+n[1] + +n[2])); }
  }
});

test('baseline gates each domain and mocks cannot bypass it', () => {
  const l = freshOlympiad(); assert.deepEqual(buildPlan(l), []); assert.deepEqual(diagnosticPlan('bad'), []);
  assert.equal(commitSession(l, { kind: 'baseline', domain: 'math', rows: good('math', 'equal_groups', 3), day }), false);
  assert.equal(commitSession(l, { kind: 'baseline', domain: 'math', rows: good('math', 'equal_groups'), day }), true);
  assert.deepEqual(unlockedDomains(l), ['math']); assert.equal(l.baseline.math.tier, 2);
  assert.equal(buildPlan(l).length, 10); assert.ok(buildPlan(l).every(x => x.domain === 'math'));
  assert.deepEqual(buildPlan(l, { exam: 'JNVST' }), []);
  assert.equal(commitSession(l, { kind: 'practice', rows: good('science', 'shadows'), day }), false);
});

test('SWOC is conservative, prioritises weakness and confidence fallback after two misses', () => {
  assert.equal(classifyEvidence([row('math', 'perimeter')]), 'new');
  assert.equal(classifyEvidence(good('math', 'perimeter').map(x => ({ ...x, help: true }))), 'new');
  assert.equal(classifyEvidence(good('math', 'perimeter')), 'strength');
  assert.equal(classifyEvidence(good('math', 'perimeter').map(x => ({ ...x, ratio: 0.01 }))), 'developing');
  assert.equal(classifyEvidence(good('math', 'perimeter').map(x => ({ ...x, ratio: 2 }))), 'opportunity');
  assert.equal(classifyEvidence(good('math', 'perimeter').map(x => ({ ...x, ok: false, ratio: 0.1 }))), 'challenge');
  assert.equal(classifyEvidence(good('math', 'perimeter').map(x => ({ ...x, ok: false }))), 'weakness');
  const l = freshOlympiad(); l.baseline.math = { complete: true, tier: 1 };
  l.rows = good('math', 'equal_groups', 4).map(x => ({ ...x, ok: false, day, baseline: false }));
  assert.equal(swoc(l).find(x => x.domain === 'math').topics.find(x => x.subskill === 'equal_groups').category, 'weakness');
  const plan = buildPlan(l); assert.deepEqual(plan.map(x => x.role), ['warmup','warmup','target','target','target','target','target','stretch','stretch','closer']);
  assert.ok(plan.slice(2, 7).every(x => x.subskill === 'equal_groups'));
  assert.equal(confidenceStep({ tier: 3 }, [{ ok: false }, { ok: false }]).tier, 2);
  assert.equal(confidenceStep({ tier: 1 }, [{ ok: false }, { ok: false }]).tier, 1);
  assert.equal(confidenceStep({ tier: 3 }, [{ ok: false, ratio: 2 }]).tier, 2);
  const weakPre = { skills: { 'm.add3': { n: 3, p: 0.2 } } };
  const prePlan = buildPlan(l, { focus: 'perimeter', curriculumState: weakPre });
  assert.ok(prePlan.slice(2, 7).every(x => x.subskill === 'place_value'));
  assert.ok(buildPlan(l, { focus: 'perimeter' }).slice(2, 7).every(x => x.subskill === 'perimeter'));
});

test('growth dial advances at most one point once per day and never for checks, mocks or hints', () => {
  const l = freshOlympiad(), r = good('math', 'perimeter'); l.baseline.math = { complete: true, tier: 1 };
  assert.ok(commitSession(l, { kind: 'practice', rows: r, day })); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'practice', rows: r, day }); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'mock', rows: r, day: '2026-12-22' }); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'practice', rows: r.map(x => ({ ...x, help: true })), day: '2026-12-22' }); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'practice', rows: r.map(x => ({ ...x, ratio: 2 })), day: '2026-12-22' }); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'practice', rows: r.map(x => ({ ...x, ratio: 0.01 })), day: '2026-12-22' }); assert.equal(l.growth, 1);
  commitSession(l, { kind: 'practice', rows: r, day: '2026-12-22' }); assert.equal(l.growth, 2);
  l.growth = 25; assert.equal(nextDifficulty(l, 'math'), 2);
});

test('old saves, hostile new data and backups retain unrelated progress safely', () => {
  const old = freshState(); old.profile = { name: 'Meera', pin: 'p:1234', cls: 4, ay0: 2026, lang: 'en', dailyQ: 18, off: [] }; delete old.olympiad; old.stars = 37; old.skills['m.add3'] = { p: 0.8, n: 4, c: 3 };
  const clean = sanitize(old); assert.equal(clean.stars, 37); assert.equal(clean.skills['m.add3'].p, 0.8); assert.deepEqual(clean.olympiad, freshOlympiad());
  const lab = sanitizeOlympiad({ baseline: { math: { complete: true, tier: 1 }, fake: { complete: true, tier: 9 } }, growth: 1e20, rows: [{ domain: 'math', subskill: 'shadows', ok: true, day }] });
  assert.equal(lab.growth, 100); assert.deepEqual(lab.rows, []); assert.equal(lab.baseline.fake, undefined);
  clean.olympiad = lab; const restored = parseImport(exportText(clean)); assert.equal(restored.state.stars, 37); assert.equal(restored.state.olympiad.growth, 100);
  assert.equal(curriculumCue({ skills: {} }, 'math'), null);
  const state = { skills: { 'm.add3': { n: 4, p: 0.5 } } }; const before = JSON.stringify(state);
  assert.ok(curriculumCue(state, 'math') > 0); assert.equal(JSON.stringify(state), before);
});
