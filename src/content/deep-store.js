// The deeper fact rows ship packed in the single file (gzip + base64) and open once at start.
// Node and the tests read deep-rows-data.js directly; the build swaps it for null and fills deep-rows-packed.js.
import DATA from './deep-rows-data.js';
import PACK from './deep-rows-packed.js';
import { unpack } from '../core/encyclopedia.js';
import { S, L, mcq, keyed } from './kit.js';

let store = DATA || null;
export const deepReady = () => !!store;
export async function loadDeep() {
  if (!store && PACK) { try { store = await unpack(PACK); } catch { store = null; } }
  return !!store;
}
const bank = rows => rows.map(([qe, qh, a, w, x], i) => ({ q: L(qe, qh), a: L(...a), w: w.map(p => L(...p)), x: L(...x), k: i }));
const gen = b => r => { const it = r.pick(b); return keyed(mcq(r, it.q, it.a, it.w, it.x), it.k); };
// A skill whose rows come from the store; base rows (an existing bank) keep their index keys, new rows follow.
function lazy(sk, base, kind) {
  let b = null;
  const rows = () => (store ? (kind === 'more' ? [...base, ...(store.more[sk.id] || [])] : store.fresh[sk.id]) : (kind === 'more' ? base : null));
  const get = () => { if (b && store) return b; const r = rows(); if (!r || !r.length) throw new Error('content still loading'); const x = bank(r); if (store) b = x; return x; };
  sk.gen = r => gen(get())(r);
  Object.defineProperty(sk, 'size', { get: () => (rows() || []).length || 1, enumerable: true, configurable: true });
  Object.defineProperty(sk, 'rows', { get: () => rows(), enumerable: false, configurable: true });
  return sk;
}
// A new fact skill whose rows live in the store.
export const FD = (id, grade, title, pre, tip) => lazy(S(id, grade, title, pre, tip, null), null, 'fresh');
// Extend an existing fact skill with the store's extra rows (no-op if it has none).
export const extendDeep = sk => (sk.rows && (!DATA || DATA.more[sk.id]) ? lazy({ ...sk }, sk.rows, 'more') : sk);
export const deepMoreIds = () => Object.keys((store || {}).more || {});
