// Encyclopedia logic (no DOM): unpack, search, daily fact. Pure and testable.
import { L } from './i18n.js';
import { CATS } from '../content/encyclopedia.js';

export const CAT_IDS = Object.keys(CATS);
export const catName = id => L(CATS[id][1], CATS[id][2]);

// Rows -> entries. `id` is stable (category + index) so a link or "surprise me" can name one.
export function toEntries(rows) {
  const n = {};
  return rows.map(([cat, ico, te, th, be, bh, we, wh, qe, qh, ae, ah]) => ({
    id: `${cat}${n[cat] = (n[cat] || 0) + 1}`, cat, ico, title: L(te, th), body: L(be, bh), wow: L(we, wh),
    think: qe ? { q: L(qe, qh), a: L(ae, ah) } : null,
  }));
}

// base64 gzip -> rows, using the browser's built-in DecompressionStream (no library, no network).
export async function unpack(b64) {
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text());
}

const hay = e => `${e.title.en} ${e.title.hi} ${e.body.en} ${e.body.hi} ${e.wow.en} ${e.wow.hi} ${e.think ? e.think.q.en + ' ' + e.think.q.hi : ''}`.toLowerCase();
export function search(entries, query = '', cat = '') {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter(e => (!cat || e.cat === cat) && words.every(w => hay(e).includes(w)));
}

// One fact per calendar day, the same all day, different tomorrow. `day` is "YYYY-MM-DD".
export function factOfDay(entries, day) {
  const [y, m, d] = day.split('-').map(Number);
  const n = Math.floor(Date.UTC(y, m - 1, d) / 864e5);
  return entries[((n % entries.length) + entries.length) % entries.length];
}
