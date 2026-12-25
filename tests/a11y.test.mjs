// Accessibility gate: every core route is rendered in a real DOM and scanned with axe-core,
// and every sheet is checked for the dialog contract (modal, focus, Tab, Escape, return).
// Colour contrast is covered separately by the token maths in the audit: jsdom has no layout.
import { ROWS } from '../src/content/encyclopedia.js';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import axe from 'axe-core';

const SHELL = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>KS-LEARN</title>' +
  `<style>${fs.readFileSync('src/ui/style.css', 'utf8')}</style></head><body><div id="app"></div></body></html>`;

// The app installs heartbeats that must outlive a page; in a test process they would keep the
// runner alive forever. They are tracked here and cleared when the file is done.
const timers = new Set();
const realSetInterval = globalThis.setInterval;
globalThis.setInterval = (fn, ms, ...args) => {
  const id = realSetInterval(fn, ms, ...args);
  timers.add(id);
  return id;
};
after(() => { for (const id of timers) clearInterval(id); });

async function boot() {
  const dom = new JSDOM(SHELL, { url: 'https://ks.test/', pretendToBeVisual: true, runScripts: 'outside-only' });
  const { window } = dom;
  for (const k of ['document', 'location', 'localStorage']) globalThis[k] = window[k];
  globalThis.window = window;
  globalThis.matchMedia = window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  globalThis.scrollTo = () => {};
  globalThis.__PWA__ = false; globalThis.__VERSION__ = 'test';

  const { freshState, save } = await import('../src/core/store.js');
  const { makePin } = await import('../src/core/pin.js');
  const { grantConsent, makeGuardianToken } = await import('../src/core/consent.js');
  const { createAccount } = await import('../src/core/account.js');

  const now = new Date();
  const token = makeGuardianToken();
  const consent = grantConsent({
    guardianName: 'Asha Devi', relation: 'mother', age: 9, cls: 4,
    purposes: { readaloud: true }, token, typedToken: token.text,
  }, { now });
  assert.ok(consent.record, `consent fixture: ${consent.issues}`);
  const acc = await createAccount({ name: 'Asha Devi', passphrase: 'correct horse battery' }, { now, kdf: { slowRounds: 1000 } });
  const st = freshState();
  st.consent = consent.record;
  st.account = acc.account;
  st.profile = {
    name: 'Meera', cls: 4, ay0: now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1,
    lang: 'bi', dailyQ: 18, pin: makePin('1234'), off: [], autoRead: false,
    created: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
  };
  save(window.localStorage, st);
  const { primeEncyclopedia } = await import('../src/ui/encyclopedia-ui.js');
  primeEncyclopedia((await import('../src/content/encyclopedia.js')).ROWS);
  const { primeLife } = await import('../src/ui/life-ui.js');
  primeLife((await import('../tools/life-pack.mjs')).lifeData());
  const { primeFables } = await import('../src/ui/fables-ui.js');
  primeFables((await import('../tools/fable-pack.mjs')).FABLES);
  const { primeStories } = await import('../src/ui/stories-ui.js');
  primeStories((await import('../tools/story-pack.mjs')).STORIES);
  const { primeWordGarden } = await import('../src/ui/word-garden-ui.js');
  primeWordGarden((await import('../tools/extra-pack.mjs')).gardenData());
  const { primeEncQuiz } = await import('../src/ui/encyclopedia-ui.js');
  primeEncQuiz((await import('../src/content/enc-quiz.js')).ENC_QUIZ);
  await import('../src/ui/app.js');
  await new Promise(r => setTimeout(r, 30));
  window.eval(axe.source);
  return window;
}

const window = await boot();
const opts = { rules: { 'color-contrast': { enabled: false } } };
const settle = () => new Promise(r => setTimeout(r, 20));

async function go(route) {
  window.location.hash = '#' + route;
  window.dispatchEvent(new window.HashChangeEvent('hashchange'));
  await settle();
}

async function scan(context = window.document.body) {
  const res = await window.axe.run(context, opts);
  return res.violations.map(v => `${v.id} (${v.impact}): ${v.help} :: ${v.nodes[0] && v.nodes[0].html.slice(0, 100)}`);
}

