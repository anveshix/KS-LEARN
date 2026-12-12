// Story Time (कथा-माला): Panchatantra and Hitopadesha fables to listen to, read, and then
// show what was understood (listening check) and say aloud (speaking check). No DOM here.
// Saved per fable: first-finish dates, the best listening score (0..4), whether the speaking
// check was done, and how many brave tries. Answers and anything said aloud are never stored:
// speaking is checked by the child (or a grown-up) ticking a short rubric on the screen.
import { FABLE_INDEX } from '../content/fable-index.js';

export { FABLE_INDEX };
export const FABLE_ID = /^fable\.[a-z0-9_]{1,30}$/;
export const FABLE_SOURCES = ['pt', 'hp'];
export const LISTEN_N = 4, SPEAK_N = 3, PAGES_MIN = 4, PAGES_MAX = 8;
// Stars: hearing or reading a fable the first time, each right answer (doubled in brave mode,
// where the child listens without the words on screen), and the speaking check.
export const STARS = { read: 1, right: 1, braveRight: 2, speak: 2 };

const text = v => !!v && typeof v.en === 'string' && typeof v.hi === 'string' && v.en.trim().length > 0 && v.hi.trim().length > 0 && /[ऀ-ॿ]/.test(v.hi);
const words = s => s.trim().split(/\s+/).length;

export function validateFables(list) {
  const issues = [], seen = new Set(), titles = new Set();
  if (!Array.isArray(list) || !list.length) return ['no fables'];
  for (const [i, f] of list.entries()) {
    const at = (f && f.id) || `fable[${i}]`;
    if (!f || typeof f !== 'object') { issues.push(`${at}: not an object`); continue; }
    if (!FABLE_ID.test(f.id || '')) issues.push(`${at}: bad id`);
    if (seen.has(f.id)) issues.push(`${at}: duplicate id`);
    seen.add(f.id);
    if (!FABLE_SOURCES.includes(f.from)) issues.push(`${at}: from must be pt or hp`);
    if (typeof f.icon !== 'string' || !f.icon || f.icon.length > 8) issues.push(`${at}: icon`);
    if (!Number.isInteger(f.grade) || f.grade < 3 || f.grade > 6) issues.push(`${at}: grade 3..6`);
    for (const k of ['title', 'part', 'hook', 'moral', 'brave']) if (!text(f[k])) issues.push(`${at}: ${k} must be bilingual (Hindi in Devanagari)`);
    if (f.title && titles.has(f.title.en)) issues.push(`${at}: duplicate title`);
    if (f.title) titles.add(f.title.en);
    const pages = f.pages;
    if (!Array.isArray(pages) || pages.length < PAGES_MIN || pages.length > PAGES_MAX) issues.push(`${at}: needs ${PAGES_MIN}..${PAGES_MAX} pages`);
    else pages.forEach((p, j) => {
      if (!text(p)) issues.push(`${at}.page${j}: bilingual`);
      else if (words(p.en) < 18 || words(p.en) > 80) issues.push(`${at}.page${j}: 18..80 English words (has ${words(p.en)})`);
    });
    if (!Array.isArray(f.words) || f.words.length !== 3) issues.push(`${at}: needs 3 story words`);
    else f.words.forEach((w, j) => { if (!w || !text(w.w) || !text(w.m)) issues.push(`${at}.word${j}: w and m bilingual`); });
    if (!Array.isArray(f.listen) || f.listen.length !== LISTEN_N) issues.push(`${at}: needs ${LISTEN_N} listening questions`);
    else {
      const answers = new Set();
      f.listen.forEach((q, j) => {
        const k = `${at}.listen${j}`;
        if (!q || !text(q.q)) { issues.push(`${k}: q bilingual`); return; }
        if (!Array.isArray(q.options) || q.options.length !== 3 || q.options.some(o => !text(o))) issues.push(`${k}: 3 bilingual options`);
        else if (new Set(q.options.map(o => o.en.trim().toLowerCase())).size !== 3) issues.push(`${k}: options must differ`);
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) issues.push(`${k}: answer 0..2`);
        answers.add(q.answer);
        if (!Number.isInteger(q.page) || !Array.isArray(pages) || q.page < 0 || q.page >= pages.length) issues.push(`${k}: page must point at a page`);
      });
      if (answers.size < 2) issues.push(`${at}: right answers all in the same place`);
    }
    if (!Array.isArray(f.speak) || f.speak.length !== SPEAK_N || f.speak.some(s => !text(s))) issues.push(`${at}: needs ${SPEAK_N} bilingual speaking prompts`);
  }
  return issues;
}

