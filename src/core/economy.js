// Coins, shop and certificates. state.eco is local only. Coins come from stars already earned
// (so they inherit every anti-farming rule) plus one-time milestone bonuses for clearing a level.
import { L } from './i18n.js';
import { LEVELS, levelIndex } from './rewards.js';

export const freshEco = () => ({ seen: 0, coins: 0, paid: {}, owned: {}, avatar: '', family: [], claims: [], certs: {} });
export const eco = state => state.eco || (state.eco = freshEco());

export const LEVEL_BONUS = i => 10 * i;          // clearing level i pays 10·i extra coins, once
export const SUBJECT_MIN = 6, SUBJECT_SHARE = 0.7; // certificate: ≥6 skills of the subject and ≥70% of those up to this class

// Idempotent: call after every settle and on Home. -> coins newly credited.
export function sync(state) {
  const e = eco(state), stars = state.stars || 0;
  let add = Math.max(0, stars - e.seen);
  e.seen = Math.max(e.seen, stars);
  const li = levelIndex(stars);
  for (let i = 1; i <= li; i++) if (!e.paid['l' + i]) { e.paid['l' + i] = 1; add += LEVEL_BONUS(i); }
  e.coins += add;
  return add;
}

export const AVATARS = [
  { id: 'fox', ico: '🦊', cost: 20 }, { id: 'owl', ico: '🦉', cost: 30 }, { id: 'panda', ico: '🐼', cost: 40 },
  { id: 'lion', ico: '🦁', cost: 60 }, { id: 'rocket', ico: '🚀', cost: 80 }, { id: 'robot', ico: '🤖', cost: 100 },
  { id: 'dragon', ico: '🐲', cost: 150 }, { id: 'unicorn', ico: '🦄', cost: 200 }, { id: 'crown', ico: '👑', cost: 300 },
];
export const AVATAR_IDS = AVATARS.map(a => a.id);

export function buy(state, id) {
  const e = eco(state), it = AVATARS.find(a => a.id === id);
  if (!it || e.owned[id] || e.coins < it.cost) return false;
  e.coins -= it.cost; e.owned[id] = 1; e.avatar = id; return true;
}
export const equip = (state, id) => { const e = eco(state); if (id === '' || e.owned[id]) { e.avatar = id; return true; } return false; };
export const avatarIcon = state => { const a = AVATARS.find(x => x.id === eco(state).avatar); return a ? a.ico : null; };

// Family rewards are chosen by the parent (a trip to the park, an hour of a game); the child spends coins to ask.
export const FAMILY_MAX = 12, CLAIMS_MAX = 40;
export function addFamily(state, name, cost) {
  const e = eco(state); name = String(name || '').trim().slice(0, 60); cost = Math.round(+cost);
  if (!name || !(cost >= 5 && cost <= 5000) || e.family.length >= FAMILY_MAX) return false;
  e.family.push({ id: 'f' + (Date.now() % 1e9).toString(36) + e.family.length, name, cost }); return true;
}
export const removeFamily = (state, id) => { const e = eco(state); e.family = e.family.filter(f => f.id !== id); };
export function claim(state, id, day) {
  const e = eco(state), f = e.family.find(x => x.id === id);
  if (!f || e.coins < f.cost || e.claims.filter(c => !c.done).length >= 5) return false;
  e.coins -= f.cost; e.claims.push({ id: f.id, name: f.name, cost: f.cost, d: day, done: false });
  if (e.claims.length > CLAIMS_MAX) e.claims.splice(0, e.claims.length - CLAIMS_MAX);
  return true;
}
// Parent refuses or fulfils; refusing returns the coins.
export function resolveClaim(state, i, given) {
  const e = eco(state), c = e.claims[i]; if (!c || c.done) return;
  c.done = true; c.given = !!given; if (!given) e.coins += c.cost;
}

// ---- certificates ----
// Level certificates for every level above the first; subject certificates when a strand is mostly mastered.
export function earnedCerts(skills, state, cls, day) {
  const e = eco(state), out = [];
  for (let i = 1; i <= levelIndex(state.stars || 0); i++) out.push({ id: 'lvl' + i, kind: 'level', i, d: (e.certs['lvl' + i] || {}).d || day });
  const by = {};
  for (const sk of skills) { if (sk.grade > cls) continue; const g = by[sk.strand] || (by[sk.strand] = { t: 0, m: 0 }); g.t++; if (state.skills[sk.id] && state.skills[sk.id].m) g.m++; }
  for (const [s, g] of Object.entries(by)) if (g.m >= SUBJECT_MIN && g.m / g.t >= SUBJECT_SHARE) out.push({ id: `sub_${s}_${cls}`, kind: 'subject', strand: s, cls, m: g.m, t: g.t, d: (e.certs[`sub_${s}_${cls}`] || {}).d || day });
  return out;
}
// Remember the date each certificate was first earned, so reprints show the same date.
export function recordCerts(state, list) {
  const e = eco(state); let n = 0;
  for (const c of list) if (!e.certs[c.id]) { e.certs[c.id] = { d: c.d }; n++; }
  return n;
}
// Short serial from name + id + date: lets a teacher spot a typed-up copy; not an identifier sent anywhere.
export function serial(name, id, d) {
  let x = 2166136261;
  for (const ch of `${name}|${id}|${d}`) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; }
  return x.toString(36).toUpperCase().padStart(7, '0');
}
export const levelName = i => (LEVELS[i] || LEVELS[0]).name;
export const SUBJECT_NAME = {
  m: L('Mathematics', 'गणित'), e: L('English', 'अंग्रेज़ी'), h: L('Hindi', 'हिंदी'), s: L('Science', 'विज्ञान'),
  l: L('Logic', 'तर्क'), c: L('Computing', 'कंप्यूटर'), g: L('Geography', 'भूगोल'), t: L('Civics & History', 'नागरिक शास्त्र'),
};
