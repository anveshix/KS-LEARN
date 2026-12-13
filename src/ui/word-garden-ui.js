// Word Garden: word of the day (use it in your own sentence), a themed dictionary with levels,
// 21 graded readings with three checks each, and a word challenge. Stars for real steps forward:
// first-try right answers, harder level-3 work counts double, and nothing can be farmed.
import { L } from '../core/i18n.js';
import { unpack } from '../core/encyclopedia.js';
import {
  buildGarden, filterWords, suggestedActivity, readingFor, wordOfDay, challenge, wgState,
  markReading, markKnown, checkOwnSentence, markWod, wgSummary, LEVELS,
} from '../core/word-garden.js';
import PACK from './wg-packed.js';

const S = {
  title: L('Word Garden & Reading', 'शब्द उद्यान और पठन'), back: L('Back to English Coach', 'इंग्लिश कोच पर वापस'),
  intro: L('Grow your words every day. Read short stories, answer three checks, and win stars for words you make your own.', 'रोज़ अपने शब्द बढ़ाओ। छोटी कहानियाँ पढ़ो, तीन प्रश्नों के उत्तर दो, और अपने बनाए शब्दों पर सितारे जीतो।'),
  loading: L('Opening the Word Garden…', 'शब्द उद्यान खुल रहा है…'), failed: L('This browser cannot open the Word Garden. Please update it.', 'यह ब्राउज़र शब्द उद्यान नहीं खोल सका। कृपया उसे अपडेट करो।'),
  search: L('Search English or Hindi', 'अंग्रेज़ी या हिंदी में खोजो'), no: L('No matching word. Try another spelling or theme.', 'कोई शब्द नहीं मिला। दूसरी वर्तनी या विषय आज़माओ।'),
  dictionary: L('Words', 'शब्द'), reading: L('Reading', 'पठन'), quiz: L('Word challenge', 'शब्द चुनौती'),
  sense: L('Meaning', 'अर्थ'), hindi: L('Hindi meaning', 'हिंदी अर्थ'), near: L('Similar words', 'मिलते-जुलते शब्द'), opposite: L('Opposites', 'विलोम'), example: L('Example', 'उदाहरण'),
  caution: L('Similar words are not always interchangeable. Check the sentence.', 'मिलते-जुलते शब्द हर वाक्य में एक-दूसरे की जगह नहीं आते। वाक्य जाँचो।'),
  listen: L('Listen', 'सुनो'), all: L('All', 'सभी'), more: L('Show more', 'और दिखाओ'), known: L('yours', 'तुम्हारा'),
  lv: { 1: L('Level 1 · Starter', 'स्तर 1 · शुरुआत'), 2: L('Level 2 · Explorer', 'स्तर 2 · खोजी'), 3: L('Level 3 · Brave reader: double stars', 'स्तर 3 · निडर पाठक: दुगने सितारे') },
  lvShort: { 1: L('🌱 Level 1', '🌱 स्तर 1'), 2: L('🌿 Level 2', '🌿 स्तर 2'), 3: L('🌳 Level 3', '🌳 स्तर 3') },
  suggestRead: L('Your coach suggests: reading first today.', 'तुम्हारे कोच की सलाह: आज पहले पढ़ना।'),
  suggestWords: L('Your coach suggests: the word challenge first today.', 'तुम्हारे कोच की सलाह: आज पहले शब्द चुनौती।'),
  suggestStart: L('Start anywhere: one word, one story.', 'कहीं से शुरू करो: एक शब्द, एक कहानी।'),
  progress: (k, w, r, n, p) => L(`${k} of ${w} words are yours · ${r} of ${n} readings done · ${p} perfect`, `${w} में से ${k} शब्द तुम्हारे · ${n} में से ${r} पाठ पूरे · ${p} पूरे सही`),
  wod: L('Word of the day', 'आज का शब्द'),
  wodTask: L('Your turn: write your own sentence with this word (at least 4 words).', 'तुम्हारी बारी: इस शब्द से अपना वाक्य लिखो (कम से कम 4 शब्द)।'),
  wodLabel: L('Your sentence', 'तुम्हारा वाक्य'), wodCheck: L('Check my sentence', 'मेरा वाक्य जाँचो'),
  wodShort: L('Make it a little longer: at least 4 words.', 'थोड़ा लंबा करो: कम से कम 4 शब्द।'),
  wodMissing: L('Use the word of the day in your sentence.', 'अपने वाक्य में आज का शब्द लगाओ।'),
  wodOk: L('Lovely sentence! You used a new word in your own way. Read it aloud to someone at home.', 'बहुत सुंदर वाक्य! तुमने नया शब्द अपने तरीके से लगाया। इसे घर में किसी को पढ़कर सुनाओ।'),
  wodDone: L('Done for today. Come back tomorrow for a new word.', 'आज का हो गया। कल नए शब्द के लिए आना।'),
  wodPrivate: L('Your sentence is not saved anywhere.', 'तुम्हारा वाक्य कहीं सेव नहीं होता।'),
  readList: L('Choose a story', 'एक कहानी चुनो'), best: L('best', 'सबसे अच्छा'),
  steps: L('Read one sentence at a time. Point to each word. Tap Listen if a word is new.', 'एक बार में एक वाक्य पढ़ो। हर शब्द पर उँगली रखो। नया शब्द हो तो सुनो दबाओ।'),
  meaning: L('Hindi help', 'हिंदी सहायता'), wordsInText: L('Words in this story', 'कहानी के शब्द'),
  startChecks: L('I have read it: start the 3 checks', 'मैंने पढ़ लिया: 3 प्रश्न शुरू करो'),
  type: { find: L('Find it', 'ढूँढो'), think: L('Think it out', 'सोचकर बताओ'), word: L('Word sense', 'शब्द का अर्थ') },
  checkN: (i) => L(`Check ${i} of 3`, `प्रश्न ${i} / 3`),
  right: [L('Yes! Well read.', 'हाँ! बढ़िया पढ़ा।'), L('Correct. Sharp eyes!', 'सही। तेज़ नज़र!'), L('Right! You found it.', 'सही! तुमने ढूँढ लिया।')],
  retry: L('Not yet. Look at the story again and choose once more.', 'अभी नहीं। कहानी फिर देखो और दोबारा चुनो।'),
  clue: L('Clue', 'संकेत'), next: L('Next', 'आगे'),
  done3: L('Perfect reading! All three on the first try.', 'शानदार पढ़ाई! तीनों पहली बार में सही।'),
  done2: L('Strong reading. One more careful look next time and it is perfect.', 'मज़बूत पढ़ाई। अगली बार एक बार और ध्यान से देखोगे तो पूरा सही।'),
  done1: L('You kept going until every answer was right. That is what brave readers do. Try it again another day for more stars.', 'तुम हर उत्तर सही होने तक लगे रहे। निडर पाठक यही करते हैं। किसी और दिन फिर कोशिश करो, और सितारे मिलेंगे।'),
  firstTry: L('right on the first try', 'पहली बार में सही'), stars: L('stars', 'सितारे'),
  noMore: L('No new stars this time: beat your best score to earn more.', 'इस बार नए सितारे नहीं: ज़्यादा सितारों के लिए अपना सबसे अच्छा स्कोर पार करो।'),
  nextStory: L('Next story', 'अगली कहानी'), toList: L('All stories', 'सारी कहानियाँ'),
  braveRead: L('A level 3 story is harder, so every first-try answer gives double stars. Feeling unsure is normal: read slowly.', 'स्तर 3 की कहानी कठिन है, इसलिए पहली बार के हर सही उत्तर पर दुगने सितारे। अनिश्चित लगना सामान्य है: धीरे पढ़ो।'),
  quizIntro: L('5 words, 3 meanings each. A word becomes yours the first time you get it right on the first try: 1 star, 2 for level 3 words.', '5 शब्द, हर एक के 3 अर्थ। पहली बार में सही चुनते ही शब्द तुम्हारा: 1 सितारा, स्तर 3 के शब्दों पर 2।'),
  quizStart: L('Start the challenge', 'चुनौती शुरू करो'), quizTheme: L('Theme', 'विषय'),
  quizQ: L('What does this word mean?', 'इस शब्द का अर्थ क्या है?'),
  quizEnd: (n) => L(`${n} of 5 right on the first try.`, `5 में से ${n} पहली बार में सही।`),
  quizPraise: L('Every word you met today is a seed. Words you missed come back first next time.', 'आज मिला हर शब्द एक बीज है। जो छूट गए, वे अगली बार पहले आएँगे।'),
  again: L('Another round', 'एक और दौर'), newWords: L('New words that are yours', 'नए शब्द जो अब तुम्हारे हैं'),
};