test('every core route has zero axe violations', async () => {
  for (const route of ['home', 'map', 'study', 'olympiad', 'grow', 'labs', 'parent', 'wellbeing', 'quests', 'stories', 'stories/story.stage', 'labs/labs.clock', 'labs/labs.fraction', 'labs/labs.shadow', 'english/talk/me', 'encyclopedia', 'english', 'word-garden', 'progress', 'studio', 'life', 'life/talk', 'life/talk/listen', 'life/self', 'life/self/calm', 'life/think', 'fables', 'fables/fable.monkey_croc', 'notes']) {
    await go(route);
    assert.ok(window.document.querySelector('#app').children.length > 0, `${route} rendered`);
    const found = await scan();
    assert.equal(found.length, 0, `route ${route}: ${found.join(' | ')}`);
  }
});

test('Olympiad starting check has accessible controls', async () => {
  await go('olympiad');
  const button = window.document.querySelector('.oly-domain button');
  assert.ok(button); button.click();
  assert.ok(window.document.querySelector('.oly-prompt'));
  const found = await scan();
  assert.equal(found.length, 0, found.join(' | '));
  await go('home');
});

test('study mind map and flashcard have no axe violations', async () => {
  await go('study');
  for (const id of ['mind', 'flash']) {
    window.document.querySelector(`#study-mode-${id}`).click();
    const found = await scan();
    assert.equal(found.length, 0, `${id}: ${found.join(' | ')}`);
  }
});

test('My Progress shows the Explore journey with a brave next step', async () => {
  await go('progress');
  const txt = window.document.body.textContent;
  for (const w of ['My Explore journey', 'Story Time', 'Story paths', 'Curiosity Labs', 'Talk Time', 'Word Garden readings', 'Explorer quizzes', 'Next brave step']) assert.ok(txt.includes(w), w);
});

test('flashcards: reveal, then rate "not yet" adds the skill to practise next, saving nothing', async () => {
  await go('study');
  const doc = window.document;
  doc.querySelector('#study-mode-flash').click();
  const before = JSON.stringify(window.localStorage);
  doc.querySelector('#study-reveal').click();
  doc.querySelector('#study-again').click();
  assert.ok(doc.body.textContent.includes('Practise these next'));
  assert.equal(JSON.stringify(window.localStorage), before);
  const found = await scan();
  assert.equal(found.length, 0, found.join(' | '));
});

test('word garden: every mode, a full reading with stars, the challenge and the word of the day', async () => {
  const doc = window.document, tick = () => new Promise(r => setTimeout(r, 0));
  await go('word-garden'); await tick();
  assert.ok(doc.querySelector('.wg-wod'), 'word of the day');
  assert.equal((await scan()).length, 0, 'words mode');
  // A theme chip narrows the list.
  [...doc.querySelectorAll('.chip')].find(b => b.textContent.includes('Food')).click(); await tick();
  assert.ok(doc.querySelectorAll('.wg-word').length >= 13);
  // Word of the day: too short, then a real sentence.
  const w = doc.querySelector('.wg-wod h2').firstChild.textContent;
  doc.querySelector('#wg-wod').value = w;
  [...doc.querySelectorAll('.wg-wod button')].find(b => b.textContent.includes('Check my sentence')).click();
  assert.ok(doc.querySelector('.wg-wod .feedback').textContent.includes('longer'));
  const stars0 = JSON.parse(window.localStorage.getItem('kslearn.v3')).stars || 0;
  doc.querySelector('#wg-wod').value = `Today I learned the word ${w} at school.`;
  [...doc.querySelectorAll('.wg-wod button')].find(b => b.textContent.includes('Check my sentence')).click();
  const afterWod = JSON.parse(window.localStorage.getItem('kslearn.v3'));
  assert.equal(afterWod.stars, stars0 + 2);
  assert.equal(JSON.stringify(afterWod).includes('Today I learned'), false, 'the sentence is not saved');
  // Reading: open a level 3 story, answer all three right first time.
  doc.querySelector('#wg-mode-reading').click(); await tick();
  assert.equal((await scan()).length, 0, 'reading list');
  assert.equal(doc.querySelectorAll('.wg-read').length, 21);
  const { READINGS_MORE } = await import('../src/content/word-garden-more.js');
  const r3 = READINGS_MORE.find(r => r.level === 3);
  doc.querySelector(`.wg-read[data-id="${r3.id}"]`).click(); await tick();
  doc.querySelector('#wg-start').click();
  for (const q of r3.qs) {
    const opts = [...doc.querySelectorAll('.wg-opt')];
    opts[q.answer].click();
    assert.equal((await scan()).length, 0, 'check');
    [...doc.querySelectorAll('.feedback button')].find(b => b.textContent.includes('Next')).click();
  }
  const st = JSON.parse(window.localStorage.getItem('kslearn.v3'));
  assert.equal(st.wg.read[r3.id].best, 3);
  assert.equal(st.stars, afterWod.stars + 8, 'level 3: 2 a check plus the full bonus');
  // Word challenge: five questions, a wrong pick first.
  doc.querySelector('.wg-read') || [...doc.querySelectorAll('button')].find(b => b.textContent.includes('All stories')).click(); await tick();
  doc.querySelector('#wg-mode-quiz').click(); await tick();
  doc.querySelector('#wg-quiz-start').click();
  for (let i = 0; i < 5; i++) {
    const meaning = doc.querySelector('.wg-quiz h3').firstChild.textContent;
    const { WORDS_MORE } = await import('../src/content/word-garden-more.js');
    const { WORDS } = await import('../src/content/word-garden.js');
    const right = (WORDS_MORE.find(x => x[0] === meaning) || [])[4] || WORDS.find(x => x.id === meaning).meaning;
    const opts = [...doc.querySelectorAll('.wg-quiz .wg-opt')];
    if (i === 0) { opts.find(b => !b.textContent.startsWith(right)).click(); assert.ok(doc.querySelector('.wg-quiz .feedback.note')); }
    opts.find(b => b.textContent.startsWith(right)).click();
    [...doc.querySelectorAll('.wg-quiz .feedback button')].find(b => b.textContent.includes('Next')).click();
  }
  assert.ok(doc.querySelector('.wg-quiz').textContent.includes('4 of 5'));
  assert.equal(Object.keys(JSON.parse(window.localStorage.getItem('kslearn.v3')).wg.known).length, 4);
  assert.equal((await scan()).length, 0, 'challenge end');
});

