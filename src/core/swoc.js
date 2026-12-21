// A small descriptive practice cue, not a diagnosis of the child.
import { DOMAINS, TOPICS } from '../content/olympiad-bank.js';
export function classifyEvidence(rows) {
  const r = rows.slice(-8); if (r.length < 3) return 'new';
  const independent = r.filter(x => !x.help);
  if (independent.length < 3) return 'new';
  const acc = independent.filter(x => x.ok).length / independent.length;
  const rushed = independent.filter(x => !x.ok && x.ratio < 0.35).length;
  const slow = independent.filter(x => x.ok && x.ratio > 1.3).length;
  if (rushed >= 2) return 'challenge';
  if (acc < 0.6) return 'weakness';
  if (independent.filter(x => x.ok && x.ratio < 0.15).length > independent.length / 2) return 'developing';
  if (acc >= 0.7 && slow >= 2) return 'opportunity';
  if (acc >= 0.7) return 'strength';
  return 'developing';
}
export function swoc(lab) {
  const rows = (lab?.rows || []).filter(r => !r.baseline);
  return DOMAINS.map(domain => ({ domain, topics: Object.keys(TOPICS).filter(s => TOPICS[s].domain === domain).map(subskill => {
    const data = rows.filter(r => r.subskill === subskill);
    return { subskill, count: data.length, category: classifyEvidence(data) };
  }) }));
}
