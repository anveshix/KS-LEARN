import { test, expect } from '@playwright/test';
import { freshState, STORE_KEY } from '../src/core/store.js';
import { makePin } from '../src/core/pin.js';
import { grantConsent, makeGuardianToken } from '../src/core/consent.js';
import { createAccount } from '../src/core/account.js';
import { newSkillState, iso, addDays } from '../src/core/mastery.js';
import { academicYear } from '../src/core/planner.js';
import { BY_ID } from '../src/content/index.js';
import { rng } from '../src/core/rng.js';
import { deflateSync } from 'node:zlib';

const PASS = 'Tulsi leaf meadow 2026';
const errorsByPage = new WeakMap();

test.beforeEach(async ({ page }) => {
  const errors = [];
  errorsByPage.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
  // Dismiss only the ordinary reward dialog when it appears between actions.
  await page.addLocatorHandler(page.locator('#cel-ok'), button => button.click());
});
test.afterEach(async ({ page }) => {
  expect(errorsByPage.get(page), 'no uncaught browser errors').toEqual([]);
});

async function learnerState() {
  const now = new Date(), token = makeGuardianToken();
  const consent = grantConsent({ guardianName: 'Asha Devi', relation: 'mother', age: 9, cls: 5,
    purposes: {}, token, typedToken: token.text }, { now });
  if (!consent.record) throw new Error(`Consent fixture: ${consent.issues}`);
  const account = await createAccount({ name: 'Asha Devi', passphrase: PASS }, { now, kdf: { fastRounds: 10000, slowRounds: 1000 } });
  if (!account.ok) throw new Error('Could not create guardian fixture');
  const state = freshState();
  state.consent = consent.record; state.account = account.account;
  state.profile = { name: 'Meera', cls: 5, ay0: academicYear(now), lang: 'en', dailyQ: 18,
    pin: makePin('1234'), off: [], autoRead: false, created: null };
  // Authentic local progress unlocks the prerequisite-gated exercises, without any production test hooks.
  for (const [id, p] of [['m.add3', 0.9], ['m.sub3', 0.1], ['t.capitals', 0.9]]) {
    state.skills[id] = { ...newSkillState(false), m: true, p, seen: true };
  }
  return state;
}

async function boot(page, configure = () => {}) {
  const state = await learnerState();
  configure(state);
  await page.addInitScript(({ key, state }) => localStorage.setItem(key, JSON.stringify(state)), { key: STORE_KEY, state });
  await page.goto('/ks-learn.html');
  await expect(page.locator('.mission')).toBeVisible();
}
async function stateOf(page) { return page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORE_KEY); }
// The skill map keeps older and later classes folded away to stay calm; open them all.
async function expandMap(page) {
  const closed = page.locator('details.grade-card:not([open]) > summary');
  while (await closed.count()) await closed.first().click();
}
async function openSkill(page, strand, title) {
  await page.locator('a[href="#map"]').click();
  await page.locator(`.chips .s-${strand}`).click();
  await expandMap(page);
  await page.locator('.sk-btn').filter({ hasText: title }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Practise this' }).click();
  await expect(page.locator('.card.q')).toBeVisible();
}
async function submitText(page, value) {
  await page.locator('#ans').fill(value);
  await page.locator('.answer-row .btn').click();
}
async function assertNoOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
}
// Recover the expected answer from the authored bank, not from a hidden DOM attribute.
function findByPrompt(id, prompt) {
  for (let seed = 1; seed <= 2000; seed++) {
    const q = BY_ID[id].gen(rng(seed * 7919 + 13));
    if ((typeof q.prompt === 'string' ? q.prompt : q.prompt.en) === prompt) return q;
  }
  throw new Error(`No authored question for ${id}: ${prompt}`);
}

// This app has a device-local learner profile, not a student username/password login.
test('guardian consent, local account and learner setup lead to the student home', async ({ page }) => {
  await page.goto('/ks-learn.html');
  await expect(page.locator('#cg-ack')).toBeVisible();
  await page.locator('#onb-next').click();
  await expect(page.locator('#cg-err')).toBeVisible();
  await page.locator('#cg-ack').check(); await page.locator('#onb-next').click();
  await page.locator('#cg-name').fill('Asha Devi'); await page.locator('#cg-rel').selectOption('mother');
  await page.locator('#cg-age').fill('9'); await page.locator('#cg-attest').check();
  await page.locator('#onb-next').click();
  await page.locator('#ct-in').fill((await page.locator('#ct-token').innerText()).trim());
  await page.locator('#ct-verify').click(); await page.locator('#onb-done').click();
  await expect(page.locator('#reg-name')).toBeVisible();
  await page.locator('#reg-pass').fill(PASS); await page.locator('#reg-pass2').fill(PASS);
  await page.locator('#reg-submit').click();
  await expect(page.locator('#rec-code')).toBeVisible({ timeout: 20000 });
  await page.locator('#rec-ack').check(); await page.locator('#rec-done').click();
  await page.locator('#f-name').fill('Meera'); await page.locator('#f-pin').fill('1234');
  await page.locator('#f-lang').selectOption('en'); await page.locator('#setup button[type=submit]').click();
  await expect(page.locator('.mission')).toBeVisible();
  const state = await stateOf(page);
  expect(state.profile.name).toBe('Meera');
  expect(state.consent.guardian.name).toBe('Asha Devi');
  expect(JSON.stringify(state.account)).not.toContain(PASS);
  await page.reload(); await expect(page.locator('.mission')).toBeVisible();
});

