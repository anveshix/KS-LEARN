// Encyclopedia explorer quiz: four questions a category, each answerable from one card.
// No DOM. Kept: the best first-try score per category and the day it was last finished.
export const QUIZ_N = 4;
export const QUIZ_TOPICS = 15;   // categories with a quiz; a test checks it against the content
export const QUIZ_STARS = 1;    // each first-try right answer beyond the earlier best
export const CLEAR_BONUS = 3;   // all four right on the first try, the first time
const CAT = /^[a-z]{2}$/, DATE = /^\d{4}-\d{2}-\d{2}$/;
const rec = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

export const quizFor = (items, cat) => items.filter(q => q.cat === cat);
export const quizCats = items => [...new Set(items.map(q => q.cat))];

export function validateQuiz(items, entries) {
  const issues = [], titles = new Set(entries.map(e => `${e.cat}|${e.title.en}`));
  const bi = v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && v[0] && /[ऀ-ॿ]/.test(v[1] || '');
  // An option can be the same in both languages (a number, a year, an English word being taught).
  const pair = v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && v[0] && typeof v[1] === 'string' && v[1];
  for (const [i, q] of items.entries()) {
    const at = `${q.cat}#${i}`;
    if (!titles.has(`${q.cat}|${q.title}`)) issues.push(`${at}: no card "${q.title}"`);
    if (!bi(q.q) || !bi(q.why)) issues.push(`${at}: question and why must be bilingual`);
    if (!Array.isArray(q.options) || q.options.length !== 3 || !q.options.every(pair)) issues.push(`${at}: needs 3 bilingual options`);
    else if (new Set(q.options.map(o => o[0])).size !== 3) issues.push(`${at}: options repeat`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) issues.push(`${at}: bad answer`);
  }
  for (const c of quizCats(items)) if (quizFor(items, c).length !== QUIZ_N) issues.push(`${c}: needs ${QUIZ_N}`);
  return issues;
}

export function markQuiz(state, cat, first, day) {
  if (!state || !CAT.test(cat || '') || !DATE.test(day || '')) return 0;
  const n = Math.max(0, Math.min(QUIZ_N, Math.floor(Number(first) || 0)));
  const enc = rec(state.enc) || (state.enc = { pend: {}, seen: {} });
  const all = rec(enc.quiz) || (enc.quiz = {});
  const r = rec(all[cat]) || (all[cat] = { best: 0, day });
  const old = r.best || 0;
  r.day = day;
  if (n <= old) return 0;
  r.best = n;
  return (n - old) * QUIZ_STARS + (n === QUIZ_N ? CLEAR_BONUS : 0);
}
export const quizBest = (state, cat) => ((rec(state && state.enc) || {}).quiz || {})[cat]?.best ?? -1;

export function sanitizeQuiz(raw) {
  const out = {};
  if (!rec(raw)) return out;
  for (const c of Object.keys(raw).slice(0, 40)) {
    const v = rec(raw[c]);
    if (!CAT.test(c) || !v || !DATE.test(v.day || '')) continue;
    const b = Math.floor(Number(v.best));
    out[c] = { best: b >= 0 && b <= QUIZ_N ? b : 0, day: v.day };
  }
  return out;
}

export function quizSummary(state) {
  const q = (rec(state && state.enc) || {}).quiz || {};
  const v = Object.values(q).filter(r => r && DATE.test(r.day || ''));
  return { total: QUIZ_TOPICS, done: Math.min(QUIZ_TOPICS, v.length), perfect: v.filter(r => r.best === QUIZ_N).length };
}
