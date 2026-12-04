// Challenge tier: "hard" practice without hand-writing a second question bank.
// Every generator is already seeded and endless, so hardness is chosen at draw time: sample a
// handful of fresh questions and serve the most demanding one (bigger numbers, more
// misconception traps, longer reasoning). Pure and deterministic for a given seed.
import { rng } from './rng.js';

const en = x => (x && typeof x === 'object' ? (x.en ?? JSON.stringify(x)) : String(x ?? ''));

export function difficulty(q) {
  const text = [en(q.prompt), ...(q.options || []).map(o => en(o.t)), ...(q.items || []).map(en), ...(q.left || []).map(en)].join(' ');
  const digits = (text.match(/\d/g) || []).length;
  const traps = (q.traps || []).length + (q.options || []).filter(o => o.m).length;
  const ans = typeof q.answer === 'number' && q.kind === 'num' ? String(Math.abs(Math.trunc(q.answer))).length : 0;
  const steps = (q.kind === 'order' || q.kind === 'match') ? 3 : 0;
  return digits + 4 * traps + ans + steps + text.length / 50;
}

// Best of `n` fresh draws, skipping questions asked recently. Falls back to the first draw.
export function hardest(gen, seed, recent = [], n = 8) {
  let best = null, score = -1, first = null;
  for (let i = 0; i < n; i++) {
    const q = gen(rng(seed + i * 7919));
    first = first || q;
    if (q.key && recent.includes(q.key)) continue;
    const s = difficulty(q);
    if (s > score) { best = q; score = s; }
  }
  return best || first;
}
