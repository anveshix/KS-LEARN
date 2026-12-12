// Check one new content file before it is wired into src/content/index.js.
// Usage: node tools/check-pack.mjs src/content/deep-x.js
// The file may export: SKILLS_NEW (array of skills), MORE_ROWS ({ id: rows[] } for existing fact skills), LESSONS_NEW ({ id: {rule, trap} }).
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { SKILLS, MISC, validateGraph } from '../src/content/index.js';
import { extendFacts } from '../src/content/bank-sci.js';
import { rng } from '../src/core/rng.js';
import { auditQuestion, auditQuestionKey } from '../src/core/audit.js';

const mod = await import(pathToFileURL(resolve(process.argv[2])).href);
const fresh = mod.SKILLS_NEW || [], more = mod.MORE_ROWS || {}, lessons = mod.LESSONS_NEW || {};
const byId = Object.fromEntries(SKILLS.map(s => [s.id, s]));
const problems = [];
const seen = new Set();
for (const sk of fresh) { if (byId[sk.id]) problems.push(`${sk.id}: id already exists`); if (seen.has(sk.id)) problems.push(`${sk.id}: duplicate id in file`); seen.add(sk.id); }
const extended = [];
for (const [id, rows] of Object.entries(more)) {
  if (!byId[id]) { problems.push(`MORE_ROWS ${id}: no such skill`); continue; }
  if (!byId[id].rows) { problems.push(`MORE_ROWS ${id}: not a fact-bank skill`); continue; }
  extended.push(extendFacts(byId[id], rows));
}
const all = [...SKILLS.filter(s => !more[s.id]), ...extended, ...fresh];
problems.push(...validateGraph(all));
for (const id of Object.keys(lessons)) { const l = lessons[id]; if (!all.find(s => s.id === id)) problems.push(`lesson ${id}: no such skill`); if (!l.rule?.en || !l.rule?.hi) problems.push(`lesson ${id}: rule needs en and hi`); }
for (const sk of [...extended, ...fresh]) {
  const keys = new Map();
  if (!sk.title?.en || !sk.title?.hi || !sk.tip?.en || !sk.tip?.hi) problems.push(`${sk.id}: missing title/tip`);
  for (let s = 1; s <= 400; s++) {
    let q; try { q = sk.gen(rng(s * 7919 + 13)); } catch (e) { problems.push(`${sk.id}: throws ${e.message}`); break; }
    const errs = auditQuestion(sk, q, MISC);
    if (!errs.length) { const c = auditQuestionKey(q, keys); if (c) errs.push(c); }
    if (errs.length) { problems.push(`${sk.id} seed ${s}: ${errs.join('; ')}`); break; }
  }
}
const cnt = {}; for (const sk of fresh) cnt[sk.strand + sk.grade] = (cnt[sk.strand + sk.grade] || 0) + 1;
console.log(`new skills ${fresh.length}`, cnt, `extended banks ${extended.length}:`, extended.map(s => `${s.id}=${s.size}`).join(' '));
for (const p of problems) console.log('PROBLEM', p);
console.log(problems.length ? `${problems.length} problem(s)` : 'pack clean');
process.exitCode = problems.length ? 1 : 0;
