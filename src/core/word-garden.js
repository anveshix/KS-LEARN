// Word Garden: a themed offline dictionary, graded readings with three checks each, a word
// challenge and a word of the day. No DOM. Only first dates and best scores are kept: never
// what the child typed. Stars come once for each new step forward, so they cannot be farmed.
import { WORDS, READINGS } from '../content/word-garden.js';

// Size of the whole garden (built-in plus packed); a test checks it against the content.
export const GARDEN_SIZE = { words: 148, readings: 21 };
export const WG_ID = /^[a-z]{1,16}$/;
export const LEVELS = [1, 2, 3];
export const READ_STARS = 1;     // each check right on the first try (x2 at level 3)
export const FULL_BONUS = 2;     // all three right on the first try, the first time
export const WORD_STARS = 1;     // a word answered right in the challenge, the first time (2 at level 3)
export const WOD_STARS = 2;      // the word of the day used in your own sentence, once a day
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const rec = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

// Row from word-garden-more.js: [id, pos, theme, level, meaning, hindi, near, opposite, example, exampleHi]
export const toWords = rows => rows.map(([id, pos, theme, level, meaning, hindi, near, opposite, example, exampleHi]) =>
  ({ id, pos, theme, level, meaning, hindi, near, opposite, example, exampleHi }));

// The whole garden: the small built-in set plus the packed part (themes, word rows, readings).
export function buildGarden(more) {
  const m = rec(more) || {};
  return {
    themes: rec(m.themes) || {},
    words: [...WORDS, ...toWords(Array.isArray(m.words) ? m.words : [])],
    readings: [...READINGS, ...(Array.isArray(m.readings) ? m.readings : [])],
  };
}

// Search is strictly local; only matching the curated single-sense entries is promised.
export function searchWords(query, words = WORDS) {
  const q = String(query || '').trim().toLocaleLowerCase().slice(0, 80);
  if (!q) return words.slice();
  return words.filter(w => [w.id, w.meaning, w.hindi, w.example, w.exampleHi, ...w.near, ...w.opposite]
    .some(x => x.toLocaleLowerCase().includes(q)));
}
export function filterWords(words, { query = '', theme = '', level = 0 } = {}) {
  return searchWords(query, words).filter(w => (!theme || w.theme === theme) && (!level || w.level === level));
}

// Existing independent English evidence is used only as a gentle suggestion. It is not a diagnosis.
export function suggestedActivity(states = {}) {
  const reading = states['e.read'], vocabulary = [states['e.vocab'], states['e.syn'], states['e.ant']]
    .filter(s => s && s.n > 0 && Number.isFinite(s.p));
  const readingHasEvidence = reading && reading.n > 0 && Number.isFinite(reading.p);
  if (!readingHasEvidence && !vocabulary.length) return 'start';
  if (readingHasEvidence && (!vocabulary.length || reading.p <= Math.min(...vocabulary.map(s => s.p)))) return 'reading';
  return 'words';
}
export function readingFor(id, readings = READINGS) { return readings.find(r => r.id === id) || readings[0]; }

const dayNum = day => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day));
  return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : 0;
};
// One stretch word a day (level 2 or 3), stepping through the list so it changes every day.
export function wordOfDay(words, day) {
  const pool = words.filter(w => w.level >= 2);
  const list = pool.length ? pool : words;
  return list[((dayNum(day) * 7) % list.length + list.length) % list.length];
}

// Word challenge: n words of one theme (or all), each with its meaning and two meanings from
// the same theme as the wrong choices. Unknown words first, so the challenge keeps moving on.
export function challenge(words, { theme = '', known = {}, n = 5, rand = Math.random } = {}) {
  const pool = words.filter(w => !theme || w.theme === theme);
  if (pool.length < 3) return [];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = shuffle(pool.filter(w => !known[w.id])), seen = shuffle(pool.filter(w => known[w.id]));
  return [...fresh, ...seen].slice(0, n).map(w => {
    const others = shuffle(pool.filter(o => o.id !== w.id && o.meaning !== w.meaning)).slice(0, 2);
    const options = shuffle([w, ...others]).map(o => ({ en: o.meaning, hi: o.hindi }));
    return { word: w, options, answer: options.findIndex(o => o.en === w.meaning) };
  });
}