test('guardian can sign in locally, and an incorrect passphrase is rejected', async ({ page }) => {
  await boot(page);
  await page.locator('a[href="#parent"]').click();
  await page.getByRole('button', { name: 'Sign in with the guardian account' }).click();
  await page.locator('#login-pass').fill('not the passphrase'); await page.locator('#login-submit').click();
  await expect(page.locator('#login-err')).toBeVisible();
  await page.locator('#login-pass').fill(PASS); await page.locator('#login-submit').click();
  await expect(page.locator('#s-lang')).toBeVisible();
  expect((await stateOf(page)).account.loginCount).toBe(1);
});

test('all eight real learning domains can be navigated and their skill sheets opened', async ({ page }) => {
  await boot(page);
  await page.locator('a[href="#map"]').click();
  for (const strand of ['m', 'e', 'h', 's', 'l', 'c', 'g', 't']) {
    await page.locator(`.chips .s-${strand}`).click();
    await expect(page.locator(`.chips .s-${strand}`)).toHaveAttribute('aria-selected', 'true');
    await expandMap(page);
    await page.locator('.sk-btn:visible').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('wrong answer opens a weakest-prerequisite scaffold, regenerates the next rung and records assisted retry', async ({ page }) => {
  await boot(page);
  await openSkill(page, 'm', 'Add and subtract large numbers');
  const prompt = await page.locator('.card.q .prompt').innerText();
  const parts = prompt.match(/(Add|Subtract):\s*([\d,]+)\s*[+−]\s*([\d,]+)/);
  expect(parts).not.toBeNull();
  const a = Number(parts[2].replaceAll(',', '')), b = Number(parts[3].replaceAll(',', ''));
  const correct = parts[1] === 'Add' ? a + b : a - b;
  await submitText(page, String(correct + 1));
  await expect(page.locator('.feedback.try .hint')).toBeVisible();
  await expect(page.locator('.card.q .feedback')).not.toHaveClass(/bad/);
  await page.locator('.card.q .actions .btn.primary').click();
  await expect(page.locator('.card.guide')).toContainText('Subtract 3-digit numbers');
  await submitText(page, '99999999');
  await expect(page.locator('.card.guide .feedback.try')).toBeVisible();
  await page.locator('.card.guide .actions .btn.primary').click();
  await expect(page.locator('.card.guide')).toContainText('Worked example');
  await submitText(page, '99999999');
  await expect(page.locator('.card.guide .feedback.try')).toBeVisible();
  await page.locator('.card.guide .actions .btn.primary').click();
  await expect(page.locator('.card.guide .eyebrow').first()).toContainText('Second try');
  await expect(page.locator('.card.guide .prompt')).toHaveText(prompt);
  await submitText(page, String(correct));
  await expect(page.locator('.card.guide .feedback.good')).toBeVisible();
  const log = (await stateOf(page)).log;
  expect(log.filter(r => r.s === 'm.addsub5' && !r.a)).toHaveLength(1);
  expect(log.filter(r => r.a).map(r => r.lv)).toEqual([1, 2, 4]);
  expect(log.find(r => r.a && r.lv === 1).s).toBe('m.sub3');
  expect(log.find(r => r.a && r.lv === 4).ok).toBe(1);
});

test('numeric and fraction answers accept valid input and reject blank input', async ({ page }) => {
  await boot(page);
  await openSkill(page, 'm', 'Add 3-digit numbers');
  const prompt = await page.locator('.card.q .prompt').innerText();
  const m = prompt.match(/Add:\s*([\d,]+)\s*\+\s*([\d,]+)/);
  expect(m).not.toBeNull();
  await submitText(page, '');
  await expect(page.locator('.feedback.note')).toBeVisible();
  expect((await stateOf(page)).log).toHaveLength(0);
  await submitText(page, String(Number(m[1].replaceAll(',', '')) + Number(m[2].replaceAll(',', ''))));
  await expect(page.locator('.feedback.good')).toBeVisible();
  await page.locator('.qhead .btn').click(); await page.locator('.sheet .btn:not(.primary)').click();
  await openSkill(page, 'm', 'Add and subtract like fractions');
  const frac = await page.locator('.card.q .prompt').innerText();
  const f = frac.match(/(Add|Subtract):\s*(\d+)\/(\d+)\s*[+−]\s*(\d+)\/(\d+)/);
  expect(f).not.toBeNull();
  const numerator = f[1] === 'Add' ? Number(f[2]) + Number(f[4]) : Number(f[2]) - Number(f[4]);
  await submitText(page, `${numerator}/${f[3]}`);
  await expect(page.locator('.feedback.good')).toBeVisible();
});

test('multiple choice, text, ordering and matching questions can be answered', async ({ page }) => {
  await boot(page);
  await openSkill(page, 's', 'Plants: parts and their work');
  await expect(page.locator('.opt')).toHaveCount(4);
  const mcq = findByPrompt('s.plants', await page.locator('.prompt').innerText());
  await page.locator('.opt').getByText(mcq.options[mcq.answer].t.en, { exact: true }).click();
  await expect(page.locator('.feedback.good')).toBeVisible();
  await page.locator('.qhead .btn').click(); await page.locator('.sheet .btn:not(.primary)').click();
  await openSkill(page, 'e', 'Plural nouns');
  const textQuestion = findByPrompt('e.plural', await page.locator('.prompt').innerText());
  await submitText(page, textQuestion.answer);
  await expect(page.locator('.feedback.good')).toBeVisible();
  await page.locator('.qhead .btn').click(); await page.locator('.sheet .btn:not(.primary)').click();
  await openSkill(page, 'e', 'Build the sentence');
  await page.locator('.answer-row .btn').click();
  await expect(page.locator('.feedback.note')).toBeVisible();
  while (await page.locator('.ord-bank .tile-btn:not([disabled])').count()) await page.locator('.ord-bank .tile-btn:not([disabled])').first().click();
  await page.locator('.answer-row .btn').click();
  await expect(page.locator('.feedback.good, .feedback.try')).toBeVisible();
  await page.locator('.qhead .btn').click(); await page.locator('.sheet .btn:not(.primary)').click();
  await openSkill(page, 't', 'Match: state and capital');
  const left = page.locator('.m-col').first(), right = page.locator('.m-col').last();
  while (await left.locator('.tile-btn:not(.paired)').count()) {
    await left.locator('.tile-btn:not(.paired)').first().click();
    await right.locator('.tile-btn:not(.paired)').first().click();
  }
  await page.locator('.answer-row .btn').click();
  await expect(page.locator('.feedback.good, .feedback.try')).toBeVisible();
  expect((await stateOf(page)).log.filter(r => !r.a)).toHaveLength(4);
});

test('home, skill map, subject dialog and practice fit phone and desktop widths', async ({ page }) => {
  await boot(page);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.locator('a[href="#home"]').click(); await expect(page.locator('.mission')).toBeVisible();
    await assertNoOverflow(page);
    await page.locator('a[href="#map"]').click(); await expandMap(page); await expect(page.locator('.sk-btn:visible').first()).toBeVisible();
    await assertNoOverflow(page);
    await page.locator('.sk-btn:visible').first().click(); await expect(page.getByRole('dialog')).toBeVisible();
    await assertNoOverflow(page);
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  }
  await openSkill(page, 'm', 'Add 3-digit numbers');
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 }); await assertNoOverflow(page);
    await expect(page.locator('#ans')).toBeVisible();
  }
});

