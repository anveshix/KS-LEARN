// Encyclopedia screen: fact of the day, search, category chips and open-me cards.
// Reading only: nothing is scored, saved or sent. The text is unpacked on first open.
import { visualFor } from './enc-visuals.js';
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { unpack, toEntries, search, factOfDay, CAT_IDS, catName } from '../core/encyclopedia.js';
import { CATS } from '../content/encyclopedia.js';
import PACK from './enc-packed.js';

const S = {
  title: L('Encyclopedia', 'ज्ञानकोश'),
  intro: L('Amazing things about space, Earth, your body, animals, plants, science, India, social science, technology and AI. Open a card and be surprised.', 'अंतरिक्ष, पृथ्वी, शरीर, जानवर, पौधे, विज्ञान, भारत, सामाजिक विज्ञान, तकनीक और AI की अद्भुत बातें। कोई भी कार्ड खोलो और हैरान हो जाओ।'),
  today: L('Wow of the day', 'आज की हैरान करने वाली बात'),
  search: L('Search (for example: tiger, light, zero)', 'खोजो (जैसे: बाघ, प्रकाश, शून्य)'),
  all: L('All', 'सभी'),
  surprise: L('Surprise me', 'कुछ नया दिखाओ'),
  none: L('Nothing found. Try another word.', 'कुछ नहीं मिला। कोई दूसरा शब्द आज़माओ।'),
  wow: L('Wow!', 'वाह!'),
  think: L('Think:', 'सोचो:'), reveal: L('Show the answer', 'उत्तर दिखाओ'),
  guessHint: L('Write your guess (optional)', 'अपना अनुमान लिखो (ज़रूरी नहीं)'), guessLabel: L('Your guess', 'तुम्हारा अनुमान'),
  back: L('Come back to these', 'इन्हें फिर से सोचो'), backNote: L('You opened these questions yesterday or earlier. Take another look before the answer.', 'ये प्रश्न पहले खोले थे। उत्तर देखने से पहले एक बार फिर सोचो।'),
  youSaid: L('You guessed', 'तुमने अनुमान लिखा'), noGuess: L('No guess written. That is fine: thinking about it counts.', 'कोई अनुमान नहीं लिखा। ठीक है: सोचना भी गिना जाता है।'), answer: L('Answer', 'उत्तर'),
  entries: L('entries', 'प्रविष्टियाँ'),
  loading: L('Opening the encyclopedia…', 'ज्ञानकोश खुल रहा है…'),
  failed: L('This browser cannot open the encyclopedia. Please update it.', 'यह ब्राउज़र ज्ञानकोश नहीं खोल सका। कृपया उसे अपडेट करो।'),
  home: L('Back to home', 'मुख्य पृष्ठ'),
  homeLine: L('100+ amazing facts', '100+ अद्भुत बातें'),
  open: L('Open', 'खोलो'),
  more: L('Show more', 'और दिखाओ'),
};
let cache = null;
// Tests (which run the sources, not the packed build) hand the rows over directly.
export const primeEncyclopedia = rows => { cache = toEntries(rows); };
const load = async () => cache || (cache = toEntries(await unpack(PACK)));

