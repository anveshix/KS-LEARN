// Reward engine (no DOM): stars -> levels, golden stars, daily-streak bonuses, badges.
// All state lives in state.rw; settle() is idempotent, so it is safe to call after every session and on Home.
import { L } from './i18n.js';

export const LEVELS = [
  { min: 0, icon: '🧭', name: L('Novice Explorer', 'नौसिखिया खोजी') },
  { min: 50, icon: '🔭', name: L('Curious Cadet', 'जिज्ञासु कैडेट') },
  { min: 150, icon: '🎒', name: L('Smart Scout', 'होशियार स्काउट') },
  { min: 300, icon: '🧩', name: L('Logic Ranger', 'तर्क रेंजर') },
  { min: 550, icon: '🛡️', name: L('Knowledge Knight', 'ज्ञान योद्धा') },
  { min: 900, icon: '🧪', name: L('Science Wizard', 'विज्ञान जादूगर') },
  { min: 1400, icon: '🥷', name: L('Code Ninja', 'कोड निंजा') },
  { min: 2100, icon: '🎓', name: L('Grand Scholar', 'महा विद्वान') },
  { min: 3000, icon: '👑', name: L('Master Coder', 'मास्टर कोडर') },
];

export const REWARD = { comeback: 2, start: 1, gold: 5, mission: 10, streakCap: 7, goldMinAsked: 3, perfectMin: 8, passport: 30 };

