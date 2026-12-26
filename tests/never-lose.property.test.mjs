// Property tests for the records: random histories instead of hand-picked ones. Seeded, so a failure repeats.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, sanitize, freshState, copies, markVersion, keepUndo, STORE_KEY } from '../src/core/store.js';

const mem = () => { const m = new Map(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const rand = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = (r, list) => list[Math.floor(r() * list.length)];
const weight = s => (s.stars || 0) + Object.values(s.skills || {}).reduce((a, x) => a + x.n, 0);
const child = (name, created, day, stars) => {
  const s = freshState();
  s.profile = { name, pin: { v: 2, s: 'a'.repeat(32), n: 4000, h: 'b'.repeat(64) }, cls: 5, ay0: 2026, lang: 'bi', dailyQ: 18, off: [], autoRead: false, created };
  s.stars = stars; s.wellbeing.day = day;
  return s;
};
const junk = (r, depth = 0) => {
  const leaf = [null, true, 0, -1, 1e308, '', 'x', '__proto__', '<img>', '2026-13-99'];
  if (depth > 2 || r() < 0.5) return pick(r, leaf);
  if (r() < 0.5) return [junk(r, depth + 1), junk(r, depth + 1)];
  const keys = ['profile', 'skills', 'days', 'stars', 'rw', 'eco', 'name', 'pin', 'log', 'wellbeing', 'account', 'consent', 'olympiad'];
  return Object.fromEntries(Array.from({ length: 4 }, () => [pick(r, keys), junk(r, depth + 1)]));
};

test('property: no random input makes sanitize or load throw, and sanitize is stable', () => {
  const r = rand(7);
  for (let i = 0; i < 2000; i++) {
    const raw = { v: 3, skills: {}, ...Object.fromEntries([['profile', junk(r)], ['stars', junk(r)], ['days', junk(r)], ['eco', junk(r)], ['skills', r() < 0.8 ? {} : junk(r)]]) };
    const once = sanitize(raw, true);
    if (once) assert.deepEqual(sanitize(JSON.parse(JSON.stringify(once)), true), once, `seed step ${i}`);
    const st = mem(); st.m.set(STORE_KEY, r() < 0.5 ? JSON.stringify(raw) : JSON.stringify(raw).slice(0, Math.floor(r() * 40)));
    load(st);
  }
});

test('property: across random histories the fullest record of every child stays recoverable', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const r = rand(seed), st = mem(), best = new Map();
    const steps = [];
    for (let i = 0; i < 60; i++) {
      const op = pick(r, ['save', 'save', 'save', 'save', 'empty', 'corrupt', 'delete', 'update', 'undo', 'load']);
      steps.push(op);
      if (op === 'save') {
        const name = pick(r, ['A', 'B', 'C']), day = `2026-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-10`;
        const s = child(name, '2026-01-01', day, Math.floor(r() * 500));
        save(st, s);
        const b = best.get(name);
        // The newest save counts once something else has had the chance to move it: the live document.
        if (!b || weight(s) >= b) best.set(name, weight(s));
      } else if (op === 'empty') save(st, freshState());
      else if (op === 'corrupt') { load(st); st.m.set(STORE_KEY, '{broken' + i); }
      else if (op === 'delete') { load(st); st.m.delete(STORE_KEY); }
      else if (op === 'update') markVersion(st, 'v' + i);
      else if (op === 'undo') keepUndo(st);
      else load(st);
    }
    load(st);
    const found = [...copies(st).map(c => c.state)];
    const live = load(st).state; if (live.profile) found.push(live);
    for (const [name, w] of best) assert.ok(found.some(s => s.profile.name === name && weight(s) >= w), `seed ${seed}: ${name} (${w}) lost after ${steps.join(',')}`);
  }
});
