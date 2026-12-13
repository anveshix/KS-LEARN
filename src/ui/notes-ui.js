// My notes: paste text, or open a .txt or PDF file, and get a mind map, flip cards and a
// quick quiz made on this device. The text itself is never saved; the deck made from it is,
// at once, with every "knew it / not yet" and the best quiz score (see core/notes.js).
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { rng } from '../core/rng.js';
import { pdfText, PDF_MAX } from '../core/pdf-text.js';
import { makeDeck, addDeck, removeDeck, deckById, rateCard, deckOrder, deckStats, quizFrom, finishQuiz, NOTES_MAX } from '../core/notes.js';

const S = {
  title: L('My notes: mind map & flip cards', 'मेरे नोट्स: माइंड मैप और फ्लिप कार्ड'),
  tile: L('Turn your notes into cards', 'अपने नोट्स से कार्ड बनाओ'),
  back: L('Back to home', 'मुख्य पृष्ठ'), backList: L('All my notes', 'मेरे सभी नोट्स'),
  intro: L('Paste a lesson, or open a text or PDF file. A mind map, flip cards and a quick quiz are made for you, right here.', 'कोई पाठ चिपकाओ, या टेक्स्ट या PDF फ़ाइल खोलो। माइंड मैप, फ्लिप कार्ड और छोटा क्विज़ यहीं बन जाएँगे।'),
  privacy: L('Your text stays on this device. Only the cards and map are kept, so you can study again tomorrow.', 'तुम्हारा टेक्स्ट इसी डिवाइस पर रहता है। केवल कार्ड और मैप रखे जाते हैं, ताकि कल फिर पढ़ सको।'),
  nameLabel: L('Name (optional)', 'नाम (वैकल्पिक)'), namePh: L('For example: Water cycle', 'जैसे: जल चक्र'),
  textLabel: L('Your notes', 'तुम्हारे नोट्स'), textPh: L('Paste or type your notes here. Headings on their own line make the best mind map.', 'अपने नोट्स यहाँ चिपकाओ या लिखो। अलग पंक्ति में शीर्षक हों तो माइंड मैप सबसे अच्छा बनता है।'),
  file: L('Open a text or PDF file', 'टेक्स्ट या PDF फ़ाइल खोलो'),
  sampleEn: L('Try an English sample', 'अंग्रेज़ी नमूना आज़माओ'), sampleHi: L('Try a Hindi sample', 'हिंदी नमूना आज़माओ'),
  make: L('Make mind map & flip cards', 'माइंड मैप और फ्लिप कार्ड बनाओ'),
  reading: L('Reading your file…', 'तुम्हारी फ़ाइल पढ़ी जा रही है…'),
  readOk: n => L(`Read ${n} page(s). Check the text below, fix anything odd, then press Make.`, `${n} पेज पढ़े। नीचे टेक्स्ट देखो, कुछ गड़बड़ हो तो ठीक करो, फिर बनाओ दबाओ।`),
  readTxt: L('File opened. Check the text, then press Make.', 'फ़ाइल खुल गई। टेक्स्ट देखो, फिर बनाओ दबाओ।'),
  hindiPdf: L('Some PDFs mix up Hindi letters. If a word looks wrong, fix it in the box.', 'कुछ PDF में हिंदी अक्षर उलट जाते हैं। कोई शब्द गलत दिखे तो बॉक्स में ठीक कर लो।'),
  err: {
    short: L('Add a little more: at least two or three full sentences.', 'थोड़ा और लिखो: कम से कम दो-तीन पूरे वाक्य।'),
    few: L('I could not find enough ideas to make cards. Try notes with headings or "X is …" sentences.', 'कार्ड बनाने लायक विचार नहीं मिले। शीर्षक वाले या "X ... है" जैसे वाक्यों वाले नोट्स आज़माओ।'),
    notpdf: L('This file does not open as a PDF. Try another file.', 'यह फ़ाइल PDF की तरह नहीं खुली। दूसरी फ़ाइल आज़माओ।'),
    locked: L('This PDF is locked with a password, so it cannot be read here.', 'यह PDF पासवर्ड से बंद है, इसलिए यहाँ नहीं पढ़ी जा सकती।'),
    image: L('This PDF is made of pictures (a scan), so there is no text to read. Type the main points instead.', 'यह PDF चित्रों (स्कैन) से बनी है, इसलिए पढ़ने को टेक्स्ट नहीं है। मुख्य बातें लिख दो।'),
    big: L('This file is too big. Use a file under 20 MB, or paste one chapter.', 'फ़ाइल बहुत बड़ी है। 20 MB से छोटी फ़ाइल लो, या एक अध्याय चिपकाओ।'),
    empty: L('No text was found in this file.', 'इस फ़ाइल में कोई टेक्स्ट नहीं मिला।'),
    kind: L('Open a .txt or .pdf file.', '.txt या .pdf फ़ाइल खोलो।'),
    full: L(`You have ${NOTES_MAX.decks} sets already. Delete one you have finished to make a new one.`, `तुम्हारे पास पहले से ${NOTES_MAX.decks} सेट हैं। नया बनाने के लिए कोई पूरा हुआ सेट हटाओ।`),
    save: L('This could not be saved on this device.', 'यह इस डिवाइस पर सेव नहीं हो सका।'),
  },
  made: L('Your mind map and cards are ready!', 'तुम्हारा माइंड मैप और कार्ड तैयार हैं!'),
  updated: L('Same notes as before: your set is refreshed and your progress kept.', 'पहले वाले ही नोट्स: सेट ताज़ा हुआ और प्रगति बनी रही।'),
  mine: L('My sets', 'मेरे सेट'), none: L('No sets yet. Make your first one above.', 'अभी कोई सेट नहीं। ऊपर पहला बनाओ।'),
  cardsN: n => L(`${n} cards`, `${n} कार्ड`), knownN: n => L(`${n} known`, `${n} आते हैं`), bestN: n => L(`best quiz ${n}`, `क्विज़ में सबसे अच्छा ${n}`),
  open: L('Open', 'खोलो'), del: L('Delete', 'हटाओ'), delSure: L('Yes, delete this set', 'हाँ, यह सेट हटाओ'), keep: L('Keep it', 'रहने दो'),
  deleted: L('Set deleted.', 'सेट हटा दिया।'),
  mapTab: L('Mind map', 'माइंड मैप'), cardsTab: L('Flip cards', 'फ्लिप कार्ड'), quizTab: L('Quick quiz', 'छोटा क्विज़'),
  mapHelp: L('Tap any idea to see what your notes say about it.', 'किसी भी विचार को दबाओ और देखो तुम्हारे नोट्स उसके बारे में क्या कहते हैं।'),
  noBranch: L('These notes made only a few ideas. Try the flip cards.', 'इन नोट्स से कुछ ही विचार बने। फ्लिप कार्ड आज़माओ।'),
  cardN: (i, n) => L(`Card ${i} of ${n}`, `कार्ड ${i} / ${n}`),
  flip: L('Flip the card', 'कार्ड पलटो'), flipBack: L('Show the question', 'प्रश्न दिखाओ'),
  think: L('Think of the answer, then flip.', 'पहले उत्तर सोचो, फिर पलटो।'),
  knew: L('I knew it', 'मुझे आता था'), notYet: L('Not yet', 'अभी नहीं'),
  knewMsg: L('Great memory!', 'बढ़िया याददाश्त!'),
  notYetMsg: L('That is how brains grow. This card comes first next time.', 'ऐसे ही दिमाग बढ़ता है। अगली बार यह कार्ड पहले आएगा।'),
  prev: L('Previous', 'पिछला'), next: L('Next', 'अगला'),
  roundDone: L('You went through every card. Brave work!', 'तुमने सारे कार्ड देख लिए। बहादुरी का काम!'),
  again: L('Go again', 'फिर से करो'),
  cardsNote: L('"Not yet" is an honest answer, and honest answers make you stronger.', '"अभी नहीं" एक ईमानदार उत्तर है, और ईमानदार उत्तर तुम्हें मज़बूत बनाते हैं।'),
  quizNone: L('These notes do not have enough key words for a quiz yet. The flip cards still work.', 'इन नोट्स में क्विज़ के लिए अभी पर्याप्त मुख्य शब्द नहीं हैं। फ्लिप कार्ड फिर भी चलेंगे।'),
  quizHelp: L('Pick the missing word. Your first try counts.', 'छूटा हुआ शब्द चुनो। पहला प्रयास गिना जाता है।'),
  qN: (i, n) => L(`Question ${i} of ${n}`, `प्रश्न ${i} / ${n}`),
  right: L('Yes! Well done.', 'हाँ! शाबाश।'),
  wrong: a => L(`Good try. The answer is "${a}". Remember it for next time.`, `अच्छा प्रयास। उत्तर है "${a}"। अगली बार के लिए याद रखो।`),
  nextQ: L('Next question', 'अगला प्रश्न'), finish: L('See my score', 'मेरा स्कोर देखो'),
  score: (s, n) => L(`You got ${s} of ${n} on the first try.`, `पहले प्रयास में ${n} में से ${s} सही।`),
  stars: n => L(`+${n} ⭐ for beating your best!`, `अपना सबसे अच्छा तोड़ने पर +${n} ⭐!`),
  noStars: L('Stars come when you beat your best score. Try the flip cards, then come back.', 'सितारे तब मिलते हैं जब तुम अपना सबसे अच्छा स्कोर तोड़ो। फ्लिप कार्ड करके फिर आओ।'),
  tryAgain: L('New quiz', 'नया क्विज़'),
};

