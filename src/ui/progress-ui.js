// My Progress: what the app remembers (strong / weak / fading), what to do next, coins and shop,
// family rewards and printable certificates. Everything is read from this device's own history.
import { L } from '../core/i18n.js';
import { xtile } from './dom.js';
import { STRAND_INFO } from '../content/index.js';
import { analyze, coachLine } from '../core/coach.js';
import { eco, sync, AVATARS, buy, equip, claim, addFamily, removeFamily, resolveClaim, earnedCerts, recordCerts, serial, levelName, SUBJECT_NAME, FAMILY_MAX } from '../core/economy.js';
import { LEVELS } from '../core/rewards.js';
import { fableSummary } from '../core/fables.js';
import { storySummary } from '../core/stories.js';
import { labSummary } from '../core/labs.js';
import { lifeSummary } from '../core/life.js';
import { talkSummary } from '../core/talk.js';
import { wgSummary, GARDEN_SIZE } from '../core/word-garden.js';
import { quizSummary } from '../core/enc-quiz.js';

const S = {
  title: L('My Progress', 'मेरी प्रगति'),
  back: L('Back', 'वापस'),
  coach: L('Your coach remembers', 'तुम्हारा कोच याद रखता है'),
  strong: L('Strong', 'मज़बूत'), weak: L('Needs work', 'सुधार चाहिए'), fading: L('Fading: revise soon', 'भूल रहे हो: दोहराओ'), stretch: L('Ready for a challenge', 'चुनौती के लिए तैयार'),
  practise: L('Practise', 'अभ्यास'),
  none: L('Play a few sessions and your coach will start remembering.', 'कुछ सत्र खेलो, कोच याद रखना शुरू कर देगा।'),
  subjects: L('Subjects', 'विषय'),
  up: L('Better than two weeks ago', 'दो हफ़्ते पहले से बेहतर'), down: L('A little lower than two weeks ago: go slower and use hints', 'दो हफ़्ते पहले से थोड़ा कम: धीरे चलो, संकेत लो'), flat: L('Steady compared with two weeks ago', 'दो हफ़्ते पहले जैसा स्थिर'),
  coins: L('Coins', 'सिक्के'),
  coinsNote: L('You earn coins from every star, and a bonus each time you reach a new level.', 'हर तारे से सिक्के मिलते हैं, और हर नए स्तर पर बोनस।'),
  shop: L('Shop', 'दुकान'), buy: L('Buy', 'खरीदो'), use: L('Use', 'लगाओ'), using: L('In use', 'लगा है'), owned: L('Owned', 'तुम्हारा है'),
  family: L('Family rewards', 'परिवार के इनाम'), ask: L('Ask', 'माँगो'), pending: L('Waiting for a parent', 'माता-पिता के जवाब का इंतज़ार'),
  noFamily: L('Ask a parent to add rewards you can save for.', 'माता-पिता से इनाम जुड़वाओ जिनके लिए तुम जमा कर सको।'),
  certs: L('Certificates', 'प्रमाणपत्र'), open: L('Open', 'खोलो'),
  certNone: L('Reach level 2, or master most of a subject, to earn your first certificate.', 'पहला प्रमाणपत्र पाने के लिए स्तर 2 तक पहुँचो या किसी विषय में महारत पाओ।'),
  print: L('Print or save as PDF', 'प्रिंट करो / PDF बनाओ'),
  coachSays: L('Coach says', 'कोच कहता है'),
  journey: L('My Explore journey', 'मेरी खोज-यात्रा'),
  journeyNote: L('Every corner of Explore, in one place. Hard things give more stars.', 'Explore का हर कोना एक जगह। कठिन काम पर ज़्यादा सितारे।'),
  corners: {
    reading: L('Word Garden readings', 'शब्द उद्यान के पाठ'), quiz: L('Explorer quizzes', 'खोजी प्रश्नोत्तरी'),
    fables: L('Story Time', 'कथा-माला'), stories: L('Story paths', 'कहानी के रास्ते'), labs: L('Curiosity Labs', 'जिज्ञासा लैब'),
    life: L('Life skills stops', 'जीवन कौशल पड़ाव'), talk: L('Talk Time', 'Talk Time'),
  },
  shine: L('You shine at', 'तुम इसमें चमक रहे हो'),
  nextBrave: L('Next brave step', 'अगला बहादुर कदम'),
  go: L('Go', 'चलो'),
  braveTalks: L('brave voice', 'बहादुर आवाज़'),
  wordsYours: L('words yours', 'शब्द तुम्हारे'), perfectQuiz: L('all four right', 'चारों सही'),
  start: L('Start with one small step. Every corner is waiting for you.', 'एक छोटे कदम से शुरू करो। हर कोना तुम्हारा इंतज़ार कर रहा है।'),
  needCoins: L('Not enough coins yet', 'अभी सिक्के कम हैं'),
  p: {
    weak: L('Let us fix', 'आओ सुधारें'), fading: L('Revise before it fades', 'भूलने से पहले दोहराओ'), strong: L('You are strong at', 'तुम इसमें मज़बूत हो'), steady: L('Keep going: you are doing well', 'लगे रहो: अच्छा चल रहा है'),
  },
  parent: {
    title: L('Rewards and coins', 'इनाम और सिक्के'),
    note: L('Add real rewards your child can save coins for. When they ask, you decide: give it, or decline and the coins return.', 'असली इनाम जोड़ो जिनके लिए बच्चा सिक्के जमा कर सके। माँगने पर तुम तय करो: दो, या मना करो और सिक्के लौट जाएँगे।'),
    name: L('Reward (e.g. an hour of cartoons)', 'इनाम (जैसे एक घंटा कार्टून)'), cost: L('Coins', 'सिक्के'), add: L('Add', 'जोड़ो'), remove: L('Remove', 'हटाओ'),
    give: L('Given', 'दे दिया'), decline: L('Decline', 'मना करो'), asked: L('asked for', 'ने माँगा'), none: L('No requests right now.', 'अभी कोई अनुरोध नहीं।'),
  },
};
const ICON = { m: '➗', e: '🔤', h: 'अ', s: '🔬', l: '🧩', c: '💻', g: '🌏', t: '🏛️' };

