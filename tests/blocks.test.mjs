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