test('study hub shows concept cards, connected mind map and recall flashcards without changing mastery', async ({ page }) => {
  await boot(page);
  const before = await stateOf(page);
  await page.locator('a[href="#study"]').click();
  await expect(page.getByRole('heading', { name: 'Study cards & mind map' })).toBeVisible();
  await page.locator('#study-subject').selectOption('m');
  await page.locator('#study-skill').selectOption('m.add3');
  await expect(page.locator('.study-card')).toContainText('Add ones, then tens');
  await page.getByRole('button', { name: 'Flashcard', exact: true }).click();
  await expect(page.locator('.study-answer')).not.toContainText('Add ones, then tens');
  await page.getByRole('button', { name: 'Show answer' }).click();
  await expect(page.locator('.study-answer')).toContainText('Add ones, then tens');
  await page.getByRole('button', { name: 'Mind map', exact: true }).click();
  await expect(page.locator('.study-center')).toContainText('Add 3-digit numbers');
  await expect(page.locator('.study-node').first()).toBeVisible();
  await page.locator('.study-node').first().click();
  await expect(page.locator('.study-center')).not.toContainText('Add 3-digit numbers');
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await assertNoOverflow(page);
  }
  const after = await stateOf(page);
  expect(after.skills).toEqual(before.skills);
  expect(after.log).toEqual(before.log);
  await page.locator('#study-skill').selectOption('m.add3');
  await page.getByRole('button', { name: 'Practise this skill' }).click();
  await expect(page.locator('.card.q, .card.lesson')).toBeVisible();
});

