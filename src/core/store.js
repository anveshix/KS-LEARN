// Persistence: one JSON document in the browser's storage, with export/import so
// progress can move between phone and laptop or be backed up.
// Everything read from storage or from a backup file is untrusted: sanitize() rebuilds
// the state field by field, so a damaged or hand-edited file cannot crash the app,
// smuggle unexpected keys or make it loop over absurd sizes.
import { BADGE_IDS, LEVELS, freshRw } from './rewards.js';
import { sanitizeConsent } from './consent.js';
import { sanitizeAccount } from './account.js';
import { MISSION_IDS, cleanProgram, GALLERY_MAX } from './blocks.js';
import { freshEco, AVATAR_IDS, FAMILY_MAX, CLAIMS_MAX } from './economy.js';
import { LAB_ID, labById } from './labs.js';
import { freshWellbeing, dayKey, LIMIT_CHOICES, KOSHA_IDS, MAX_ACTIVE_MS, DEFAULT_LIMIT_MIN } from './wellbeing.js';
import { QUEST_IDS, freshQuests } from './quests.js';
import { STORY_ID, storyById } from './stories.js';
import { sanitizeFables } from './fables.js';
import { freshLife, sanitizeLife } from './life.js';
import { sanitizeTalk } from './talk.js';
import { sanitizeWordGarden } from './word-garden.js';
import { sanitizeNotes, freshNotes } from './notes.js';
import { sanitizeQuiz } from './enc-quiz.js';
import { freshOlympiad, sanitizeOlympiad } from './olympiad-orchestrator.js';
export const STORE_KEY = 'kslearn.v3';
export const LEGACY_KEY = 'kslearn.v2';       // read once, then migrated; never written again
export const VERSION = 3;
export const LEGACY_VERSION = 2;
export const MAX_IMPORT_BYTES = 3 * 1024 * 1024;
export const BACKUP_KEYS = ['kslearn.bak1', 'kslearn.bak2'];
// Never lose a child's records. Besides the two daily snapshots there is one copy kept before every
// app update and one per month, the newest KEEP_MONTHS of them (8 months, so a gap of six months
// always finds the records). Only a guardian's typed ERASE removes them (wipeCopies).
export const PRE_KEY = 'kslearn.pre', VER_KEY = 'kslearn.ver', KEEP_PREFIX = 'kslearn.keep.', KEEP_INDEX = 'kslearn.keep.idx';
export const KEEP_MONTHS = 8, MAX_COPY_CHARS = 700000;
const DAMAGED_KEYS = [STORE_KEY + '.damaged', STORE_KEY + '.damaged2', STORE_KEY + '.damaged3'];
const hasProfile = text => { try { const o = JSON.parse(text); return !!(o && typeof o === 'object' && o.profile); } catch { return false; } };
const LIMITS = { log: 6000, days: 4000, asks: 60, packs: 20, skills: 3000 };

export const freshState = () => ({ v: VERSION, profile: null, consent: null, account: null, skills: {}, log: [], days: {}, stars: 0, rw: freshRw(0), eco: freshEco(), code: { done: {}, gallery: [], best: {}, quiet: false }, enc: { pend: {}, seen: {} }, asks: [], packs: [], labs: {}, wellbeing: freshWellbeing(dayKey()), quests: freshQuests(dayKey()), stories: {}, fables: {}, talk: {}, wg: { read: {}, known: {}, wod: '' }, notes: freshNotes(), life: freshLife(), olympiad: freshOlympiad(), lock: { f: 0, until: 0 } });

const DATE = /^\d{4}-\d{2}-\d{2}$/, SKILL_ID = /^[a-z]\.[a-z0-9_]{1,40}$/, WORD = /^[a-z0-9_]{1,40}$/;
const STRANDS = ['m', 'e', 'h', 's', 'l', 'c', 'g', 't'], LANGS = ['bi', 'hi', 'en'];
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi, d) => (Number.isFinite(+v) && typeof v !== 'boolean' ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);
const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const date = v => (typeof v === 'string' && DATE.test(v) ? v : null);
// Printable text only: no control characters, bounded length.
const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').trim().slice(0, max) : '');

