// The skill graph: every skill from every strand, plus strand metadata.
import { L } from '../core/i18n.js';
import { MATH } from './gen-math.js';
import { LOGIC, CODE } from './gen-logic.js';
import { ENGLISH, HINDI } from './bank-lang.js';
import { SCIENCE, GK, AI_LIT } from './bank-sci.js';
import { HINDI_MORE, SCIENCE_MORE, GK_MORE } from './bank-more.js';
import { SST, INTERACTIVE } from './bank-t.js';
import { MISC } from './misc.js';
import { CLASS3 } from './bank-c3.js';
import { ENGLISH_PLUS } from './bank-eng.js';
import { LESSONS as LESSONS_C4 } from './lessons-c4.js';
import { LESSONS as LESSONS_C5 } from './lessons-c5.js';
import { extendDeep } from './deep-store.js';
import * as SCI2 from './deep-sci.js';
import * as LANG2 from './deep-lang.js';
import * as GEN2 from './deep-gen.js';
import * as C4A from './c4-think.js';
import * as C4B from './c4-gk.js';
import * as C4C from './c4-world.js';

// Deeper packs (Dec 2026): new skills, lessons and misconceptions. Extra fact rows open from deep-store.js.
const PACKS = [SCI2, LANG2, GEN2, C4A, C4B, C4C];
Object.assign(MISC, ...PACKS.map(p => p.MISC_NEW || {}));

export const STRAND_INFO = {
  m: { name: L('Maths', 'गणित'), color: 'm' },
  e: { name: L('English', 'अंग्रेज़ी'), color: 'e' },
  h: { name: L('Hindi', 'हिंदी'), color: 'h' },
  s: { name: L('Science', 'विज्ञान'), color: 's' },
  l: { name: L('Reasoning', 'तर्कशक्ति'), color: 'l' },
  c: { name: L('Coding', 'कोडिंग'), color: 'c' },
  g: { name: L('General knowledge', 'सामान्य ज्ञान'), color: 'g' },
  t: { name: L('Social Science', 'सामाजिक विज्ञान'), color: 't' },
};
// Free, open simulations (PhET, University of Colorado Boulder, CC-BY) to explore after mastering a skill. Online only.
const PHET = 'https://phet.colorado.edu/en/simulations/';
const EXPLORE = {
  'm.frac_like': 'fractions-intro', 'm.frac_eq': 'fraction-matcher', 'm.area': 'area-builder', 'm.perim': 'area-builder',
  'm.tables': 'arithmetic', 'm.int_add': 'number-line-integers', 'm.eq1': 'equality-explorer', 'm.ratio_div': 'ratio-and-proportion',
  's.matter': 'states-of-matter-basics', 's.space': 'gravity-and-orbits', 's.force': 'forces-and-motion-basics', 's.light': 'bending-light',
};
export const SKILLS = [...MATH, ...ENGLISH, ...HINDI, ...HINDI_MORE, ...SCIENCE, ...SCIENCE_MORE, ...LOGIC, ...CODE, ...AI_LIT, ...GK, ...GK_MORE, ...SST, ...INTERACTIVE, ...CLASS3, ...ENGLISH_PLUS, ...PACKS.flatMap(p => p.SKILLS_NEW || [])]
  .map(extendDeep)
  .map(s => { if (EXPLORE[s.id]) s.explore = PHET + EXPLORE[s.id]; return s; }); // set in place: a copy would freeze the lazy size and rows getters
// Lesson rule and common mistake, where a skill has them (see lessons-c4.js).
const ALL_LESSONS = Object.assign({}, LESSONS_C4, LESSONS_C5, ...PACKS.map(p => p.LESSONS_NEW || {}));
for (const sk of SKILLS) if (ALL_LESSONS[sk.id]) Object.assign(sk, ALL_LESSONS[sk.id]);
export const BY_ID = Object.fromEntries(SKILLS.map(s => [s.id, s]));
export { MISC };

// Structural checks: unique ids, known prerequisites, no cycles, prerequisites not in a later class.
export function validateGraph(skills = SKILLS) {
  const ids = new Set(), errs = [];
  for (const s of skills) { if (ids.has(s.id)) errs.push(`duplicate id ${s.id}`); ids.add(s.id); }
  const by = Object.fromEntries(skills.map(s => [s.id, s]));
  for (const s of skills) for (const p of s.pre) {
    if (!by[p]) errs.push(`${s.id}: unknown prerequisite ${p}`);
    else if (by[p].grade > s.grade) errs.push(`${s.id}: prerequisite ${p} is from a later class`);
  }
  const seen = {}, visit = id => { if (seen[id] === 1) return errs.push(`cycle at ${id}`), 0; if (seen[id] === 2) return 0; seen[id] = 1; for (const p of by[id]?.pre || []) visit(p); seen[id] = 2; return 0; };
  skills.forEach(s => visit(s.id));
  return errs;
}