test('word garden supports lookup, a graded reading with stars, and keeps learner evidence unchanged', async ({ page }) => {
  await boot(page);
  const before = await stateOf(page);
  await page.locator('a[href="#english"]').click();
  await page.getByRole('button', { name: 'Open Word Garden' }).click();
  await expect(page.getByRole('heading', { name: 'Word Garden & Reading' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Listen:/ })).toHaveCount(0); // optional read-aloud was not consented
  await expect(page.locator('#wg-wod')).toBeVisible();
  await page.locator('#wg-search').fill('नन्हा');
  await expect(page.locator('.wg-word').filter({ hasText: 'tiny' })).toBeVisible();
  await page.locator('#wg-search').fill('curious');
  await expect(page.locator('.wg-word[open]')).toContainText('wanting to know');
  await page.locator('#wg-mode-reading').click();
  await expect(page.locator('.wg-read')).toHaveCount(21);
  await page.locator('.wg-read[data-id="garden"]').click();
  await expect(page.locator('.wg-sentences li')).toHaveCount(4);
  await page.locator('#wg-start').click();
  await page.locator('.wg-opt', { hasText: 'A red kite' }).click();
  await expect(page.locator('.feedback.note')).toContainText('Not yet');
  await page.locator('.wg-opt', { hasText: 'A green shoot' }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.locator('.wg-opt', { hasText: 'Mina plants it and gives it water' }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.locator('.wg-opt', { hasText: 'very small' }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await expect(page.getByText('2/3 right on the first try')).toBeVisible();
  for (const width of [320, 390, 768, 1280]) { await page.setViewportSize({ width, height: 800 }); await assertNoOverflow(page); }
  const after = await stateOf(page);
  expect(after.stars).toBe(before.stars + 2);
  expect(after.wg.read.garden.best).toBe(2);
  expect(after.skills).toEqual(before.skills);
  expect(after.log).toEqual(before.log);
});

test('home shows real mission progress, forgiving streak, stars and mini quests', async ({ page }) => {
  const day = iso(new Date());
  await boot(page, state => {
    state.stars = 23;
    state.days[day] = { q: 5, c: 4, ms: 0, mq: 5, done: false };
    state.days[addDays(day, -1)] = { q: 18, c: 16, ms: 0, mq: 18, done: true };
    state.days[addDays(day, -3)] = { q: 18, c: 16, ms: 0, mq: 18, done: true };
  });
  const mission = page.locator('.mission');
  await expect(mission).toContainText('5/18');
  await expect(mission.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '28');
  await expect(mission.getByRole('button', { name: 'Continue mission' })).toBeVisible();
  await expect(page.locator('.pstrip [role=progressbar]')).toBeVisible();
  await expect(page.locator('.streak-tile')).toContainText('2 mission days');
  await expect(page.locator('.streak-tile')).toContainText('23 Stars');
  await expect(page.locator('.streak-tile')).toContainText('One missed day is allowed');
  await expect(page.locator('.subj-grid .subj')).toHaveCount(8);
  await expect(page.locator('.xgrid .xtile')).toHaveCount(12);
  await expect(page.locator('.xgrid a[href="#notes"]')).toContainText('My notes');
  await expect(page.locator('.xgrid .xtile').first()).toContainText('Olympiad');
  await expect(page.locator('.xgrid .xtile').nth(1)).toContainText('Story Time');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await assertNoOverflow(page);
      await expect(mission.getByRole('progressbar')).toBeVisible();
      await expect(page.locator('.mini-challenges a')).toBeVisible();
    }
  }
  await page.getByRole('link', { name: 'Choose a quest' }).click();
  await expect(page.getByRole('heading', { name: /Today's quest/ })).toBeVisible();
  await expect(page.locator('.quest-offer')).toHaveCount(3);
});

test('home mission and new sections work in Hindi', async ({ page }) => {
  await boot(page, state => { state.profile.lang = 'hi'; });
  await expect(page.locator('.mission')).toContainText('0/18');
  await expect(page.locator('.mission button')).toContainText('मिशन शुरू करें');
  await expect(page.locator('.streak-tile')).toContainText('दैनिक सिलसिला');
  await expect(page.locator('.mini-challenges')).toContainText('छोटी चुनौतियाँ');
  await page.setViewportSize({ width: 320, height: 800 });
  await assertNoOverflow(page);
});

for (const select of [true, false]) {
  test(`practice feedback is optional and ephemeral (${select ? 'select and change' : 'skip'})`, async ({ page }) => {
    await boot(page);
    await openSkill(page, 'm', 'Add 3-digit numbers');
    for (let i = 0; i < 6; i++) {
      const prompt = await page.locator('.card.q .prompt').innerText();
      const m = prompt.match(/Add:\s*([\d,]+)\s*\+\s*([\d,]+)/);
      expect(m).not.toBeNull();
      await submitText(page, String(Number(m[1].replaceAll(',', '')) + Number(m[2].replaceAll(',', ''))));
      await expect(page.locator('.feedback.good')).toBeVisible();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
    }
    const feedback = page.locator('.session-feeling');
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText('not saved or sent');
    const before = await stateOf(page);
    if (select) {
      const need = feedback.getByRole('button', { name: 'I need more help' });
      const okay = feedback.getByRole('button', { name: 'It was okay' });
      await need.focus(); await page.keyboard.press('Enter');
      await expect(need).toHaveAttribute('aria-pressed', 'true');
      await okay.click();
      await expect(need).toHaveAttribute('aria-pressed', 'false');
      await expect(okay).toHaveAttribute('aria-pressed', 'true');
      await expect(feedback.getByRole('status')).toContainText('Thanks for sharing');
      // The 15-second screen-time clock may save between the two reads; that is not feedback.
      const noClock = st => ({ ...st, wellbeing: undefined });
      expect(noClock(await stateOf(page))).toEqual(noClock(before));
    } else {
      await expect(feedback.locator('[aria-pressed="true"]')).toHaveCount(0);
    }
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 }); await assertNoOverflow(page);
    }
    await page.getByRole('button', { name: 'Back to home' }).click();
    await expect(page.locator('.mission')).toBeVisible();
    expect((await stateOf(page)).log).toEqual(before.log);
    expect((await stateOf(page)).skills).toEqual(before.skills);
  });
}

test('finishing a real mission updates its progress bar and streak', async ({ page }) => {
  const day = iso(new Date());
  await boot(page, state => {
    state.days[day] = { q: 17, c: 16, ms: 0, mq: 17, done: false };
    state.skills['m.add3'].due = day;
  });
  await page.getByRole('button', { name: 'Continue mission' }).click();
  const prompt = await page.locator('.card.q .prompt').innerText();
  const m = prompt.match(/Add:\s*([\d,]+)\s*\+\s*([\d,]+)/);
  expect(m).not.toBeNull();
  await submitText(page, String(Number(m[1].replaceAll(',', '')) + Number(m[2].replaceAll(',', ''))));
  await expect(page.locator('.feedback.good')).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.locator('.session-feeling')).toBeVisible();
  await page.getByRole('button', { name: 'Back to home' }).click();
  await expect(page.locator('.mission')).toContainText('18/18');
  await expect(page.locator('.mission [role=progressbar]')).toHaveAttribute('aria-valuenow', '100');
  await expect(page.locator('.mission')).toContainText('Mission complete for today');
  await expect(page.locator('.streak-tile')).toContainText('1 mission day');
  const state = await stateOf(page);
  expect(state.days[day].done).toBe(true);
  expect(state.days[day].mq).toBe(18);
});