function pinRecord(p) {
  if (obj(p) && p.v === 2 && /^[0-9a-f]{32}$/.test(p.s) && /^[0-9a-f]{64}$/.test(p.h)) return { v: 2, s: p.s, n: int(p.n, 1, 20000, 4000), h: p.h };
  if (typeof p === 'string' && (/^[0-9a-f]{64}$/.test(p) || /^p:\d{4,8}$/.test(p))) return p; // formats before 2.1, upgraded on next unlock
  return null;
}
function profile(p, repair) {
  if (!obj(p)) return null;
  // A profile that exists is never dropped for a bad name or PIN record: dropping it made the app
  // offer "create a learner" and the form replaced every saved answer. The name falls back and a PIN
  // nobody can match is set, so the guardian resets it in the parent area and all progress stays.
  // Strict for imported files; repaired only for this device's own saved document.
  let name = str(p.name, 20), pin = pinRecord(p.pin);
  if (repair) { name = name || 'Learner'; pin = pin || { v: 2, s: '0'.repeat(32), n: 4000, h: '0'.repeat(64) }; }
  if (!name || !pin) return null;
  return {
    name, pin, cls: int(p.cls, 1, 12, 4), ay0: int(p.ay0, 2020, 2100, new Date().getFullYear()),
    lang: LANGS.includes(p.lang) ? p.lang : 'bi', dailyQ: int(p.dailyQ, 6, 60, 18),
    off: Array.isArray(p.off) ? STRANDS.filter(s => p.off.includes(s)).slice(0, STRANDS.length - 1) : [],
    autoRead: p.autoRead === true, created: date(p.created),
  };
}
function skillState(s) {
  if (!obj(s)) return null;
  const n = int(s.n, 0, 1e6, 0), msc = {};
  if (obj(s.msc)) for (const k of Object.keys(s.msc).slice(0, 60)) if (WORD.test(k)) msc[k] = int(s.msc[k], 0, 1e6, 0);
  const out = {
    p: num(s.p, 0.01, 0.995, 0.2), n, c: int(s.c, 0, n, 0), run: int(s.run, 0, 1e6, 0), bad: int(s.bad, 0, 1e6, 0),
    m: s.m === true, due: date(s.due), st: int(s.st, 0, 5, 0), fast: s.fast === true, help: s.help === true, seen: s.seen === true,
    msc, ms: int(s.ms, 0, 180000, 0), last: date(s.last), cand: date(s.cand),
    scn: int(s.scn, 0, 1e6, 0), scl: int(s.scl, 0, 4, 0), bp: null,
    hn: int(s.hn, 0, 1e6, 0), he: int(s.he, 0, 1e6, 0), ln: int(s.ln, 0, 1e6, 0), lc: int(s.lc, 0, 1e6, 0),
  };
  if (obj(s.bp) && Number.isFinite(s.bp.l) && Number.isFinite(s.bp.s)) {
    out.bp = { l: num(s.bp.l, 0.03, 0.3, 0.12), s: num(s.bp.s, 0.01, 0.4, 0.1) };
  }
  if (date(s.mst)) out.mst = s.mst;
  if (date(s.relearn)) out.relearn = s.relearn;
  if (Array.isArray(s.recent)) out.recent = s.recent.slice(-8).map(k => str(String(k), 60));
  if (out.m && !out.due) out.due = out.last || null;
  return out;
}

function sanitizeEco(r, stars) {
  const e = freshEco();
  if (!obj(r)) { e.seen = 0; return e; }
  e.seen = int(r.seen, 0, stars, 0); e.coins = int(r.coins, 0, 1e7, 0);
  if (obj(r.paid)) for (const k of Object.keys(r.paid).slice(0, 20)) if (/^l\d{1,2}$/.test(k)) e.paid[k] = 1;
  if (obj(r.owned)) for (const k of AVATAR_IDS) if (r.owned[k]) e.owned[k] = 1;
  e.avatar = e.owned[r.avatar] ? r.avatar : '';
  if (Array.isArray(r.family)) for (const f of r.family.slice(0, FAMILY_MAX)) if (obj(f) && WORD.test(String(f.id).replace(/[^a-z0-9_]/g, '')) && str(f.name, 60) && int(f.cost, 0, 5000, 0) >= 5) e.family.push({ id: str(String(f.id), 20), name: str(f.name, 60), cost: int(f.cost, 5, 5000, 5) });
  if (Array.isArray(r.claims)) for (const c of r.claims.slice(-CLAIMS_MAX)) if (obj(c) && date(c.d) && str(c.name, 60)) e.claims.push({ id: str(String(c.id), 20), name: str(c.name, 60), cost: int(c.cost, 0, 5000, 0), d: c.d, done: c.done === true, given: c.given === true });
  if (obj(r.certs)) for (const k of Object.keys(r.certs).slice(0, 60)) if (/^(lvl\d{1,2}|sub_[a-z]_\d{1,2})$/.test(k) && obj(r.certs[k]) && date(r.certs[k].d)) e.certs[k] = { d: r.certs[k].d };
  return e;
}

