// English coach logic (no DOM): a placement check, a level report, and a booster plan.
// The check is a measurement: it asks one question per topic, writes nothing, and its only
// effect is to un-assume any easy skill the child clearly does not have (see applyCheck).
import { L } from './i18n.js';
import { newSkillState } from './mastery.js';

export const EN_GROUPS = [
  { id: 'nouns', ico: '🏷️', name: L('Nouns, articles & pronouns', 'संज्ञा, article और सर्वनाम'),
    skills: ['e.c3_noun', 'e.plural', 'e.article', 'e.noun_kind', 'e.noun_count', 'e.the', 'e.pron'] },
  { id: 'verbs', ico: '⏱️', name: L('Verbs & tenses', 'क्रिया और काल'),
    skills: ['e.be', 'e.has', 'e.svagree', 'e.past', 'e.tense1', 'e.tense2', 'e.tense_id', 'e.modal'] },
  { id: 'sentences', ico: '🧩', name: L('Building sentences', 'वाक्य बनाना'),
    skills: ['e.pos', 'e.adverb', 'e.prep', 'e.conj', 'e.punct', 'e.wh', 'e.order', 'e.errfix', 'e.para', 'e.compare'] },
  { id: 'comm', ico: '🗣️', name: L('Everyday communication', 'रोज़मर्रा की बातचीत'),
    skills: ['e.polite', 'e.convo', 'e.register'] },
  { id: 'words', ico: '📖', name: L('Words & reading', 'शब्द और पठन'),
    skills: ['e.c3_opp', 'e.vocab', 'e.syn', 'e.ant', 'e.idiom', 'e.spell4', 'e.spell6', 'e.read'] },
];
export const groupOf = id => EN_GROUPS.find(g => g.skills.includes(id));

// One question per topic, easiest first: 20 questions that reach from class 3 to class 6.
export const CHECK_SKILLS = ['e.c3_noun', 'e.c3_opp', 'e.plural', 'e.be', 'e.article', 'e.noun_kind', 'e.the', 'e.pron', 'e.svagree', 'e.tense1',
  'e.conj', 'e.punct', 'e.polite', 'e.vocab', 'e.tense2', 'e.modal', 'e.errfix', 'e.register', 'e.tense_id', 'e.para'];
export const checkPlan = skills => CHECK_SKILLS.filter(id => skills.some(s => s.id === id)).map(skill => ({ kind: 'skill', skill }));

const PASS = { 3: 0.5, 4: 0.6, 5: 0.6, 6: 0.6 };
// results: [{ sk, ok }] -> { level, byGrade, groups, weak, total, correct }
export function levelReport(results) {
  const byGrade = {};
  for (const { sk, ok } of results) { const g = byGrade[sk.grade] || (byGrade[sk.grade] = { n: 0, ok: 0 }); g.n++; g.ok += ok ? 1 : 0; }
  let level = 2;
  for (const g of [3, 4, 5, 6]) { const r = byGrade[g]; if (r && r.ok / r.n >= PASS[g]) level = g; else if (r) break; }
  const groups = EN_GROUPS.map(g => {
    const rs = results.filter(r => g.skills.includes(r.sk.id)), ok = rs.filter(r => r.ok).length;
    return { id: g.id, n: rs.length, ok, pct: rs.length ? ok / rs.length : null };
  });
  return { level, byGrade, groups, weak: results.filter(r => !r.ok).map(r => r.sk.id), total: results.length, correct: results.filter(r => r.ok).length };
}
export const LEVEL_NAME = n => (n >= 3 ? L(`Class ${n} level`, `कक्षा ${n} का स्तर`) : L('Below class 3 basics', 'कक्षा 3 की बुनियाद से नीचे'));
export const band = pct => (pct == null ? 'none' : pct >= 0.75 ? 'strong' : pct >= 0.5 ? 'ok' : 'weak');

// A skill the app fast-tracked for an older child (never practised) that the check just got wrong
// goes back to a normal start, so the gap is taught instead of hidden. Returns the ids reset.
export function applyCheck(st, results) {
  const reset = [];
  for (const { sk, ok } of results) {
    const s = st[sk.id];
    if (!ok && s && (s.fast || s.m) && !s.last) { st[sk.id] = newSkillState(false); reset.push(sk.id); }
  }
  return reset;
}

