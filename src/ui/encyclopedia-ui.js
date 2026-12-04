// Encyclopedia screen: fact of the day, search, category chips and open-me cards.
// Reading only: nothing is scored, saved or sent. The text is unpacked on first open.
import { L } from '../core/i18n.js';
import { unpack, toEntries, search, factOfDay, CAT_IDS, catName } from '../core/encyclopedia.js';
import { CATS } from '../content/encyclopedia.js';
import PACK from './enc-packed.js';

const S = {
  title: L('Encyclopedia', 'ज्ञानकोश'),
  intro: L('Amazing things about space, Earth, your body, animals, plants, science, India and numbers. Open a card and be surprised.', 'अंतरिक्ष, पृथ्वी, शरीर, जानवर, पौधे, विज्ञान, भारत और संख्याओं की अद्भुत बातें। कोई भी कार्ड खोलो और हैरान हो जाओ।'),
  today: L('Wow of the day', 'आज की हैरान करने वाली बात'),
  search: L('Search (for example: tiger, light, zero)', 'खोजो (जैसे: बाघ, प्रकाश, शून्य)'),
  all: L('All', 'सभी'),
  surprise: L('Surprise me', 'कुछ नया दिखाओ'),
  none: L('Nothing found. Try another word.', 'कुछ नहीं मिला। कोई दूसरा शब्द आज़माओ।'),
  wow: L('Wow!', 'वाह!'),
  entries: L('entries', 'प्रविष्टियाँ'),
  loading: L('Opening the encyclopedia…', 'ज्ञानकोश खुल रहा है…'),
  failed: L('This browser cannot open the encyclopedia. Please update it.', 'यह ब्राउज़र ज्ञानकोश नहीं खोल सका। कृपया उसे अपडेट करो।'),
  home: L('Back to home', 'मुख्य पृष्ठ'),
  homeLine: L('66 amazing facts to explore', '66 अद्भुत बातें खोजने के लिए'),
  open: L('Open', 'खोलो'),
};
let cache = null;
// Tests (which run the sources, not the packed build) hand the rows over directly.
export const primeEncyclopedia = rows => { cache = toEntries(rows); };
const load = async () => cache || (cache = toEntries(await unpack(PACK)));

export function createEncyclopediaUI(ctx) {
  const { h, mount, go, header, nav, today, u, t } = ctx;

  function homeTile() {
    return h('section', { class: 'card tile b-half' },
      h('div', { class: 'eyebrow' }, `📚 ${u(S.title)}`),
      h('span', { class: 'big-ico', 'aria-hidden': 'true' }, '🤯'),
      h('p', { class: 'muted small' }, u(S.homeLine)),
      h('button', { class: 'btn small', onclick: () => go('encyclopedia') }, u(S.open)));
  }

  const card = (e, open = false) => h('details', { class: 'card enc-card', id: 'enc-' + e.id, open },
    h('summary', {}, h('span', { class: 'enc-ico', 'aria-hidden': 'true' }, e.ico), h('span', {}, t(e.title)),
      h('span', { class: 'chip enc-tag' }, `${CATS[e.cat][0]} ${u(catName(e.cat))}`)),
    h('p', {}, t(e.body)),
    h('p', { class: 'enc-wow' }, h('b', {}, `🤯 ${u(S.wow)} `), t(e.wow)));

  async function viewEncyclopedia() {
    mount(header(), h('main', { class: 'wrap' }, h('section', { class: 'card' }, h('p', { role: 'status' }, u(S.loading)))), nav('home'));
    let all;
    try { all = await load(); } catch { mount(header(), h('main', { class: 'wrap' }, h('section', { class: 'card' }, h('p', {}, u(S.failed)), h('button', { class: 'btn', onclick: () => go('home') }, u(S.home)))), nav('home')); return; }
    let q = '', cat = '';
    const fact = factOfDay(all, today());
    const list = h('div', { class: 'enc-list', 'aria-live': 'polite' });
    const count = h('p', { class: 'muted small' });
    const draw = (openId = '') => {
      const rows = search(all, q, cat);
      list.replaceChildren(...(rows.length ? rows.map(e => card(e, e.id === openId)) : [h('p', { class: 'muted' }, u(S.none))]));
      count.textContent = `${rows.length} ${u(S.entries)}`;
    };
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': u(S.title) });
    const paintChips = () => chips.replaceChildren(...[['', `${u(S.all)}`], ...CAT_IDS.map(c => [c, `${CATS[c][0]} ${u(catName(c))}`])].map(([id, label]) =>
      h('button', { class: 'chip' + (cat === id ? ' on' : ''), 'aria-pressed': String(cat === id), onclick: () => { cat = id; paintChips(); draw(); } }, label)));
    paintChips();
    const input = h('input', { type: 'search', class: 'enc-search', 'aria-label': u(S.search), placeholder: u(S.search), autocomplete: 'off', oninput: e => { q = e.target.value; draw(); } });
    const surprise = () => {
      q = ''; cat = ''; input.value = ''; paintChips();
      const e = all[Math.floor(Math.random() * all.length)];
      draw(e.id);
      const el = document.getElementById('enc-' + e.id);
      if (el) { el.scrollIntoView({ block: 'center' }); el.querySelector('summary').focus(); }
    };
    draw();
    mount(header(), h('main', { class: 'wrap' },
      h('section', { class: 'card' },
        h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.home)}`),
        h('h1', {}, `📚 ${u(S.title)}`), h('p', {}, u(S.intro))),
      h('section', { class: 'card enc-today' }, h('div', { class: 'eyebrow' }, `✨ ${u(S.today)}`), card(fact, true)),
      h('section', { class: 'card' }, input, chips, h('div', { class: 'row' }, count, h('button', { class: 'btn small', onclick: surprise }, `🎲 ${u(S.surprise)}`))),
      list), nav('home'));
  }
  return { viewEncyclopedia, homeTile };
}
