// Talk Time (English Coach): listen, say it your way, then the brave voice. No DOM.
// Nothing said aloud is recorded (there is no microphone). The child ticks a short self-check
// on screen; only the first date each card was said, and said bravely, is kept. Stars once.
import { TALK_CARDS, TALK_LEVELS } from '../content/talk-cards.js';
export { TALK_CARDS, TALK_LEVELS };

export const TALK_ID = /^[a-z]{1,12}$/;
export const SAID_STARS = 1;     // said it in your own words, first time
export const BRAVE_STARS = 2;    // the harder brave version, first time
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KNOWN = new Set(TALK_CARDS.map(c => c.id));
const rec = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

export const talkById = id => TALK_CARDS.find(c => c.id === id) || null;

export function validateTalk(cards = TALK_CARDS) {
  const issues = [], seen = new Set(), levels = new Set(TALK_LEVELS.map(l => l.id));
  const bi = v => v && typeof v.en === 'string' && v.en && typeof v.hi === 'string' && v.hi;
  for (const c of cards) {
    const at = (c && c.id) || '?';
    if (!TALK_ID.test(c.id || '')) issues.push(`${at}: bad id`);
    if (seen.has(c.id)) issues.push(`${at}: duplicate`);
    seen.add(c.id);
    if (!levels.has(c.level)) issues.push(`${at}: unknown level`);
    if (!bi(c.title) || !bi(c.task) || !bi(c.brave)) issues.push(`${at}: title, task and brave must be bilingual`);
    if (typeof c.model !== 'string' || c.model.length < 20 || /[ऀ-ॿ]/.test(c.model)) issues.push(`${at}: model must be English`);
    if (!Array.isArray(c.starters) || c.starters.length < 3 || c.starters.length > 5) issues.push(`${at}: needs 3..5 starters`);
  }
  return issues;
}

export function talkProgress(state, id) {
  const r = state && state.talk && rec(state.talk[id]);
  return { said: (r && r.said) || null, brave: (r && r.brave) || null };
}

// kind is 'said' or 'brave'. Returns the stars earned now (0 after the first time).
export function markTalk(state, id, kind, day) {
  if (!state || !KNOWN.has(id) || !DATE.test(day || '') || (kind !== 'said' && kind !== 'brave')) return 0;
  const all = rec(state.talk) || (state.talk = {});
  const r = rec(all[id]) || (all[id] = {});
  if (r[kind]) return 0;
  r[kind] = day;
  if (kind === 'brave' && !r.said) r.said = day;   // a brave try counts as saying it too
  return kind === 'brave' ? BRAVE_STARS : SAID_STARS;
}

export function talkSummary(state) {
  let said = 0, brave = 0;
  for (const c of TALK_CARDS) { const p = talkProgress(state, c.id); if (p.said) said++; if (p.brave) brave++; }
  return { total: TALK_CARDS.length, said, brave };
}

export function sanitizeTalk(raw) {
  const out = {};
  if (!rec(raw)) return out;
  for (const id of Object.keys(raw).slice(0, 60)) {
    if (!TALK_ID.test(id) || !KNOWN.has(id)) continue;
    const v = rec(raw[id]); if (!v) continue;
    const r = {};
    if (typeof v.said === 'string' && DATE.test(v.said)) r.said = v.said;
    if (typeof v.brave === 'string' && DATE.test(v.brave)) r.brave = v.brave;
    if (r.brave && !r.said) r.said = r.brave;
    if (r.said) out[id] = r;
  }
  return out;
}
