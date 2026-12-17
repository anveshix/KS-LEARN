// Story Time (कथा-माला): Panchatantra and Hitopadesha fables. Routes: #fables, #fables/<id>.
// One fable is three steps: hear or read the story, a listening check, and a speaking check.
// Built for a sensitive learner: a wrong answer is "not yet", never red; trying again after a
// miss, or listening without the words ("brave ears"), counts as a brave try and is praised.
// Saved: first-finish dates, the best listening score, brave-try counts. Never the answers,
// never anything said aloud (there is no microphone; the child ticks a short rubric).
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { unpack } from '../core/encyclopedia.js';
import {
  FABLE_INDEX, LISTEN_N, STARS, fableProgress, fableDone, markRead, markListen, markSpoke, noteBrave,
  storyOfDay, fableSummary,
} from '../core/fables.js';
import PACK from './fables-packed.js';

let cache = null;
// Tests (which run the sources, not the packed build) hand the fables over directly.
export const primeFables = list => { cache = list; };
const load = async () => cache || (cache = await unpack(PACK));
const pick = a => a[Math.floor(Math.random() * a.length)];

const S = {
  title: L('Story Time', 'कथा-माला'),
  intro: L('Panchatantra and Hitopadesha stories, a thousand years old and still funny. Listen, read, then show your listening ears and your speaking voice.',
    'पंचतंत्र और हितोपदेश की कहानियाँ — हज़ार साल पुरानी, फिर भी मज़ेदार। सुनो, पढ़ो, फिर दिखाओ कि तुम्हारे कान कितने तेज़ हैं और आवाज़ कितनी साफ़।'),
  homeLine: L('A new fable every day', 'हर दिन एक नई कहानी'),
  today: L("Today's story", 'आज की कहानी'),
  pt: L('Panchatantra', 'पंचतंत्र'), hp: L('Hitopadesha', 'हितोपदेश'),
  loading: L('Opening the story box…', 'कहानियों का संदूक खुल रहा है…'),
  loadFail: L('The stories could not open on this device. Please reload the page.', 'इस डिवाइस पर कहानियाँ नहीं खुलीं। पेज फिर से खोलो।'),
  back: L('All stories', 'सभी कहानियाँ'), home: L('Back to home', 'मुख्य पृष्ठ'),
  stepStory: L('Story', 'कहानी'), stepListen: L('Listening check', 'सुनने की जाँच'), stepSpeak: L('Speaking', 'बोलना'),
  words: L('Words to catch', 'ये शब्द पकड़ो'),
  wordsNote: L('Listen for these words in the story.', 'कहानी में इन शब्दों को सुनो।'),
  listenRead: L('Listen and read', 'सुनो और पढ़ो'), read: L('Read it myself', 'खुद पढ़ूँगा'),
  brave: L('Brave ears: listen without the words', 'बहादुर कान: बिना शब्द देखे सुनो'),
  braveNote: L('Harder, so every right answer later gives 2 stars instead of 1.', 'थोड़ा कठिन, इसलिए बाद में हर सही उत्तर पर 1 नहीं, 2 सितारे।'),
  noVoice: L('Read-aloud is off on this device. Read it yourself, or ask a grown-up to read it to you. A parent can turn on Read aloud in Parent settings.',
    'इस डिवाइस पर पढ़कर सुनाना बंद है। खुद पढ़ो, या किसी बड़े से पढ़कर सुनाने को कहो। माता-पिता इसे पैरेंट सेटिंग में चालू कर सकते हैं।'),
  hearIn: L('Listen in', 'किस भाषा में सुनें'),
  page: L('Page', 'पन्ना'), next: L('Next', 'आगे'), prev: L('Back', 'पीछे'), again: L('Hear it again', 'फिर से सुनो'),
  earsOn: L('Ears on! Listen carefully…', 'कान खड़े करो! ध्यान से सुनो…'),
  peek: L('Show the words', 'शब्द दिखाओ'),
  peekOk: L('Peeking is fine. Brave ears can wait for next time.', 'झाँकना ठीक है। बहादुर कान अगली बार।'),
  moral: L('What the story teaches', 'कहानी की सीख'),
  braveLine: L('Brave like the story', 'कहानी जैसी बहादुरी'),
  toListen: L('Start the listening check', 'सुनने की जाँच शुरू करो'),
  readStar: L('+1 star for the story', 'कहानी के लिए +1 सितारा'),
  q: L('Question', 'प्रश्न'), hearQ: L('Hear the question', 'प्रश्न सुनो'),
  yes: [L('Yes! Sharp ears!', 'हाँ! तेज़ कान!'), L('Right! You were really listening.', 'सही! तुमने सच में ध्यान से सुना।'), L('Correct! Like a clever rabbit!', 'सही! चतुर खरगोश जैसे!'), L('Spot on!', 'बिल्कुल सही!')],
  yesAgain: [L('You got it on the second try. Trying again is what brave learners do!', 'दूसरी कोशिश में सही! दोबारा कोशिश करना ही बहादुरी है!'), L('There it is! You did not give up.', 'मिल गया! तुमने हार नहीं मानी।')],
  notYet: L('Not yet! Brave learners listen again.', 'अभी नहीं! बहादुर बच्चे फिर से सुनते हैं।'),
  breathe: L('Hard means your brain is growing. Hear or read that part, then try once more.', 'कठिन का मतलब है दिमाग बढ़ रहा है। वह हिस्सा सुनो या पढ़ो, फिर एक बार और कोशिश करो।'),
  hearPart: L('Hear that part again', 'वह हिस्सा फिर सुनो'), seePart: L('Read that part', 'वह हिस्सा पढ़ो'),
  nextQ: L('Next question', 'अगला प्रश्न'), seeScore: L('See my score', 'मेरा स्कोर देखो'), toSpeak: L('Now, your speaking voice', 'अब तुम्हारी बोलने की बारी'),
  score: L('first-try answers right', 'पहली कोशिश में सही उत्तर'),
  starsNow: L('stars', 'सितारे'),
  speakIntro: L('Say each answer out loud. Stand up if you like! Nothing is recorded; you tick how it went.', 'हर उत्तर ज़ोर से बोलो। चाहो तो खड़े होकर! कुछ रिकॉर्ड नहीं होता; तुम खुद टिक करो कि कैसा रहा।'),
  hearPrompt: L('Hear it', 'सुनो'),
  rubric: [L('I spoke in a loud, clear voice', 'मैंने ज़ोर से, साफ़ आवाज़ में बोला'), L('I said full sentences', 'मैंने पूरे वाक्य बोले'), L('I kept going, even when it was hard', 'कठिन लगा, फिर भी मैं बोलता रहा')],
  saidIt: L('I said it!', 'मैंने बोल दिया!'),
  grownUp: L('Tip: tell it to someone at home. A listener makes it more fun.', 'सुझाव: घर पर किसी को सुनाओ। सुनने वाला हो तो और मज़ा आता है।'),
  doneTitle: L('Story champion!', 'कहानी का चैंपियन!'),
  praise: [
    L('You listened, you thought, and you spoke. That is three brave things in one story.', 'तुमने सुना, सोचा और बोला। एक कहानी में तीन बहादुरी के काम।'),
    L('Every story you finish makes your ears sharper and your voice stronger.', 'हर पूरी कहानी तुम्हारे कानों को तेज़ और आवाज़ को मज़बूत बनाती है।'),
    L('You kept going till the end. That is what champions do.', 'तुम आख़िर तक डटे रहे। चैंपियन यही करते हैं।'),
  ],
  braveTries: L('brave tries', 'बहादुर कोशिशें'),
  anotherStory: L('Another story', 'दूसरी कहानी'),
  tonight: L('Tonight, tell this story to someone at home in your own words.', 'आज रात घर पर किसी को यह कहानी अपने शब्दों में सुनाओ।'),
  marks: { read: L('heard or read', 'सुनी या पढ़ी'), speak: L('spoken', 'बोली') },
  finished: L('stories finished', 'कहानियाँ पूरी'), ears: L('listening score', 'सुनने का स्कोर'),
  parentTitle: L('Story Time: listening and speaking', 'कथा-माला: सुनना और बोलना'),
  parentNote: L('Listening is checked with four questions after each story; only the best first-try score is kept. Speaking is self-checked with a three-line rubric; nothing is recorded. Brave tries count listening without the words, and trying again after a miss.',
    'हर कहानी के बाद चार प्रश्नों से सुनना जाँचा जाता है; केवल पहली कोशिश का सबसे अच्छा स्कोर रहता है। बोलना तीन पंक्तियों की सूची से बच्चा खुद जाँचता है; कुछ रिकॉर्ड नहीं होता। बहादुर कोशिशें: बिना शब्द देखे सुनना, और चूक के बाद फिर कोशिश करना।'),
  heard: L('stories heard or read', 'कहानियाँ सुनी या पढ़ीं'), checked: L('listening checks', 'सुनने की जाँच'), spoke: L('speaking checks', 'बोलने की जाँच'),
};

