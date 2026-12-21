// Content audit: runs every generator over many seeds and checks each question.
// Used by the tests and by `node tools/audit.mjs` before every release.
import { SKILLS, MISC, validateGraph } from '../src/content/index.js';
import { rng } from '../src/core/rng.js';
import { auditQuestion, auditQuestionKey } from '../src/core/audit.js';
import { TOPICS } from '../src/content/olympiad-bank.js';
import { olympiadQuestion } from '../src/content/olympiad-gen.js';

export function auditAll(seeds = 300) {
  const problems = [...validateGraph().map(e => ({ skill: '-', err: e }))];
  for (const sk of SKILLS) {
    const keys = new Map();
    if (!sk.title?.en || !sk.title?.hi || !sk.tip?.en || !sk.tip?.hi) problems.push({ skill: sk.id, err: 'missing title/tip' });
    for (let s = 1; s <= seeds; s++) {
      let q; try { q = sk.gen(rng(s * 7919 + 13)); } catch (e) { problems.push({ skill: sk.id, err: 'throws: ' + e.message }); break; }
      const errs = auditQuestion(sk, q, MISC);
      if (!errs.length) { const collision = auditQuestionKey(q, keys); if (collision) errs.push(collision); }
      if (errs.length) { problems.push({ skill: sk.id, err: errs.join('; '), seed: s }); break; }
    }
  }
  // The lab uses its own small MCQ schema rather than curriculum skill generators.
  for (const [id, meta] of Object.entries(TOPICS)) {
    let problem = '';
    for (let seed = 1; seed <= seeds && !problem; seed++) for (let tier = 1; tier <= 5 && !problem; tier++) {
      try {
        const q = olympiadQuestion(id, seed, tier, seed % 101);
        if (!q || q.domain !== meta.domain || q.subskill !== id || q.tier !== tier || !(q.targetTimeSec > 0) ||
            !q.prompt?.en || !q.prompt?.hi || !q.explanation?.en || !q.explanation?.hi ||
            !Array.isArray(q.hintSteps) || q.hintSteps.length !== 2 || !q.hintSteps.every(h => h.en && h.hi) ||
            !Array.isArray(q.examTag) || !q.examTag.length || !Array.isArray(q.options) || q.options.length !== 4 ||
            !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3 ||
            ['en', 'hi'].some(lang => q.options.some(o => !o[lang]) || new Set(q.options.map(o => o[lang])).size !== 4)) problem = 'invalid bilingual lab question';
      } catch (e) { problem = 'lab generator throws: ' + e.message; }
    }
    if (problem) problems.push({ skill: `olympiad.${id}`, err: problem });
  }
  return problems;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const p = auditAll(+process.argv[2] || 500);
  const counts = {}; for (const s of SKILLS) counts[s.strand] = (counts[s.strand] || 0) + 1;
  console.log(`${SKILLS.length} skills`, counts);
  for (const x of p) console.log('PROBLEM', x.skill, x.err, x.seed ?? '');
  console.log(p.length ? `${p.length} problem(s)` : 'all generators clean');
  process.exitCode = p.length ? 1 : 0;
}