// -> clean state, or null when the document is not a KS-LEARN state at all.
export function sanitize(raw, repair = false) {
  // v2 documents are migrated in place: the only change is the two new per-skill dates,
  // which sanitize() rebuilds from scratch anyway.
  if (!obj(raw) || (raw.v !== VERSION && raw.v !== LEGACY_VERSION) || !obj(raw.skills)) return null;
  const st = freshState();
  st.profile = profile(raw.profile, repair);
  // A consent record is kept even when its digest no longer matches: the app must be able
  // to say "this record is damaged" and ask again, instead of silently dropping it.
  st.consent = sanitizeConsent(raw.consent);
  // The guardian credential is stored as KDF output only; anything else is dropped.
  st.account = sanitizeAccount(raw.account);
  for (const id of Object.keys(raw.skills).slice(0, LIMITS.skills)) { if (!SKILL_ID.test(id)) continue; const s = skillState(raw.skills[id]); if (s) st.skills[id] = s; }
  if (Array.isArray(raw.log)) for (const r of raw.log.slice(-LIMITS.log)) {
    if (!obj(r) || !date(r.d) || !SKILL_ID.test(r.s)) continue;
    const row = { d: r.d, s: r.s, ok: r.ok ? 1 : 0, ms: int(r.ms, 0, 180000, 0) };
    if (typeof r.m === 'string' && WORD.test(r.m)) row.m = r.m;
    if (Array.isArray(r.tags)) {
      const tags = [...new Set(r.tags.slice(0, 8).filter(t => typeof t === 'string' && WORD.test(t)))];
      if (tags.length) row.tags = tags;
    }
    if (r.a === 1) { row.a = 1; row.w = num(r.w, 0.05, 1, 0.5); row.lv = int(r.lv, 1, 4, 1); }
    else { row.w = 1; row.lv = 0; }
    if (Number.isFinite(r.p0)) row.p0 = num(r.p0, 0.001, 0.999, 0.2);
    st.log.push(row);
  }
  if (obj(raw.days)) for (const d of Object.keys(raw.days).filter(k => DATE.test(k)).sort().slice(-LIMITS.days)) {
    const v = raw.days[d]; if (!obj(v)) continue;
    const q = int(v.q, 0, 1e5, 0);
    st.days[d] = { q, c: int(v.c, 0, q, 0), ms: int(v.ms, 0, 864e5, 0), mq: int(v.mq, 0, q, v.done === true ? q : 0), done: v.done === true };
    if (int(v.h, 0, 1e5, 0)) st.days[d].h = int(v.h, 0, 1e5, 0);
  }
  st.stars = int(raw.stars, 0, 1e9, 0);
  st.eco = sanitizeEco(raw.eco, st.stars);
  if (obj(raw.code) && Array.isArray(raw.code.gallery)) for (const a of raw.code.gallery.slice(0, GALLERY_MAX)) {
    if (!obj(a) || !date(a.d) || !str(a.n, 30)) continue;
    const p = cleanProgram(a.p); if (p.length) st.code.gallery.push({ d: a.d, n: str(a.n, 30), p });
  }
  // Think questions: opened-but-unrevealed (come back tomorrow) and revealed. Ids only, with dates.
  if (obj(raw.enc)) for (const k of ['pend', 'seen']) if (obj(raw.enc[k])) for (const id of Object.keys(raw.enc[k]).slice(0, 200)) {
    if (/^[a-z]{2}\d{1,3}$/.test(id) && date(raw.enc[k][id])) st.enc[k][id] = raw.enc[k][id];
  }
  // Explorer quiz: best first-try score per encyclopedia category and the day it was finished.
  if (obj(raw.enc) && obj(raw.enc.quiz)) st.enc.quiz = sanitizeQuiz(raw.enc.quiz);
  if (obj(raw.code) && obj(raw.code.done)) for (const id of MISSION_IDS) { const d = date(raw.code.done[id]); if (d) st.code.done[id] = d; }
  if (obj(raw.code) && obj(raw.code.best)) for (const id of MISSION_IDS) { const r = int(raw.code.best[id], 0, 3, 0); if (r) st.code.best[id] = r; }
  if (obj(raw.code)) st.code.quiet = raw.code.quiet === true;
  // Rewards: older saves have none; their level counts as already celebrated.
  st.rw = freshRw(st.stars);
  if (obj(raw.rw)) {
    if (obj(raw.rw.badges)) for (const id of BADGE_IDS) { const d = date(raw.rw.badges[id]); if (d) st.rw.badges[id] = d; }
    st.rw.lvl = int(raw.rw.lvl, 0, LEVELS.length - 1, st.rw.lvl);
    st.rw.bonusDay = date(raw.rw.bonusDay); st.rw.startDay = date(raw.rw.startDay); st.rw.gold = int(raw.rw.gold, 0, 1e6, 0); st.rw.rec = int(raw.rw.rec, 0, 1e6, 0);
    st.rw.hard = int(raw.rw.hard, 0, 1e6, 0); st.rw.brave = int(raw.rw.brave, 0, 1e6, 0); st.rw.passes = int(raw.rw.passes, 0, 1e4, 0); st.rw.passWeek = date(raw.rw.passWeek);
  }
  if (Array.isArray(raw.asks)) for (const a of raw.asks.slice(-LIMITS.asks)) if (obj(a) && date(a.d) && SKILL_ID.test(a.s)) st.asks.push({ d: a.d, s: a.s, q: str(a.q, 400), done: a.done === true });
  // Packs are only shape-checked here; the app re-validates each one against the skill graph before use.
  if (Array.isArray(raw.packs)) st.packs = raw.packs.filter(p => obj(p) && typeof p.id === 'string' && Array.isArray(p.skills)).slice(0, LIMITS.packs);
  // Curiosity Labs progress: which models were opened and finished, and how many tries.
  if (obj(raw.labs)) for (const id of Object.keys(raw.labs).slice(0, 40)) {
    if (!LAB_ID.test(id) || !labById(id)) continue;
    const v = raw.labs[id]; if (!obj(v)) continue;
    const rec = { tries: int(v.tries, 0, 999, 0) };
    const seen = date(v.seen), done = date(v.done);
    if (seen) rec.seen = seen;
    if (done) rec.done = done;
    st.labs[id] = rec;
  }
  // Wellbeing is a clock and a count, not a diary: no activity names, no timestamps of what
  // was done, only seconds of active use today and how many breaks were taken.
  if (obj(raw.wellbeing)) {
    const w = raw.wellbeing, layers = {};
    for (const id of KOSHA_IDS) layers[id] = int(w.layers && w.layers[id], 0, 1e6, 0);
    st.wellbeing = {
      day: date(w.day), activeMs: int(w.activeMs, 0, MAX_ACTIVE_MS, 0),
      limitMin: LIMIT_CHOICES.includes(w.limitMin) ? w.limitMin : DEFAULT_LIMIT_MIN,
      breaks: int(w.breaks, 0, 1e6, 0), breaksToday: int(w.breaksToday, 0, 1e4, 0),
      lastBreak: date(w.lastBreak), lastTick: 0, layers,
      remind: w.remind !== false, snoozeAt: int(w.snoozeAt, 0, MAX_ACTIVE_MS, 0), asks: int(w.asks, 0, 99, 0),
    };
  }
  // One chosen quest a day; the total survives so badges can see real effort over time.
  if (obj(raw.quests)) {
    const q = raw.quests, id = QUEST_IDS.includes(q.id) ? q.id : null;
    st.quests = { day: date(q.day), id, done: !!id && q.done === true, total: int(q.total, 0, 1e6, 0) };
  }
  // Moral stories: completion and reflection counts only. The choices are never stored.
  if (obj(raw.stories)) for (const id of Object.keys(raw.stories).slice(0, 40)) {
    if (!STORY_ID.test(id) || !storyById(id)) continue;
    const v = raw.stories[id]; if (!obj(v)) continue;
    const rec = { reflections: int(v.reflections, 0, 1e5, 0) };
    const seen = date(v.seen), done = date(v.done);
    if (seen) rec.seen = seen;
    if (done) rec.done = done;
    st.stories[id] = rec;
  }
  // Story Time: first-finish dates, best listening score and brave-try counts. Answers are never stored.
  st.fables = sanitizeFables(raw.fables);
  // Life skills: first-finish dates per stop and way only. Choices and sentences are never stored.
  st.life = sanitizeLife(raw.life);
  // Talk Time: first dates a card was said, and said bravely. Nothing spoken is stored.
  st.talk = sanitizeTalk(raw.talk);
  // Word Garden: best reading scores, first dates words were known, the last word-of-the-day day.
  st.wg = sanitizeWordGarden(raw.wg);
  st.notes = sanitizeNotes(raw.notes);
  st.olympiad = sanitizeOlympiad(raw.olympiad);
  if (obj(raw.lock)) st.lock = { f: int(raw.lock.f, 0, 1000, 0), until: int(raw.lock.until, 0, 8.64e15, 0) };
  return st;
}

