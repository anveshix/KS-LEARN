// English Coach: where the learner stands, a 20-question level check, a booster and Talk Time.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { EN_GROUPS, levelReport, LEVEL_NAME, band, TALK, WRITE_CHECK } from '../core/english.js';

const S = {
  title: L('English Coach', 'इंग्लिश कोच'),
  intro: L('Grammar, tenses, nouns, articles and everyday talking. First find your level, then practise exactly what is weak.', 'व्याकरण, काल, संज्ञा, articles और रोज़ की बातचीत। पहले अपना स्तर जानो, फिर ठीक वही अभ्यास करो जो कमज़ोर है।'),
  check: L('Check my English level', 'मेरे अंग्रेज़ी का स्तर जाँचो'),
  checkNote: L('20 questions, about 8 minutes. Nothing is scored against you. It shows what to practise first.', '20 प्रश्न, लगभग 8 मिनट। कोई अंक नहीं कटते। यह बताता है कि पहले क्या अभ्यास करना है।'),
  booster: L('Start the booster', 'बूस्टर शुरू करो'),
  boosterNote: L('18 questions on your weakest topics, with a short lesson the first time.', 'तुम्हारे सबसे कमज़ोर विषयों पर 18 प्रश्न, पहली बार छोटे पाठ के साथ।'),
  last: L('Your level in the last check', 'पिछली जाँच में तुम्हारा स्तर'),
  topics: L('Your topics', 'तुम्हारे विषय'),
  talk: L('Talk Time: speak and write', 'Talk Time: बोलो और लिखो'),
  talkNote: L('Listen to the model, say it aloud in your own words, then write three sentences. Speak slowly and look at the listener.', 'नमूना सुनो, अपने शब्दों में ज़ोर से बोलो, फिर तीन वाक्य लिखो। धीरे बोलो और सुनने वाले की ओर देखो।'),
  listen: L('Listen', 'सुनो'),
  your: L('Your turn', 'अब तुम्हारी बारी'),
  checklist: L('Before you finish writing, check:', 'लिखने के बाद जाँचो:'),
  back: L('Back to home', 'मुख्य पृष्ठ'),
  strong: L('Strong', 'मज़बूत'), ok: L('Getting there', 'ठीक है'), weak: L('Needs practice', 'अभ्यास चाहिए'), none: L('Not checked', 'जाँचा नहीं'),
  homeLine: L('Grammar and talking', 'व्याकरण और बातचीत'),
  open: L('Open', 'खोलो'),
  yourLevel: L('Your English is at', 'तुम्हारी अंग्रेज़ी है'),
  strongT: L('Strong topics', 'मज़बूत विषय'), weakT: L('Practise first', 'पहले अभ्यास करो'),
  reset: L('Easy skills the app had assumed you knew are now back on your list.', 'जो आसान कौशल ऐप ने मान लिए थे कि तुम्हें आते हैं, वे अब तुम्हारी सूची में वापस हैं।'),
  perfect: L('No weak topic found. The booster will give you hard practice.', 'कोई कमज़ोर विषय नहीं मिला। बूस्टर तुम्हें कठिन अभ्यास देगा।'),
  correct: L('correct', 'सही'),
};
let last = null; // last level report of this visit (never stored)

