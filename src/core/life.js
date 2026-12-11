// Life Skills logic (no DOM). Pure and testable.
// What is saved, per Talk Trail stop: the first date each way (play / build / try) was finished.
// Never saved: which option was chosen, the sentence built, or anything about the real-world try.
export const STOP_IDS = ['listen', 'ask', 'clear', 'feel', 'no', 'sorry', 'solve', 'help'];
export const MODES = ['play', 'build', 'try'];
export const STAMPS_TOTAL = STOP_IDS.length * MODES.length;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export const freshLife = () => ({ talk: {} });

// Whitelist: known stops, known modes, real dates. Everything else is dropped.
export function sanitizeLife(raw) {
  const out = freshLife();
  if (!obj(raw) || !obj(raw.talk)) return out;
  for (const id of STOP_IDS) {
    const v = raw.talk[id]; if (!obj(v)) continue;
    const rec = {};
    for (const m of MODES) if (typeof v[m] === 'string' && DATE.test(v[m])) rec[m] = v[m];
    if (Object.keys(rec).length) out.talk[id] = rec;
  }
  return out;
}

const life = st => (st.life && obj(st.life.talk) ? st.life : (st.life = freshLife()));

// -> true when this is the first time this stop was finished this way.
export function stamp(st, stopId, mode, day) {
  if (!STOP_IDS.includes(stopId) || !MODES.includes(mode) || !DATE.test(day)) return false;
  const t = life(st).talk, rec = t[stopId] || (t[stopId] = {});
  if (rec[mode]) return false;
  rec[mode] = day;
  return true;
}

export const stopStamps = (st, id) => { const r = life(st).talk[id] || {}; return MODES.filter(m => r[m]); };
export const stopDone = (st, id) => stopStamps(st, id).length === MODES.length;

export function trailSummary(st) {
  const modes = { play: 0, build: 0, try: 0 };
  let stamps = 0, done = 0, started = 0;
  for (const id of STOP_IDS) {
    const s = stopStamps(st, id);
    for (const m of s) modes[m]++;
    stamps += s.length; if (s.length) started++; if (s.length === MODES.length) done++;
  }
  return { stamps, of: STAMPS_TOTAL, done, started, stops: STOP_IDS.length, modes };
}

// "Your way": the way the child has finished most often, once there are at least 2 of it and
// it is clearly ahead. Until then there is no favourite and the order stays play, build, try.
export function preferredMode(st) {
  const { modes } = trailSummary(st);
  const [a, b] = MODES.map(m => [m, modes[m]]).sort((x, y) => y[1] - x[1]);
  return a[1] >= 2 && a[1] > b[1] ? a[0] : null;
}
export function modeOrder(st) {
  const p = preferredMode(st);
  return p ? [p, ...MODES.filter(m => m !== p)] : [...MODES];
}

// Today's suggestion: the first stop not started; else the stop with the fewest stamps; null when all are full.
export function nextStop(st) {
  const fresh = STOP_IDS.find(id => !stopStamps(st, id).length);
  if (fresh) return fresh;
  let best = null, n = MODES.length;
  for (const id of STOP_IDS) { const k = stopStamps(st, id).length; if (k < n) { best = id; n = k; } }
  return best;
}
// The way to suggest at a stop: "your way" if not yet stamped there, else the first missing way.
export function nextMode(st, id) {
  const have = stopStamps(st, id);
  return modeOrder(st).find(m => !have.includes(m)) || null;
}

// Play has two rounds out of three situations (0 easy, 1 easy, 2 tricky). A child who replays
// starts on the second easy one. Best on the first try in round one moves up to the tricky one.
export const firstRound = replay => (replay ? 1 : 0);
export const secondRound = (first, bestFirstTry) => (bestFirstTry ? 2 : first === 0 ? 1 : 0);
export const grade = v => (v === 2 ? 'best' : v === 1 ? 'okay' : 'again');

// "{0} and {1}" + picks -> text. A slot with no pick shows a blank line.
export const fillFrame = (frame, picks) => frame.replace(/\{(\d)\}/g, (_, i) => (picks[+i] != null && picks[+i] !== '' ? picks[+i] : '___'));
const slotsIn = s => [...new Set((s.match(/\{(\d)\}/g) || []).map(x => +x[1]))].sort();

// Content check, used by the tests and safe to run at build time.
export function validateTrail(stops) {
  const errs = [], bi = (v, where) => {
    if (!obj(v) || typeof v.en !== 'string' || typeof v.hi !== 'string' || !v.en.trim() || !v.hi.trim()) errs.push(`${where}: needs English and Hindi`);
    else if (!/[ऀ-ॿ]/.test(v.hi)) errs.push(`${where}: Hindi text has no Devanagari`);
  };
  const ids = stops.map(s => s.id);
  if (ids.join() !== STOP_IDS.join()) errs.push(`stop ids ${ids.join()} != ${STOP_IDS.join()}`);
  for (const s of stops) {
    for (const k of ['title', 'value', 'why']) bi(s[k], `${s.id}.${k}`);
    if (!Array.isArray(s.play) || s.play.length !== 3) errs.push(`${s.id}: needs 3 play situations`);
    (s.play || []).forEach((p, i) => {
      bi(p.s, `${s.id}.play${i}`);
      const vs = p.o.map(o => o[0]);
      if (p.o.length !== 3 || vs.filter(v => v === 2).length !== 1 || !vs.includes(1) || !vs.includes(0)) errs.push(`${s.id}.play${i}: needs one best, one okay, one think-again`);
      p.o.forEach((o, j) => { bi(o[1], `${s.id}.play${i}.o${j}`); bi(o[2], `${s.id}.play${i}.o${j}.reply`); });
    });
    const b = s.build || {};
    bi(b.frame, `${s.id}.build.frame`); bi(b.tip, `${s.id}.build.tip`);
    if (b.frame) {
      const want = (b.slots || []).map((_, i) => i).join();
      if (slotsIn(b.frame.en).join() !== want || slotsIn(b.frame.hi).join() !== want) errs.push(`${s.id}.build: frame slots do not match chips`);
    }
    (b.slots || []).forEach((c, i) => { if (c.length < 2) errs.push(`${s.id}.build.slot${i}: needs 2+ chips`); c.forEach((x, j) => bi(x, `${s.id}.build.slot${i}.${j}`)); });
    bi(s.tryit && s.tryit.mission, `${s.id}.try.mission`); bi(s.tryit && s.tryit.parent, `${s.id}.try.parent`);
  }
  return errs;
}