const SAMPLE_EN = `Living things need food
All living things need food to stay alive and grow.
Plants
Plants make their own food. Photosynthesis is the process by which green plants make food using sunlight, water and air. The green colour of leaves comes from chlorophyll.
Animals
Herbivores are animals that eat only plants. Carnivores are animals that eat other animals. Omnivores eat both plants and animals.
Food chain
A food chain shows who eats whom. Grass is eaten by a deer, and the deer is eaten by a tiger.`;
const SAMPLE_HI = `जल चक्र
पानी लगातार धरती और आकाश के बीच घूमता रहता है।
वाष्पीकरण
सूरज की गर्मी से पानी भाप बनकर ऊपर उठता है। इसे वाष्पीकरण कहते हैं।
संघनन
ऊपर ठंडी हवा में भाप पानी की छोटी बूँदों में बदल जाती है। इसे संघनन कहते हैं। बूँदें मिलकर बादल बनाती हैं।
वर्षा
जब बूँदें भारी हो जाती हैं तो वे बारिश बनकर गिरती हैं। इसे वर्षा कहते हैं।`;

export function createNotesUI(ctx) {
  const { h, mount, go, header, nav, persist, toast, confetti, today, u, getState } = ctx;
  // Screen state only; nothing here is saved. The draft text lives in the text box.
  let draft = { title: '', text: '', msg: '', warn: false };
  let sess = { id: '', tab: 'map', open: -1, order: [], i: 0, flipped: false, rated: '', quiz: null, armed: '' };
  const decks = () => (getState().notes && getState().notes.decks) || [];
  const homeTile = () => xtile('notes', '📝', u(S.title), decks().length ? u(S.cardsN(decks().reduce((n, d) => n + d.cards.length, 0))) : u(S.tile));
  const back = (label, route) => h('button', { class: 'btn ghost small', onclick: () => go(route) }, `← ${u(label)}`);

  function view(rest) {
    if (rest && rest.startsWith('/')) {
      const d = deckById(getState(), rest.slice(1));
      if (d) return viewDeck(d);
    }
    return viewMaker();
  }

  function viewMaker(focus = '') {
    const status = h('p', { id: 'notes-status', class: draft.warn ? 'warn' : 'muted small', role: 'status', 'aria-live': 'polite' }, draft.msg);
    const say = (msg, warn = false) => { draft.msg = msg; draft.warn = warn; status.textContent = msg; status.className = warn ? 'warn' : 'muted small'; };
    const name = h('input', { id: 'notes-title', type: 'text', maxlength: '80', autocomplete: 'off', placeholder: u(S.namePh), value: draft.title, oninput: e => { draft.title = e.target.value; } });
    const area = h('textarea', { id: 'notes-text', rows: '9', maxlength: String(NOTES_MAX.text), spellcheck: 'true', placeholder: u(S.textPh), oninput: e => { draft.text = e.target.value; } });
    area.value = draft.text;
    const fileIn = h('input', { id: 'notes-file', type: 'file', accept: '.txt,.md,.pdf,text/plain,application/pdf', class: 'notes-file' });
    fileIn.addEventListener('change', () => {
      const f = fileIn.files && fileIn.files[0]; fileIn.value = '';
      if (!f) return;
      const isPdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
      const isTxt = /\.(txt|md)$/i.test(f.name) || /^text\//.test(f.type);
      if (!isPdf && !isTxt) return say(u(S.err.kind), true);
      if (f.size > PDF_MAX) return say(u(S.err.big), true);
      say(u(S.reading));
      const fill = (text, msg, warn) => {
        draft.text = text.slice(0, NOTES_MAX.text); area.value = draft.text;
        if (!draft.title) { draft.title = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 80); name.value = draft.title; }
        say(msg, warn); area.focus();
      };
      if (isTxt) f.text().then(x => fill(x, u(S.readTxt)), () => say(u(S.err.empty), true));
      else f.arrayBuffer().then(buf => {
        // Let the "reading" line paint before the (synchronous) PDF work starts.
        setTimeout(() => {
          let r;
          try { r = pdfText(new Uint8Array(buf)); } catch { r = { ok: false, reason: 'big' }; }
          if (!r.ok) return say(u(S.err[r.reason] || S.err.empty), true);
          fill(r.text, u(S.readOk(r.pages)) + (/[ऀ-ॿ]/.test(r.text) ? ' ' + u(S.hindiPdf) : ''));
        }, 30);
      }, () => say(u(S.err.notpdf), true));
    });
    const sample = (txt, title) => { draft.text = txt; draft.title = title; area.value = txt; name.value = title; say(''); area.focus(); };
    const make = () => {
      const res = makeDeck(area.value.slice(0, NOTES_MAX.text), { title: name.value.trim() });
      if (!res.ok) return say(u(S.err[res.reason] || S.err.few), true);
      const st = getState(), how = addDeck(st, res.deck, today());
      if (how === 'full') return say(u(S.err.full), true);
      if (!persist()) say(u(S.err.save), true);
      draft = { title: '', text: '', msg: '', warn: false };
      toast(u(how === 'updated' ? S.updated : S.made), 3000);
      openDeck(res.deck.id);
    };
    const list = decks();
    mount(header(), h('main', { class: 'wrap notes' },
      back(S.back, 'home'),
      h('h1', {}, `📝 ${u(S.title)}`), h('p', {}, u(S.intro)),
      h('section', { class: 'card notes-maker' },
        h('label', { for: 'notes-title' }, u(S.nameLabel)), name,
        h('label', { for: 'notes-text' }, u(S.textLabel)), area,
        h('div', { class: 'actions' },
          fileIn, h('label', { for: 'notes-file', class: 'btn notes-file-btn' }, `📄 ${u(S.file)}`),
          h('button', { id: 'notes-sample-en', class: 'btn small ghost', onclick: () => sample(SAMPLE_EN, 'Living things need food') }, u(S.sampleEn)),
          h('button', { id: 'notes-sample-hi', class: 'btn small ghost', onclick: () => sample(SAMPLE_HI, 'जल चक्र') }, u(S.sampleHi))),
        status,
        h('button', { id: 'notes-make', class: 'btn primary big', onclick: make }, `✨ ${u(S.make)}`),
        h('p', { class: 'muted small' }, `🔒 ${u(S.privacy)}`)),
      h('section', { class: 'card' },
        h('h2', {}, u(S.mine)),
        list.length ? h('ul', { class: 'notes-list' }, list.map(d => deckRow(d))) : h('p', { class: 'muted' }, u(S.none)))),
    nav('home'));
    if (focus) document.querySelector(focus)?.focus();
  }

  function deckRow(d) {
    const st = deckStats(d);
    const armed = sess.armed === d.id;
    return h('li', { class: 'notes-row' },
      h('div', { class: 'notes-row-text' },
        h('b', { lang: d.lang }, d.t),
        h('span', { class: 'muted small' }, [u(S.cardsN(st.cards)), u(S.knownN(st.known)), u(S.bestN(st.best))].join(' · '))),
      h('div', { class: 'actions' },
        h('button', { class: 'btn small primary', onclick: () => openDeck(d.id) }, u(S.open)),
        armed
          ? [h('button', { id: `notes-del-yes-${d.id}`, class: 'btn small danger', onclick: () => { removeDeck(getState(), d.id); sess.armed = ''; persist(); toast(u(S.deleted)); viewMaker('#notes-make'); } }, u(S.delSure)),
            h('button', { class: 'btn small', onclick: () => { sess.armed = ''; viewMaker(); } }, u(S.keep))]
          : h('button', { id: `notes-del-${d.id}`, class: 'btn small ghost', 'aria-label': `${u(S.del)}: ${d.t}`, onclick: () => { sess.armed = d.id; viewMaker(`#notes-del-yes-${d.id}`); } }, u(S.del))));
  }

  function openDeck(id) {
    sess = { id, tab: 'map', open: -1, order: [], i: 0, flipped: false, rated: '', quiz: null, armed: '' };
    go('notes/' + id);
  }

  function viewDeck(d, focus = '') {
    if (sess.id !== d.id) sess = { id: d.id, tab: 'map', open: -1, order: [], i: 0, flipped: false, rated: '', quiz: null, armed: '' };
    const tabs = h('div', { class: 'chips notes-tabs', role: 'group', 'aria-label': d.t },
      [['map', S.mapTab, '🗺️'], ['cards', S.cardsTab, '🃏'], ['quiz', S.quizTab, '❓']].map(([id, label, ico]) => h('button', {
        id: `notes-tab-${id}`, class: 'chip' + (sess.tab === id ? ' on' : ''), 'aria-pressed': String(sess.tab === id),
        onclick: () => { sess.tab = id; if (id === 'cards') startCards(d); if (id === 'quiz') sess.quiz = null; viewDeck(d, `#notes-tab-${id}`); },
      }, `${ico} ${u(label)}`)));
    const body = sess.tab === 'cards' ? cardsView(d) : sess.tab === 'quiz' ? quizView(d) : mapView(d);
    const st = deckStats(d);
    mount(header(), h('main', { class: 'wrap notes' },
      back(S.backList, 'notes'),
      h('h1', { lang: d.lang }, d.t),
      h('p', { class: 'muted small' }, [u(S.cardsN(st.cards)), u(S.knownN(st.known)), u(S.bestN(st.best))].join(' · ')),
      tabs, body), nav('home'));
    if (focus) document.querySelector(focus)?.focus();
  }

  // --- Mind map: centre, branches and leaves; a tap shows the line from the notes. --------
  function mapView(d) {
    const m = d.map, nodes = [];
    m.b.forEach(b => { nodes.push(b); b.l.forEach(l => nodes.push(l)); });
    const detail = h('div', { id: 'notes-detail', class: 'notes-detail', 'aria-live': 'polite', lang: d.lang },
      sess.open >= 0 && nodes[sess.open] ? [h('b', {}, nodes[sess.open].t), nodes[sess.open].d ? h('p', {}, nodes[sess.open].d) : null] : null);
    let k = 0;
    const node = (n, cls) => {
      const idx = k++;
      return h('button', {
        id: `notes-node-${idx}`, class: `notes-node ${cls}` + (sess.open === idx ? ' on' : ''), 'aria-expanded': String(sess.open === idx), 'aria-controls': 'notes-detail',
        onclick: () => { sess.open = sess.open === idx ? -1 : idx; viewDeck(d, `#notes-node-${idx}`); },
      }, n.t);
    };
    if (!m.b.length) return h('section', { class: 'card' }, h('div', { class: 'notes-center', lang: d.lang }, m.t), h('p', {}, u(S.noBranch)));
    return h('section', { class: 'card notes-map-card' },
      h('p', { class: 'muted small' }, u(S.mapHelp)),
      h('div', { class: 'notes-map', lang: d.lang },
        h('div', { class: 'notes-center' }, m.t),
        h('ul', { class: 'notes-branches' }, m.b.map((b, bi) => h('li', { class: `notes-branch nb-${bi % 6}` },
          node(b, 'branch'),
          b.l.length ? h('ul', { class: 'notes-leaves' }, b.l.map(l => h('li', {}, node(l, 'leaf')))) : null)))),
      detail);
  }

  // --- Flip cards: "not yet" cards first; every rating is saved the moment it is given. ---
  function startCards(d) { sess.order = deckOrder(d).map(c => c.id); sess.i = 0; sess.flipped = false; sess.rated = ''; }
  function cardsView(d) {
    if (!sess.order.length || sess.order.some(id => !d.cards.find(c => c.id === id))) startCards(d);
    const n = sess.order.length;
    if (sess.i >= n) return h('section', { class: 'card notes-done' },
      h('p', { class: 'notes-cheer' }, `🌟 ${u(S.roundDone)}`),
      h('p', { class: 'muted small' }, [u(S.knownN(deckStats(d).known)), u(S.cardsN(n))].join(' · ')),
      h('button', { id: 'notes-again', class: 'btn primary', onclick: () => { startCards(d); viewDeck(d, '#notes-flip'); } }, `🔁 ${u(S.again)}`));
    const c = d.cards.find(x => x.id === sess.order[sess.i]);
    const flip = () => { sess.flipped = !sess.flipped; viewDeck(d, '#notes-flip'); };
    const rate = knew => {
      rateCard(getState(), d.id, c.id, knew, today()); persist();
      sess.rated = knew ? 'k' : 'n';
      if (knew) toast(`✅ ${u(S.knewMsg)}`, 1600); else toast(`🌱 ${u(S.notYetMsg)}`, 2800);
      sess.i++; sess.flipped = false; viewDeck(d, sess.i >= n ? '#notes-again' : '#notes-flip');
    };
    const go2 = step => { sess.i = Math.max(0, Math.min(n - 1, sess.i + step)); sess.flipped = false; viewDeck(d, '#notes-flip'); };
    return h('section', { class: 'card notes-cards' },
      h('div', { class: 'eyebrow' }, u(S.cardN(sess.i + 1, n))),
      h('button', { id: 'notes-flip', class: 'notes-flip' + (sess.flipped ? ' flipped' : ''), 'aria-pressed': String(sess.flipped), 'aria-label': `${u(sess.flipped ? S.flipBack : S.flip)}: ${sess.flipped ? c.b : c.f}`, onclick: flip },
        h('span', { class: 'notes-face front', 'aria-hidden': 'true', lang: d.lang }, h('span', { class: 'notes-face-tag' }, '❓'), c.f),
        h('span', { class: 'notes-face back', 'aria-hidden': 'true', lang: d.lang }, h('span', { class: 'notes-face-tag' }, '💡'), c.b)),
      h('p', { class: 'muted small', 'aria-live': 'polite' }, sess.flipped ? '' : u(S.think)),
      sess.flipped ? h('div', { class: 'actions notes-rate' },
        h('button', { id: 'notes-knew', class: 'btn', onclick: () => rate(true) }, `✅ ${u(S.knew)}`),
        h('button', { id: 'notes-notyet', class: 'btn', onclick: () => rate(false) }, `🌱 ${u(S.notYet)}`)) : null,
      h('div', { class: 'actions' },
        h('button', { class: 'btn small', disabled: sess.i <= 0, onclick: () => go2(-1) }, `← ${u(S.prev)}`),
        h('button', { class: 'btn small', disabled: sess.i >= n - 1, onclick: () => go2(1) }, `${u(S.next)} →`)),
      h('p', { class: 'muted small' }, u(S.cardsNote)));
  }

  // --- Quiz: first-try score; stars only for beating the best score. --------------------
  function quizView(d) {
    if (!sess.quiz) {
      const seed = (Date.now() % 100000) + d.cards.length;
      sess.quiz = { items: quizFrom(d, rng(seed)), i: 0, score: 0, pick: '', done: false, stars: 0 };
    }
    const q = sess.quiz;
    if (!q.items.length) return h('section', { class: 'card' }, h('p', {}, u(S.quizNone)));
    if (q.done) return h('section', { class: 'card notes-done' },
      h('p', { class: 'notes-cheer' }, `🏁 ${u(S.score(q.score, q.items.length))}`),
      h('p', {}, q.stars ? h('span', { class: 'star-pop' }, u(S.stars(q.stars))) : u(S.noStars)),
      h('button', { id: 'notes-quiz-again', class: 'btn primary', onclick: () => { sess.quiz = null; viewDeck(d, '#notes-opt-0'); } }, `🔁 ${u(S.tryAgain)}`));
    const it = q.items[q.i], answered = !!q.pick, ok = q.pick === it.a;
    const choose = o => { if (answered) return; q.pick = o; if (o === it.a) q.score++; viewDeck(d, '#notes-next'); };
    const nextQ = () => {
      if (q.i < q.items.length - 1) { q.i++; q.pick = ''; return viewDeck(d, '#notes-opt-0'); }
      q.done = true; q.stars = finishQuiz(getState(), d.id, q.score, q.items.length, today()); persist();
      if (q.stars) confetti(40);
      viewDeck(d, '#notes-quiz-again');
    };
    return h('section', { class: 'card notes-quiz' },
      h('div', { class: 'eyebrow' }, u(S.qN(q.i + 1, q.items.length))),
      h('p', { class: 'muted small' }, u(S.quizHelp)),
      h('p', { class: 'notes-q', lang: d.lang }, it.q),
      h('div', { class: 'notes-opts' }, it.options.map((o, oi) => h('button', {
        id: `notes-opt-${oi}`, lang: d.lang, disabled: answered && o !== q.pick && o !== it.a,
        class: 'btn notes-opt' + (answered && o === it.a ? ' right' : '') + (answered && o === q.pick && !ok ? ' wrong' : ''),
        'aria-pressed': String(o === q.pick), onclick: () => choose(o),
      }, o))),
      answered ? h('p', { class: ok ? 'notes-good' : 'notes-try', role: 'status' }, ok ? `🎉 ${u(S.right)}` : `💪 ${u(S.wrong(it.a))}`) : null,
      answered ? h('button', { id: 'notes-next', class: 'btn primary', onclick: nextQ }, u(q.i < q.items.length - 1 ? S.nextQ : S.finish)) : null);
  }

  return { homeTile, view };
}