// ctx: { stars, streak, mastered, missions, sessions, perfect }
export const BADGES = [
  { id: 'first', icon: '🚀', name: L('First Steps', 'पहला कदम'), desc: L('Finish your first session', 'पहला सत्र पूरा करो'), ok: c => c.sessions >= 1 },
  { id: 'mission1', icon: '🎯', name: L('Mission Done', 'मिशन पूरा'), desc: L('Complete a daily mission', 'एक दैनिक मिशन पूरा करो'), ok: c => c.missions >= 1 },
  { id: 'streak3', icon: '🔥', name: L('On Fire', 'जोश में'), desc: L('3-day streak', '3 दिन लगातार'), ok: c => c.streak >= 3 },
  { id: 'streak7', icon: '⚡', name: L('Weekly Warrior', 'साप्ताहिक योद्धा'), desc: L('7-day streak', '7 दिन लगातार'), ok: c => c.streak >= 7 },
  { id: 'streak30', icon: '🏆', name: L('Unstoppable', 'अजेय'), desc: L('30-day streak', '30 दिन लगातार'), ok: c => c.streak >= 30 },
  { id: 'master1', icon: '🌟', name: L('Skill Unlocked', 'कौशल सीखा'), desc: L('Master your first skill', 'पहला कौशल सीख लो'), ok: c => c.mastered >= 1 },
  { id: 'master10', icon: '💎', name: L('Skill Collector', 'कौशल संग्रहकर्ता'), desc: L('Master 10 skills', '10 कौशल सीख लो'), ok: c => c.mastered >= 10 },
  { id: 'master25', icon: '🧠', name: L('Big Brain', 'तेज़ दिमाग़'), desc: L('Master 25 skills', '25 कौशल सीख लो'), ok: c => c.mastered >= 25 },
  { id: 'perfect', icon: '💯', name: L('Perfect Run', 'शानदार दौर'), desc: L('Get every answer right in a session of 8+', '8+ प्रश्नों में सब सही'), ok: c => c.perfect },
  { id: 'comeback', icon: '💪', name: L('Comeback Kid', 'हार नहीं मानी'), desc: L('Fix 5 mistakes with a hint', 'संकेत से 5 गलतियाँ सुधारो'), ok: c => c.recovered >= 5 },
  { id: 'stars100', icon: '⭐', name: L('100 Stars', '100 तारे'), desc: L('Collect 100 stars', '100 तारे जमा करो'), ok: c => c.stars >= 100 },
  { id: 'stars500', icon: '🌠', name: L('500 Stars', '500 तारे'), desc: L('Collect 500 stars', '500 तारे जमा करो'), ok: c => c.stars >= 500 },
  { id: 'calm', icon: '🌬️', name: L('Calm Mind', 'शांत मन'), desc: L('Take your first brain break', 'पहला दिमाग़ी विराम लो'), ok: c => c.calm >= 1 },
  { id: 'calm7', icon: '🧘', name: L('Seven Breaks', 'सात विराम'), desc: L('Take seven brain breaks', 'सात बार दिमाग़ी विराम लो'), ok: c => c.calm >= 7 },
  { id: 'allround', icon: '🛂', name: L('All-Rounder', 'ऑल-राउंडर'), desc: L('Fill a weekly passport: every subject stamped', 'साप्ताहिक पासपोर्ट भरो: हर विषय पर मुहर'), ok: c => c.passes >= 1 },
  { id: 'allround4', icon: '🌍', name: L('Explorer of Everything', 'हर विषय का खोजी'), desc: L('Fill four weekly passports', 'चार साप्ताहिक पासपोर्ट भरो'), ok: c => c.passes >= 4 },
  { id: 'brave10', icon: '🦁', name: L('Brave Learner', 'बहादुर सीखने वाला'), desc: L('Get 10 right in a subject that needs work', 'कमज़ोर विषय में 10 सही उत्तर दो'), ok: c => c.brave >= 10 },
  { id: 'hard25', icon: '🏔️', name: L('Challenge Climber', 'चुनौती पर्वतारोही'), desc: L('Get 25 challenge questions right', '25 चुनौती प्रश्न सही करो'), ok: c => c.hard >= 25 },
  { id: 'story1', icon: '📖', name: L('Story Traveller', 'कहानी का सफ़र'), desc: L('Finish your first moral story', 'पहली नैतिक कहानी पूरी करो'), ok: c => c.stories >= 1 },
  { id: 'story3', icon: '🪔', name: L('Three Lamps', 'तीन दीप'), desc: L('Finish three moral stories', 'तीन नैतिक कहानियाँ पूरी करो'), ok: c => c.stories >= 3 },
  { id: 'fable1', icon: '📜', name: L('Story Ears', 'कहानी वाले कान'), desc: L('Finish your first Story Time fable: listen, answer and speak', 'कथा-माला की पहली कहानी पूरी करो: सुनो, उत्तर दो और बोलो'), ok: c => c.fables >= 1 },
  { id: 'fable10', icon: '🐘', name: L('Panchatantra Pro', 'पंचतंत्र के उस्ताद'), desc: L('Finish ten Story Time fables', 'कथा-माला की दस कहानियाँ पूरी करो'), ok: c => c.fables >= 10 },
  { id: 'braveears', icon: '👂', name: L('Brave Ears', 'बहादुर कान'), desc: L('Make 10 brave tries in Story Time', 'कथा-माला में 10 बहादुर कोशिशें करो'), ok: c => c.braveTries >= 10 },
  { id: 'quest1', icon: '🧭', name: L('Own Compass', 'अपनी दिशा'), desc: L('Choose and finish a daily quest', 'दैनिक लक्ष्य चुनकर पूरा करो'), ok: c => c.quests >= 1 },
  { id: 'quest5', icon: '🗺️', name: L('Five Roads', 'पाँच राहें'), desc: L('Finish five daily quests', 'पाँच दैनिक लक्ष्य पूरे करो'), ok: c => c.quests >= 5 },
];
export const BADGE_IDS = BADGES.map(b => b.id);

export const levelIndex = stars => { let i = 0; for (let k = 0; k < LEVELS.length; k++) if (stars >= LEVELS[k].min) i = k; return i; };
export function levelInfo(stars) {
  const s = Math.max(0, stars | 0), i = levelIndex(s), cur = LEVELS[i], nxt = LEVELS[i + 1] || null;
  return { index: i, level: cur, next: nxt, toNext: nxt ? nxt.min - s : 0, frac: nxt ? (s - cur.min) / (nxt.min - cur.min) : 1 };
}
export const freshRw = stars => ({ badges: {}, lvl: levelIndex(stars || 0), bonusDay: null, startDay: null, gold: 0, rec: 0, hard: 0, brave: 0, passWeek: null, passes: 0 });
const rwOf = state => (state.rw || (state.rw = freshRw(state.stars)));

