import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { studySkills, studyConnections, flashSample, tallyRecall } from '../src/core/study.js';
import { SKILLS } from '../src/content/index.js';
import { rng } from '../src/core/rng.js';
import { createStudyUI } from '../src/ui/study-ui.js';
import { h } from '../src/ui/dom.js';
import { tx, ui } from '../src/core/i18n.js';

const skill = (id, grade, pre = []) => ({ id, grade, strand: id[0], pre, title: { en: id, hi: id }, tip: { en: `Tip ${id}`, hi: `टिप ${id}` } });
const skills = [skill('m.a', 3), skill('m.b', 4, ['m.a']), skill('m.c', 6, ['m.b']), skill('e.a', 4)];
const states = { 'm.a': { m: true, due: '2026-10-01', p: 0.9 }, 'm.b': { n: 2, p: 0.3 }, 'e.a': { n: 1, p: 0.4 } };

test('study recommendations respect class and disabled subjects and prioritise due then weak', () => {
  const input = structuredClone(states);
  const rows = studySkills(skills, states, { off: ['e'] }, 4, '2026-10-01');
  assert.deepEqual(rows.map(s => s.id), ['m.a', 'm.b']);
  assert.deepEqual(states, input);
  assert.deepEqual(studySkills(skills, states, { off: ['m', 'e'] }, 4, '2026-10-01'), []);
});

test('mind map only follows direct edges in the visible curriculum', () => {
  const visible = skills.filter(s => s.grade <= 4);
  assert.deepEqual(studyConnections(skills[1], visible).prerequisites.map(s => s.id), ['m.a']);
  assert.deepEqual(studyConnections(skills[1], visible).dependents, []);
  assert.deepEqual(studyConnections(skills[0], visible).dependents.map(s => s.id), ['m.b']);
});

test('study cards reveal and navigate without writing learner progress; locked practice is unavailable', () => {
  const dom = new JSDOM('<div id="app"></div>');
  const previous = globalThis.document; globalThis.document = dom.window.document;
  try {
    const state = { profile: { off: [] }, skills: structuredClone(states) };
    const before = JSON.stringify(state); let started = null;
    const view = createStudyUI({ h, mount: (...nodes) => document.getElementById('app').replaceChildren(...nodes),
      go() {}, header: () => h('header'), nav: () => h('nav'), t: x => tx(x, 'en'), u: x => ui(x, 'en'),
      getState: () => state, getSkills: () => skills, currentClass: () => 4, today: () => '2026-10-01',
      startSkill: id => { started = id; }, unlocked: sk => sk.pre.length === 0, strandName: s => s });
    view.viewStudy();
    assert.match(document.querySelector('.study-card').textContent, /Tip m.a/);
    document.querySelector('#study-mode-flash').click();
    assert.doesNotMatch(document.querySelector('.study-answer').textContent, /Tip m.a/);
    document.querySelector('#study-reveal').click();
    assert.match(document.querySelector('.study-answer').textContent, /Tip m.a/);
    assert.equal(document.activeElement.id, 'study-reveal');
    document.querySelector('#study-mode-mind').click();
    assert.match(document.querySelector('.study-branch').textContent, /None/);
    [...document.querySelectorAll('.study-node')].find(b => b.textContent === 'm.b').click();
    assert.match(document.querySelector('.study-center').textContent, /m.b/);
    assert.match(document.querySelector('.study-card').textContent, /prerequisite/);
    assert.equal(started, null);
    assert.equal(JSON.stringify(state), before);
  } finally { globalThis.document = previous; dom.window.close(); }
});

test('flashcards ask a real, self-contained question for most skills and never throw', () => {
  let real = 0;
  for (const sk of SKILLS) {
    const q = flashSample(sk, rng(11));
    if (!q) continue;
    real++;
    assert.ok(q.prompt.en && q.prompt.hi && q.explain.en && q.explain.hi, sk.id);
  }
  assert.ok(real >= SKILLS.length * 0.6, `${real}/${SKILLS.length} skills get a real question`);
  assert.equal(flashSample({ gen() { throw new Error('x'); } }, rng(1)), null);
  assert.equal(flashSample(null, rng(1)), null);
  let t = { knew: new Set(), again: new Set() };
  t = tallyRecall(t, 'a', false); t = tallyRecall(t, 'b', true); t = tallyRecall(t, 'a', true);
  assert.deepEqual([[...t.knew], [...t.again]], [['b', 'a'], []]);
});
