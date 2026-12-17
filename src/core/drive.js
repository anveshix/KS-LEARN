// Coach drive (no DOM): reads the learner's own recent answers, like a teacher, parent and coach would,
// and turns them into three things: domains that must be practised today, domains strong enough for
// challenge questions, and a weekly "passport" that asks for real work in every domain.
// Reads only state.log / state.skills that already exist on this device. Nothing new is collected.
import { STRANDS } from './planner.js';
import { addDays } from './mastery.js';

export const DRIVE = {
  window: 14,        // days of history the coach reads
  weakAcc: 0.6,      // first-try accuracy below this (with enough answers) = needs work
  weakMin: 6,
  strongAcc: 0.85,   // at or above this (with enough answers) = ready for challenge questions
  strongMin: 10,
  idleDays: 5,       // no practice for this many days = idle
  stampNeed: 4,      // first-try correct answers in a domain this week for a passport stamp
  mustMax: 3,
};
// Stars for one first-try correct answer. Harder work earns more.
export const STAR = { base: 1, challenge: 1, ahead: 1, brave: 1, combo: 2, comboEvery: 5, mastery: 5, masteryBrave: 3 };

const strandOf = id => String(id).split('.')[0];
const dayDiff = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
// Monday of the week that holds `day` (ISO date).
export function weekStart(day) {
  const wd = new Date(day + 'T00:00:00Z').getUTCDay(); // 0 Sun .. 6 Sat
  return addDays(day, -((wd + 6) % 7));
}

// Per domain: answers (graded, not assisted) in the window, first-try accuracy, days since last practice,
// average mastery estimate of the skills started, and a plain status.
export function domainReport(skills, st, log, today, on = STRANDS) {
  const from = addDays(today, -DRIVE.window + 1), rep = {};
  for (const s of on) rep[s] = { n: 0, ok: 0, acc: null, last: null, idle: Infinity, p: null, status: 'new' };
  for (const r of log || []) {
    const s = strandOf(r.s); const x = rep[s]; if (!x || r.a) continue;
    if (!x.last || r.d > x.last) x.last = r.d;
    if (r.d >= from && r.d <= today) { x.n++; x.ok += r.ok ? 1 : 0; }
  }
  const sum = {}, cnt = {};
  for (const sk of skills) { const v = st[sk.id]; if (!v || !v.seen || !rep[sk.strand]) continue; sum[sk.strand] = (sum[sk.strand] || 0) + v.p; cnt[sk.strand] = (cnt[sk.strand] || 0) + 1; }
  for (const [s, x] of Object.entries(rep)) {
    x.acc = x.n ? x.ok / x.n : null;
    x.idle = x.last ? Math.max(0, dayDiff(x.last, today)) : Infinity;
    x.p = cnt[s] ? sum[s] / cnt[s] : null;
    x.status = x.n >= DRIVE.weakMin && x.acc < DRIVE.weakAcc ? 'weak'
      : x.n >= DRIVE.strongMin && x.acc >= DRIVE.strongAcc ? 'strong'
        : !x.last ? 'new' : x.idle >= DRIVE.idleDays ? 'idle' : 'growing';
  }
  return rep;
}

// This week's passport: a stamp for each domain with enough first-try correct answers since Monday.
export function passport(log, today, avail) {
  const week = weekStart(today), have = {};
  for (const r of log || []) if (!r.a && r.ok && r.d >= week && r.d <= today) { const s = strandOf(r.s); have[s] = (have[s] || 0) + 1; }
  const stamps = Object.fromEntries(avail.map(s => [s, Math.min(DRIVE.stampNeed, have[s] || 0)]));
  const missing = avail.filter(s => stamps[s] < DRIVE.stampNeed);
  return { week, stamps, need: DRIVE.stampNeed, missing, done: avail.length > 0 && !missing.length };
}

// Domains that must appear today: weak first (they need care), then the longest-idle or still unstamped
// this week, so no domain can be skipped for long just because it feels hard.
export function mustDo(rep, pass, avail) {
  const weak = avail.filter(s => rep[s]?.status === 'weak').sort((a, b) => rep[a].acc - rep[b].acc);
  const rest = avail.filter(s => !weak.includes(s) && (rep[s]?.idle >= DRIVE.idleDays || pass.missing.includes(s)))
    .sort((a, b) => (rep[b].idle === rep[a].idle ? pass.stamps[a] - pass.stamps[b] : (rep[b].idle > rep[a].idle ? 1 : -1)) || a.localeCompare(b));
  return [...weak, ...rest].slice(0, DRIVE.mustMax);
}
export const stretchOf = (rep, avail) => avail.filter(s => rep[s]?.status === 'strong');

// Everything the planner, the session and Home need, from the saved state alone.
// avail: enabled domains that have something to practise at this class.
export function coachDrive(skills, state, today, avail) {
  const rep = domainReport(skills, state.skills || {}, state.log, today, avail);
  const pass = passport(state.log, today, avail);
  return { report: rep, passport: pass, mustDo: mustDo(rep, pass, avail), stretch: stretchOf(rep, avail), weak: avail.filter(s => rep[s].status === 'weak') };
}

// Stars for one answer. why: short reason codes the screen turns into words.
export function starsFor({ ok, firstTry = true, hard = false, ahead = false, brave = false, streak = 0 }) {
  if (!ok || !firstTry) return { stars: 0, why: [] };
  let stars = STAR.base; const why = [];
  if (hard) { stars += STAR.challenge; why.push('challenge'); }
  if (ahead) { stars += STAR.ahead; why.push('ahead'); }
  if (brave) { stars += STAR.brave; why.push('brave'); }
  if (streak > 0 && streak % STAR.comboEvery === 0) { stars += STAR.combo; why.push('combo'); }
  return { stars, why };
}

// One line a parent or teacher can read: what is strong, what needs care, what was left alone.
export function coachNote(rep) {
  const by = k => Object.keys(rep).filter(s => rep[s].status === k);
  return { strong: by('strong'), weak: by('weak'), idle: by('idle'), fresh: by('new') };
}