export function createEncyclopediaUI(ctx) {
  const { h, mount, go, header, nav, today, u, t, getState, persist } = ctx;
  const enc = () => { const st = getState(); return st.enc || (st.enc = { pend: {}, seen: {} }); };

  function homeTile() {
    return xtile('encyclopedia', '📚', u(S.title), u(S.homeLine));
  }

  const card = (e, open = false) => h('details', { class: 'card enc-card', id: 'enc-' + e.id, open, ontoggle: ev => { if (ev.currentTarget.open && e.think && !enc().seen[e.id]) { enc().pend[e.id] = today(); persist(); } } },
    h('summary', {}, h('span', { class: 'enc-ico', 'aria-hidden': 'true' }, e.ico), h('span', { class: 'enc-t' }, t(e.title))),
    h('span', { class: 'chip enc-tag' }, `${CATS[e.cat][0]} ${u(catName(e.cat))}`),
    h('p', {}, t(e.body)),
    h('p', { class: 'enc-wow' }, h('b', {}, `🤯 ${u(S.wow)} `), t(e.wow)),
    visualFor(e.title.en) || null,
    e.think ? thinkBox(e) : null);

  // "Your turn": the child writes a guess first. Nothing is graded, stored or rewarded.
  function thinkBox(e) {
    const guess = h('input', { type: 'text', maxlength: '80', placeholder: u(S.guessHint), 'aria-label': u(S.guessLabel) });
    const out = h('div', { class: 'enc-out', role: 'status' });
    const reveal = h('button', { class: 'btn small', type: 'button', onclick: () => {
      const g = guess.value.trim();
      out.replaceChildren(h('p', { class: 'muted small' }, g ? `${u(S.youSaid)}: ${g}` : u(S.noGuess)), h('p', {}, h('b', {}, `✅ ${u(S.answer)}: `), t(e.think.a)));
      reveal.disabled = true;
      const en = enc(); delete en.pend[e.id]; en.seen[e.id] = today(); persist();
    } }, u(S.reveal));
    return h('div', { class: 'enc-think' }, h('p', {}, h('b', {}, `🤔 ${u(S.think)} `), t(e.think.q)),
      h('div', { class: 'row' }, guess, reveal), out);
  }

  async function viewEncyclopedia() {
    mount(header(), h('main', { class: 'wrap' }, h('section', { class: 'card' }, h('p', { role: 'status' }, u(S.loading)))), nav('home'));
    let all;
    try { all = await load(); } catch { mount(header(), h('main', { class: 'wrap' }, h('section', { class: 'card' }, h('p', {}, u(S.failed)), h('button', { class: 'btn', onclick: () => go('home') }, u(S.home)))), nav('home')); return; }
    let q = '', cat = '', limit = 12;
    const fact = factOfDay(all, today());
    const list = h('div', { class: 'enc-list', 'aria-live': 'polite' });
    const count = h('p', { class: 'muted small' });
    const draw = (openId = '') => {
      const rows = search(all, q, cat), shown = rows.slice(0, limit);
      list.replaceChildren(...(rows.length ? shown.map(e => card(e, e.id === openId)) : [h('p', { class: 'muted' }, u(S.none))]),
        rows.length > shown.length ? h('button', { class: 'btn', onclick: () => { limit += 12; draw(); } }, `${u(S.more)} (${rows.length - shown.length})`) : null);
      count.textContent = `${rows.length} ${u(S.entries)}`;
    };
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': u(S.title) });
    const paintChips = () => chips.replaceChildren(...[['', `${u(S.all)}`], ...CAT_IDS.map(c => [c, `${CATS[c][0]} ${u(catName(c))}`])].map(([id, label]) =>
      h('button', { class: 'chip' + (cat === id ? ' on' : ''), 'aria-pressed': String(cat === id), onclick: () => { cat = id; limit = 12; paintChips(); draw(); } }, label)));
    paintChips();
    const input = h('input', { type: 'search', class: 'enc-search', 'aria-label': u(S.search), placeholder: u(S.search), autocomplete: 'off', oninput: e => { q = e.target.value; limit = 12; draw(); } });
    const surprise = () => {
      q = ''; cat = ''; input.value = ''; paintChips();
      const e = all[Math.floor(Math.random() * all.length)];
      limit = all.length; draw(e.id);
      const el = document.getElementById('enc-' + e.id);
      if (el) { el.scrollIntoView({ block: 'center' }); el.querySelector('summary').focus(); }
    };
    draw();
    // Questions opened on an earlier day and never revealed come back here, up to three.
    const en = enc(), day = today();
    const due = all.filter(e => e.think && en.pend[e.id] && en.pend[e.id] < day && !en.seen[e.id]).slice(0, 3);
    const back = due.length ? h('section', { class: 'card enc-back' }, h('div', { class: 'eyebrow' }, `🧩 ${u(S.back)}`), h('p', { class: 'muted small' }, u(S.backNote)),
      due.map(e => h('div', { class: 'enc-back-item' }, h('p', {}, h('b', {}, t(e.title))), thinkBox(e)))) : null;
    mount(header(), h('main', { class: 'wrap' },
      h('section', { class: 'card' },
        h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.home)}`),
        h('h1', {}, `📚 ${u(S.title)}`), h('p', {}, u(S.intro))),
      back,
      h('section', { class: 'card enc-today' }, h('div', { class: 'eyebrow' }, `✨ ${u(S.today)}`), card(fact, true)),
      h('section', { class: 'card' }, input, chips, h('div', { class: 'row' }, count, h('button', { class: 'btn small', onclick: surprise }, `🎲 ${u(S.surprise)}`))),
      list), nav('home'));
  }
  return { viewEncyclopedia, homeTile };
}
