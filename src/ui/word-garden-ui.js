import { L } from '../core/i18n.js';
import { WORDS, READINGS } from '../content/word-garden.js';
import { searchWords, suggestedActivity, readingFor } from '../core/word-garden.js';

const S = {
  title: L('Word Garden & Reading', 'शब्द उद्यान और पठन'), back: L('Back to English Coach', 'इंग्लिश कोच पर वापस'),
  intro: L('Explore a small offline dictionary and practise reading in short steps.', 'छोटी ऑफलाइन शब्दावली खोजो और छोटे चरणों में पढ़ने का अभ्यास करो।'),
  search: L('Search English or Hindi', 'अंग्रेज़ी या हिंदी में खोजो'), no: L('No matching word in this small collection. Try another spelling.', 'इस छोटी सूची में शब्द नहीं मिला। दूसरी वर्तनी खोजो।'),
  dictionary: L('Dictionary & thesaurus', 'शब्दकोश और समानार्थी'), reading: L('Reading practice', 'पढ़ने का अभ्यास'),
  sense: L('Meaning in this sense', 'इस अर्थ में मतलब'), hindi: L('Hindi meaning', 'हिंदी अर्थ'), near: L('Similar words', 'मिलते-जुलते शब्द'), opposite: L('Opposites', 'विलोम'), example: L('Example', 'उदाहरण'),
  caution: L('Similar words are not always interchangeable. Check the sentence.', 'मिलते-जुलते शब्द हर वाक्य में एक-दूसरे की जगह नहीं आते। वाक्य जाँचो।'),
  listen: L('Listen', 'सुनो'), audio: L('Listening needs guardian consent for read-aloud and an available device voice. Voices can make mistakes.', 'सुनने के लिए अभिभावक की read-aloud सहमति और डिवाइस की आवाज़ चाहिए। आवाज़ से गलती भी हो सकती है।'),
  suggestStart: L('Start anywhere: try one word and one short reading.', 'कहीं से शुरू करो: एक शब्द और एक छोटा पाठ आज़माओ।'),
  suggestRead: L('Try reading first: your reading skill estimate suggests more practice may help.', 'पहले पढ़ना आज़माओ: पठन कौशल के अनुमान के अनुसार और अभ्यास से मदद मिल सकती है।'),
  suggestWords: L('Try words first: your word-skill estimate suggests more practice may help.', 'पहले शब्द आज़माओ: शब्द कौशल के अनुमान के अनुसार और अभ्यास से मदद मिल सकती है।'),
  choose: L('Choose a short text', 'छोटा पाठ चुनो'), steps: L('Read one sentence at a time. Point to each word and read aloud or silently.', 'एक बार में एक वाक्य पढ़ो। हर शब्द पर उँगली रखकर ज़ोर से या मन में पढ़ो।'),
  meaning: L('Hindi help', 'हिंदी सहायता'), question: L('Check your understanding', 'समझ जाँचो'), check: L('Check answer', 'उत्तर जाँचो'),
  chooseAnswer: L('Choose an answer first.', 'पहले एक उत्तर चुनो।'), correct: L('Good thinking!', 'बहुत अच्छा!'), tryAgain: L('Not quite. Read the text and try again.', 'अभी सही नहीं। पाठ फिर पढ़कर कोशिश करो।'),
  noScore: L('This check is practice only. It does not score pronunciation or change your mastery.', 'यह केवल अभ्यास है। इससे उच्चारण के अंक या mastery नहीं बदलती।'), wordsInText: L('Words in this text', 'पाठ के शब्द'),
};

