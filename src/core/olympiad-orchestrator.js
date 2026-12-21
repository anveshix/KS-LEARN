// Five deterministic roles: diagnostic, paper setting, pace cues, SWOC and gentle support.
// The signals are local approximations; none proves mastery or predicts exam success.
import { DOMAINS, TOPICS, topicsFor } from '../content/olympiad-bank.js';
import { olympiadQuestion } from '../content/olympiad-gen.js';
import { swoc } from './swoc.js';
import { retention } from './bkt.js';

const date = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : null;
const clamp = (n, a, b) => Math.max(a, Math.min(b, Number.isFinite(+n) ? +n : a));
export const freshOlympiad = () => ({ baseline: {}, rows: [], growth: 0, growthDay: null, sessions: 0 });
export function sanitizeOlympiad(raw) {
  const o = freshOlympiad(); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return o;
  for (const d of DOMAINS) { const v = raw.baseline?.[d]; if (v && v.complete === true && Number.isInteger(v.tier) && v.tier >= 1 && v.tier <= 2) o.baseline[d] = { complete: true, tier: v.tier }; }
  if (Array.isArray(raw.rows)) for (const r of raw.rows.slice(-160)) {
    if (!r || !TOPICS[r.subskill] || TOPICS[r.subskill].domain !== r.domain || !date(r.day) || typeof r.ok !== 'boolean') continue;
    o.rows.push({ domain: r.domain, subskill: r.subskill, day: r.day, ok: r.ok, help: !!r.help, ratio: clamp(r.ratio, 0, 10), baseline: !!r.baseline });
  }
  o.growth = Math.round(clamp(raw.growth, 0, 100)); o.growthDay = date(raw.growthDay); o.sessions = Math.round(clamp(raw.sessions, 0, 100000));
  return o;
}
export const unlockedDomains = lab => DOMAINS.filter(d => lab.baseline[d]?.complete);
export const initialTier = answers => answers.filter(x => x.ok && !x.help).length >= 4 ? 2 : 1;
export function diagnosticPlan(domain, seed = 1) {
  if (!DOMAINS.includes(domain)) return [];
  const topics = topicsFor(domain);
  return Array.from({ length: 4 }, (_, i) => ({ domain, subskill: topics[i % topics.length], tier: 1, seed: seed + i * 103, role: 'baseline' }));
}
export function pacing(row) { return !row.ok && row.ratio < 0.35 ? 'quick' : row.ratio > 1.5 ? 'slow' : 'steady'; }
export function nextDifficulty(lab, domain) {
  const start = lab.baseline[domain]?.tier || 1;
  return Math.min(5, start + Math.floor(lab.growth / 25));
}
export function buildPlan(lab, { seed = 1, focus = null, exam = null, curriculumState = null } = {}) {
  const unlocked = unlockedDomains(lab); if (!unlocked.length) return [];
  // A mock requires the short checks in every domain; no track can be bypassed.
  if (exam && unlocked.length !== DOMAINS.length) return [];
  const map = swoc(lab), all = map.flatMap(d => d.topics).filter(x => unlocked.includes(TOPICS[x.subskill].domain));
  const priorities = ['weakness', 'challenge', 'opportunity', 'new', 'developing', 'strength'];
  const ordered = all.slice().sort((a, b) => priorities.indexOf(a.category) - priorities.indexOf(b.category) || a.count - b.count || (curriculumState ? (curriculumCue(curriculumState, TOPICS[a.subskill].domain) ?? 0.5) - (curriculumCue(curriculumState, TOPICS[b.subskill].domain) ?? 0.5) : 0) || a.subskill.localeCompare(b.subskill));
  const target = ordered.find(x => x.subskill === focus) || ordered[0];
  // When a targeted topic has a known, attempted prerequisite that is still weak,
  // start with its simpler available lab topic rather than repeatedly asking ahead.
  const pre = TOPICS[target.subskill].prerequisite, preState = pre && curriculumState?.skills?.[pre.skill];
  const targetTopic = preState && preState.n > 0 && preState.p < 0.5 && unlocked.includes(TOPICS[pre.topic].domain) ? pre.topic : target.subskill;
  const strengths = all.filter(x => x.category === 'strength');
  const roles = ['warmup', 'warmup', 'target', 'target', 'target', 'target', 'target', 'stretch', 'stretch', 'closer'];
  // Practice-oriented examples only; not a claim of current official exam blueprint.
  const lanes = exam === 'JNVST' ? ['mental_ability', 'math', 'mental_ability', 'language'] :
    exam === 'Netarhat' ? ['math', 'mental_ability', 'language', 'science'] : DOMAINS;
  return roles.map((role, i) => {
    let topic;
    if (exam) { const domain = lanes[i % lanes.length], ts = topicsFor(domain); topic = ts[Math.floor(i / lanes.length) % ts.length]; }
    else if (role === 'target') topic = targetTopic;
    else if (role === 'warmup' && strengths.length) topic = strengths[i % strengths.length].subskill;
    else if (role === 'closer') topic = targetTopic;
    else topic = all[(i + (seed >>> 0)) % all.length].subskill;
    const domain = TOPICS[topic].domain, base = nextDifficulty(lab, domain);
    return { domain, subskill: topic, tier: Math.max(1, Math.min(5, base + (role === 'stretch' ? 1 : role === 'closer' ? -1 : 0))), seed: seed + i * 149, role };
  });
}
export function confidenceStep(planItem, recent) {
  const last = recent[recent.length - 1];
  const repeatedMiss = recent.length >= 2 && recent.slice(-2).every(x => !x.ok);
  const slowMiss = last && !last.ok && last.ratio > 1.8;
  if (!repeatedMiss && !slowMiss) return planItem;
  return { ...planItem, tier: Math.max(1, planItem.tier - 1), role: 'confidence' };
}
export const makeItem = (step, growth = 0) => olympiadQuestion(step.subskill, step.seed, step.tier, growth);
export function commitSession(lab, { kind, domain, rows, day }) {
  if (!date(day) || !Array.isArray(rows) || !rows.length) return false;
  if (kind === 'baseline') {
    if (!DOMAINS.includes(domain) || lab.baseline[domain] || rows.length !== 4 || rows.some(x => x.domain !== domain)) return false;
    lab.baseline[domain] = { complete: true, tier: initialTier(rows) };
  } else if (rows.some(x => !lab.baseline[x.domain]?.complete)) return false;
  lab.rows.push(...rows.map(r => ({ domain: r.domain, subskill: r.subskill, ok: !!r.ok, help: !!r.help, ratio: clamp(r.ratio, 0, 10), day, baseline: kind === 'baseline' })));
  lab.rows = lab.rows.slice(-160); lab.sessions++;
  // An index step is an optional, bounded planning knob, not a promise of learning growth.
  const independent = rows.filter(r => !r.help), good = independent.filter(r => r.ok && r.ratio >= 0.15 && r.ratio <= 1.5).length;
  if (kind === 'practice' && rows.length >= 4 && independent.length >= 4 && good / independent.length >= 0.7 && lab.growthDay !== day) {
    lab.growth = Math.min(100, lab.growth + 1); lab.growthDay = day;
  }
  return true;
}
// Read-only rough starting cue from existing BKT estimates; never changes curriculum mastery.
export function curriculumCue(state, domain) {
  const strand = { mental_ability: 'l.', math: 'm.', science: 's.', language: 'e.' }[domain];
  const vals = Object.entries(state.skills || {}).filter(([id, s]) => id.startsWith(strand) && s.n > 0).map(([, s]) => s.p).filter(Number.isFinite);
  if (!vals.length) return null;
  const p = vals.reduce((a, b) => a + b, 0) / vals.length;
  return retention(p, 0, { guess: 0.25 });
}