export function createProgressUI(ctx) {
  const { h, mount, go, header, nav, persist, toast, today, t, u, getState, getSkills, currentClass, startSkill } = ctx;
  const sname = k => t(STRAND_INFO[k].name);
  const ensure = () => { const st = getState(); if (sync(st) > 0) persist(); return st; };

  function homeTile() {
    const st = ensure();
    return xtile('progress', '📈', u(S.title), `🪙 ${eco(st).coins}`);
  }

  // One line on Home: what the coach noticed, with a single button.
  function coachLineCard() {
    const st = getState(), cl = coachLine(getSkills(), st, today(), currentClass());
    if (!cl || cl.kind === 'steady') return null;
    const sk = getSkills().find(x => x.id === cl.ids[0]);
    const text = cl.kind === 'strong' ? `${u(S.p.strong)}: ${t(sk.title)}` : `${u(S.p[cl.kind])}: ${t(sk.title)}`;
    return h('section', { class: 'coachline' },
      h('span', { class: 'xico', 'aria-hidden': 'true' }, cl.kind === 'weak' ? '🩹' : cl.kind === 'fading' ? '⏳' : '💪'),
      h('div', {}, h('small', {}, u(S.coachSays)), h('b', {}, text)),
      h('button', { class: 'btn small', onclick: () => startSkill(sk.id) }, u(S.practise)));
  }

  const skillRow = (sk, label) => h('li', { class: 'mrow' }, h('span', {}, h('b', {}, t(sk.title)), h('small', { class: 'muted' }, ` ${sname(sk.strand)}`)),
    h('button', { class: 'btn small', onclick: () => startSkill(sk.id), 'aria-label': `${u(S.practise)}: ${t(sk.title)}` }, label || u(S.practise)));

  function memoryCard(st) {
    const a = analyze(getSkills(), st, today(), currentClass());
    if (!Object.keys(st.skills).length) return h('section', { class: 'card' }, h('h2', {}, u(S.coach)), h('p', { class: 'muted' }, u(S.none)));
    const tr = a.trend, block = (cls, title, list, label) => list.length ? h('div', { class: 'mblock ' + cls }, h('h3', {}, u(title)), h('ul', { class: 'plain' }, list.map(sk => skillRow(sk, label)))) : null;
    return h('section', { class: 'card' }, h('h2', {}, `🧠 ${u(S.coach)}`),
      tr && h('p', { class: 'muted' }, Math.abs(tr.delta) < 0.04 ? u(S.flat) : tr.delta > 0 ? u(S.up) : u(S.down)),
      a.strands.length ? h('div', { class: 'srows', 'aria-label': u(S.subjects) }, a.strands.map(g => h('div', { class: 'srow s-' + g.strand },
        h('span', {}, `${ICON[g.strand]} ${sname(g.strand)}`),
        h('span', { class: 'sbar', role: 'img', 'aria-label': `${Math.round(g.avg * 100)}%` }, h('i', { style: `width:${Math.round(g.avg * 100)}%` })),
        h('b', {}, `${Math.round(g.avg * 100)}%`)))) : null,
      block('weak', S.weak, a.focus), block('fading', S.fading, a.revise), block('stretch', S.stretch, a.stretch),
      a.lists.strong.length ? h('p', { class: 'small' }, h('b', {}, `${u(S.strong)}: `), `${a.lists.strong.length}`) : null);
  }

  function shopCard(st) {
    const e = eco(st);
    return h('section', { class: 'card' }, h('h2', {}, `🪙 ${u(S.coins)}: ${e.coins}`), h('p', { class: 'muted small' }, u(S.coinsNote)),
      h('h3', {}, u(S.shop)),
      h('div', { class: 'shop' }, AVATARS.map(a => {
        const own = !!e.owned[a.id], on = e.avatar === a.id;
        return h('div', { class: 'item' + (on ? ' on' : '') }, h('span', { class: 'ico', 'aria-hidden': 'true' }, a.ico),
          own ? h('button', { class: 'btn small', disabled: on, onclick: () => { equip(st, a.id); persist(); go('progress'); } }, u(on ? S.using : S.use))
            : h('button', { class: 'btn small', disabled: e.coins < a.cost, title: e.coins < a.cost ? u(S.needCoins) : '', onclick: () => { if (buy(st, a.id)) { persist(); toast(`${a.ico} ✔`); go('progress'); } } }, `${u(S.buy)} · ${a.cost}`));
      })),
      h('h3', {}, u(S.family)),
      e.family.length ? h('ul', { class: 'plain' }, e.family.map(f => h('li', { class: 'mrow' }, h('span', {}, h('b', {}, f.name), ` · 🪙 ${f.cost}`),
        h('button', { class: 'btn small', disabled: e.coins < f.cost, onclick: () => { if (claim(st, f.id, today())) { persist(); toast(u(S.pending)); go('progress'); } } }, u(S.ask))))) : h('p', { class: 'muted small' }, u(S.noFamily)),
      e.claims.some(c => !c.done) && h('p', { class: 'muted small' }, `⏳ ${u(S.pending)}: ${e.claims.filter(c => !c.done).map(c => c.name).join(', ')}`));
  }

  const certTitle = c => c.kind === 'level' ? `${LEVELS[c.i].icon} ${t(levelName(c.i))}` : `${ICON[c.strand]} ${t(SUBJECT_NAME[c.strand])} · ${u(L('Class', 'कक्षा'))} ${c.cls}`;
  function certsCard(st) {
    const list = earnedCerts(getSkills(), st, currentClass(), today());
    if (recordCerts(st, list)) persist();
    return h('section', { class: 'card' }, h('h2', {}, `🎓 ${u(S.certs)}`),
      list.length ? h('ul', { class: 'plain' }, list.map(c => h('li', { class: 'mrow' }, h('span', {}, h('b', {}, certTitle(c))), h('a', { class: 'btn small', href: '#cert/' + c.id }, u(S.open))))) : h('p', { class: 'muted' }, u(S.certNone)));
  }

  // Explore at a glance: one row per corner, praise for the strongest, one brave next step.
  function journeyCard(st) {
    const f = fableSummary(st), sp = storySummary(st), lb = labSummary(st), lf = lifeSummary(st), tk = talkSummary(st), wg = wgSummary(st), qz = quizSummary(st);
    const rows = [
      { id: 'fables', ico: '📖', route: 'fables', done: f.done, total: f.total },
      { id: 'stories', ico: '🧭', route: 'stories', done: sp.done, total: sp.total },
      { id: 'labs', ico: '🔬', route: 'labs', done: lb.done, total: lb.total },
      { id: 'life', ico: '🌱', route: 'life', done: lf.done, total: lf.stops },
      { id: 'talk', ico: '🎤', route: 'english', done: tk.said, total: tk.total, extra: `🦁 ${tk.brave} ${u(S.braveTalks)}` },
      { id: 'reading', ico: '🌻', route: 'word-garden', done: wg.read, total: GARDEN_SIZE.readings, extra: `🔤 ${wg.known} ${u(S.wordsYours)}` },
      { id: 'quiz', ico: '🔎', route: 'encyclopedia', done: qz.done, total: qz.total, extra: `★ ${qz.perfect} ${u(S.perfectQuiz)}` },
    ].filter(r => r.total > 0).map(r => ({ ...r, pct: r.done / r.total }));
    const started = rows.filter(r => r.done > 0);
    const best = started.slice().sort((a, b) => b.pct - a.pct)[0];
    const next = rows.filter(r => r.done < r.total).sort((a, b) => a.pct - b.pct)[0];
    return h('section', { class: 'card journey' }, h('h2', {}, `🗺️ ${u(S.journey)}`), h('p', { class: 'muted small' }, u(S.journeyNote)),
      h('ul', { class: 'plain' }, rows.map(r => h('li', { class: 'mrow' },
        h('span', {}, h('b', {}, `${r.ico} ${u(S.corners[r.id])}`), h('small', { class: 'muted' }, ` ${r.done}/${r.total}${r.extra ? ' · ' + r.extra : ''}`),
          h('div', { class: 'bar thin', role: 'progressbar', 'aria-label': u(S.corners[r.id]), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(r.pct * 100)) }, h('i', { style: `width:${Math.round(r.pct * 100)}%` }))),
        h('button', { class: 'btn small', onclick: () => go(r.route), 'aria-label': `${u(S.open)}: ${u(S.corners[r.id])}` }, u(S.open))))),
      best ? h('p', {}, `🌟 ${u(S.shine)}: `, h('b', {}, u(S.corners[best.id]))) : h('p', {}, u(S.start)),
      next ? h('p', {}, `🦁 ${u(S.nextBrave)}: `, h('b', {}, u(S.corners[next.id])), ' ',
        h('button', { class: 'btn small primary', onclick: () => go(next.route) }, `${u(S.go)} →`)) : null);
  }

  function viewProgress() {
    const st = ensure();
    mount(header(), h('main', { class: 'wrap' }, h('button', { class: 'btn ghost small', onclick: () => go('home') }, `← ${u(S.back)}`),
      h('h1', { class: 'page-h' }, `📈 ${u(S.title)}`), memoryCard(st), journeyCard(st), shopCard(st), certsCard(st)), nav('home'));
  }

  function viewCert(id) {
    const st = ensure(), list = earnedCerts(getSkills(), st, currentClass(), today()), c = list.find(x => x.id === id);
    if (!c) return go('progress');
    recordCerts(st, list);
    const name = st.profile.name, ser = serial(name, c.id, c.d);
    const body = c.kind === 'level'
      ? [h('p', { class: 'c-lead' }, u(L('has reached the level of', 'ने यह स्तर प्राप्त किया'))), h('h2', { class: 'c-big' }, `${LEVELS[c.i].icon} ${t(levelName(c.i))}`),
        h('p', {}, u(L('by steady practice, one star at a time.', 'लगातार अभ्यास से, एक-एक तारा जोड़कर।')))]
      : [h('p', { class: 'c-lead' }, u(L('has shown proficiency in', 'ने दक्षता दिखाई'))), h('h2', { class: 'c-big' }, `${ICON[c.strand]} ${t(SUBJECT_NAME[c.strand])}`),
        h('p', {}, `${u(L('Class', 'कक्षा'))} ${c.cls} · ${c.m} ${u(L('skills mastered', 'कौशल सीखे'))}`)];
    mount(h('div', { class: 'noprint' }, header()), h('main', { class: 'wrap' },
      h('div', { class: 'noprint' }, h('button', { class: 'btn ghost small', onclick: () => go('progress') }, `← ${u(S.back)}`)),
      h('article', { class: 'cert', 'aria-label': u(L('Certificate', 'प्रमाणपत्र')) },
        h('div', { class: 'c-top' }, u(L('Certificate of Achievement', 'उपलब्धि प्रमाणपत्र'))),
        h('p', { class: 'c-lead' }, u(L('This is to certify that', 'प्रमाणित किया जाता है कि'))),
        h('h1', { class: 'c-name' }, name), ...body,
        h('div', { class: 'c-foot' }, h('span', {}, c.d), h('span', {}, 'KS-LEARN'), h('span', {}, `№ ${ser}`))),
      h('div', { class: 'actions noprint' }, h('button', { class: 'btn primary', onclick: () => window.print() }, u(S.print)))), h('div', { class: 'noprint' }, nav('home')));
  }

  // Parent screen: set rewards, answer requests.
  function parentCard(rerender) {
    const st = getState(), e = eco(st), P = S.parent;
    const nm = h('input', { type: 'text', maxlength: '60', 'aria-label': u(P.name), placeholder: u(P.name) });
    const co = h('input', { type: 'number', min: '5', max: '5000', value: '50', 'aria-label': u(P.cost) });
    const open = e.claims.map((c, i) => [c, i]).filter(([c]) => !c.done);
    return h('section', { class: 'card' }, h('div', { class: 'eyebrow' }, u(P.title)), h('p', { class: 'muted small' }, u(P.note)),
      open.length ? h('ul', { class: 'plain' }, open.map(([c, i]) => h('li', { class: 'mrow' }, h('span', {}, `${st.profile.name} ${u(P.asked)}: `, h('b', {}, c.name)),
        h('span', {}, h('button', { class: 'btn small', onclick: () => { resolveClaim(st, i, true); persist(); rerender(); } }, u(P.give)), ' ',
          h('button', { class: 'btn small ghost', onclick: () => { resolveClaim(st, i, false); persist(); rerender(); } }, u(P.decline)))))) : h('p', { class: 'muted small' }, u(P.none)),
      e.family.length ? h('ul', { class: 'plain' }, e.family.map(f => h('li', { class: 'mrow' }, h('span', {}, `${f.name} · 🪙 ${f.cost}`),
        h('button', { class: 'btn small ghost', onclick: () => { removeFamily(st, f.id); persist(); rerender(); } }, u(P.remove))))) : null,
      e.family.length < FAMILY_MAX ? h('form', { class: 'row', onsubmit: ev => { ev.preventDefault(); if (addFamily(st, nm.value, co.value)) { persist(); rerender(); } } }, nm, co, h('button', { class: 'btn small', type: 'submit' }, u(P.add))) : null);
  }

  return { viewProgress, viewCert, homeTile, coachLineCard, parentCard };
}
