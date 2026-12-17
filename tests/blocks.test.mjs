import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, compile, cleanProgram, newBlock, blocksFor, complete, LIMITS, countBlocks } from '../src/core/blocks.js';
import { freshState, sanitize } from '../src/core/store.js';

test('every mission answer passes its own check, and the empty program does not', () => {
  for (const m of MISSIONS) {
    assert.ok(m.ok(compile(cleanProgram(m.sol))), m.id);
    assert.ok(!m.ok(compile([])), m.id + ' passes empty');
  }
});
test('square is closed, a wrong turn is not', () => {
  assert.ok(compile([{ t: 'repeat', v: 4, b: [{ t: 'move', v: 50 }, { t: 'turn', v: 90 }] }]).closed);
  assert.ok(!compile([{ t: 'repeat', v: 4, b: [{ t: 'move', v: 50 }, { t: 'turn', v: 80 }] }]).closed);
});
test('engine is bounded and sanitises junk', () => {
  const o = compile([{ t: 'repeat', v: 60, b: [{ t: 'repeat', v: 60, b: [{ t: 'repeat', v: 60, b: [{ t: 'move', v: 5 }] }] }] }]);
  assert.ok(o.over && o.cmds.length <= LIMITS.cmds);
  const c = cleanProgram([{ t: 'evil', v: 1 }, { t: 'move', v: 99999 }, { t: 'color', v: 'x' }, null, { t: 'repeat', v: -4, b: 'no' }]);
  assert.deepEqual(c, [{ t: 'move', v: 300 }, { t: 'color', v: 'blue' }, { t: 'repeat', v: 1, b: [] }]);
  const big = Array.from({ length: 500 }, () => newBlock('move')); assert.ok(countBlocks(cleanProgram(big)) <= LIMITS.perList);
});
test('blocks unlock by class', () => {
  assert.ok(!blocksFor(4).includes('kaleido') && blocksFor(6).includes('kaleido') && blocksFor(5).includes('addstep'));
});
test('stars once, and progress survives sanitize', () => {
  const st = freshState(); st.profile = { name: 'A', pin: 'x', cls: 5 };
  assert.equal(complete(st, 'square', '2026-03-10'), 5); assert.equal(complete(st, 'square', '2026-03-11'), 0); assert.equal(complete(st, 'nope', 'x'), 0);
  const o = sanitize(JSON.parse(JSON.stringify(st)));
  assert.deepEqual(o.code.done, { square: '2026-03-10' });
});

import { saveArt, deleteArt, GALLERY_MAX, SKILL_MISSION, missionById } from '../src/core/blocks.js';
import { SKILLS } from '../src/content/index.js';
test('gallery keeps programs, caps at 8, and survives sanitize with junk removed', () => {
  const st = freshState(); st.profile = { name: 'A', pin: 'x', cls: 5 };
  const prog = [{ t: 'repeat', v: 4, b: [{ t: 'move', v: 50 }, { t: 'turn', v: 90 }] }];
  assert.ok(!saveArt(st, '', prog, '2026-03-10')); assert.ok(!saveArt(st, 'x', [], '2026-03-10'));
  for (let i = 0; i < GALLERY_MAX; i++) assert.ok(saveArt(st, 'Art ' + i, prog, '2026-03-10'));
  assert.ok(!saveArt(st, 'one more', prog, '2026-03-10'));
  st.code.gallery[0].p.push({ t: 'evil' });
  const o = sanitize(JSON.parse(JSON.stringify(st)));
  assert.equal(o.code.gallery.length, GALLERY_MAX); assert.equal(o.code.gallery[0].p.length, 1);
  deleteArt(st, 0); assert.equal(st.code.gallery.length, GALLERY_MAX - 1);
});
test('every linked coding skill and mission exists', () => {
  for (const [sk, m] of Object.entries(SKILL_MISSION)) { assert.ok(SKILLS.some(s => s.id === sk), sk); assert.ok(missionById(m), m); }
});

import { rate, recordBest, parFor } from '../src/core/blocks.js';
test('trace has one pose per block run, ends where the sprite ends, and is bounded', () => {
  const o = compile([{ t: 'repeat', v: 4, b: [{ t: 'move', v: 50 }, { t: 'turn', v: 90 }] }]);
  assert.equal(o.trace.length, 1 + 4 * 2);
  const last = o.trace[o.trace.length - 1];
  assert.ok(Math.abs(last.x - o.end.x) < 1e-9 && Math.abs(last.y - o.end.y) < 1e-9 && last.a === 0);
  assert.equal(last.n, o.cmds.length);
  assert.ok(o.trace.every((p, i) => i === 0 || p.n >= o.trace[i - 1].n), 'drawing count never goes back');
  const big = compile([{ t: 'repeat', v: 60, b: [{ t: 'repeat', v: 60, b: [{ t: 'turn', v: 5 }] }] }]);
  assert.ok(big.trace.length <= LIMITS.trace);
});
test('rating: par or shorter is 3 stars, a few more is 2, long is 1; best only goes up and survives sanitize', () => {
  const sq = MISSIONS.find(m => m.id === 'square');
  assert.equal(parFor('square'), countBlocks(sq.sol));
  assert.equal(rate(sq.sol, 'square'), 3);
  const longer = [{ t: 'color', v: 'red' }, ...sq.sol];
  assert.equal(rate(longer, 'square'), 2);
  const padded = [...Array.from({ length: 6 }, () => ({ t: 'size', v: 4 })), ...sq.sol];
  assert.equal(rate(padded, 'square'), 1);
  assert.equal(rate(sq.sol, 'nope'), 0);
  const st = freshState(); st.profile = { name: 'A', pin: 'x', cls: 5 };
  assert.ok(recordBest(st, 'square', 2)); assert.ok(!recordBest(st, 'square', 1)); assert.ok(recordBest(st, 'square', 3));
  assert.ok(!recordBest(st, 'square', 9) && !recordBest(st, 'nope', 2));
  st.code.quiet = true;
  const raw = JSON.parse(JSON.stringify(st)); raw.code.best.evil = 3; raw.code.best.line = 99;
  const o = sanitize(raw);
  assert.deepEqual(o.code.best, { square: 3, line: 3 }); assert.equal(o.code.quiet, true);
  assert.equal(sanitize({ ...raw, code: { done: {}, gallery: [], quiet: 'yes' } }).code.quiet, false);
});