// Booster: weakest topics first (plus any unmastered prerequisite), each repeated and interleaved,
// the first visit to a skill teaching it. Nothing weak? Then hard practice on the top skills.
export function boosterPlan(skills, st, weak = [], total = 18) {
  const by = Object.fromEntries(skills.map(s => [s.id, s])), eng = skills.filter(s => s.strand === 'e');
  const open = id => by[id] && st[id] && !st[id].m;
  const want = [];
  const add = id => { if (by[id] && !want.includes(id)) want.push(id); };
  for (const id of weak) { for (const p of by[id]?.pre || []) if (open(p) && by[p].strand === 'e') add(p); add(id); }
  const rest = eng.filter(s => open(s.id)).sort((a, b) => a.grade - b.grade);
  for (const s of rest) { if (want.length >= 6) break; if (s.pre.every(p => !open(p))) add(s.id); }
  const hard = want.length === 0;
  const pool = (hard ? eng.filter(s => s.grade >= 5).sort((a, b) => b.grade - a.grade).map(s => s.id) : want).slice(0, 6);
  if (!pool.length) return [];
  const seen = new Set(), plan = [];
  for (let i = 0; plan.length < total; i++) {
    const id = pool[i % pool.length], first = !seen.has(id) && !hard;
    seen.add(id); plan.push({ kind: 'skill', skill: id, ...(first ? { teach: true } : {}), ...(hard ? { hard: true } : {}) });
  }
  return plan;
}

// Talk Time: speak and write prompts. The learner reads the model aloud, then says and writes their own.
export const TALK = [
  ['🙋', 'Introduce yourself', 'अपना परिचय दो', 'Hello, my name is Aman. I am eleven years old and I study in class six. My favourite subject is science.', 'Say your own name, age, class and favourite subject.'],
  ['🤲', 'Ask politely', 'विनम्रता से माँगो', 'Excuse me, ma\'am. May I please borrow your marker? Thank you very much.', 'Ask for something in class using excuse me, may I and please.'],
  ['🌅', 'Describe your day', 'अपना दिन बताओ', 'I wake up at six. Then I brush my teeth and have breakfast. After school I play with my friends. In the evening I do my homework.', 'Tell your day with first, then, after that and in the evening.'],
  ['📞', 'Make a phone call', 'फ़ोन पर बात करो', 'Hello, this is Meera speaking. May I speak to Riya, please? Thank you, I will call again later.', 'Practise a polite call with a friend\'s family.'],
  ['💭', 'Share an opinion', 'अपनी राय दो', 'I think children should read every day because it makes them smarter. What do you think?', 'Say what you think and give one reason with because.'],
  ['🖼️', 'Describe a place', 'किसी जगह का वर्णन करो', 'In the picture I can see a river, two boats and many birds. It looks peaceful because the water is calm.', 'Describe a picture or a place you like using can see and looks.'],
  ['📚', 'Tell a story', 'कहानी सुनाओ', 'Once upon a time, there was a clever crow. One day, he was very thirsty. In the end, he dropped stones into the jug and drank the water.', 'Tell a short story with a beginning, a middle and an end.'],
  ['🧭', 'Give directions', 'रास्ता बताओ', 'Go straight, turn left at the temple, and you will see the post office on your right.', 'Explain the way from your home to your school.'],
  ['🙏', 'Say sorry', 'माफ़ी माँगो', 'I am sorry for being late. The bus broke down on the way. I will leave earlier next time.', 'Say sorry, give the reason and say what you will do next time.'],
  ['🎉', 'Invite a friend', 'दोस्त को बुलाओ', 'Would you like to come to my birthday party on Sunday? It will be at four o\'clock. It will be fun!', 'Invite a friend and say the day, the time and the place.'],
];
export const WRITE_CHECK = [
  L('Does every sentence start with a capital letter and end with . ? or !', 'क्या हर वाक्य बड़े अक्षर से शुरू और . ? या ! पर खत्म है?'),
  L('Is the verb tense right (every day / yesterday / tomorrow)?', 'क्या क्रिया का काल सही है (every day / yesterday / tomorrow)?'),
  L('Does the verb match the subject (she goes, they go)?', 'क्या क्रिया कर्ता से मेल खाती है (she goes, they go)?'),
  L('Did I use a, an or the correctly?', 'क्या मैंने a, an या the सही लगाया?'),
  L('Did I use a polite word (please, thank you, sorry)?', 'क्या मैंने विनम्र शब्द (please, thank you, sorry) लगाया?'),
];