export function createEnglishUI(ctx) {
  const { getState, h, mount, go, header, nav, u, t, getSkills, startCheck, startBooster, startSkill, speak, canSpeak, skillStatus, unlocked } = ctx;

  function homeTile() {
    return xtile('english', '✍️', u(S.title), u(S.homeLine));
  }

  const pct = r => `${Math.round(r * 100)}%`;
  function reportCard(rep, reset = []) {
    last = rep;
    const weakG = rep.groups.filter(g => band(g.pct) === 'weak' || band(g.pct) === 'ok' && g.pct < 0.6), strongG = rep.groups.filter(g => band(g.pct) === 'strong');
    const gname = id => u(EN_GROUPS.find(g => g.id === id).name);
    return h('section', { class: 'card enc-today' },
      h('div', { class: 'eyebrow' }, `🗣️ ${u(S.title)}`),
      h('h2', {}, `${u(S.yourLevel)}: ${u(LEVEL_NAME(rep.level))}`),
      h('p', { class: 'muted' }, `${rep.correct}/${rep.total} ${u(S.correct)}`),
      h('ul', { class: 'eng-groups' }, rep.groups.filter(g => g.n).map(g => h('li', {}, `${EN_GROUPS.find(x => x.id === g.id).ico} ${gname(g.id)}: `, h('b', {}, `${g.ok}/${g.n} · ${u(S[band(g.pct)])}`)))),
      strongG.length ? h('p', {}, h('b', {}, `${u(S.strongT)}: `), strongG.map(g => gname(g.id)).join(', ')) : null,
      weakG.length ? h('p', {}, h('b', {}, `${u(S.weakT)}: `), weakG.map(g => gname(g.id)).join(', ')) : h('p', {}, u(S.perfect)),
      reset.length ? h('p', { class: 'muted small' }, u(S.reset)) : null,
      h('button', { class: 'btn primary', onclick: () => startBooster(rep.weak) }, u(S.booster)));
  }

  function groupCard(g) {
    const st = getState().skills, day = ctx.today();
    const all = getSkills(), rows = g.skills.map(id => all.find(s => s.id === id)).filter(Boolean);
    const done = rows.filter(sk => st[sk.id] && st[sk.id].m).length;
    return h('details', { class: 'card grade-card' },
      h('summary', {}, h('b', {}, `${g.ico} ${u(g.name)}`), h('small', { class: 'muted' }, `${done}/${rows.length}`)),
      h('ul', { class: 'skills' }, rows.map(sk => {
        const s = st[sk.id], status = skillStatus(sk, st, day, unlocked);
        return h('li', { class: `sk ${status}` }, h('button', { class: 'sk-btn', onclick: () => startSkill(sk.id) },
          h('span', { class: 'sk-title' }, `${t(sk.title)} · ${u(L('Class', 'कक्षा'))} ${sk.grade}`),
          h('span', { class: `pill ${status}` }, u(ctx.T[status])),
          status === 'locked' ? null : h('div', { class: 'bar thin', role: 'progressbar', 'aria-label': t(sk.title), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round((s ? s.p : 0) * 100)) }, h('i', { style: `width:${Math.round((s ? s.p : 0) * 100)}%` }))));
      })));
  }

  function talkCard([ico, te, th, model, task]) {
    return h('details', { class: 'card enc-card' },
      h('summary', {}, h('span', { class: 'enc-ico', 'aria-hidden': 'true' }, ico), h('span', {}, u(L(te, th)))),
      h('p', { class: 'enc-wow' }, `“${model}”`),
      canSpeak() ? h('button', { class: 'btn small', onclick: () => speak(model) }, `🔊 ${u(S.listen)}`) : null,
      h('p', {}, h('b', {}, `${u(S.your)}: `), task));
  }

  function viewEnglish() {
    mount(header(), h('main', { class: 'wrap' },
      h('section', { class: 'card' },
        h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.back)}`),
        h('h1', {}, `🗣️ ${u(S.title)}`), h('p', {}, u(S.intro)),
        last ? h('p', {}, h('b', {}, `${u(S.last)}: `), u(LEVEL_NAME(last.level))) : null,
        h('div', { class: 'row' },
          h('div', {}, h('button', { class: 'btn primary', onclick: () => startCheck() }, u(S.check)), h('p', { class: 'muted small' }, u(S.checkNote))),
          h('div', {}, h('button', { class: 'btn', onclick: () => startBooster(last ? last.weak : []) }, u(S.booster)), h('p', { class: 'muted small' }, u(S.boosterNote))))),
      h('section', { class: 'card' }, h('h2', {}, u(L('Word Garden & Reading', 'शब्द उद्यान और पठन'))),
        h('p', {}, u(L('Explore meanings and similar words, then read a short story step by step.', 'शब्दों के अर्थ और मिलते-जुलते शब्द खोजो, फिर छोटी कहानी धीरे-धीरे पढ़ो।'))),
        h('button', { class: 'btn primary', onclick: () => go('word-garden') }, u(L('Open Word Garden', 'शब्द उद्यान खोलो')))),
      h('h2', { class: 'sec-h' }, u(S.topics)), EN_GROUPS.map(groupCard),
      h('details', { class: 'card grade-card' }, h('summary', {}, h('b', {}, `🎤 ${u(S.talk)}`), h('small', { class: 'muted' }, `${TALK.length}`)),
        h('p', { class: 'muted' }, u(S.talkNote)),
        h('p', {}, h('b', {}, u(S.checklist)), h('ul', {}, WRITE_CHECK.map(c => h('li', {}, u(c))))),
        h('div', { class: 'enc-list' }, TALK.map(talkCard)))), nav('home'));
  }
  return { viewEnglish, homeTile, reportCard, levelReport };
}