test('Talk Trail opens from the packed build and saves only stamp dates', async ({ page }) => {
  await boot(page);
  await page.locator('a[href="#life"]').click();
  await expect(page.getByRole('heading', { name: /Life skills/ })).toBeVisible();
  await page.getByRole('button', { name: /Open: Talk Trail/ }).click();
  await expect(page.locator('.tt-stop')).toHaveCount(8);
  await page.locator('a[href="#life/talk/help"]').click();
  await expect(page.getByRole('heading', { name: /Ask for help, speak up/ })).toBeVisible();
  await page.locator('.tt-mode').filter({ hasText: 'Try it' }).click();
  await page.getByRole('button', { name: /I did it/ }).click();
  await expect(page.getByRole('button', { name: /Next stop/ })).toBeVisible();
  const life = (await stateOf(page)).life;
  expect(Object.keys(life.talk)).toEqual(['help']);
  expect(Object.keys(life.talk.help)).toEqual(['try']);
  await assertNoOverflow(page);
});

test('a story path opens from the packed build and keeps the choices off the device', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => { location.hash = '#stories/story.stage'; });
  await expect(page.getByRole('heading', { name: /Shaky knees at assembly/ })).toBeVisible();
  const choices = page.locator('.story-choices button');
  await expect(choices.first()).toBeVisible();
  await choices.first().click();
  const stories = (await stateOf(page)).stories;
  expect(Object.keys(stories)).toEqual(['story.stage']);
  expect(JSON.stringify(stories)).not.toMatch(/path|choice|node/);
  await assertNoOverflow(page);
});

test('Talk Time walks listen, say it, brave voice and pays stars once', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => { location.hash = '#english/talk/me'; });
  await expect(page.getByRole('heading', { name: /Introduce yourself/ })).toBeVisible();
  await page.getByRole('button', { name: /Your turn/ }).click();
  const said = page.getByRole('button', { name: /I said it/ });
  await expect(said).toBeDisabled();
  await page.locator('.fb-tick input').nth(0).check();
  await page.locator('.fb-tick input').nth(1).check();
  await said.click();
  await page.getByRole('button', { name: /I did the brave voice/ }).click();
  await expect(page.getByRole('button', { name: /Next talk/ })).toBeVisible();
  expect((await stateOf(page)).talk).toEqual({ me: expect.objectContaining({ said: expect.any(String), brave: expect.any(String) }) });
  await assertNoOverflow(page);
});

test('the new labs open and their controls work', async ({ page }) => {
  await boot(page);
  for (const [id, title] of [['labs.shadow', /Sun and shadows/], ['labs.clock', /Clock workshop/], ['labs.fraction', /Fraction bar/]]) {
    await page.evaluate(h => { location.hash = h; }, '#labs/' + id);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.locator('.lab-controls')).toBeVisible();
    await page.locator('.lab-controls input[type=range]').first().fill('2');
  }
  await page.getByRole('button', { name: '8 pieces' }).click();
  await expect(page.locator('.lab-out')).toContainText('/8');
  await assertNoOverflow(page);
});

test('Heart Trail opens from the packed build and keeps feelings off the device', async ({ page }) => {
  await boot(page);
  await page.locator('a[href="#life"]').click();
  await page.getByRole('button', { name: /Open: Heart Trail/ }).click();
  await expect(page.locator('.tt-stop')).toHaveCount(8);
  await expect(page.getByText(/Every feeling is okay/)).toBeVisible();
  await page.locator('a[href="#life/self/calm"]').click();
  await expect(page.getByRole('heading', { name: /Calm the storm/ })).toBeVisible();
  await page.locator('.tt-mode').filter({ hasText: 'Build' }).click();
  for (const g of await page.locator('.tt-chips').all()) await g.locator('.tt-chip').first().click();
  await expect(page.locator('.tt-sentence')).toContainText('My calm plan: first three slow breaths');
  await page.getByRole('button', { name: /said it aloud/ }).click();
  await expect(page.getByRole('button', { name: /Next stop/ })).toBeVisible();
  const life = (await stateOf(page)).life;
  expect(life.self).toEqual({ calm: { build: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) } });
  expect(JSON.stringify(life)).not.toContain('breaths');
  await assertNoOverflow(page);
});

