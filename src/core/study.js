// Study tools are read-only views of the existing skill graph and learner model.
// No self-rating is treated as an answer or used to update mastery/review dates.
export function studySkills(skills, states, profile, cls, day) {
  const off = new Set(profile?.off || []);
  const rank = s => {
    const p = states[s.id];
    if (p?.m && p.due && p.due <= day) return 0;
    if (!p?.m && (p?.n > 0 || p?.seen)) return 1;
    if (!p?.m) return 2;
    return 3;
  };
  return skills.filter(s => s.grade <= cls && !off.has(s.strand)).slice().sort((a, b) =>
    rank(a) - rank(b) || (states[a.id]?.p ?? 0.2) - (states[b.id]?.p ?? 0.2) || a.grade - b.grade || a.id.localeCompare(b.id));
}

// Only show graph edges between visible, eligible skills. Preserve curriculum ordering.
export function studyConnections(skill, visible) {
  const byId = new Map(visible.map(s => [s.id, s]));
  return {
    prerequisites: (skill.pre || []).map(id => byId.get(id)).filter(Boolean),
    dependents: visible.filter(s => (s.pre || []).includes(skill.id)),
  };
}

// A real question for the flashcard front, from the skill's own generator. Only plain text
// questions are used (no code blocks, grids, matching lists, passages or dictation), so the
// card reads on its own. Returns null when the skill has no suitable question.
const VISUAL = ['code', 'grid', 'items', 'left', 'right', 'passage', 'dictation', 'say', 'lead'];
const bi = v => v && typeof v === 'object' && typeof v.en === 'string' && v.en && typeof v.hi === 'string' && v.hi;
export function flashSample(skill, rand) {
  if (!skill || typeof skill.gen !== 'function') return null;
  for (let k = 0; k < 4; k++) {
    let q;
    try { q = skill.gen(rand, 1); } catch { return null; }
    if (!q || VISUAL.some(key => key in q)) continue;
    if (bi(q.prompt) && bi(q.explain)) return { prompt: q.prompt, explain: q.explain };
  }
  return null;
}

// In-session recall tally: which cards the child knew and which to practise. Never stored and
// never fed into mastery or review dates (see the note at the top of this file).
export function tallyRecall(tally, id, knew) {
  const t = { knew: new Set(tally.knew), again: new Set(tally.again) };
  if (knew) { t.knew.add(id); t.again.delete(id); } else { t.again.add(id); t.knew.delete(id); }
  return t;
}
