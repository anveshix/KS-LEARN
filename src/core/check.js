// Answer parsing and checking (typed, tapped, Devanagari digits, fractions).
import { asciiDigits } from './i18n.js';

export const norm = s => asciiDigits(String(s)).trim().toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

export function parseNum(s) {
  if (String(s).length > 40) return null;
  s = norm(s).replace(/(\d),(?=\d)/g, '$1').replace(/^₹\s*/, '').replace(/\s*(%|°|cm|m|km|kg|rs\.?|rupees)$/, '');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}
export function parseFrac(s) {
  if (String(s).length > 40) return null;
  s = norm(s);
  let m;
  if ((m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/))) {
    const n = Number(m[1]), d = Number(m[2]);
    return Number.isSafeInteger(n) && Number.isSafeInteger(d) && d > 0 ? { n, d } : null;
  }
  if ((m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) {
    const whole = Number(m[1]), part = Number(m[2]), d = Number(m[3]);
    if (![whole, part, d].every(Number.isSafeInteger) || d <= 0) return null;
    const n = whole * d + part;
    return Number.isSafeInteger(n) ? { n, d } : null;
  }
  if (/^-?\d+$/.test(s)) { const n = Number(s); return Number.isSafeInteger(n) ? { n, d: 1 } : null; }
  return null;
}
// Cross-products can exceed Number's exact integer range even if each input is safe.
export const fracEq = (a, b) => !!a && !!b
  && [a.n, a.d, b.n, b.d].every(Number.isSafeInteger) && a.d > 0 && b.d > 0
  && BigInt(a.n) * BigInt(b.d) === BigInt(b.n) * BigInt(a.d);

// -> { valid, ok, trap }  valid=false means "not an answer" (never graded).
export function check(q, raw) {
  if (q.kind === 'mcq') {
    const i = typeof raw === 'number' ? raw : /^\d{1,2}$/.test(String(raw)) ? Number(raw) : NaN; // '' and ' ' are not option 0
    if (!Number.isInteger(i) || i < 0 || i >= q.options.length) return { valid: false };
    return { valid: true, ok: i === q.answer, trap: i === q.answer ? null : q.options[i].m || null };
  }
  if (q.kind === 'order' || q.kind === 'match') {
    const n = q.answer.length;
    if (!Array.isArray(raw) || raw.length !== n || !raw.every(v => Number.isInteger(v) && v >= 0 && v < n) || new Set(raw).size !== n) return { valid: false };
    return { valid: true, ok: raw.every((v, i) => v === q.answer[i]), trap: null };
  }
  if (q.kind === 'num') {
    const v = parseNum(raw);
    if (v === null) return { valid: false };
    const ok = Math.abs(v - q.answer) <= (q.tol || 1e-9);
    const t = ok ? null : (q.traps || []).find(x => Math.abs(x.v - v) <= 1e-9);
    return { valid: true, ok, trap: t ? t.m : null };
  }
  if (q.kind === 'frac') {
    const f = parseFrac(raw);
    if (!f) return { valid: false };
    const ok = fracEq(f, q.answer);
    const t = ok ? null : (q.traps || []).find(x => fracEq(f, x));
    return { valid: true, ok, trap: t ? t.m : null };
  }
  const v = norm(raw);
  if (!v || v.length > 60) return { valid: false };
  return { valid: true, ok: [q.answer, ...(q.accept || [])].some(a => norm(a) === v), trap: null };
}