// Every readable copy of the records, newest source first: [{ key, state, label }].
export function copies(storage) {
  const read = k => { try { return storage.getItem(k); } catch { return null; } };
  const keys = [...VAULT_KEYS, ...BACKUP_KEYS, PRE_KEY];
  let idx = [];
  try { idx = JSON.parse(read(KEEP_INDEX) || '[]'); } catch { /* none */ }
  for (const m of [...idx].sort().reverse()) keys.push(KEEP_PREFIX + m);
  keys.push(...DAMAGED_KEYS, STORE_KEY + '.undo', LEGACY_KEY);
  const out = [];
  for (const key of keys) {
    const text = read(key);
    if (text == null) continue;
    let st = null;
    try { st = sanitize(JSON.parse(text), true); } catch { /* not JSON */ }
    if (st && st.profile) out.push({ key, state: st });
  }
  return out;
}
// The vault: the fullest copy of every child ever seen on this device (by name + the day the profile was made).
// Rolling copies move on with each day; a vault slot is only replaced by a fuller copy of the same child, so a
// second profile, a reset or a bad update can never push an earlier child's records out.
export const VAULT_KEYS = Array.from({ length: 8 }, (_, i) => 'kslearn.vault' + (i + 1));
const weight = o => (o.stars || 0) + Object.values(o.skills || {}).reduce((a, x) => a + ((x && x.n) || 0), 0);
function keepSafe(storage, text) {
  try {
    if (text == null || text.length > MAX_COPY_CHARS) return;
    const o = JSON.parse(text);
    if (!o || !o.profile) return;
    const id = p => `${p.name}|${p.created}`;
    let free = null;
    for (const key of VAULT_KEYS) {
      const have = storage.getItem(key);
      if (have == null) { free = free || key; continue; }
      const h = JSON.parse(have);
      if (id(h.profile) === id(o.profile)) { if (weight(o) >= weight(h)) storage.setItem(key, text); return; }
    }
    if (free) storage.setItem(free, text);
  } catch { /* best effort */ }
}
// Put every copy that still exists into the vault before anything else can move it.
export function sweep(storage) {
  for (const key of [STORE_KEY, LEGACY_KEY, ...BACKUP_KEYS, PRE_KEY, STORE_KEY + '.undo']) {
    try { keepSafe(storage, storage.getItem(key)); } catch { /* unreadable */ }
  }
}
// Everything this app holds on the device, byte for byte, for a file the guardian can keep.
export function dumpAll(storage) {
  let idx = [];
  try { idx = JSON.parse(storage.getItem(KEEP_INDEX) || '[]'); } catch { idx = []; }
  const out = {};
  for (const k of [STORE_KEY, LEGACY_KEY, ...BACKUP_KEYS, PRE_KEY, ...idx.map(m => KEEP_PREFIX + m), ...VAULT_KEYS, ...DAMAGED_KEYS, STORE_KEY + '.undo']) {
    try { const v = storage.getItem(k); if (v != null) out[k] = v; } catch { /* unreadable */ }
  }
  return JSON.stringify({ app: 'ks-learn', kind: 'device-dump', keys: out });
}
// -> { state, recovered } recovered=true means unreadable or missing data was found and an earlier copy was used,
// or none could be (the bytes are set aside and never silently overwritten).
export function load(storage) {
  sweep(storage);
  const read = k => { try { return storage.getItem(k); } catch { return null; } };
  let text = read(STORE_KEY), migrated = false;
  if (text == null) {
    // One-time upgrade from the v2 key. Nothing is deleted: the old copy stays as a fallback.
    const legacy = read(LEGACY_KEY);
    if (legacy != null) { text = legacy; migrated = true; }
  }
  if (text == null) {
    // Nothing under the main key. If an earlier copy exists, the records were lost by something else
    // (a cleared key, a failed write): bring the newest one back instead of starting empty.
    const alt = copies(storage).find(c => c.key !== STORE_KEY + '.damaged' && !c.key.startsWith(STORE_KEY + '.damaged'));
    if (alt) return { state: alt.state, recovered: true, migrated: false, source: alt.key };
    return { state: freshState(), recovered: false, migrated: false, source: null };
  }
  let st = null;
  try { st = sanitize(JSON.parse(text), true); } catch { /* not JSON */ }
  if (st) return { state: st, recovered: false, migrated, source: migrated ? LEGACY_KEY : STORE_KEY };
  // The main document is unreadable. Set it aside in a key that is never overwritten, then try the copies.
  const slot = DAMAGED_KEYS.find(k => read(k) == null) || DAMAGED_KEYS[2];
  try { storage.setItem(slot, text.slice(0, MAX_IMPORT_BYTES)); } catch { /* best effort */ }
  const alt = copies(storage).find(c => !c.key.startsWith(STORE_KEY + '.damaged'));
  if (alt) return { state: alt.state, recovered: true, migrated: false, source: alt.key };
  return { state: freshState(), recovered: true, migrated: false, source: null };
}
// The heartbeat clock is a live-session detail. It is deliberately written as zero, so no
// sub-day timestamp is ever stored or exported — only the day-level counters are.
const withoutClock = state => (state && state.wellbeing ? { ...state, wellbeing: { ...state.wellbeing, lastTick: 0 } } : state);
const BACKUP_META = 'kslearn.bak.meta';
// Snapshot at most once per day, keeping two generations. A single save can never overwrite
// the only copy of a child's progress.
function rotate(storage, text, day) {
  try {
    const meta = JSON.parse(storage.getItem(BACKUP_META) || '{}');
    const prev = storage.getItem(STORE_KEY);
    if (prev == null || prev === text || meta.day === day) return;
    const older = storage.getItem(BACKUP_KEYS[0]);
    if (older != null) storage.setItem(BACKUP_KEYS[1], older);
    storage.setItem(BACKUP_KEYS[0], prev);
    storage.setItem(BACKUP_META, JSON.stringify({ day }));
  } catch { /* snapshots are best effort, never a reason to lose the save */ }
}
// One copy per month while the records are healthy; the oldest beyond KEEP_MONTHS go.
function monthly(storage, prev, day) {
  try {
    if (!day || prev.length > MAX_COPY_CHARS || !hasProfile(prev)) return;
    const month = String(day).slice(0, 7);
    let idx = [];
    try { idx = JSON.parse(storage.getItem(KEEP_INDEX) || '[]'); } catch { idx = []; }
    if (idx.includes(month)) return;
    storage.setItem(KEEP_PREFIX + month, prev);
    idx = [...idx, month].sort();
    while (idx.length > KEEP_MONTHS) { try { storage.removeItem(KEEP_PREFIX + idx[0]); } catch { /* ignore */ } idx.shift(); }
    storage.setItem(KEEP_INDEX, JSON.stringify(idx));
  } catch { /* copies are best effort, never a reason to lose the save */ }
}
// Call once at start-up with the app version: the last records written by the old version are kept
// before the new version touches them.
export function markVersion(storage, version) {
  sweep(storage);
  try {
    if (storage.getItem(VER_KEY) === version) return;
    const cur = storage.getItem(STORE_KEY);
    if (cur != null && cur.length <= MAX_COPY_CHARS && hasProfile(cur)) storage.setItem(PRE_KEY, cur);
    storage.setItem(VER_KEY, version);
  } catch { /* best effort */ }
}
// Guardian-confirmed erase only: remove every automatic copy.
export function wipeCopies(storage) {
  try {
    let idx = [];
    try { idx = JSON.parse(storage.getItem(KEEP_INDEX) || '[]'); } catch { idx = []; }
    for (const m of idx) storage.removeItem(KEEP_PREFIX + m);
    for (const k of [...VAULT_KEYS, KEEP_INDEX, PRE_KEY, ...BACKUP_KEYS, BACKUP_META, ...DAMAGED_KEYS]) storage.removeItem(k);
  } catch { /* best effort */ }
}
export function save(storage, state) {
  const text = JSON.stringify(withoutClock(state));
  const day = (state && state.wellbeing && state.wellbeing.day) || null;
  let prev = null;
  try { prev = storage.getItem(STORE_KEY); } catch { /* unreadable */ }
  // A document that holds a child is never replaced by an empty one.
  if (prev != null && !(state && state.profile) && hasProfile(prev)) return false;
  keepSafe(storage, prev);
  rotate(storage, text, day);
  if (prev != null && prev !== text) monthly(storage, prev, day);
  try { storage.setItem(STORE_KEY, text); return true; } catch { return false; }
}
// One-step undo for destructive actions (restore, erase): keeps the previous document.
export function keepUndo(storage) {
  try { const cur = storage.getItem(STORE_KEY); keepSafe(storage, cur); if (cur != null) storage.setItem(STORE_KEY + '.undo', cur); return true; } catch { return false; }
}
export function readUndo(storage) {
  try { return sanitize(JSON.parse(storage.getItem(STORE_KEY + '.undo')), true); } catch { return null; }
}