export const wgState = state => {
  const g = rec(state.wg) || (state.wg = {});
  if (!rec(g.read)) g.read = {};
  if (!rec(g.known)) g.known = {};
  if (typeof g.wod !== 'string') g.wod = '';
  return g;
};

// firstRight: how many of the three checks were right on the first try (0..3).
// Stars only for beating the earlier best, doubled at level 3, plus a bonus the first time all three are right.
export function markReading(state, reading, firstRight, day) {
  if (!state || !reading || !WG_ID.test(reading.id || '') || !DATE.test(day || '')) return 0;
  const n = Math.max(0, Math.min(3, Math.floor(Number(firstRight) || 0)));
  const g = wgState(state), r = rec(g.read[reading.id]) || (g.read[reading.id] = { best: 0, day });
  const old = r.best || 0, mult = reading.level === 3 ? 2 : 1;
  r.day = day;
  if (n <= old) return 0;
  r.best = n;
  return (n - old) * READ_STARS * mult + (n === 3 ? FULL_BONUS : 0);
}

export function markKnown(state, word, day) {
  if (!state || !word || !WG_ID.test(word.id || '') || !DATE.test(day || '')) return 0;
  const g = wgState(state);
  if (g.known[word.id]) return 0;
  g.known[word.id] = day;
  return word.level === 3 ? 2 * WORD_STARS : WORD_STARS;
}

// The child's own sentence must use the word (any ending: discover, discovered) and have at least
// four words. It is checked here and then dropped: the sentence itself is never stored.
export function checkOwnSentence(word, text) {
  const s = String(text || '').trim().slice(0, 200);
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length < 4) return 'short';
  const stem = word.id.length > 4 ? word.id.replace(/e$/, '') : word.id;
  if (!words.some(x => x.toLowerCase().replace(/[^a-z]/g, '').startsWith(stem))) return 'missing';
  return 'ok';
}
export function markWod(state, day) {
  if (!state || !DATE.test(day || '')) return 0;
  const g = wgState(state);
  if (g.wod === day) return 0;
  g.wod = day;
  return WOD_STARS;
}

export function wgSummary(state, garden) {
  const g = rec(state && state.wg) || {}, read = rec(g.read) || {}, known = rec(g.known) || {};
  const rs = garden ? garden.readings : READINGS;
  return {
    words: garden ? garden.words.length : WORDS.length, known: Object.keys(known).length,
    readings: rs.length, read: Object.keys(read).length, perfect: Object.values(read).filter(r => r && r.best === 3).length,
  };
}
export const readToday = (state, day) => Object.values((rec(state && state.wg) || {}).read || {}).filter(r => r && r.day === day).length;
export const knownToday = (state, day) => Object.values((rec(state && state.wg) || {}).known || {}).filter(d => d === day).length;

export function sanitizeWordGarden(raw) {
  const out = { read: {}, known: {}, wod: '' };
  const r = rec(raw);
  if (!r) return out;
  for (const id of Object.keys(rec(r.read) || {}).slice(0, 80)) {
    const v = rec(r.read[id]);
    if (!WG_ID.test(id) || !v || !DATE.test(v.day || '')) continue;
    const best = Math.floor(Number(v.best));
    out.read[id] = { best: best >= 0 && best <= 3 ? best : 0, day: v.day };
  }
  for (const id of Object.keys(rec(r.known) || {}).slice(0, 400)) if (WG_ID.test(id) && DATE.test(r.known[id] || '')) out.known[id] = r.known[id];
  if (DATE.test(r.wod || '')) out.wod = r.wod;
  return out;
}