test('Code Studio plays like a game and fits phone, tablet and laptop screens', async ({ page }) => {
  await boot(page);
  for (const [width, height] of [[360, 740], [390, 844], [820, 1180], [1366, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/ks-learn.html#studio');
    await expect(page.locator('.cs-guide')).toBeVisible();
    await assertNoOverflow(page);
    const box = await page.locator('canvas.stage').boundingBox();
    expect(box.y + box.height, `stage fits the first screen at ${width}px`).toBeLessThanOrEqual(height);
    expect(box.width).toBeGreaterThanOrEqual(Math.min(220, width - 40));
    await expect(page.locator('.pbtn:visible').first()).toBeVisible();
  }
  // Tap a block in, then run it: the sprite draws and the run button comes back.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ks-learn.html#studio');
  await page.locator('.pbtn:visible').first().click();
  await expect(page.locator('.editor .blk')).toHaveCount(1);
  await page.locator('.runbtn').click();
  await expect(page.locator('.runbtn')).toBeVisible();
  // A mission: hint first, then the worked answer, then a three-star finish that is saved.
  await page.locator('.qnode').filter({ hasText: 'The square' }).click();
  await page.locator('.cs-guide').getByRole('button', { name: /Hint/ }).click();
  await page.locator('.cs-guide').getByRole('button', { name: /Show an answer/ }).click();
  await page.locator('.runbtn').click();
  await expect(page.locator('.cs-win')).toBeVisible();
  await expect(page.locator('.cs-win .wstars')).toHaveAttribute('aria-label', '3 / 3 ★');
  await assertNoOverflow(page);
  const st = await stateOf(page);
  expect(st.code.done.square).toBeTruthy();
  expect(st.code.best.square).toBe(3);
  await page.locator('.cs-win').getByRole('button', { name: /Next mission/ }).click();
  await expect(page.locator('.cs-win')).toBeHidden();
});

// A one-page PDF with a compressed content stream, built here so the browser's own file
// input, arrayBuffer and the on-device reader are all exercised.
function tinyPdf(lines) {
  const content = Buffer.from(`BT /F1 14 Tf 72 760 Td ${lines.map((l, i) => `${i ? '0 -28 Td ' : ''}(${l}) Tj`).join(' ')} ET`, 'latin1');
  const z = deflateSync(content);
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>', null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const parts = [Buffer.from('%PDF-1.7\n')];
  objs.forEach((o, i) => {
    parts.push(Buffer.from(`${i + 1} 0 obj\n`));
    if (o) parts.push(Buffer.from(o)); else parts.push(Buffer.from(`<< /Filter /FlateDecode /Length ${z.length} >>\nstream\n`), z, Buffer.from('\nendstream'));
    parts.push(Buffer.from('\nendobj\n'));
  });
  parts.push(Buffer.from('trailer << /Root 1 0 R >>\n%%EOF'));
  return Buffer.concat(parts);
}

test('My notes turns a PDF into a mind map, flip cards and a quiz, saving each step at once', async ({ page }) => {
  await boot(page);
  await page.locator('a[href="#notes"]').click();
  await expect(page.getByRole('heading', { name: /My notes/ })).toBeVisible();
  await page.locator('#notes-file').setInputFiles({ name: 'Water cycle.pdf', mimeType: 'application/pdf', buffer: tinyPdf([
    'Evaporation', 'Evaporation is the process in which water changes into water vapour.', 'The Sun heats water in rivers, lakes and oceans.',
    'Condensation', 'Condensation is the process in which vapour turns into tiny droplets.', 'Clouds are made of tiny droplets of water.',
    'Precipitation', 'Precipitation is water that falls from clouds as rain, snow or hail.', 'Rain fills rivers, lakes and wells again.',
  ]) });
  await expect(page.locator('#notes-text')).toHaveValue(/Evaporation is the process/);
  await expect(page.locator('#notes-title')).toHaveValue('Water cycle');
  await page.locator('#notes-make').click();
  await expect(page.locator('.notes-center')).toContainText('Water cycle');
  await expect(page.locator('.notes-node.branch')).toHaveCount(3);
  let saved = await stateOf(page);
  expect(saved.notes.decks).toHaveLength(1);
  expect(JSON.stringify(saved.notes)).not.toContain('Rain fills rivers, lakes and wells again. Evaporation');
  await page.locator('#notes-node-0').click();
  await expect(page.locator('#notes-detail')).toContainText('Evaporation');
  for (const [width, height] of [[360, 740], [820, 1180], [1366, 768]]) { await page.setViewportSize({ width, height }); await assertNoOverflow(page); }
  await page.locator('#notes-tab-cards').click();
  await page.locator('#notes-flip').click();
  await expect(page.locator('#notes-notyet')).toBeVisible();
  await page.locator('#notes-notyet').click();
  saved = await stateOf(page);
  expect(Object.values(saved.notes.decks[0].r).map(r => r.s)).toEqual([2]);
  for (const [width, height] of [[360, 740], [820, 1180], [1366, 768]]) { await page.setViewportSize({ width, height }); await assertNoOverflow(page); }
  await page.locator('#notes-tab-quiz').click();
  const n = Number((await page.locator('.notes-quiz .eyebrow').textContent()).match(/of (\d+)/)[1]);
  for (let i = 0; i < n; i++) {
    await page.locator('#notes-opt-0').click();
    await page.locator('#notes-next').click();
  }
  await expect(page.locator('.notes-cheer')).toContainText('on the first try');
  saved = await stateOf(page);
  expect(saved.notes.decks[0].qd).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test('Stop asks first, keep going stays in the session, and the touch target is 44px', async ({ page }) => {
  await boot(page);
  await openSkill(page, 'm', 'Add 3-digit numbers');
  const stop = page.locator('.qhead .btn');
  expect((await stop.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await stop.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#keep-going').click();
  await expect(page.locator('.card.q .prompt')).toBeVisible();
  await stop.click(); await page.locator('.sheet .btn:not(.primary)').click();
  await expect(page.locator('.mission')).toBeVisible();
});

test('on a phone the last card of each page clears the tab bar, and Skill map opens only this class', async ({ page }) => {
  await boot(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const r of ['map', 'labs', 'grow', 'progress', 'encyclopedia']) {
    await page.evaluate(x => { location.hash = x; }, r);
    await expect(page.locator('main.wrap')).toBeVisible();
    await expect.poll(async () => page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
      const kids = [...document.querySelector('main').children].filter(e => e.getBoundingClientRect().height > 4 && !['fixed', 'absolute'].includes(getComputedStyle(e).position));
      return document.querySelector('.tabs').getBoundingClientRect().top - Math.max(...kids.map(e => e.getBoundingClientRect().bottom));
    }), { message: r }).toBeGreaterThanOrEqual(0);
  }
  await page.locator('a[href="#map"]').click();
  await expect(page.locator('details.grade-card[open]')).toHaveCount(1);
});

test('Home fits one screen on small and tall phones, in English and bilingual', async ({ page }) => {
  for (const lang of ['en', 'bi'])
    for (const [width, height] of [[320, 568], [360, 640], [360, 740], [375, 667], [375, 812], [390, 844], [412, 915]]) {
      await page.setViewportSize({ width, height });
      await boot(page, state => { state.profile.lang = lang; });
      const over = await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight);
      expect(over, `${lang} ${width}x${height}`).toBeLessThanOrEqual(0);
    }
});


test('Olympiad Lab gates tracks, saves checks and practice, shows SWOC, and runs an illustrative timed mock', async ({ page }) => {
  test.setTimeout(120_000);
  const state = await learnerState(); state.profile.cls = 4;
  await page.addInitScript(({ key, state }) => {
    if (!sessionStorage.getItem('olySeeded')) { localStorage.setItem(key, JSON.stringify(state)); sessionStorage.setItem('olySeeded', 'yes'); }
  }, { key: STORE_KEY, state });
  await page.goto('/ks-learn.html');
  await page.locator('a[href="#olympiad"]').click();
  await expect(page.getByRole('heading', { name: 'Olympiad Practice' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Daily 1% mission' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Start mini mock' })).toBeDisabled();
  for (const width of [320, 390, 768, 1280]) { await page.setViewportSize({ width, height: 800 }); await assertNoOverflow(page); }
  async function answer(count, hint = false) {
    for (let i = 0; i < count; i++) {
      await expect(page.locator('.oly-prompt')).toBeVisible();
      if (hint && i === 0) await page.getByRole('button', { name: 'Show a hint' }).click();
      await page.locator('.oly-option').first().click();
      await page.getByRole('button', { name: 'Check answer' }).click();
      await page.getByRole('button', { name: i === count - 1 ? 'Finish' : 'Next question' }).click();
    }
    await expect(page.getByRole('heading', { name: 'You completed a practice round' })).toBeVisible();
    await expect(page.getByText('Your completed round was saved on this device.')).toBeVisible();
  }
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Start check' }).first().click();
    await answer(4);
    await page.getByRole('button', { name: 'Back to lab' }).click();
  }
  expect(Object.keys((await stateOf(page)).olympiad.baseline)).toHaveLength(4);
  await page.locator('#oly-mode').selectOption('gentle');
  await page.getByRole('button', { name: 'Daily 1% mission' }).click();
  await expect(page.getByRole('progressbar', { name: 'Pacing' })).toBeVisible();
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const width of [320, 390, 768, 1280]) { await page.setViewportSize({ width, height: 800 }); await assertNoOverflow(page); }
  await answer(10, true);
  await page.getByRole('button', { name: 'SWOC & coach team' }).click();
  await expect(page.getByRole('heading', { name: 'SWOC & coach team' })).toBeVisible();
  expect((await stateOf(page)).olympiad.rows.filter(x => !x.baseline)).toHaveLength(10);
  await page.getByRole('button', { name: 'Back to lab' }).click();
  await page.locator('#oly-exam').selectOption('JNVST');
  await page.getByRole('button', { name: 'Start mini mock' }).click();
  await expect(page.getByRole('timer')).toContainText('10:00');
  await expect(page.getByRole('button', { name: 'Show a hint' })).toHaveCount(0);
  await answer(10);
  const before = (await stateOf(page)).olympiad;
  expect(before.sessions).toBe(6); expect(before.rows).toHaveLength(36);
  expect(JSON.stringify(before)).not.toContain('prompt');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Olympiad Practice' })).toBeVisible();
  expect((await stateOf(page)).olympiad).toEqual(before);
});

test('Olympiad mock ends at the time limit without grading unanswered questions', async ({ page }) => {
  test.setTimeout(100_000);
  const state = await learnerState(); state.profile.cls = 4;
  for (const d of ['mental_ability', 'math', 'science', 'language']) state.olympiad.baseline[d] = { complete: true, tier: 1 };
  const noon = new Date(); noon.setHours(12, 0, 0, 0);
  await page.clock.install({ time: noon });
  await page.addInitScript(({ key, state }) => localStorage.setItem(key, JSON.stringify(state)), { key: STORE_KEY, state });
  await page.goto('/ks-learn.html'); await page.locator('a[href="#olympiad"]').click();
  await page.getByRole('button', { name: 'Start mini mock' }).click();
  await page.locator('.oly-option').first().click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.clock.runFor(600_000);
  await expect(page.getByText('Practice time is up. Unanswered questions were not graded.')).toBeVisible();
  await expect(page.getByText('Review answers and explanations')).toBeVisible();
  expect((await stateOf(page)).olympiad.rows).toHaveLength(1);
  expect((await stateOf(page)).olympiad.growth).toBe(0);
});

test('Olympiad SWOC one-tap practice targets an observed weak topic without saving a quit round', async ({ page }) => {
  const day = iso(new Date());
  await boot(page, state => {
    state.olympiad.baseline.math = { complete: true, tier: 1 };
    state.olympiad.rows = Array.from({ length: 4 }, () => ({ domain: 'math', subskill: 'perimeter', ok: false, ratio: 1, help: false, day, baseline: false }));
  });
  await page.locator('a[href="#olympiad"]').click();
  await page.getByRole('button', { name: 'SWOC & coach team' }).click();
  await expect(page.getByText('Perimeter: Needs practice (4)')).toBeVisible();
  await page.getByRole('button', { name: 'Fix my weak spot' }).click();
  for (let i = 0; i < 2; i++) {
    await page.locator('.oly-option').first().click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.getByRole('button', { name: 'Next question' }).click();
  }
  await expect(page.locator('.olympiad .muted.small').filter({ hasText: /3\/10.*Perimeter/ })).toBeVisible();
  await page.getByRole('button', { name: 'Leave without saving' }).click();
  expect((await stateOf(page)).olympiad.rows).toHaveLength(4);
});


test('Olympiad entry is easy to find on the home screen in each language', async ({ page }) => {
  for (const [lang, label] of [['en', 'Olympiad'], ['hi', 'ओलंपियाड'], ['bi', 'Olympiad']]) {
    for (const [width, height] of [[320, 568], [390, 844], [1280, 800]]) {
      await page.setViewportSize({ width, height });
      await boot(page, state => { state.profile.lang = lang; });
      const entry = page.locator('a[href="#olympiad"]');
      await expect(entry).toHaveCount(1);
      await expect(entry.locator('b')).toContainText(label);
      await expect(entry).toBeInViewport({ ratio: 1 });
      await entry.click();
      await expect(page.locator('main.olympiad h1')).toContainText(label);
    }
  }
});

test('records come back from an automatic copy when the main key is missing', async ({ page }) => {
  const state = await learnerState();
  await page.addInitScript(({ state }) => { if (!localStorage.getItem('kslearn.seeded')) { localStorage.setItem('kslearn.seeded', '1'); localStorage.setItem('kslearn.bak1', JSON.stringify(state)); localStorage.removeItem('kslearn.v3'); } }, { state });
  await page.goto('/ks-learn.html');
  await expect(page.locator('.mission')).toBeVisible();
  await expect(page.locator('.warn')).toBeVisible();
  const saved = await stateOf(page);
  expect(saved.profile.name).toBe('Meera');
});

test('an empty document with copies on the device offers to bring the records back, not a new child form', async ({ page }) => {
  const state = await learnerState();
  await page.addInitScript(({ state }) => {
    if (localStorage.getItem('kslearn.seeded')) return;
    localStorage.setItem('kslearn.seeded', '1');
    localStorage.setItem('kslearn.v3', JSON.stringify({ ...state, profile: null }));
    localStorage.setItem('kslearn.pre', JSON.stringify(state));
  }, { state });
  await page.goto('/ks-learn.html');
  await page.getByRole('button', { name: /Bring these records back/ }).first().click();
  await expect(page.locator('.mission')).toBeVisible();
  expect((await stateOf(page)).profile.name).toBe('Meera');
});

test('guardian sign-in fits a narrow phone, bilingual', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await boot(page, state => { state.profile.lang = 'bi'; });
  await page.evaluate(() => { location.hash = 'login'; });
  await expect(page.locator('#login-submit')).toBeVisible();
  const right = await page.locator('#login-form').evaluate(e => e.getBoundingClientRect().right);
  expect(right).toBeLessThanOrEqual(360);
});