test('encyclopedia explorer quiz: a miss offers the card, four answers give stars once', async () => {
  const doc = window.document, tick = () => new Promise(r => setTimeout(r, 0));
  await go('encyclopedia'); await tick();
  const { ENC_QUIZ } = await import('../src/content/enc-quiz.js');
  const items = ENC_QUIZ.filter(q => q.cat === 'an');
  doc.querySelector('.enc-qcat[data-cat="an"]').click();
  const before = JSON.parse(window.localStorage.getItem('kslearn.v3')).stars || 0;
  for (const [i, it] of items.entries()) {
    const opts = [...doc.querySelectorAll('.enc-quiz .wg-opt')];
    if (i === 0) {
      opts[(it.answer + 1) % 3].click();
      const open = [...doc.querySelectorAll('.enc-quiz .feedback button')].find(b => b.textContent.includes('Open the card'));
      assert.ok(open, 'the card is offered');
      const miss = await scan(); assert.equal(miss.length, 0, 'miss: ' + miss.join(' | '));
    }
    opts[it.answer].click();
    [...doc.querySelectorAll('.enc-quiz .feedback button')].find(b => b.textContent.includes('Next')).click();
  }
  const st = JSON.parse(window.localStorage.getItem('kslearn.v3'));
  assert.equal(st.enc.quiz.an.best, 3);
  assert.equal(st.stars, before + 3);
  assert.ok(doc.querySelector('.enc-quiz').textContent.includes('3 of 4'));
  assert.equal((await scan()).length, 0, 'end');
});

test('the parent gate asks for a PIN with a labelled field', async () => {
  await go('parent');
  const input = window.document.querySelector('#pin');
  assert.ok(input, 'PIN input exists');
  assert.ok((input.getAttribute('aria-label') || '').length > 3, 'PIN field has an accessible name');
});

