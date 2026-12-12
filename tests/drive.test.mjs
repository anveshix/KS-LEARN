// Coach drive: every domain is required, weak domains get care, strong ones get challenge, harder work earns more stars.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { SKILLS, BY_ID, MISC } from '../src/content/index.js';
import { ensureState, buildMission, STRANDS } from '../src/core/planner.js';
import { createSession } from '../src/core/session.js';
import { freshState, load, save } from '../src/core/store.js';
import { settle, REWARD } from '../src/core/rewards.js';
import { coachDrive, domainReport, passport, weekStart, starsFor, DRIVE, STAR } from '../src/core/drive.js';
import { shouldAsk, noteAsk, snooze, setRemind, ensureWellbeing, tick, ASKS_PER_DAY, SNOOZE_MS } from '../src/core/wellbeing.js';
import { unpack } from '../src/core/encyclopedia.js';
import DATA from '../src/content/deep-rows-data.js';

const DAY = '2026-12-10'; // a Thursday
const P4 = { name: 'K', cls: 4, ay0: 2026, lang: 'bi', dailyQ: 18, off: [], created: null };
const date = new Date(DAY + 'T10:00:00');
const row = (d, s, ok, a) => ({ d, s, ok: ok ? 1 : 0, ms: 4000, w: 1, lv: 0, p0: 0.3, ...(a ? { a: 1 } : {}) });

test('week starts on Monday and the passport needs real first-try work in every domain', () => {
  assert.equal(weekStart('2026-12-10'), '2026-12-07');
  assert.equal(weekStart('2026-12-07'), '2026-12-07');
  assert.equal(weekStart('2026-12-13'), '2026-12-07');
  const log = [...Array(4)].map(() => row('2026-12-08', 'm.add3', true))
    .concat([row('2026-12-06', 'e.plural', true)], [...Array(5)].map(() => row('2026-12-09', 'h.ling', true, true)));
  const p = passport(log, DAY, ['m', 'e', 'h']);
  assert.deepEqual(p.stamps, { m: 4, e: 0, h: 0 }, 'last week and helped answers do not stamp');
  assert.deepEqual(p.missing, ['e', 'h']);
  assert.equal(p.done, false);
  assert.equal(passport([...log, ...[...Array(4)].map(() => row(DAY, 'e.plural', true)), ...[...Array(4)].map(() => row(DAY, 'h.ling', true))], DAY, ['m', 'e', 'h']).done, true);
});

test('the coach reads past performance: weak, strong, idle and new domains', () => {
  const st = ensureState(SKILLS, {}, P4, date);
  const log = [
    ...[...Array(10)].map((_, i) => row('2026-12-09', 'h.ling', i < 3)),       // 30%: weak
    ...[...Array(12)].map((_, i) => row('2026-12-09', 'm.add3', i < 11)),      // 92%: strong
    ...[...Array(4)].map(() => row('2026-12-01', 's.plants', true)),            // 9 days ago: idle
  ];
  const rep = domainReport(SKILLS, st, log, DAY, STRANDS);
  assert.equal(rep.h.status, 'weak');
  assert.equal(rep.m.status, 'strong');
  assert.equal(rep.s.status, 'idle');
  assert.equal(rep.c.status, 'new');
  const dv = coachDrive(SKILLS, { skills: st, log }, DAY, STRANDS);
  assert.equal(dv.mustDo[0], 'h', 'the weak domain comes first');
  assert.ok(dv.mustDo.length <= DRIVE.mustMax);
  assert.deepEqual(dv.stretch, ['m']);
  assert.deepEqual(dv.weak, ['h']);
});

