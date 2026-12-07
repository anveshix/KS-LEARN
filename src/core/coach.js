// Learning memory: reads the whole answer history and says, per skill and per subject, where the
// child is strong, steady, weak or fading, and what to do next. Pure, local, no tracking.
import { addDays } from './mastery.js';

const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

// strong: mastered and solid · fading: mastered but due/old · weak: tried enough, still low or needs help
// steady: in progress · new: never tried
export function classify(sk, s, today) {
  if (!s || !s.n) return 'new';
  if (s.m) {
    if (s.due && s.due <= today) return 'fading';
    if (s.last && days(s.last, today) > 30) return 'fading';
    return s.p >= 0.9 ? 'strong' : 'steady';
  }
  if (s.help || (s.n >= 4 && s.p < 0.5)) return 'weak';
  return 'steady';
}

export function analyze(skills, state, today, cls) {
  const st = state.skills;
  const by = {}, lists = { strong: [], steady: [], weak: [], fading: [], new: [] };
  for (const sk of skills) {
    if (sk.grade > cls + 1) continue;
    const s = st[sk.id], k = classify(sk, s, today);
    lists[k].push(sk);
    const g = by[sk.strand] || (by[sk.strand] = { strand: sk.strand, seen: 0, sum: 0, strong: 0, weak: 0, fading: 0, total: 0 });
    g.total++;
    if (s && s.n) { g.seen++; g.sum += s.p; }
    if (k === 'strong') g.strong++; else if (k === 'weak') g.weak++; else if (k === 'fading') g.fading++;
  }
  const strands = Object.values(by).filter(g => g.seen >= 2).map(g => ({ ...g, avg: g.sum / g.seen }));
  strands.sort((a, b) => b.avg - a.avg);
  const worst = s => (st[s.id] ? st[s.id].p : 1);
  return {
    lists, strands,
    strongest: strands.slice(0, 2).filter(g => g.avg >= 0.7),
    weakest: strands.slice(-2).reverse().filter(g => g.avg < 0.7),
    focus: [...lists.weak].sort((a, b) => worst(a) - worst(b)).slice(0, 4),
    revise: [...lists.fading].sort((a, b) => (st[a.id].due || '') < (st[b.id].due || '') ? -1 : 1).slice(0, 4),
    stretch: [...lists.strong].sort((a, b) => b.grade - a.grade).slice(0, 3),
    trend: trend(state, today),
  };
}

// Accuracy of first attempts: last 14 days vs the 14 before. null until there is enough to compare.
export function trend(state, today) {
  const rows = state.log.filter(r => !r.a);
  const cut1 = addDays(today, -13), cut0 = addDays(today, -27);
  const a = rows.filter(r => r.d >= cut1 && r.d <= today), b = rows.filter(r => r.d >= cut0 && r.d < cut1);
  if (a.length < 10 || b.length < 10) return null;
  const acc = r => r.filter(x => x.ok).length / r.length;
  return { now: acc(a), before: acc(b), delta: acc(a) - acc(b) };
}

// One plain sentence the child sees on Home. Returns { kind, ids, strand }.
export function coachLine(skills, state, today, cls) {
  if (!Object.keys(state.skills).length) return null;
  const a = analyze(skills, state, today, cls);
  if (a.focus.length) return { kind: 'weak', ids: a.focus.map(s => s.id), a };
  if (a.revise.length) return { kind: 'fading', ids: a.revise.map(s => s.id), a };
  if (a.stretch.length) return { kind: 'strong', ids: a.stretch.map(s => s.id), a };
  return { kind: 'steady', ids: [], a };
}