test('a skill sheet is a real modal: labelled, focus inside, Tab wrapped, Escape closes', async () => {
  await go('map');
  const opener = window.document.querySelector('.sk-btn');
  assert.ok(opener, 'skill button rendered');
  opener.focus();
  opener.click();
  await settle();
  const dlg = window.document.querySelector('.sheet');
  assert.ok(dlg, 'sheet opened');
  assert.equal(dlg.getAttribute('role'), 'dialog');
  assert.equal(dlg.getAttribute('aria-modal'), 'true');
  assert.ok(dlg.getAttribute('aria-label'), 'dialog has an accessible name');
  assert.ok(dlg.contains(window.document.activeElement), 'focus moved into the dialog');
  const sheetFound = await scan(dlg);
  assert.equal(sheetFound.length, 0, sheetFound.join(' | '));

  // Tab from the last control wraps to the first, Shift+Tab from the first wraps to the last.
  const focusables = [...dlg.querySelectorAll('button, a[href]')];
  const first = focusables[0], last = focusables[focusables.length - 1];
  last.focus();
  dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  assert.equal(window.document.activeElement, first, 'Tab wraps to the first control');
  dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
  assert.equal(window.document.activeElement, last, 'Shift+Tab wraps to the last control');

  dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await settle();
  assert.equal(window.document.querySelector('.sheet'), null, 'Escape closes the sheet');
  assert.equal(window.document.activeElement, opener, 'focus returns to the opener');
});

test('a nested sheet keeps Escape for the topmost dialog only', async () => {
  const { trapFocus } = await import('../src/ui/dialog.js');
  const host = window.document.createElement('div');
  host.innerHTML = '<div class="a"><button id="a1">a</button></div><div class="b"><button id="b1">b</button></div>';
  window.document.body.append(host);
  const a = host.querySelector('.a'), b = host.querySelector('.b');
  let closedA = 0, closedB = 0;
  const releaseA = trapFocus(a, { onClose: () => { closedA++; } });
  const releaseB = trapFocus(b, { onClose: () => { closedB++; } });
  b.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(closedB, 1);
  assert.equal(closedA, 0, 'the sheet underneath does not close');
  releaseB();
  a.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(closedA, 1, 'the sheet underneath takes over once the top one is released');
  releaseA();
  host.remove();
});

test('the encyclopedia filters by search and category and opens a card', async () => {
  await go('encyclopedia');
  const doc = window.document;
  const all = doc.querySelectorAll('.enc-list .enc-card').length;
  assert.equal(all, 12, 'first page shows 12 cards');
  doc.querySelector('.enc-list > .btn').click();
  assert.equal(doc.querySelectorAll('.enc-list .enc-card').length, 24, 'show more adds 12');
  const input = doc.querySelector('.enc-search');
  input.value = 'tiger'; input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const hit = doc.querySelectorAll('.enc-list .enc-card');
  assert.ok(hit.length >= 1 && hit.length < 12, 'search narrows');
  input.value = ''; input.dispatchEvent(new window.Event('input', { bubbles: true }));
  [...doc.querySelectorAll('.chips .chip')].find(b => b.textContent.includes('Space')).click();
  const spaceN = ROWS.filter(r => r[0] === 'sp').length;
  assert.ok(doc.querySelectorAll('.enc-list .enc-card').length === Math.min(12, spaceN), 'category narrows to Space, first page');
  assert.ok(doc.querySelector('.enc-today .enc-card[open]'), 'fact of the day is open');
});

test('the English coach lists every topic group, the check and the booster, and Talk Time', async () => {
  await go('english');
  const doc = window.document, txt = doc.body.textContent;
  for (const w of ['Check my English level', 'Start the booster', 'Verbs & tenses', 'Everyday communication', 'Talk Time']) assert.ok(txt.includes(w), w);
  assert.ok(doc.querySelectorAll('.grade-card').length === 6, 'five topic groups and Talk Time, collapsed');
  assert.ok(doc.querySelectorAll('.sk-btn').length >= 25, 'topic buttons');
  assert.ok(doc.querySelectorAll('.talk-row').length === 24, '24 Talk Time cards in three levels');
});

test('a Talk Time card walks listen, say it with two ticks, then the brave voice, paying stars once', async () => {
  await go('english/talk/me');
  const doc = window.document;
  assert.ok(doc.body.textContent.includes('Introduce yourself'));
  [...doc.querySelectorAll('.talk-stage .btn.primary')].pop().click();
  const said = [...doc.querySelectorAll('.talk-stage .btn.primary')].pop();
  assert.equal(said.disabled, true, 'needs two honest ticks first');
  const boxes = doc.querySelectorAll('.talk-stage input[type=checkbox]');
  boxes[0].click(); boxes[1].click();
  assert.equal(said.disabled, false);
  said.click();
  assert.ok(doc.querySelector('.talk-stage .btn.brave'), 'the brave voice is offered');
  doc.querySelector('.talk-stage .btn.brave').click();
  assert.ok(doc.body.textContent.includes('Next talk'));
});