const rec = r => (r && typeof r === 'object' && !Array.isArray(r) ? r : null);
const slot = (state, id) => {
  const all = state.fables || (state.fables = {});
  return rec(all[id]) || (all[id] = { read: null, best: 0, spoke: null, brave: 0 });
};
export const fableProgress = (state, id) => {
  const r = state && state.fables && rec(state.fables[id]);
  return { read: (r && r.read) || null, best: (r && r.best) || 0, spoke: (r && r.spoke) || null, brave: (r && r.brave) || 0, listened: !!(r && r.heard) };
};
export const fableDone = (state, id) => { const p = fableProgress(state, id); return !!(p.read && p.listened && p.spoke); };

// Each returns the stars earned now (0 on a repeat), and updates the record.
export function markRead(state, id, day) {
  if (!state || !FABLE_ID.test(id)) return 0;
  const r = slot(state, id);
  if (r.read) return 0;
  r.read = day;
  return STARS.read;
}
// score: right answers on the first try, 0..4. Only an improvement on the best earns stars.
export function markListen(state, id, day, score, brave = false) {
  if (!state || !FABLE_ID.test(id)) return 0;
  const r = slot(state, id), s = Math.max(0, Math.min(LISTEN_N, Math.floor(score) || 0));
  const per = brave ? STARS.braveRight : STARS.right;
  const gain = Math.max(0, s - (r.best || 0)) * per;
  if (s > (r.best || 0)) r.best = s;
  if (!r.heard) r.heard = day;
  return gain;
}
export function markSpoke(state, id, day) {
  if (!state || !FABLE_ID.test(id)) return 0;
  const r = slot(state, id);
  if (r.spoke) return 0;
  r.spoke = day;
  return STARS.speak;
}
// A brave try: listening without the words, or trying a question again after "not yet".
export function noteBrave(state, id) {
  if (!state || !FABLE_ID.test(id)) return 0;
  const r = slot(state, id);
  r.brave = Math.min(1e5, (r.brave || 0) + 1);
  const all = Object.values(state.fables || {}).reduce((a, x) => a + ((rec(x) && x.brave) || 0), 0);
  return all;
}
export const braveTotal = state => Object.values((state && state.fables) || {}).reduce((a, x) => a + ((rec(x) && x.brave) || 0), 0);

// Story of the day: the first fable not yet finished, in index order, from today's offset,
// so a new day brings a new story even if yesterday's was left half-way.
export function storyOfDay(state, day, index = FABLE_INDEX) {
  if (!index.length) return null;
  const n = Number(String(day).replace(/\D/g, '')) || 0;
  const start = n % index.length;
  for (let k = 0; k < index.length; k++) {
    const f = index[(start + k) % index.length];
    if (!fableDone(state, f.id)) return f;
  }
  return index[start];
}

export function fableSummary(state, index = FABLE_INDEX) {
  let read = 0, heard = 0, spoke = 0, done = 0, best = 0;
  for (const f of index) {
    const p = fableProgress(state, f.id);
    if (p.read) read++;
    if (p.listened) { heard++; best += p.best; }
    if (p.spoke) spoke++;
    if (fableDone(state, f.id)) done++;
  }
  return { total: index.length, read, heard, spoke, done, listenPct: heard ? Math.round((best / (heard * LISTEN_N)) * 100) : 0, brave: braveTotal(state) };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// Rebuilds the saved record field by field; unknown ids and fields are dropped.
export function sanitizeFables(raw) {
  const out = {};
  if (!rec(raw)) return out;
  const known = new Set(FABLE_INDEX.map(f => f.id));
  for (const id of Object.keys(raw).slice(0, 80)) {
    if (!FABLE_ID.test(id) || !known.has(id)) continue;
    const v = rec(raw[id]); if (!v) continue;
    const r = { read: null, best: 0, spoke: null, brave: 0 };
    if (typeof v.read === 'string' && DATE.test(v.read)) r.read = v.read;
    if (typeof v.spoke === 'string' && DATE.test(v.spoke)) r.spoke = v.spoke;
    if (typeof v.heard === 'string' && DATE.test(v.heard)) r.heard = v.heard;
    r.best = Number.isInteger(v.best) ? Math.max(0, Math.min(LISTEN_N, v.best)) : 0;
    r.brave = Number.isInteger(v.brave) ? Math.max(0, Math.min(1e5, v.brave)) : 0;
    out[id] = r;
  }
  return out;
}