export function createWordGardenUI(ctx) {
  const { h, mount, go, header, nav, u, getState, speak, canSpeak } = ctx;
  let mode = 'dictionary', query = '', readingId = READINGS[0].id;
  const play = text => canSpeak() ? h('button', { class: 'btn small', 'aria-label': `${u(S.listen)}: ${text}`, onclick: () => speak(text) }, `🔊 ${u(S.listen)}`) : null;
  function openWord(id) { mode = 'dictionary'; query = id; view(); document.getElementById('wg-search')?.focus(); }
  function view() {
    const recommendation = suggestedActivity(getState().skills);
    const modes = h('div', { class: 'chips', role: 'group', 'aria-label': u(S.title) },
      [['dictionary', S.dictionary], ['reading', S.reading]].map(([id, label]) => h('button', {
        id: `wg-mode-${id}`, class: `chip${mode === id ? ' on' : ''}`, 'aria-pressed': String(mode === id),
        onclick: () => { mode = id; view(); document.getElementById(`wg-mode-${id}`)?.focus(); },
      }, u(label))));
    let body;
    if (mode === 'dictionary') {
      const results = h('div', { class: 'wg-results', 'aria-live': 'polite' });
      const draw = () => {
        const list = searchWords(query);
        results.replaceChildren(...(list.length ? list.map(w => h('details', { class: 'card wg-word', open: query.trim().toLowerCase() === w.id },
          h('summary', {}, h('b', {}, w.id), ` · ${w.pos}`),
          h('p', {}, h('b', {}, `${u(S.sense)}: `), w.meaning), h('p', {}, h('b', {}, `${u(S.hindi)}: `), w.hindi),
          h('p', {}, h('b', {}, `${u(S.near)}: `), w.near.join(', ')),
          w.opposite.length && h('p', {}, h('b', {}, `${u(S.opposite)}: `), w.opposite.join(', ')),
          h('p', {}, h('b', {}, `${u(S.example)}: `), w.example), h('p', { class: 'muted small' }, w.exampleHi),
          h('div', { class: 'actions' }, play(w.id), play(w.example)))) : [h('p', { class: 'card' }, u(S.no))]));
      };
      const input = h('input', { id: 'wg-search', type: 'search', maxlength: '80', value: query, autocomplete: 'off', oninput: e => { query = e.target.value; draw(); } });
      draw();
      body = [h('section', { class: 'card form' }, h('label', { for: 'wg-search' }, u(S.search)), input,
        h('p', { class: 'muted small' }, u(S.caution)), h('p', { class: 'muted small' }, `${WORDS.length} words`)), results];
    } else {
      const r = readingFor(readingId), feedback = h('p', { role: 'status', 'aria-live': 'polite' });
      const select = h('select', { id: 'wg-reading', 'aria-label': u(S.choose), onchange: e => { readingId = e.target.value; view(); document.getElementById('wg-reading')?.focus(); } },
        READINGS.map(item => h('option', { value: item.id, selected: item.id === r.id }, item.title)));
      const choices = r.options.map((text, i) => h('label', { class: 'wg-choice' }, h('input', { type: 'radio', name: 'wg-answer', value: String(i) }), ` ${text}`));
      const check = () => {
        const chosen = document.querySelector('input[name="wg-answer"]:checked');
        if (!chosen) { feedback.textContent = u(S.chooseAnswer); return; }
        feedback.textContent = Number(chosen.value) === r.answer ? `${u(S.correct)} ${u(L(r.explanation, r.explanationHi))}` : u(S.tryAgain);
      };
      body = [h('section', { class: 'card form' }, h('label', { for: 'wg-reading' }, u(S.choose)), select,
        h('p', {}, u(S.steps)), h('h2', {}, r.title),
        h('ol', { class: 'wg-sentences' }, r.sentences.map(sentence => h('li', {}, h('span', {}, sentence), play(sentence)))),
        h('details', {}, h('summary', {}, u(S.meaning)), h('p', {}, r.help)),
        h('p', {}, h('b', {}, `${u(S.wordsInText)}: `), r.words.map(id => h('button', { class: 'btn small', onclick: () => openWord(id) }, id)))),
      h('section', { class: 'card' }, h('h2', {}, u(S.question)), h('p', {}, r.question), h('p', { class: 'muted small' }, r.questionHi),
        h('fieldset', {}, h('legend', {}, r.question), choices), h('button', { class: 'btn primary', onclick: check }, u(S.check)), feedback, h('p', { class: 'muted small' }, u(S.noScore)))];
    }
    mount(header(), h('main', { class: 'wrap word-garden' },
      h('button', { class: 'btn ghost small', onclick: () => go('english') }, `← ${u(S.back)}`), h('h1', {}, u(S.title)),
      h('p', {}, u(S.intro)), h('p', { class: 'card' }, u(recommendation === 'reading' ? S.suggestRead : recommendation === 'words' ? S.suggestWords : S.suggestStart)),
      h('p', { class: 'muted small' }, u(S.audio)), modes, body), nav('home'));
  }
  return { view };
}