test('optional feeling card is accessible, answers kindly and never writes state', async () => {
  await go('home');
  const { h } = await import('../src/ui/dom.js');
  const { sessionFeedback } = await import('../src/ui/session-feedback.js');
  const node = sessionFeedback(h, label => label.en);
  window.document.querySelector('main').append(node);
  assert.equal((await scan(node)).length, 0, 'feedback has no axe violations');
  // Compare only the synchronous interaction: the app's 15-second heartbeat may
  // legitimately save during the asynchronous axe scan above.
  const before = window.localStorage.length && JSON.stringify(window.localStorage);
  const buttons = node.querySelectorAll('button');
  assert.equal(buttons.length, 3);
  buttons[0].click(); buttons[2].click();
  assert.equal(buttons[0].getAttribute('aria-pressed'), 'false');
  assert.equal(buttons[2].getAttribute('aria-pressed'), 'true');
  assert.match(node.querySelector('[role=status]').textContent, /Thanks for sharing\. Wonderful/);
  assert.equal(window.localStorage.length && JSON.stringify(window.localStorage), before);
  node.remove();
});

test('Talk Trail: every way at a stop is accessible, and finishing saves only dates', async () => {
  const { STOPS } = await import('../src/content/talk-trail.js');
  const stop = STOPS.find(x => x.id === 'feel');
  await go('life/talk/feel');
  const doc = window.document, tab = n => [...doc.querySelectorAll('.tt-mode')][n];
  assert.equal(doc.querySelectorAll('.tt-mode').length, 3);
  assert.equal(tab(0).getAttribute('aria-pressed'), 'true');
  // Play: pick a wrong answer, then the best one, twice.
  const bestText = i => stop.play[i].o.find(o => o[0] === 2)[1].en.slice(0, 18);
  const pick = startsWith => [...doc.querySelectorAll('.tt-panel .opt')].find(b => b.textContent.startsWith(startsWith));
  const wrong = [...doc.querySelectorAll('.tt-panel .opt')].find(b => !b.textContent.startsWith(bestText(0)));
  wrong.click();
  assert.ok(wrong.disabled, 'a missed option is set aside, the others stay open');
  pick(bestText(0)).click();
  assert.equal((await scan()).length, 0);
  [...doc.querySelectorAll('.tt-panel button')].find(b => /Next situation/.test(b.textContent)).click();
  pick(bestText(1)).click(); // not best first time in round 1, so round 2 is the second easy one
  let saved = JSON.parse(window.localStorage.getItem(Object.keys(window.localStorage).find(k => /ks/.test(k))));
  assert.deepEqual(Object.keys(saved.life.talk.feel), ['play']);
  // Build: pick a chip in every blank, then say it aloud.
  tab(1).click();
  assert.equal(tab(1).getAttribute('aria-pressed'), 'true');
  const said = [...doc.querySelectorAll('.tt-panel button')].find(b => /said it aloud/.test(b.textContent));
  assert.ok(said.disabled, 'needs every blank first');
  for (const g of doc.querySelectorAll('.tt-chips')) g.querySelector('.tt-chip').click();
  assert.match(doc.querySelector('.tt-sentence').textContent, /I feel upset when/);
  assert.equal((await scan()).length, 0, 'build mode');
  said.click();
  // Try it: one press.
  tab(2).click();
  assert.equal((await scan()).length, 0, 'try mode');
  [...doc.querySelectorAll('.tt-panel button')].find(b => /I did it/.test(b.textContent)).click();
  saved = JSON.parse(window.localStorage.getItem(Object.keys(window.localStorage).find(k => /ks/.test(k))));
  assert.deepEqual(Object.keys(saved.life.talk.feel).sort(), ['build', 'play', 'try']);
  assert.ok(!/upset|tiffin|chose|sentence/.test(JSON.stringify(saved.life)), 'no choice or sentence is stored');
});