test('must-do domains join the mission, so no domain is skipped for long; without the coach nothing changes', () => {
  const st = ensureState(SKILLS, {}, P4, date);
  const plain = buildMission(SKILLS, st, P4, date, DAY);
  const strandsOf = m => new Set(m.map(x => x.strand || BY_ID[x.skill].strand));
  for (const must of [['g', 't', 'c'], ['s', 'l', 'g']]) {
    const m = buildMission(SKILLS, st, P4, date, DAY, { mustDo: must, stretch: [] });
    assert.equal(m.length, 18);
    for (const s of must) assert.ok(strandsOf(m).has(s), `${s} is in today's mission`);
    assert.ok(strandsOf(m).has('m'), 'maths stays');
  }
  assert.deepEqual(buildMission(SKILLS, st, P4, date, DAY, null), plain);
});

test('strong domains get challenge steps at the own class, never above it', () => {
  const st = ensureState(SKILLS, {}, P4, date);
  for (const id of ['m.add3', 'm.sub3', 'm.tables', 'm.pv4', 'm.mul1', 'm.div1']) if (st[id]) { st[id].seen = true; st[id].p = 0.6; }
  const m = buildMission(SKILLS, st, P4, date, DAY, { mustDo: [], stretch: ['m'] });
  const ch = m.filter(x => x.challenge);
  assert.ok(ch.length >= 1 && ch.length <= 2);
  assert.ok(ch.every(x => x.hard && BY_ID[x.skill].strand === 'm' && BY_ID[x.skill].grade <= 4));
  assert.equal(m.length, 18);
});

test('stars: harder work earns more, wrong or second tries earn none', () => {
  assert.deepEqual(starsFor({ ok: true }), { stars: 1, why: [] });
  assert.equal(starsFor({ ok: true, hard: true }).stars, 2);
  assert.equal(starsFor({ ok: true, hard: true, brave: true }).stars, 3);
  assert.equal(starsFor({ ok: true, ahead: true }).stars, 2);
  assert.equal(starsFor({ ok: true, streak: STAR.comboEvery }).stars, 1 + STAR.combo);
  assert.equal(starsFor({ ok: false, hard: true }).stars, 0);
  assert.equal(starsFor({ ok: true, firstTry: false }).stars, 0);
});

// A tiny session on one skill, answering right every time.
function runSession(skillId, opts, n = 6) {
  const state = freshState(); state.profile = P4;
  state.skills = ensureState(SKILLS, {}, P4, date);
  state.skills[skillId].seen = true;
  const app = { state, skills: SKILLS, byId: BY_ID, misc: MISC, now: () => date, day: () => DAY };
  const s = createSession(app, Array.from({ length: n }, () => ({ kind: 'skill', skill: skillId })), opts);
  const gains = [];
  for (let k = 0; k < n; k++) { const c = s.next(); if (c.type !== 'q') break; const r = s.answer(c.q.kind === 'mcq' ? c.q.answer : c.q.kind === 'frac' ? `${c.q.answer.n}/${c.q.answer.d}` : String(c.q.answer)); gains.push(r.gain); }
  return { state, stats: s.stats, gains };
}

test('a session pays brave stars in a weak domain and a combo for five in a row', () => {
  const plain = runSession('m.add3', {});
  const brave = runSession('m.add3', { brave: ['m'] });
  assert.ok(plain.gains.length >= 5);
  assert.ok(plain.gains[4].why.includes('combo'), 'fifth right in a row is a combo');
  assert.ok(brave.stats.stars > plain.stats.stars, 'the same work in a weak domain earns more');
  assert.equal(brave.stats.brave, brave.stats.correct);
  assert.equal(brave.state.rw.brave, brave.stats.correct);
  assert.equal(plain.state.stars, plain.stats.stars);
});

