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