test('Heart Trail: every way at a stop is accessible, and no feeling picked is ever stored', async () => {
  const { SELF_STOPS } = await import('../src/content/self-trail.js');
  const stop = SELF_STOPS.find(x => x.id === 'name');
  await go('life/self');
  const doc = window.document;
  assert.equal(doc.querySelectorAll('.tt-stop').length, 8);
  assert.match(doc.querySelector('main').textContent, /Every feeling is okay/);
  assert.equal((await scan()).length, 0, 'trail page');
  await go('life/self/name');
  const bestText = i => stop.play[i].o.find(o => o[0] === 2)[1].en.slice(0, 18);
  const pick = startsWith => [...doc.querySelectorAll('.tt-panel .opt')].find(b => b.textContent.startsWith(startsWith));
  const playTab = [...doc.querySelectorAll('.tt-mode')].find(b => /Play/.test(b.textContent));
  playTab.click();
  pick(bestText(0)).click(); // best first time: round 2 is the tricky situation
  [...doc.querySelectorAll('.tt-panel button')].find(b => /Next situation/.test(b.textContent)).click();
  assert.match(doc.querySelector('.tt-situation').textContent, /little sister/);
  pick(bestText(2)).click();
  assert.equal((await scan()).length, 0, 'play mode');
  [...doc.querySelectorAll('.tt-mode')].find(b => /Build/.test(b.textContent)).click();
  for (const g of doc.querySelectorAll('.tt-chips')) g.querySelectorAll('.tt-chip')[3].click(); // "angry"
  assert.match(doc.querySelector('.tt-sentence').textContent, /I feel angry because/);
  assert.equal((await scan()).length, 0, 'build mode');
  [...doc.querySelectorAll('.tt-panel button')].find(b => /said it aloud/.test(b.textContent)).click();
  [...doc.querySelectorAll('.tt-mode')].find(b => /Try it/.test(b.textContent)).click();
  assert.equal((await scan()).length, 0, 'try mode');
  [...doc.querySelectorAll('.tt-panel button')].find(b => /I did it/.test(b.textContent)).click();
  const saved = JSON.parse(window.localStorage.getItem(Object.keys(window.localStorage).find(k => /ks/.test(k))));
  assert.deepEqual(Object.keys(saved.life.self.name).sort(), ['build', 'play', 'try']);
  assert.ok(!/angry|गुस्सा|jealous|sister|because/i.test(JSON.stringify(saved.life.self)), 'no feeling, choice or sentence is stored');
});

test('Story Time runs end to end like a child would use it, with no axe violations', async () => {
  const { FABLES } = await import('../tools/fable-pack.mjs');
  const f = FABLES.find(x => x.id === 'fable.monkey_croc');
  const { load } = await import('../src/core/store.js');
  const doc = window.document;
  const btn = re => [...doc.querySelectorAll('.fb-stage button')].find(b => re.test(b.textContent));
  const stars0 = load(window.localStorage).state.stars || 0;
  await go('fables/' + f.id);
  btn(/Read it myself/).click();
  for (let i = 0; i < f.pages.length; i++) {
    assert.ok(doc.querySelector('.fb-text'), `page ${i} shows the words`);
    btn(i < f.pages.length - 1 ? /Next/ : /What the story teaches/).click();
  }
  assert.ok(doc.querySelector('.fb-moral'), 'moral shown');
  { const v = await scan(); assert.equal(v.length, 0, v.join(' | ')); }
  btn(/listening check/).click();
  for (const [qi, q] of f.listen.entries()) {
    const opts = [...doc.querySelectorAll('.fb-option')];
    if (qi === 0) {
      // A miss: no score, a kind "not yet", help to hear or read that part, then a brave retry.
      opts[(q.answer + 1) % 3].click();
      assert.ok(doc.querySelector('.fb-notyet'), 'not yet shown');
      { const v = await scan(); assert.equal(v.length, 0, 'miss screen: ' + v.join(' | ')); }
      btn(/Read that part/).click();
      assert.ok(doc.querySelector('.fb-part'), 'that part is shown');
    }
    opts[q.answer].click();
    assert.ok(doc.querySelector('.fb-yes'), `question ${qi} praised`);
    doc.querySelector('.fb-feedback button').click();
  }
  assert.match(doc.querySelector('.fb-score-n').textContent, /^3\/4$/, 'only first tries score');
  btn(/speaking voice/).click();
  for (let i = 0; i < f.speak.length; i++) btn(/I said it/).click();
  assert.ok(doc.querySelector('.fb-done'), 'champion screen');
  { const v = await scan(); assert.equal(v.length, 0, 'finish screen: ' + v.join(' | ')); }
  const st = load(window.localStorage).state;
  const rec = st.fables[f.id];
  assert.ok(rec.read && rec.heard && rec.spoke, 'all three steps saved');
  assert.equal(rec.best, 3);
  assert.equal(rec.brave, 1, 'the retry counts as a brave try');
  assert.equal((st.stars || 0) - stars0, 1 + 3 + 2, 'read 1, three first-try answers 3, speaking 2');
});

