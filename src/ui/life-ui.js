// Life Skills: a map of five strands and the trails built so far: Talk Trail (communication) and
// Heart Trail (know myself, care for others). Routes: #life, #life/<trail>, #life/<trail>/<stop>.
// Each stop can be learnt three ways and the child chooses: play situations, build a sentence,
// or try it in real life. No stars, no timer, no wrong-answer count. Only the first date each
// way was finished is saved; choices and built sentences stay on the screen and are forgotten.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { unpack } from '../core/encyclopedia.js';
import { LIFE_UI_CORE } from '../content/life-text-core.js';
import {
  TRAILS, TRAIL_IDS, MODES, stamp, stopStamps, stopDone, trailSummary, lifeSummary, preferredMode, modeOrder,
  nextStop, nextMode, firstRound, secondRound, grade, fillFrame,
} from '../core/life.js';
import PACK from './life-packed.js';

let S = LIFE_UI_CORE;
const ICO = { talk: '🗣️', self: '💛', think: '🧩' };

// The packed text: { trails: { <trail>: stops }, strands, sources, ui }. Opened once, on the first life screen.
let cache = null;
const ready = d => { cache = d; S = { ...LIFE_UI_CORE, ...d.ui }; return d; };
// Tests (which run the sources, not the packed build) hand the data over directly.
export const primeLife = data => { ready(data); };
const load = async () => cache || ready(await unpack(PACK));
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function createLifeUI(ctx) {
  const { getState, h, mount, go, header, nav, persist, toast, confetti, today, t, u, speak = () => {}, canSpeak = () => false } = ctx;
  const mode = () => (getState().profile && getState().profile.lang) || 'bi';
  // A chip or a built sentence in both languages when the child reads both.
  const both = v => (mode() === 'bi' ? `${v.en} (${v.hi})` : t(v));

  const stampRow = (trail, id) => {
    const have = stopStamps(getState(), id, trail);
    return h('span', { class: 'tt-stamps', role: 'img', 'aria-label': `${have.length}/3 ${u(S.stamps)}` },
      ...MODES.map(m => h('span', { class: 'tt-stamp' + (have.includes(m) ? ' on' : ''), 'aria-hidden': 'true', title: u(S.modes[m][0]) }, S.modes[m][1])));
  };

  function earn(trail, id, m) {
    const st = getState();
    if (!stamp(st, id, m, today(), trail)) return;
    persist();
    if (stopDone(st, id, trail)) { confetti(); toast(u(S.stopComplete)); }
  }
  const here = route => (location.hash || '').slice(1) === route; // the child may have moved on while the text opened

  // ---------- #life: the skills map ----------
  async function viewMap() {
    mount(header(), h('main', { class: 'wrap' }, h('p', { class: 'muted', role: 'status' }, u(S.loading))), nav('grow'));
    const { strands, sources } = await load();
    if (!here('life')) return;
    const st = getState();
    mount(header(), h('main', { class: 'wrap' },
      h('button', { class: 'btn ghost small', onclick: () => go('grow') }, `← ${u(L('Grow', 'विकास'))}`),
      h('h1', { class: 'page-h' }, `🧭 ${u(S.title)}`),
      h('p', { class: 'muted' }, u(S.intro)),
      h('div', { class: 'life-grid' }, ...strands.map(s => h('section', { class: 'card life-strand' + (s.open ? ' open' : '') },
        h('div', { class: 'life-strand-top' }, h('span', { class: 'life-ico', 'aria-hidden': 'true' }, s.ico),
          h('span', { class: 'chip ' + (s.open ? 'chip-ok' : 'chip-opt') }, s.open ? `${trailSummary(st, s.id).stamps}/${trailSummary(st, s.id).of} ${u(S.stamps)}` : u(S.soon))),
        h('h2', {}, t(s.name)),
        h('p', { class: 'muted small' }, t(s.line)),
        s.open ? h('button', { class: 'btn primary', onclick: () => go('life/' + s.id) }, `${u(S.open)}: ${u(S.trails[s.id])}`) : null))),
      h('details', { class: 'card grow-note' },
        h('summary', {}, h('b', {}, `🪷 ${u(S.why)}`)),
        h('p', {}, u(S.whyBody)),
        h('ul', { class: 'small' }, ...sources.map(x => h('li', {}, u(x)))))), nav('grow'));
  }

  // ---------- #life/<trail>: one trail ----------
  async function viewTrail(trail) {
    mount(header(), h('main', { class: 'wrap' }, h('p', { class: 'muted', role: 'status' }, u(S.loading))), nav('grow'));
    const stops = (await load()).trails[trail];
    if (!here('life/' + trail)) return;
    const st = getState(), sum = trailSummary(st, trail), pref = preferredMode(st), nx = nextStop(st, trail);
    const nxStop = nx && stops.find(s => s.id === nx);
    mount(header(), h('main', { class: 'wrap' },
      h('button', { class: 'btn ghost small', onclick: () => go('life') }, `← ${u(S.back)}`),
      h('h1', { class: 'page-h' }, `${ICO[trail]} ${u(S.trails[trail])}`),
      h('p', { class: 'muted' }, u(S.intros[trail])),
      trail === 'self' ? h('p', { class: 'feedback note' }, `💛 ${u(S.heartNote)}`) : null,
      h('p', { class: 'small' }, h('b', {}, `${sum.stamps}/${sum.of}`), ` ${u(S.stamps)} · `, h('b', {}, `${sum.done}/${sum.stops}`), ` ${u(S.stopsDone)}`),
      pref ? h('p', { class: 'feedback note' }, `${S.modes[pref][1]} ${u(S.yourWay)}: ${u(S.modes[pref][0])}. ${u(S.yourWayLine)}`) : null,
      nxStop ? h('section', { class: 'card tt-today' },
        h('div', { class: 'eyebrow' }, u(S.today)),
        h('h2', {}, `${nxStop.ico} ${t(nxStop.title)}`),
        h('p', { class: 'muted small' }, t(nxStop.why)),
        h('button', { class: 'btn primary', onclick: () => go(`life/${trail}/${nxStop.id}`) }, u(S.start)))
        : h('p', { class: 'feedback good' }, u(S.allDone)),
      h('ol', { class: 'tt-list' }, ...stops.map((s, i) => h('li', {},
        h('a', { class: 'card tt-stop' + (stopDone(st, s.id, trail) ? ' done' : ''), href: `#life/${trail}/${s.id}` },
          h('span', { class: 'tt-num', 'aria-hidden': 'true' }, String(i + 1)),
          h('span', { class: 'tt-ico', 'aria-hidden': 'true' }, s.ico),
          h('span', { class: 'tt-name' }, h('b', {}, t(s.title)), h('small', { class: 'muted' }, `${u(S.value)}: ${t(s.value)}`)),
          stampRow(trail, s.id)))))), nav('grow'));
  }

  // ---------- #life/<trail>/<stop>: one stop ----------
  async function viewStop(trail, id) {
    if (!TRAILS[trail].includes(id)) return go('life/' + trail);
    mount(header(), h('main', { class: 'wrap' }, h('p', { class: 'muted', role: 'status' }, u(S.loading))), nav('grow'));
    const stop = (await load()).trails[trail].find(s => s.id === id);
    if (!here(`life/${trail}/${id}`)) return;
    const order = modeOrder(getState()), pref = preferredMode(getState());
    const has = m => stopStamps(getState(), id, trail).includes(m);
    let current = nextMode(getState(), id, trail) || order[0];
    const panel = h('div', { class: 'tt-panel' });
    const tabs = h('div', { class: 'tt-modes', role: 'group', 'aria-label': u(L('How do you want to learn?', 'कैसे सीखना चाहते हो?')) });

    function paintTabs() {
      tabs.replaceChildren(...order.map(m => h('button', {
        class: 'tt-mode' + (m === current ? ' on' : ''), 'aria-pressed': String(m === current),
        onclick: () => { current = m; paintTabs(); paint(); },
      }, h('span', { 'aria-hidden': 'true' }, S.modes[m][1]), h('b', {}, u(S.modes[m][0])),
        m === pref ? h('small', {}, u(S.yourWay)) : null,
        has(m) ? h('small', { class: 'tt-got' }, '✓') : null)));
    }
    const doneBox = (msg) => {
      const nx = nextStop(getState(), trail);
      return h('div', { class: 'feedback good', role: 'status' }, h('p', {}, u(msg)),
        h('div', { class: 'row' },
          nx && nx !== id ? h('button', { class: 'btn primary', onclick: () => go(`life/${trail}/${nx}`) }, `${u(S.nextStop)} →`) : null,
          h('button', { class: 'btn', onclick: () => go('life/' + trail) }, u(S.trails[trail]))),
        ctx.feedback ? ctx.feedback('life') : null);
    };
    const listen = text => (canSpeak() ? h('button', { class: 'btn small', onclick: () => speak(text) }, `🔊 ${u(S.listen)}`) : null);

    function playPanel() {
      const replay = has('play');
      let round = 1, idx = firstRound(replay), firstTry = true;
      const box = h('div', {});
      const show = () => {
        const p = stop.play[idx], fb = h('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
        const opts = shuffle(p.o).map(o => {
          const b = h('button', { class: 'opt', onclick: () => {
            const g = grade(o[0]);
            fb.className = 'feedback ' + (g === 'best' ? 'good' : g === 'okay' ? 'note' : 'bad');
            fb.replaceChildren(h('b', {}, u(S[g])), ' ', t(o[2]));
            if (g !== 'best') { b.disabled = true; b.classList.add('miss'); firstTry = false; return; }
            b.classList.add('right'); opts.forEach(x => { x.disabled = true; });
            if (round === 1) {
              const bestFirst = firstTry;
              fb.append(h('div', {}, h('button', { class: 'btn primary', onclick: () => { round = 2; idx = secondRound(idx, bestFirst); firstTry = true; show(); } }, `${u(S.next)} →`)));
            } else {
              earn(trail, id, 'play'); paintTabs();
              fb.append(doneBox(S.playDone));
            }
          } }, t(o[1]));
          return b;
        });
        box.replaceChildren(
          h('p', { class: 'eyebrow' }, `${u(S.round)} ${round} ${u(S.of)} 2`),
          h('p', { class: 'tt-situation' }, t(p.s)), listen(t(p.s)),
          h('div', { class: 'options' }, ...opts), fb);
        const first = box.querySelector('.opt'); if (first && round === 2) first.focus();
      };
      show();
      return box;
    }

    function buildPanel() {
      const b = stop.build, picks = b.slots.map(() => null);
      const out = h('div', { class: 'tt-sentence', 'aria-live': 'polite' });
      const said = h('button', { class: 'btn primary', disabled: true, onclick: () => {
        earn(trail, id, 'build'); paintTabs(); said.replaceWith(doneBox(S.buildDone));
      } }, `🗣️ ${u(S.said)}`);
      const lines = () => {
        const en = fillFrame(b.frame.en, picks.map(p => p && p.en)), hi = fillFrame(b.frame.hi, picks.map(p => p && p.hi));
        return mode() === 'en' ? [en] : mode() === 'hi' ? [hi] : [en, hi];
      };
      const paintOut = () => {
        const ls = lines(), ready = picks.every(Boolean);
        out.replaceChildren(h('div', { class: 'eyebrow' }, u(S.yourSentence)), ...ls.map(x => h('p', {}, x)), ready ? listen(ls.join(' ')) : null);
        said.disabled = !ready;
      };
      const groups = b.slots.map((chips, i) => {
        const g = h('div', { class: 'tt-chips', role: 'group', 'aria-label': `${u(S.blank)} ${i + 1}` });
        const paint = () => g.replaceChildren(...chips.map(c => h('button', {
          class: 'tt-chip' + (picks[i] === c ? ' on' : ''), 'aria-pressed': String(picks[i] === c),
          onclick: () => { picks[i] = c; paint(); paintOut(); },
        }, both(c))));
        paint();
        return h('div', {}, h('p', { class: 'small muted' }, `${u(S.blank)} ${i + 1}`), g);
      });
      paintOut();
      return h('div', {}, h('p', { class: 'eyebrow' }, u(S.choose)), ...groups, out,
        h('p', { class: 'muted small' }, `💡 ${t(b.tip)}`), h('p', { class: 'muted small' }, u(S.buildHint)), said);
    }

    function tryPanel() {
      const got = has('try');
      const btn = h('button', { class: 'btn primary', disabled: got, onclick: () => {
        earn(trail, id, 'try'); paintTabs(); btn.replaceWith(doneBox(S.tryDone));
      } }, got ? `✓ ${u(S.stamped)}` : `🌟 ${u(S.didIt)}`);
      return h('div', {},
        h('section', { class: 'card tt-mission' }, h('div', { class: 'eyebrow' }, `🌍 ${u(S.mission)}`), h('p', {}, t(stop.tryit.mission)), listen(t(stop.tryit.mission))),
        h('details', { class: 'tt-parent' }, h('summary', {}, `👪 ${u(S.grownUp)}`), h('p', { class: 'small' }, t(stop.tryit.parent))),
        btn, h('p', { class: 'muted small' }, u(S.tryNote)));
    }

    function paint() {
      panel.replaceChildren(h('p', { class: 'muted small' }, u(S.modes[current][2])),
        current === 'play' ? playPanel() : current === 'build' ? buildPanel() : tryPanel());
    }

    paintTabs(); paint();
    mount(header(), h('main', { class: 'wrap' },
      h('button', { class: 'btn ghost small', onclick: () => go('life/' + trail) }, `← ${u(S.trails[trail])}`),
      h('h1', { class: 'page-h' }, `${stop.ico} ${t(stop.title)}`),
      h('p', {}, h('span', { class: 'chip chip-ok' }, `${u(S.value)}: ${t(stop.value)}`), ' ', stampRow(trail, id)),
      h('p', { class: 'muted' }, t(stop.why)),
      tabs, panel), nav('grow'));
  }

  function view(route) {
    if (route === 'life') return viewMap();
    const [, trail, id] = route.split('/');
    if (!TRAIL_IDS.includes(trail)) return go('life'); // a strand that is not built yet
    return id ? viewStop(trail, id) : viewTrail(trail);
  }

  function homeTile() {
    const sum = lifeSummary(getState());
    return xtile('life', '🧭', u(S.title), `${sum.stamps}/${sum.of}`);
  }

  function growCard() {
    const sum = lifeSummary(getState());
    return h('section', { class: 'card grow-card' },
      h('div', { class: 'grow-ico', 'aria-hidden': 'true' }, '🧭'),
      h('div', { class: 'grow-body' },
        h('div', { class: 'eyebrow' }, u(S.title)),
        h('h2', {}, TRAIL_IDS.map(x => u(S.trails[x])).join(' · ')),
        h('p', { class: 'muted small' }, u(S.growLine)),
        h('small', { class: 'muted' }, `${sum.stamps}/${sum.of} ${u(S.stamps)}`)),
      h('button', { class: 'btn', onclick: () => go('life') }, u(S.open)));
  }

  // Parent view: stamps per stop for each trail and one mission to help with. Text comes from the
  // packed trails, so the card fills in once it has opened.
  function parentCard() {
    const st = getState(), sum = lifeSummary(st);
    const body = h('div', {});
    const card = h('section', { class: 'card' }, h('h2', {}, `🧭 ${u(S.parentTitle)}`),
      h('p', {}, h('b', {}, `${sum.stamps}/${sum.of}`), ` ${u(S.stamps)} · `, h('b', {}, `${sum.done}/${sum.stops}`), ` ${u(S.stopsDone)} · `,
        h('b', {}, String(sum.modes.try)), ` ${u(S.parentTry)}`),
      body, h('p', { class: 'muted small' }, u(S.parentPrivacy)));
    load().then(({ trails }) => {
      // The next mission: the first stop without a try-it stamp, on the trail with fewer of them.
      const open = TRAIL_IDS.map(tr => ({ tr, id: TRAILS[tr].find(i => !stopStamps(st, i, tr).includes('try')), n: trailSummary(st, tr).modes.try }))
        .filter(x => x.id).sort((a, b) => a.n - b.n)[0];
      const s = open && trails[open.tr].find(x => x.id === open.id);
      body.replaceChildren(
        ...TRAIL_IDS.map(tr => h('div', {},
          h('h3', { class: 'small' }, `${ICO[tr]} ${u(S.trails[tr])}`),
          h('ul', { class: 'tt-parent-list small' }, ...trails[tr].map(x => h('li', {}, `${x.ico} ${t(x.title)} `, stampRow(tr, x.id)))))),
        s ? h('div', { class: 'feedback note' }, h('b', {}, `${u(S.parentNext)}: ${s.ico} ${t(s.title)}`), h('p', {}, t(s.tryit.mission)), h('p', { class: 'small' }, `👪 ${t(s.tryit.parent)}`)) : null);
    }).catch(() => {});
    return card;
  }

  return { view, homeTile, growCard, parentCard };
}
