// Small, local, recent-evidence window. These are practice cues, not diagnoses.
// Only first attempts count: a helped answer cannot prove that a gap is closed.
export const WINDOW = 8;

export function questionTags(q) {
  const tags = [...(q.traps || []).map(t => t.m), ...(q.options || []).map(o => o.m)];
  return [...new Set(tags.filter(t => typeof t === 'string' && /^[a-z0-9_]{1,40}$/.test(t)))].slice(0, 8);
}

export function practicePattern(log, id) {
  const rows = [];
  for (let i = (log || []).length - 1; i >= 0 && rows.length < WINDOW; i--) {
    const r = log[i];
    if (r && r.s === id && !r.a) rows.push(r);
  }
  const scores = new Map();
  for (const r of rows.slice().reverse()) {
    if (!r.ok && typeof r.m === 'string') scores.set(r.m, (scores.get(r.m) || 0) + 1);
    // Only a correct independent answer on an item that actually tests this misconception
    // reduces its score. Legacy rows have no tags and simply age out of the window.
    if (r.ok && Array.isArray(r.tags)) for (const tag of new Set(r.tags)) {
      if (scores.has(tag)) scores.set(tag, Math.max(0, scores.get(tag) - 1));
    }
  }
  const target = [...scores].filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || null;
  return { target, recentMisses: rows.slice(0, 4).filter(r => !r.ok).length };
}

// Repeated difficulty can add support, but never removes support suggested by BKT.
export function supportMastery(p, pattern = {}) {
  const value = Number.isFinite(p) ? p : 0.2;
  if (pattern.target || pattern.recentMisses >= 3) return Math.min(value, 0.2);
  if (pattern.recentMisses >= 2) return Math.min(value, 0.6);
  return value;
}

// Draw a bounded number of ordinary generated questions. Prefer a question that can
// exercise the identified misconception, without forcing a recent keyed item. A skill
// without tagged items (including imported packs) falls back to ordinary practice.
export function targetedDraw(gen, seed, recent, target, makeRng, n = 12, score = null) {
  let first = null, fresh = null, matched = null, freshScore = -Infinity, matchScore = -Infinity;
  for (let i = 0; i < n; i++) {
    const q = gen(makeRng(seed + i * 7919));
    if (!first) first = q;
    if (q.key && recent.includes(q.key)) continue;
    const value = score ? score(q) : 0;
    if (!fresh || value > freshScore) { fresh = q; freshScore = value; }
    if (target && questionTags(q).includes(target) && (!matched || value > matchScore)) {
      matched = q; matchScore = value;
      if (!score) return q;
    }
    if (!target && !score) return q;
  }
  return matched || fresh || first;
}