// The Retry step of the guidance loop was answered correctly: a comeback star bonus.
export function comebackReward(state) {
  const rw = rwOf(state);
  rw.rec++; state.stars = (state.stars || 0) + REWARD.comeback;
  return REWARD.comeback;
}

// First session of the day earns a small "you showed up" star. Once per day, so start/quit cannot farm stars.
export function startReward(state, day) {
  const rw = rwOf(state);
  if (rw.startDay === day) return 0;
  rw.startDay = day; state.stars = (state.stars || 0) + REWARD.start;
  return REWARD.start;
}

// Call when a session ends (completed=true only when every planned step was answered) and on Home.
// -> summary of what was newly earned; everything is empty when nothing is new.
// passport (optional, from drive.js): a filled weekly passport pays REWARD.passport once per week.
export function settle(state, { stats = null, completed = false, day, streakNow, mission = false, passport = null }) {
  const rw = rwOf(state), out = { gold: 0, bonus: 0, badges: [], levelUp: null, passport: 0 };
  if (passport && passport.done && rw.passWeek !== passport.week) { rw.passWeek = passport.week; rw.passes = (rw.passes || 0) + 1; out.passport = REWARD.passport; state.stars += REWARD.passport; }
  if (stats && completed && stats.asked >= REWARD.goldMinAsked) { out.gold = REWARD.gold; rw.gold++; state.stars += REWARD.gold; }
  const td = state.days[day];
  if (td && td.done && rw.bonusDay !== day) {
    rw.bonusDay = day;
    out.bonus = REWARD.mission + Math.min(REWARD.streakCap, Math.max(0, streakNow)) * 2;
    state.stars += out.bonus;
  }
  const ctx = {
    stars: state.stars, streak: streakNow, sessions: state.log.length > 0 ? 1 : 0, perfect: !!(stats && stats.asked >= REWARD.perfectMin && stats.correct === stats.asked),
    recovered: rw.rec, mastered: Object.values(state.skills).filter(s => s.m).length, missions: Object.values(state.days).filter(d => d.done).length,
    calm: state.wellbeing ? state.wellbeing.breaks || 0 : 0,
    stories: state.stories ? Object.values(state.stories).filter(r => r && r.done).length : 0,
    quests: state.quests ? state.quests.total || 0 : 0,
    fables: state.fables ? Object.values(state.fables).filter(r => r && r.read && r.heard && r.spoke).length : 0,
    braveTries: state.fables ? Object.values(state.fables).reduce((a, r) => a + ((r && r.brave) || 0), 0) : 0,
    passes: rw.passes || 0, brave: rw.brave || 0, hard: rw.hard || 0,
  };
  for (const b of BADGES) if (!rw.badges[b.id] && b.ok(ctx)) { rw.badges[b.id] = day; out.badges.push(b.id); }
  const li = levelIndex(state.stars);
  if (li > rw.lvl) { out.levelUp = { from: rw.lvl, to: li }; }
  rw.lvl = Math.max(rw.lvl, li);
  return out;
}
// Two settle results as one, for rewards earned in one place and shown in another.
export function mergeRewards(a, b) {
  if (!a) return b; if (!b) return a;
  const lv = a.levelUp && b.levelUp ? { from: Math.min(a.levelUp.from, b.levelUp.from), to: Math.max(a.levelUp.to, b.levelUp.to) } : (a.levelUp || b.levelUp || null);
  return { gold: (a.gold || 0) + (b.gold || 0), bonus: (a.bonus || 0) + (b.bonus || 0), passport: (a.passport || 0) + (b.passport || 0),
    badges: [...a.badges, ...b.badges.filter(x => !a.badges.includes(x))], levelUp: lv };
}
export const isEmpty = r => !r.gold && !r.bonus && !r.passport && !r.badges.length && !r.levelUp;