test('a skill whose generator breaks is set aside; the session goes on (error guard)', () => {
  const state = freshState(); state.profile = P4; state.skills = ensureState(SKILLS, {}, P4, date);
  const broken = { ...BY_ID['m.add3'], id: 'm.add3', gen: () => { throw new Error('boom'); } };
  const byId = { ...BY_ID, 'm.add3': broken };
  state.skills['m.add3'].seen = true; state.skills['m.sub3'].seen = true;
  const app = { state, skills: SKILLS.map(s => (s.id === 'm.add3' ? broken : s)), byId, misc: MISC, now: () => date, day: () => DAY };
  const s = createSession(app, [{ kind: 'skill', skill: 'm.add3' }, { kind: 'skill', skill: 'm.sub3' }]);
  const c = s.next();
  assert.equal(c.type, 'q');
  assert.equal(c.skill.id, 'm.sub3');
});

test('the weekly passport pays once a week; new reward fields survive a save and load', () => {
  const state = freshState(); state.profile = P4; state.stars = 10;
  const pass = { week: '2026-12-07', done: true };
  const r1 = settle(state, { day: DAY, streakNow: 0, passport: pass });
  assert.equal(r1.passport, REWARD.passport);
  assert.ok(r1.badges.includes('allround'));
  assert.equal(settle(state, { day: DAY, streakNow: 0, passport: pass }).passport, 0, 'not twice in one week');
  state.rw.hard = 7; state.rw.brave = 3;
  const mem = new Map(), storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k), ok: true };
  save(storage, state);
  const back = load(storage).state;
  assert.deepEqual([back.rw.hard, back.rw.brave, back.rw.passes, back.rw.passWeek], [7, 3, 1, '2026-12-07']);
});

test('break reminder: never mid-activity, "Later" waits 10 active minutes, twice a day at most, a parent can switch it off', () => {
  const st = freshState(); const w = ensureWellbeing(st, DAY);
  w.activeMs = w.limitMin * 60000;
  assert.equal(shouldAsk(st, { calm: false, day: DAY }), false, 'not during a question');
  assert.equal(shouldAsk(st, { calm: true, day: DAY }), true, 'at a calm spot');
  noteAsk(st, { day: DAY }); snooze(st, { day: DAY });
  assert.equal(shouldAsk(st, { calm: true, day: DAY }), false, 'snoozed');
  w.activeMs += SNOOZE_MS;
  assert.equal(shouldAsk(st, { calm: true, day: DAY }), true, 'asks again after 10 active minutes');
  for (let k = 1; k < ASKS_PER_DAY; k++) noteAsk(st, { day: DAY });
  assert.equal(shouldAsk(st, { calm: true, day: DAY }), false, 'daily cap');
  assert.equal(shouldAsk(st, { calm: true, day: '2026-12-11' }), false, 'a new day starts with a fresh clock');
  const st2 = freshState(); ensureWellbeing(st2, DAY).activeMs = 30 * 60000; setRemind(st2, false);
  assert.equal(shouldAsk(st2, { calm: true, day: DAY }), false, 'switched off');
  tick(st2, { day: DAY, now: 1000 });
});


test('packed fact rows: every bank keeps its rows in order, and the packed copy opens to the same data', async () => {
  for (const [id, more] of Object.entries(DATA.more)) {
    const sk = BY_ID[id];
    assert.ok(sk && sk.size >= 12, id);
    assert.deepEqual(sk.rows.slice(-more.length), more, `${id}: new rows come after the old ones`);
  }
  for (const [id, rows] of Object.entries(DATA.fresh)) {
    const sk = BY_ID[id];
    assert.ok(sk, id);
    assert.equal(sk.size, rows.length, id);
    assert.ok(rows.length >= 5, `${id} has ${rows.length} rows`);
  }
  // Old banks moved into the packed store keep their first row, so saved answer keys still point at the same question.
  assert.equal(BY_ID['s.plants'].rows[0][0], 'Which part of a plant takes in water from the soil?');
  assert.equal(BY_ID['s.matter'].explore, 'https://phet.colorado.edu/en/simulations/states-of-matter-basics');
  const packed = gzipSync(Buffer.from(JSON.stringify(DATA))).toString('base64');
  assert.deepEqual(await unpack(packed), DATA);
});