let cache = null;
// Tests (which run the sources, not the packed build) hand the data over directly.
export const primeWordGarden = more => { cache = buildGarden(more); };
const load = async () => cache || (cache = buildGarden(PACK ? await unpack(PACK) : null));
const pick = a => a[Math.floor(Math.random() * a.length)];
const starsOf = n => '★'.repeat(n) + '☆'.repeat(3 - n);

export function createWordGardenUI(ctx) {
  const { h, mount, go, header, nav, u, getState, speak, canSpeak, persist, today, toast, confetti, settleNow } = ctx;
  let mode = 'dictionary', query = '', theme = '', level = 0, limit = 20, readingId = '', quizTheme = '';
  const play = text => canSpeak() ? h('button', { class: 'btn small', 'aria-label': `${u(S.listen)}: ${text}`, onclick: () => speak(text) }, `🔊 ${u(S.listen)}`) : null;
  const award = (got, big = false) => {
    if (!got) { persist(); return 0; }
    const st = getState(); st.stars = (st.stars || 0) + got; persist();
    settleNow && settleNow(); confetti && confetti(big ? 40 : 20); toast && toast(`+${got} ⭐`);
    return got;
  };
  const page = (...kids) => mount(header(), h('main', { class: 'wrap word-garden' },
    h('button', { class: 'btn ghost small', onclick: () => go('english') }, `← ${u(S.back)}`), h('h1', {}, `🌻 ${u(S.title)}`), ...kids), nav('home'));

  async function view() {
    if (!cache) page(h('section', { class: 'card' }, h('p', { role: 'status' }, u(S.loading))));
    let g;
    try { g = await load(); } catch { page(h('section', { class: 'card' }, h('p', {}, u(S.failed)))); return; }
    if (readingId) return viewReading(g, readingFor(readingId, g.readings));
    const st = getState(), sm = wgSummary(st, g), rec = suggestedActivity(st.skills);
    const modes = h('div', { class: 'chips', role: 'group', 'aria-label': u(S.title) },
      [['dictionary', S.dictionary], ['reading', S.reading], ['quiz', S.quiz]].map(([id, label]) => h('button', {
        id: `wg-mode-${id}`, class: `chip${mode === id ? ' on' : ''}`, 'aria-pressed': String(mode === id),
        onclick: () => { mode = id; view().then(() => document.getElementById(`wg-mode-${id}`)?.focus()); },
      }, u(label))));
    const body = mode === 'dictionary' ? dictionary(g) : mode === 'reading' ? readingList(g) : quizStart(g);
    page(h('p', {}, u(S.intro)),
      h('p', { class: 'muted small', id: 'wg-progress' }, u(S.progress(sm.known, sm.words, sm.read, sm.readings, sm.perfect))),
      h('p', { class: 'card' }, u(rec === 'reading' ? S.suggestRead : rec === 'words' ? S.suggestWords : S.suggestStart)),
      wodCard(g), modes, ...body);
  }

  function wodCard(g) {
    const w = wordOfDay(g.words, today()), done = wgState(getState()).wod === today();
    const fb = h('p', { role: 'status', 'aria-live': 'polite' });
    const input = h('input', { id: 'wg-wod', type: 'text', maxlength: '200', autocomplete: 'off', spellcheck: 'true' });
    const check = () => {
      const r = checkOwnSentence(w, input.value);
      if (r !== 'ok') { fb.className = 'feedback note'; fb.textContent = u(r === 'short' ? S.wodShort : S.wodMissing); return; }
      const got = award(markWod(getState(), today()));
      input.value = '';
      fb.className = 'feedback good'; fb.textContent = `${u(S.wodOk)}${got ? ` +${got} ⭐` : ''}`;
      btn.disabled = true;
    };
    const btn = h('button', { class: 'btn primary', disabled: done, onclick: check }, `✍️ ${u(S.wodCheck)}`);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    return h('section', { class: 'card wg-wod' },
      h('div', { class: 'eyebrow' }, `🌟 ${u(S.wod)}`),
      h('h2', {}, w.id, h('small', { class: 'muted' }, ` · ${w.pos} · ${u(S.lvShort[w.level] || S.lvShort[2])}`)),
      h('p', {}, w.meaning), h('p', { class: 'muted' }, w.hindi),
      h('p', {}, h('i', {}, w.example)), h('div', { class: 'actions' }, play(w.id), play(w.example)),
      done ? h('p', { class: 'feedback good' }, `✓ ${u(S.wodDone)}`) : h('div', {},
        h('label', { for: 'wg-wod' }, u(S.wodTask)), input, btn, fb, h('p', { class: 'muted small' }, u(S.wodPrivate))));
  }

  const chipRow = (label, items, cur, set) => h('div', { class: 'chips', role: 'group', 'aria-label': label },
    items.map(([id, text]) => h('button', { class: 'chip' + (cur === id ? ' on' : ''), 'aria-pressed': String(cur === id), onclick: () => { set(id); } }, text)));

  function dictionary(g) {
    const known = wgState(getState()).known;
    const results = h('div', { class: 'wg-results', 'aria-live': 'polite' });
    const count = h('p', { class: 'muted small' });
    const draw = () => {
      const list = filterWords(g.words, { query, theme, level }), shown = list.slice(0, limit);
      count.textContent = `${list.length} / ${g.words.length}`;
      results.replaceChildren(...(list.length ? shown.map(w => h('details', { class: 'card wg-word', open: query.trim().toLowerCase() === w.id },
        h('summary', {}, h('b', {}, w.id), ` · ${w.pos} · ${g.themes[w.theme] ? g.themes[w.theme][0] : ''} ${'🌱🌿🌳'.slice((w.level - 1) * 2, w.level * 2)}`, known[w.id] ? h('span', { class: 'chip wg-known' }, `✓ ${u(S.known)}`) : null),
        h('p', {}, h('b', {}, `${u(S.sense)}: `), w.meaning), h('p', {}, h('b', {}, `${u(S.hindi)}: `), w.hindi),
        h('p', {}, h('b', {}, `${u(S.near)}: `), w.near.join(', ')),
        w.opposite.length ? h('p', {}, h('b', {}, `${u(S.opposite)}: `), w.opposite.join(', ')) : null,
        h('p', {}, h('b', {}, `${u(S.example)}: `), w.example), h('p', { class: 'muted small' }, w.exampleHi),
        h('div', { class: 'actions' }, play(w.id), play(w.example)))) : [h('p', { class: 'card' }, u(S.no))]),
        list.length > shown.length ? h('button', { class: 'btn', onclick: () => { limit += 20; draw(); } }, `${u(S.more)} (${list.length - shown.length})`) : null);
    };
    const input = h('input', { id: 'wg-search', type: 'search', maxlength: '80', value: query, autocomplete: 'off', oninput: e => { query = e.target.value; limit = 20; draw(); } });
    const themes = chipRow(u(S.quizTheme), [['', u(S.all)], ...Object.entries(g.themes).map(([id, v]) => [id, `${v[0]} ${u(L(v[1], v[2]))}`])], theme, id => { theme = id; limit = 20; view(); });
    const levels = chipRow('Level', [[0, u(S.all)], ...LEVELS.map(n => [n, u(S.lvShort[n])])], level, n => { level = n; limit = 20; view(); });
    draw();
    return [h('section', { class: 'card form' }, h('label', { for: 'wg-search' }, u(S.search)), input, themes, levels,
      h('p', { class: 'muted small' }, u(S.caution)), count), results];
  }

  function readingList(g) {
    const read = wgState(getState()).read;
    return [h('section', { class: 'card' }, h('h2', {}, u(S.readList)),
      LEVELS.map(n => h('div', { class: 'talk-level' },
        h('h3', {}, u(S.lv[n])),
        h('div', { class: 'talk-grid' }, g.readings.filter(r => (r.level || 1) === n).map(r => {
          const b = read[r.id] ? read[r.id].best : -1;
          return h('button', { class: 'btn talk-row wg-read' + (b === 3 ? ' done' : ''), 'data-id': r.id, onclick: () => { readingId = r.id; view(); } },
            `${g.themes[r.theme] ? g.themes[r.theme][0] : '📖'} ${r.title}`, h('small', { class: 'muted' }, b >= 0 ? ` · ${starsOf(b)}` : ''));
        })))))];
  }

  function viewReading(g, r) {
    const st = getState(), prev = (wgState(st).read[r.id] || {}).best;
    const stage = h('section', { class: 'card', 'aria-live': 'polite' });
    page(h('section', { class: 'card' },
        h('button', { class: 'btn ghost small', onclick: () => { readingId = ''; mode = 'reading'; view(); } }, `← ${u(S.toList)}`),
        h('div', { class: 'eyebrow' }, u(S.lv[r.level || 1])),
        h('h2', {}, r.title), h('p', { class: 'muted small' }, r.titleHi || ''),
        prev !== undefined ? h('p', { class: 'small' }, `${u(S.best)}: ${starsOf(prev)}`) : null,
        r.level === 3 ? h('p', { class: 'small' }, `🦁 ${u(S.braveRead)}`) : null,
        h('p', { class: 'muted small' }, u(S.steps)),
        h('ol', { class: 'wg-sentences' }, r.sentences.map(s => h('li', {}, h('span', {}, s), play(s)))),
        h('details', {}, h('summary', {}, u(S.meaning)), h('p', {}, r.help)),
        h('p', {}, h('b', {}, `${u(S.wordsInText)}: `), r.words.map(id => h('button', { class: 'btn small', onclick: () => { readingId = ''; mode = 'dictionary'; query = id; theme = ''; level = 0; view(); } }, id)))),
      stage);
    let i = 0, first = 0;
    const start = h('button', { class: 'btn primary', id: 'wg-start', onclick: () => ask() }, `✅ ${u(S.startChecks)}`);
    stage.replaceChildren(start);
    function ask() {
      const q = r.qs[i]; let tries = 0;
      const fb = h('p', { role: 'status', 'aria-live': 'polite' });
      const opts = q.options.map((o, k) => h('button', { class: 'btn wg-opt', onclick: e => choose(k, e.currentTarget) }, o));
      function choose(k, el) {
        tries++;
        if (k === q.answer) {
          if (tries === 1) first++;
          opts.forEach(b => { b.disabled = true; }); el.classList.add('good');
          fb.className = 'feedback good'; fb.textContent = u(pick(S.right));
          fb.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => { i++; i < r.qs.length ? ask() : finish(); } }, `${u(S.next)} →`)));
          fb.querySelector('button').focus();
        } else {
          el.disabled = true;
          fb.className = 'feedback note';
          fb.replaceChildren(u(S.retry), tries >= 2 ? h('p', { class: 'small' }, h('b', {}, `💡 ${u(S.clue)}: `), u(L(q.why, q.whyHi))) : '');
        }
      }
      stage.replaceChildren(h('div', { class: 'eyebrow' }, `${u(S.checkN(i + 1))} · ${u(S.type[q.type] || S.type.find)}`),
        h('h3', {}, q.q), h('p', { class: 'muted small' }, q.qHi), h('div', { class: 'wg-opts' }, opts), fb);
      opts[0].focus();
    }
    function finish() {
      const got = award(markReading(getState(), r, first, today()), first === 3);
      const at = g.readings.indexOf(r), nxt = g.readings[(at + 1) % g.readings.length];
      stage.replaceChildren(h('h3', {}, `${starsOf(first)} ${first}/3 ${u(S.firstTry)}`),
        h('p', {}, u(first === 3 ? S.done3 : first === 2 ? S.done2 : S.done1)),
        got ? h('p', { class: 'story-stars' }, `⭐ +${got} ${u(S.stars)}`) : h('p', { class: 'muted small' }, u(S.noMore)),
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', onclick: () => { readingId = nxt.id; view(); } }, `${u(S.nextStory)} →`),
          h('button', { class: 'btn', onclick: () => { readingId = ''; mode = 'reading'; view(); } }, u(S.toList))));
      stage.querySelector('button').focus();
    }
  }

  function quizStart(g) {
    const stage = h('section', { class: 'card wg-quiz', 'aria-live': 'polite' });
    const themes = chipRow(u(S.quizTheme), [['', u(S.all)], ...Object.entries(g.themes).map(([id, v]) => [id, `${v[0]} ${u(L(v[1], v[2]))}`])], quizTheme, id => { quizTheme = id; view(); });
    const go1 = () => run(g, stage);
    stage.replaceChildren(h('p', {}, u(S.quizIntro)), h('button', { class: 'btn primary', id: 'wg-quiz-start', onclick: go1 }, `🏁 ${u(S.quizStart)}`));
    return [h('section', { class: 'card' }, h('h2', {}, u(S.quiz)), themes), stage];
  }

  function run(g, stage) {
    const items = challenge(g.words, { theme: quizTheme, known: wgState(getState()).known, n: 5 });
    let i = 0, first = 0, stars = 0; const fresh = [];
    const ask = () => {
      const it = items[i]; let tries = 0;
      const fb = h('p', { role: 'status', 'aria-live': 'polite' });
      const opts = it.options.map((o, k) => h('button', { class: 'btn wg-opt', onclick: e => choose(k, e.currentTarget) }, o.en, h('small', { class: 'muted' }, ` · ${o.hi}`)));
      function choose(k, el) {
        tries++;
        if (k === it.answer) {
          opts.forEach(b => { b.disabled = true; }); el.classList.add('good');
          if (tries === 1) { first++; const got = markKnown(getState(), it.word, today()); if (got) { stars += got; fresh.push(it.word.id); } }
          persist();
          fb.className = 'feedback good'; fb.replaceChildren(u(pick(S.right)), h('p', { class: 'small' }, h('i', {}, it.word.example)),
            h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => { i++; i < items.length ? ask() : end(); } }, `${u(S.next)} →`)));
          fb.querySelector('button').focus();
        } else { el.disabled = true; fb.className = 'feedback note'; fb.textContent = u(L('Not this one. Think of a sentence with the word, then choose again.', 'यह नहीं। इस शब्द से एक वाक्य सोचो, फिर दोबारा चुनो।')); }
      }
      stage.replaceChildren(h('div', { class: 'eyebrow' }, `${i + 1} / ${items.length} · ${u(S.lvShort[it.word.level] || S.lvShort[2])}`),
        h('h3', {}, it.word.id, h('small', { class: 'muted' }, ` · ${it.word.pos}`)), play(it.word.id), h('p', {}, u(S.quizQ)), h('div', { class: 'wg-opts' }, opts), fb);
      opts[0].focus();
    };
    const end = () => {
      award(stars, first === items.length);
      stage.replaceChildren(h('h3', {}, u(S.quizEnd(first))), h('p', {}, u(S.quizPraise)),
        stars ? h('p', { class: 'story-stars' }, `⭐ +${stars} ${u(S.stars)}`) : null,
        fresh.length ? h('p', {}, h('b', {}, `${u(S.newWords)}: `), fresh.join(', ')) : null,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: () => run(g, stage) }, `🔁 ${u(S.again)}`)));
      stage.querySelector('button').focus();
      const p = document.getElementById('wg-progress'), sm = wgSummary(getState(), g);
      if (p) p.textContent = u(S.progress(sm.known, sm.words, sm.read, sm.readings, sm.perfect));
    };
    if (items.length) ask();
  }

  return { view };
}