export function createFablesUI(ctx) {
  const { getState, h, mount, go, header, nav, persist, today, t, u, settleNow, celebrate, speak = () => {}, canSpeak = () => false, stopSpeak = () => {} } = ctx;
  const mode = () => (getState().profile && getState().profile.lang) || 'bi';
  let hearLang = null;
  const lang = () => hearLang || (mode() === 'hi' ? 'hi' : 'en');
  const say = v => { if (canSpeak()) speak(typeof v === 'string' ? v : v[lang()]); };
  // A story page in "bi" mode shows both languages, one under the other.
  const body = (v, cls = 'fb-text') => (mode() === 'bi'
    ? h('div', { class: cls }, h('p', {}, v.en), h('p', { class: 'fb-hi', lang: 'hi' }, v.hi))
    : h('div', { class: cls }, h('p', { lang: mode() === 'hi' ? 'hi' : 'en' }, t(v))));
  const addStars = n => { if (n > 0) { const st = getState(); st.stars = (st.stars || 0) + n; } };
  const byId = id => (cache || []).find(f => f.id === id) || null;

  function withStories(render) {
    if (cache) { render(); return; }
    mount(header(), h('main', { class: 'wrap narrow' }, h('section', { class: 'card' }, h('p', { role: 'status' }, `📜 ${u(S.loading)}`))), nav('home'));
    load().then(render, () => mount(header(), h('main', { class: 'wrap narrow' }, h('section', { class: 'card', role: 'alert' }, h('p', {}, u(S.loadFail)))), nav('home')));
  }

  const marks = f => {
    const p = fableProgress(getState(), f.id);
    return h('span', { class: 'fb-marks' },
      h('span', { class: p.read ? 'on' : '', title: u(S.marks.read) }, '📖'),
      h('span', { class: p.listened ? 'on' : '', title: u(S.stepListen) }, `👂 ${p.listened ? `${p.best}/${LISTEN_N}` : '–'}`),
      h('span', { class: p.spoke ? 'on' : '', title: u(S.marks.speak) }, '🗣️'));
  };
  const card = f => h('a', { class: 'card fb-card' + (fableDone(getState(), f.id) ? ' done' : ''), href: '#fables/' + f.id },
    h('span', { class: 'fb-ico', 'aria-hidden': 'true' }, f.icon),
    h('span', { class: 'fb-ct' }, h('b', {}, t(f.title)), h('small', { class: 'muted' }, t(f.hook)), marks(f)));

  function viewFables() {
    withStories(() => {
      const st = getState(), sum = fableSummary(st), tod = byId(storyOfDay(st, today()).id);
      const head = h('section', { class: 'card fb-head' },
        h('h1', {}, `📜 ${u(S.title)}`), h('p', {}, u(S.intro)),
        h('div', { class: 'big-stats' },
          h('div', {}, h('b', {}, `${sum.done}/${sum.total}`), h('small', {}, u(S.finished))),
          h('div', {}, h('b', {}, sum.heard ? `${sum.listenPct}%` : '–'), h('small', {}, u(S.ears))),
          h('div', {}, h('b', {}, `🦁 ${sum.brave}`), h('small', {}, u(S.braveTries)))));
      const todayCard = tod && h('section', { class: 'card fb-today' },
        h('div', { class: 'eyebrow' }, `☀️ ${u(S.today)} · ${t(tod.part)}`),
        h('div', { class: 'fb-today-row' }, h('span', { class: 'fb-ico big', 'aria-hidden': 'true' }, tod.icon),
          h('div', {}, h('h2', {}, t(tod.title)), h('p', { class: 'muted' }, t(tod.hook)))),
        h('a', { class: 'btn primary big', href: '#fables/' + tod.id }, `▶ ${u(S.listenRead)}`));
      const shelf = src => h('section', { class: 'home-sec' }, h('h2', { class: 'sec-h' }, u(S[src])),
        h('div', { class: 'fb-grid' }, (cache || []).filter(f => f.from === src).map(card)));
      mount(header(), h('main', { class: 'wrap' }, head, todayCard, shelf('pt'), shelf('hp')), nav('home'));
    });
  }

  function viewFable(id) {
    withStories(() => {
      const f = byId(id);
      if (!f) { go('fables'); return; }
      const day = today();
      let brave = false, pageAt = 0, listenMode = canSpeak();
      const main = h('main', { class: 'wrap narrow fb' });
      const steps = h('ol', { class: 'fb-steps', 'aria-label': u(S.title) });
      const stage = h('section', { class: 'card fb-stage' });
      const stepBar = k => steps.replaceChildren(...[S.stepStory, S.stepListen, S.stepSpeak].map((s, i) =>
        h('li', { class: i < k ? 'done' : i === k ? 'now' : '', 'aria-current': i === k ? 'step' : false }, u(s))));
      main.append(h('section', { class: 'card fb-top' },
        h('a', { class: 'btn ghost small', href: '#fables' }, `← ${u(S.back)}`),
        h('div', { class: 'fb-today-row' }, h('span', { class: 'fb-ico big', 'aria-hidden': 'true' }, f.icon),
          h('div', {}, h('h1', {}, t(f.title)), h('p', { class: 'muted small' }, t(f.part)))), steps), stage);
      mount(header(), main, nav('home'));
      stopSpeak();

      const langPick = () => (canSpeak() ? h('div', { class: 'fb-lang', role: 'group', 'aria-label': u(S.hearIn) },
        h('span', { class: 'muted small' }, `${u(S.hearIn)}:`),
        ...[['en', 'English'], ['hi', 'हिंदी']].map(([k, label]) => h('button', {
          class: 'chip' + (lang() === k ? ' chip-ok' : ''), type: 'button', 'aria-pressed': String(lang() === k),
          onclick: e => { hearLang = k; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => { const on = b === e.currentTarget; b.classList.toggle('chip-ok', on); b.setAttribute('aria-pressed', String(on)); }); },
        }, label))) : null);

      // Step 1a: words to catch, and how to take the story in.
      function start() {
        stepBar(0);
        stage.replaceChildren(
          h('p', { class: 'fb-hook' }, t(f.hook)),
          h('div', { class: 'eyebrow' }, `🎯 ${u(S.words)}`),
          h('ul', { class: 'fb-words' }, f.words.map(w => h('li', {}, h('b', {}, t(w.w)), ' — ', t(w.m)))),
          h('p', { class: 'muted small' }, u(S.wordsNote)),
          langPick(),
          h('div', { class: 'actions wrap-row' },
            canSpeak() && h('button', { class: 'btn primary big', onclick: () => { brave = false; listenMode = true; pageAt = 0; page(); } }, `🔊 ${u(S.listenRead)}`),
            h('button', { class: 'btn' + (canSpeak() ? '' : ' primary big'), onclick: () => { brave = false; listenMode = false; pageAt = 0; page(); } }, `📖 ${u(S.read)}`)),
          canSpeak()
            ? h('div', { class: 'fb-brave' }, h('button', { class: 'btn brave', onclick: () => { brave = true; listenMode = true; pageAt = 0; noteBrave(getState(), f.id); persist(); page(); } }, `🦁 ${u(S.brave)}`),
              h('p', { class: 'muted small' }, u(S.braveNote)))
            : h('p', { class: 'muted small' }, u(S.noVoice)));
      }

      // Step 1b: one page at a time.
      function page() {
        stepBar(0);
        const p = f.pages[pageAt], last = pageAt === f.pages.length - 1;
        const textBox = brave
          ? h('div', { class: 'fb-ears', role: 'status' }, h('span', { 'aria-hidden': 'true' }, '👂'), h('p', {}, u(S.earsOn)),
            h('button', { class: 'btn ghost small', onclick: () => { brave = false; toastPeek(); page(); } }, u(S.peek)))
          : body(p);
        stage.replaceChildren(
          h('div', { class: 'fb-pageno muted small' }, `${u(S.page)} ${pageAt + 1}/${f.pages.length}`),
          h('div', { class: 'fb-dots', 'aria-hidden': 'true' }, f.pages.map((_, i) => h('i', { class: i < pageAt ? 'on' : i === pageAt ? 'now' : '' }))),
          textBox,
          h('div', { class: 'actions wrap-row' },
            pageAt > 0 && h('button', { class: 'btn ghost', onclick: () => { pageAt--; page(); } }, `← ${u(S.prev)}`),
            canSpeak() && h('button', { class: 'btn', onclick: () => say(p) }, `🔊 ${u(S.again)}`),
            h('button', { class: 'btn primary', onclick: () => { stopSpeak(); if (last) storyEnd(); else { pageAt++; page(); } } }, `${u(last ? S.moral : S.next)} →`)));
        if (listenMode) say(p);
      }
      let peekNote = null;
      const toastPeek = () => { peekNote = S.peekOk; };

      function storyEnd() {
        const got = markRead(getState(), f.id, day);
        addStars(got); persist();
        stage.replaceChildren(
          peekNote && h('p', { class: 'muted small' }, u(peekNote)),
          h('div', { class: 'eyebrow' }, `🪔 ${u(S.moral)}`), h('p', { class: 'fb-moral' }, t(f.moral)),
          h('div', { class: 'eyebrow' }, `🦁 ${u(S.braveLine)}`), h('p', {}, t(f.brave)),
          got ? h('p', { class: 'story-stars' }, `⭐ ${u(S.readStar)}`) : null,
          h('div', { class: 'actions' }, h('button', { class: 'btn primary big', onclick: () => listen() }, `👂 ${u(S.toListen)}`)));
        if (listenMode) say(f.moral);
      }

      // Step 2: four questions. The first try decides the score; a retry is praised, not scored.
      function listen() {
        stepBar(1);
        let qi = 0, score = 0;
        const ask = () => {
          const q = f.listen[qi];
          let tries = 0;
          const fb = h('div', { class: 'fb-feedback', role: 'status', 'aria-live': 'polite' });
          const help = h('div', { class: 'fb-help' });
          const opts = h('div', { class: 'fb-options' }, q.options.map((o, i) => h('button', {
            class: 'fb-option', type: 'button', onclick: e => {
              const b = e.currentTarget;
              tries++;
              if (i === q.answer) {
                if (tries === 1) score++;
                else { noteBrave(getState(), f.id); persist(); }
                opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
                b.classList.add('right');
                fb.replaceChildren(h('p', { class: 'fb-yes' }, `🌟 ${u(pick(tries === 1 ? S.yes : S.yesAgain))}`));
                help.replaceChildren();
                fb.append(h('button', { class: 'btn primary', onclick: () => { qi++; if (qi < f.listen.length) ask(); else listenEnd(score); } },
                  `${u(qi < f.listen.length - 1 ? S.nextQ : S.seeScore)} →`));
                fb.querySelector('button').focus();
              } else {
                b.disabled = true; b.classList.add('dim');
                fb.replaceChildren(h('p', { class: 'fb-notyet' }, `🌱 ${u(S.notYet)}`), h('p', { class: 'muted small' }, u(S.breathe)));
                const part = f.pages[q.page];
                help.replaceChildren(h('div', { class: 'actions wrap-row' },
                  canSpeak() && h('button', { class: 'btn', onclick: () => say(part) }, `🔊 ${u(S.hearPart)}`),
                  h('button', { class: 'btn ghost', onclick: e2 => { e2.currentTarget.replaceWith(body(part, 'fb-text fb-part')); } }, `📖 ${u(S.seePart)}`)));
              }
            },
          }, h('span', { class: 'story-choice-n' }, 'ABC'[i]), h('span', {}, t(o)))));
          stage.replaceChildren(
            h('div', { class: 'fb-pageno muted small' }, `${u(S.q)} ${qi + 1}/${f.listen.length}${brave ? ' · 🦁' : ''}`),
            h('h2', { class: 'fb-q' }, t(q.q)),
            canSpeak() && h('button', { class: 'btn ghost small', onclick: () => say(q.q) }, `🔊 ${u(S.hearQ)}`),
            opts, fb, help);
          if (listenMode) say(q.q);
        };
        ask();
      }

      function listenEnd(score) {
        const got = markListen(getState(), f.id, day, score, brave);
        addStars(got); persist();
        stepBar(1);
        stage.replaceChildren(
          h('div', { class: 'fb-score', role: 'status' },
            h('div', { class: 'fb-score-n' }, `${score}/${LISTEN_N}`), h('small', {}, u(S.score)),
            h('div', { class: 'fb-stars', 'aria-hidden': 'true' }, Array.from({ length: LISTEN_N }, (_, i) => h('span', { class: i < score ? 'on' : '' }, '⭐')))),
          h('p', {}, u(score === LISTEN_N ? S.yes[0] : score >= 2 ? S.praise[1] : S.praise[2])),
          got ? h('p', { class: 'story-stars' }, `⭐ +${got} ${u(S.starsNow)}`) : null,
          h('div', { class: 'actions' }, h('button', { class: 'btn primary big', onclick: () => speakStep() }, `🗣️ ${u(S.toSpeak)}`)));
      }

      // Step 3: three prompts said aloud; the child ticks a gentle rubric. Nothing is recorded.
      function speakStep() {
        stepBar(2);
        let si = 0;
        const one = () => {
          const pr = f.speak[si];
          const ticks = S.rubric.map(r => h('label', { class: 'fb-tick' }, h('input', { type: 'checkbox' }), h('span', {}, u(r))));
          stage.replaceChildren(
            h('div', { class: 'fb-pageno muted small' }, `🗣️ ${si + 1}/${f.speak.length}`),
            si === 0 ? h('p', { class: 'muted small' }, u(S.speakIntro)) : null,
            h('h2', { class: 'fb-q' }, t(pr)),
            canSpeak() && h('button', { class: 'btn ghost small', onclick: () => say(pr) }, `🔊 ${u(S.hearPrompt)}`),
            h('div', { class: 'fb-rubric' }, ticks),
            h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => { si++; if (si < f.speak.length) one(); else finish(); } }, `✓ ${u(S.saidIt)}`)),
            si === f.speak.length - 1 ? h('p', { class: 'muted small' }, u(S.grownUp)) : null);
        };
        one();
      }

      function finish() {
        const st = getState();
        const got = markSpoke(st, f.id, day);
        addStars(got); persist();
        const reward = settleNow();
        stepBar(3);
        const sum = fableSummary(st);
        stage.replaceChildren(h('div', { class: 'fb-done' },
          h('div', { class: 'fb-ico big', 'aria-hidden': 'true' }, '🏆'),
          h('h2', {}, u(S.doneTitle)),
          h('p', {}, u(pick(S.praise))),
          got ? h('p', { class: 'story-stars' }, `⭐ +${got} ${u(S.starsNow)}`) : null,
          h('p', { class: 'muted small' }, `🦁 ${sum.brave} ${u(S.braveTries)} · ${sum.done}/${sum.total} ${u(S.finished)}`),
          h('p', { class: 'small' }, `🏡 ${u(S.tonight)}`),
          h('div', { class: 'actions wrap-row' },
            h('a', { class: 'btn primary', href: '#fables' }, u(S.anotherStory)),
            h('a', { class: 'btn ghost', href: '#home' }, u(S.home))),
          ctx.feedback ? ctx.feedback('fable') : null));
        if (reward && (reward.badges.length || reward.levelUp)) celebrate(reward);
      }

      start();
    });
  }

  function homeTile() {
    const sum = fableSummary(getState());
    return xtile('fables', '📜', u(S.title), `${sum.done}/${sum.total} · ${u(S.homeLine)}`);
  }

  function parentCard() {
    const sum = fableSummary(getState());
    return h('section', { class: 'card' }, h('div', { class: 'eyebrow' }, `📜 ${u(S.parentTitle)}`),
      h('div', { class: 'big-stats' },
        h('div', {}, h('b', {}, `${sum.read}/${sum.total}`), h('small', {}, u(S.heard))),
        h('div', {}, h('b', {}, sum.heard ? `${sum.listenPct}%` : '–'), h('small', {}, `${sum.heard} ${u(S.checked)}`)),
        h('div', {}, h('b', {}, String(sum.spoke)), h('small', {}, u(S.spoke))),
        h('div', {}, h('b', {}, String(sum.brave)), h('small', {}, u(S.braveTries)))),
      h('p', { class: 'muted small' }, u(S.parentNote)));
  }

  return { viewFables, viewFable, homeTile, parentCard, STARS, FABLE_INDEX };
}