// Canonical JSON: sorted keys, so the same state always produces the same checksum in
// every browser. Used only for integrity, never as the stored format.
export function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (obj(value)) return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + stable(value[k])).join(',') + '}';
  return JSON.stringify(value === undefined ? null : value);
}
// FNV-1a, 64-bit, over UTF-8 bytes: 16 hex characters. Not a security primitive; it detects
// truncated, hand-edited or half-synced backups, which is the actual failure mode here.
export function checksum(text) {
  let h = 0xcbf29ce484222325n;
  const bytes = new TextEncoder().encode(String(text));
  for (const b of bytes) { h ^= BigInt(b); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; }
  return h.toString(16).padStart(16, '0');
}
export const sumOf = state => checksum(stable(withoutClock(state)));
export const exportText = state => {
  // Round-trip first: JSON is the wire format, so the checksum must be over exactly what a
  // reader will parse (undefined fields disappear, numbers normalise).
  const clean = JSON.parse(JSON.stringify({ ...withoutClock(state), lock: { f: 0, until: 0 } }));
  return JSON.stringify({ app: 'ks-learn', v: VERSION, exported: new Date().toISOString(), state: clean, sum: checksum(stable(clean)) });
};
const NOT = 'This is not a KS-LEARN backup.';
// -> { state, signed, warnings, version, exported }. Throws when the file is unusable.
export function parseImport(text) {
  if (typeof text !== 'string' || text.length > MAX_IMPORT_BYTES) throw new Error(typeof text === 'string' ? 'This file is too large to be a KS-LEARN backup.' : NOT);
  let o;
  try { o = JSON.parse(text); } catch { throw new Error(NOT); }
  if (!obj(o) || o.app !== 'ks-learn' || !obj(o.state)) throw new Error(NOT);
  if (o.state.v > VERSION) throw new Error('This backup was made by a newer version of KS-LEARN. Update the app first.');
  const warnings = [];
  let signed = false;
  if (typeof o.sum === 'string') {
    signed = true;
    if (checksum(stable(o.state)) !== o.sum) throw new Error('This backup is damaged or was edited: the checksum does not match.');
  } else {
    warnings.push('This backup has no checksum (made by an older version); it will be imported as-is.');
  }
  if (o.state.v < VERSION) warnings.push(`This backup is from version ${o.state.v} and will be upgraded.`);
  const st = sanitize(o.state);
  if (!st || !st.profile) throw new Error(NOT);
  return { state: st, signed, warnings, version: o.state.v, exported: typeof o.exported === 'string' ? o.exported.slice(0, 40) : null };
}
export const importText = text => parseImport(text).state;