test('a finished activity is committed at once: the quest pays itself, and a reload keeps it', async () => {
  const doc = window.document, tick = () => new Promise(r => setTimeout(r, 0));
  const load = () => ({ state: JSON.parse(window.localStorage.getItem('kslearn.v3')) });
  const n = new Date(), day = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  // Another tab of the same writer would do this: today's quest is "read one story", nothing read yet.
  const disk = JSON.parse(window.localStorage.getItem('kslearn.v3'));
  disk.quests = { day, id: 'q.read', done: false, total: disk.quests?.total || 0 };
  disk.wg = { read: {}, known: {}, wod: '' };
  window.localStorage.setItem('kslearn.v3', JSON.stringify(disk));
  window.dispatchEvent(new window.StorageEvent('storage', { key: 'kslearn.v3' }));
  await tick();
  const before = load().state;
  assert.equal(before.quests.done, false);
  await go('word-garden'); await tick();
  doc.querySelector('#wg-mode-reading').click(); await tick();
  doc.querySelector('.wg-read[data-id="library"]').click(); await tick();
  doc.querySelector('#wg-start').click();
  for (const a of [1, 0, 2]) {
    doc.querySelectorAll('.wg-opt')[a].click();
    [...doc.querySelectorAll('.feedback button')].find(b => b.textContent.includes('Next')).click();
  }
  // No trip to the quest screen and no Claim press: the save that recorded the reading paid the quest.
  const after = load().state;
  assert.equal(after.wg.read.library.best, 3);
  assert.equal(after.quests.done, true, 'quest marked done on the same save');
  assert.equal(after.quests.total, before.quests.total + 1);
  assert.equal(after.stars, before.stars + 3 + 2 + 3, 'reading 3, perfect bonus 2, quest 3');
  assert.ok([...doc.querySelectorAll('.toast')].some(t => t.textContent.includes('Quest complete')), 'the child is told at once');
  // The quest screen agrees, with nothing left to claim.
  await go('quests'); await tick();
  assert.ok(doc.querySelector('.quest-chosen.done'), 'shown as done');
  assert.equal(doc.querySelectorAll('.quest-chosen button.primary').length, 0, 'no Claim button left');
  // And a second save pays nothing more.
  await go('home'); await tick();
  assert.equal(load().state.stars, after.stars);
});

test('My notes: sample becomes a mind map, flip cards and quiz; each step is saved at once and accessible', async () => {
  await go('notes');
  const doc = window.document;
  doc.querySelector('#notes-sample-hi').click();
  assert.ok(doc.querySelector('#notes-text').value.includes('वाष्पीकरण'));
  doc.querySelector('#notes-make').click();
  await settle();
  assert.match(window.location.hash, /^#notes\/[a-z0-9]+$/);
  assert.ok(doc.querySelector('.notes-center').textContent.includes('जल चक्र'));
  let found = await scan(); assert.equal(found.length, 0, `map: ${found.join(' | ')}`);
  doc.querySelector('#notes-node-0').click();
  assert.ok(doc.querySelector('#notes-detail').textContent.length > 3);
  const before = JSON.stringify(window.localStorage);
  doc.querySelector('#notes-tab-cards').click();
  doc.querySelector('#notes-flip').click();
  found = await scan(); assert.equal(found.length, 0, `cards: ${found.join(' | ')}`);
  doc.querySelector('#notes-notyet').click();
  assert.notEqual(JSON.stringify(window.localStorage), before, 'the rating is saved at once');
  doc.querySelector('#notes-tab-quiz').click();
  found = await scan(); assert.equal(found.length, 0, `quiz: ${found.join(' | ')}`);
  doc.querySelector('#notes-opt-0').click();
  assert.ok(doc.querySelector('#notes-next'));
  found = await scan(); assert.equal(found.length, 0, `quiz answered: ${found.join(' | ')}`);
  await go('notes');
  assert.ok(doc.querySelector('.notes-list li'), 'the set is listed');
  found = await scan(); assert.equal(found.length, 0, `list: ${found.join(' | ')}`);
});
