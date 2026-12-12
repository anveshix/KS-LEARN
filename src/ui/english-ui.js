// English Coach: where the learner stands, a 20-question level check, a booster and Talk Time.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { EN_GROUPS, levelReport, LEVEL_NAME, band, WRITE_CHECK } from '../core/english.js';
import { TALK_CARDS, TALK_LEVELS, talkById, talkProgress, markTalk, talkSummary, SAID_STARS, BRAVE_STARS } from '../core/talk.js';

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
  talkNote: L('24 talks in three levels. Listen to the model, say it your own way, then try the brave voice for more stars. Nothing you say is recorded.', 'तीन स्तरों में 24 बातचीत। नमूना सुनो, अपने ढंग से बोलो, फिर ज़्यादा सितारों के लिए बहादुर आवाज़ आज़माओ। तुम्हारी आवाज़ रिकॉर्ड नहीं होती।'),
  step1: L('1. Listen', '1. सुनो'), step2: L('2. Say it your way', '2. अपने ढंग से बोलो'), step3: L('3. Brave voice', '3. बहादुर आवाज़'),
  readModel: L('Read it aloud once with the model, slowly.', 'नमूने के साथ एक बार धीरे-धीरे ज़ोर से पढ़ो।'),
  starters: L('Sentence starters', 'वाक्य की शुरुआत'),
  ticks: [L('I said full sentences', 'मैंने पूरे वाक्य बोले'), L('I spoke slowly and clearly', 'मैंने धीरे और साफ़ बोला'), L('I added my own idea', 'मैंने अपनी बात जोड़ी')],
  tickNote: L('Tick what is true. Two ticks are enough to go on.', 'जो सच है उस पर टिक करो। आगे बढ़ने के लिए दो टिक काफ़ी हैं।'),
  saidIt: L('I said it!', 'मैंने बोल दिया!'),
  braveGo: L('I did the brave voice!', 'मैंने बहादुर आवाज़ में बोला!'),
  braveSkip: L('Not today', 'आज नहीं'),
  braveWhy: L('Harder, so it gives 2 stars the first time. Feeling a little nervous is normal; that is what makes it brave.', 'थोड़ा कठिन है, इसलिए पहली बार 2 सितारे। थोड़ी घबराहट होना सामान्य है; इसी से यह बहादुरी है।'),
  write: L('Now write three sentences in your notebook, then check them:', 'अब अपनी कॉपी में तीन वाक्य लिखो, फिर जाँचो:'),
  praiseSaid: [L('You used your voice. That is how English grows.', 'तुमने अपनी आवाज़ का इस्तेमाल किया। ऐसे ही अंग्रेज़ी बढ़ती है।'), L('Clear and full sentences. Well done!', 'साफ़ और पूरे वाक्य। शाबाश!')],
  praiseBrave: [L('Brave voice! You did the harder one.', 'बहादुर आवाज़! तुमने कठिन वाला किया।'), L('No screen, your own words. That is real speaking.', 'बिना स्क्रीन, अपने शब्दों में। यही असली बोलना है।')],
  allTalks: L('All talks', 'सभी बातचीत'),
  nextTalk: L('Next talk', 'अगली बातचीत'),
  said: L('said', 'बोली'), braveDone: L('brave', 'बहादुर'),
  starsNow: L('stars', 'सितारे'),
  grownUp: L('Ask a grown-up or a friend to listen. Speaking to a real person is the best practice.', 'किसी बड़े या दोस्त से सुनने को कहो। असली व्यक्ति से बोलना सबसे अच्छा अभ्यास है।'),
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
  const { getState, h, mount, go, header, nav, u, t, getSkills, startCheck, startBooster, startSkill, speak, canSpeak, skillStatus, unlocked, persist, today, toast, confetti, settleNow } = ctx;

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

  function talkRow(c) {
    const p = talkProgress(getState(), c.id);
    const mark = p.brave ? '🦁' : p.said ? '✅' : '';
    return h('button', { class: `btn talk-row${p.said ? ' done' : ''}`, onclick: () => go('english/talk/' + c.id) },
      h('span', { 'aria-hidden': 'true' }, c.ico), ' ', h('span', {}, u(c.title)), mark ? h('span', { class: 'talk-mark', 'aria-label': u(p.brave ? S.braveDone : S.said) }, ` ${mark}`) : null);
  }

  function talkSection() {
    const sum = talkSummary(getState());
    return h('details', { class: 'card grade-card', open: sum.said > 0 && sum.said < sum.total },
      h('summary', {}, h('b', {}, `🎤 ${u(S.talk)}`), h('small', { class: 'muted' }, `✅ ${sum.said}/${sum.total} · 🦁 ${sum.brave}`)),
      h('p', { class: 'muted' }, u(S.talkNote)),
      TALK_LEVELS.map(lv => h('div', { class: 'talk-level' },
        h('h3', {}, `${lv.ico} ${u(lv.name)}`),
        h('div', { class: 'talk-grid' }, TALK_CARDS.filter(c => c.level === lv.id).map(talkRow)))));
  }

  const pick = a => a[Math.floor(Math.random() * a.length)];
  function viewTalk(id) {
    const c = talkById(id);
    if (!c) { go('english'); return; }
    const stage = h('section', { class: 'card talk-stage', 'aria-live': 'polite' });
    const head = h('section', { class: 'card' },
      h('button', { class: 'btn ghost small', onclick: () => go('english') }, `← ${u(S.allTalks)}`),
      h('h1', {}, `${c.ico} ${u(c.title)}`),
      h('p', {}, u(c.task)));
    mount(header(), h('main', { class: 'wrap narrow' }, head, stage), nav('home'));
    const award = kind => {
      const got = markTalk(getState(), c.id, kind, today());
      if (got) { const st = getState(); st.stars = (st.stars || 0) + got; }
      persist();
      if (got) { settleNow && settleNow(); confetti && confetti(kind === 'brave' ? 40 : 20); toast && toast(`+${got} ⭐`); }
      return got;
    };

    function listen() {
      stage.replaceChildren(
        h('div', { class: 'eyebrow' }, u(S.step1)),
        h('p', { class: 'enc-wow' }, `“${c.model}”`),
        canSpeak() ? h('button', { class: 'btn', onclick: () => speak(c.model) }, `🔊 ${u(S.listen)}`) : null,
        h('p', { class: 'muted small' }, u(S.readModel)),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: say }, `${u(S.your)} →`)));
    }

    function say() {
      const go2 = h('button', { class: 'btn primary', disabled: true }, `✓ ${u(S.saidIt)}`);
      const boxes = S.ticks.map(r => h('input', { type: 'checkbox' }));
      const sync = () => { go2.disabled = boxes.filter(b => b.checked).length < 2; };
      boxes.forEach(b => b.addEventListener('change', sync));
      go2.addEventListener('click', () => { const got = award('said'); brave(got); });
      stage.replaceChildren(
        h('div', { class: 'eyebrow' }, u(S.step2)),
        h('p', {}, h('b', {}, u(c.task))),
        h('p', { class: 'muted small' }, `${u(S.starters)}:`),
        h('ul', { class: 'talk-starters' }, c.starters.map(x => h('li', {}, x))),
        h('div', { class: 'fb-rubric' }, S.ticks.map((r, i) => h('label', { class: 'fb-tick' }, boxes[i], h('span', {}, u(r))))),
        h('p', { class: 'muted small' }, u(S.tickNote)),
        h('div', { class: 'actions' }, h('button', { class: 'btn ghost', onclick: listen }, `← ${u(S.step1)}`), go2),
        h('p', { class: 'muted small' }, u(S.grownUp)));
    }

    function brave(gotSaid) {
      stage.replaceChildren(
        h('p', { class: 'verdict' }, `🌟 ${u(pick(S.praiseSaid))}`),
        gotSaid ? h('p', { class: 'story-stars' }, `⭐ +${SAID_STARS} ${u(S.starsNow)}`) : null,
        h('div', { class: 'eyebrow' }, u(S.step3)),
        h('h2', {}, `🦁 ${u(c.brave)}`),
        h('p', { class: 'muted small' }, u(S.braveWhy)),
        h('div', { class: 'actions' },
          h('button', { class: 'btn brave primary', onclick: () => end(award('brave'), true) }, `🦁 ${u(S.braveGo)}`),
          h('button', { class: 'btn ghost', onclick: () => end(0, false) }, u(S.braveSkip))));
    }

    function end(got, wasBrave) {
      const i = TALK_CARDS.indexOf(c), next = TALK_CARDS[(i + 1) % TALK_CARDS.length];
      const sum = talkSummary(getState());
      stage.replaceChildren(
        wasBrave ? h('p', { class: 'verdict' }, `🦁 ${u(pick(S.praiseBrave))}`) : null,
        got ? h('p', { class: 'story-stars' }, `⭐ +${BRAVE_STARS} ${u(S.starsNow)}`) : null,
        h('p', {}, h('b', {}, u(S.write))),
        h('ul', {}, WRITE_CHECK.map(x => h('li', {}, u(x)))),
        h('p', { class: 'muted small' }, `✅ ${sum.said}/${sum.total} · 🦁 ${sum.brave}`),
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', onclick: () => go('english/talk/' + next.id) }, `${u(S.nextTalk)}: ${next.ico} →`),
          h('button', { class: 'btn ghost', onclick: () => go('english') }, u(S.allTalks))),
        ctx.feedback ? ctx.feedback('talk') : null);
    }
    listen();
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
      talkSection()), nav('home'));
  }
  return { viewEnglish, viewTalk, homeTile, reportCard, levelReport };
}
