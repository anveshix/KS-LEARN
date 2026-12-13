// Reads the text layer of a PDF on the device: no library, no worker, no network. No DOM.
// pdfText(bytes) -> { ok, text, pages, reason }. reason is 'notpdf', 'locked' (encrypted),
// 'image' (pages are pictures, no text layer), 'big' or 'empty'. It covers the PDFs children's
// notes usually come in (Word, Google Docs, LibreOffice, printers that keep text): Flate and
// plain streams, object streams, simple and Type0 fonts with ToUnicode maps, WinAnsi and
// /Differences encodings, glyph widths for word spacing, Form XObjects. Not covered: scanned
// pages (no text to read), encryption, LZW/JBIG2 text, legacy non-Unicode Hindi fonts.
import { inflate } from './inflate.js';

export const PDF_MAX = 20 * 1024 * 1024;
const TEXT_MAX = 60000;
const WS = new Set([0, 9, 10, 12, 13, 32]);
const DELIM = new Set([40, 41, 60, 62, 91, 93, 123, 125, 47, 37]);
const isName = v => typeof v === 'string' && v[0] === '/';
const ref = v => v && typeof v === 'object' && 'r' in v;
const bytesStr = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return s; };

// --- Tokeniser / object parser over a byte array ------------------------------------------
class Lexer {
  constructor(b, p = 0) { this.b = b; this.p = p; }
  skip() {
    const b = this.b;
    for (;;) {
      while (this.p < b.length && WS.has(b[this.p])) this.p++;
      if (b[this.p] === 37) { while (this.p < b.length && b[this.p] !== 10 && b[this.p] !== 13) this.p++; } else return;
    }
  }
  // Returns a token: number, {n:'/Name'}, {s:Uint8Array} string, {k:'keyword'}, or a delimiter {d}.
  next() {
    this.skip();
    const b = this.b; if (this.p >= b.length) return null;
    const c = b[this.p];
    if (c === 40) return { s: this.lit() };
    if (c === 60) {
      if (b[this.p + 1] === 60) { this.p += 2; return { d: '<<' }; }
      return { s: this.hex() };
    }
    if (c === 62 && b[this.p + 1] === 62) { this.p += 2; return { d: '>>' }; }
    if (c === 91 || c === 93 || c === 123 || c === 125) { this.p++; return { d: String.fromCharCode(c) }; }
    if (c === 47) {
      let e = this.p + 1; while (e < b.length && !WS.has(b[e]) && !DELIM.has(b[e])) e++;
      const raw = bytesStr(b.subarray(this.p + 1, e)).replace(/#([0-9a-fA-F]{2})/g, (_, x) => String.fromCharCode(parseInt(x, 16)));
      this.p = e; return { n: '/' + raw };
    }
    let e = this.p; while (e < b.length && !WS.has(b[e]) && !DELIM.has(b[e])) e++;
    if (e === this.p) { this.p++; return { d: String.fromCharCode(c) }; }
    const w = bytesStr(b.subarray(this.p, e)); this.p = e;
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) return +w;
    return { k: w };
  }
  lit() {
    const b = this.b, out = []; let depth = 0; this.p++;
    while (this.p < b.length) {
      const c = b[this.p++];
      if (c === 92) {
        const d = b[this.p++];
        const esc = { 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 }[d];
        if (esc !== undefined) out.push(esc);
        else if (d >= 48 && d <= 55) {
          let v = d - 48;
          for (let k = 0; k < 2 && b[this.p] >= 48 && b[this.p] <= 55; k++) v = v * 8 + b[this.p++] - 48;
          out.push(v & 255);
        } else if (d === 13) { if (b[this.p] === 10) this.p++; } else if (d !== 10) out.push(d);
      } else if (c === 40) { depth++; out.push(c); } else if (c === 41) { if (!depth--) break; out.push(c); } else out.push(c);
    }
    return Uint8Array.from(out);
  }
  hex() {
    const b = this.b; let e = this.p + 1; while (e < b.length && b[e] !== 62) e++;
    let h = bytesStr(b.subarray(this.p + 1, e)).replace(/[^0-9a-fA-F]/g, ''); this.p = e + 1;
    if (h.length % 2) h += '0';
    const out = new Uint8Array(h.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
    return out;
  }
  // One object value. Refs "n g R" are folded into {r:n}.
  value(t = this.next()) {
    if (t === null) return null;
    if (typeof t === 'number') {
      const save = this.p, a = this.next(), r = this.next();
      if (typeof a === 'number' && r && r.k === 'R') return { r: t };
      this.p = save; return t;
    }
    if (t.n) return t.n;
    if (t.s) return t.s;
    if (t.d === '[') { const arr = []; for (;;) { const x = this.next(); if (x === null || x.d === ']') return arr; arr.push(this.value(x)); } }
    if (t.d === '<<') {
      const dict = {};
      for (;;) {
        const k = this.next(); if (k === null || k.d === '>>') return dict;
        if (!k.n) continue;
        dict[k.n.slice(1)] = this.value();
      }
    }
    if (t.k === 'true') return true;
    if (t.k === 'false') return false;
    return null;
  }
}

const find = (b, s, from = 0) => {
  const f = s.charCodeAt(0);
  outer: for (let i = b.indexOf(f, from); i >= 0 && i <= b.length - s.length; i = b.indexOf(f, i + 1)) {
    for (let j = 1; j < s.length; j++) if (b[i + j] !== s.charCodeAt(j)) continue outer;
    return i;
  }
  return -1;
};

// --- Document ----------------------------------------------------------------------------
class Doc {
  constructor(b) {
    this.b = b; this.at = new Map(); this.cache = new Map();
    const s = bytesStr(b), re = /(\d+)\s+(\d+)\s+obj\b/g; let m;
    while ((m = re.exec(s))) this.at.set(+m[1], m.index + m[0].length); // later revisions win
    this.text = s;
  }
  get(v, depth = 0) {
    if (!ref(v)) return v;
    if (depth > 8) return null;
    const n = v.r;
    if (this.cache.has(n)) return this.get(this.cache.get(n), depth + 1);
    const p = this.at.get(n);
    if (p === undefined) return null;
    this.cache.set(n, null); // guards cycles while parsing
    const lx = new Lexer(this.b, p), val = lx.value();
    let out = val;
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Uint8Array)) {
      const save = lx.p, t = lx.next();
      if (t && t.k === 'stream') {
        let start = lx.p; if (this.b[start] === 13) start++; if (this.b[start] === 10) start++;
        let len = this.get(val.Length, depth + 1);
        let end = typeof len === 'number' && len >= 0 ? start + len : -1;
        if (end < 0 || end > this.b.length || find(this.b.subarray(end, end + 20), 'endstream') < 0) {
          const e = find(this.b, 'endstream', start); end = e < 0 ? this.b.length : e;
        }
        out = { dict: val, raw: this.b.subarray(start, end) };
      } else lx.p = save;
    }
    this.cache.set(n, out);
    return out;
  }
  data(st) {
    if (!st || !st.raw) return null;
    if (st.data) return st.data;
    let f = this.get(st.dict.Filter); f = Array.isArray(f) ? f.map(x => this.get(x)) : f ? [f] : [];
    let d = st.raw;
    for (const x of f) {
      if (x === '/FlateDecode' || x === '/Fl') d = inflate(d);
      else if (x === '/ASCII85Decode' || x === '/A85') d = a85(d);
      else if (x === '/ASCIIHexDecode' || x === '/AHx') d = new Lexer(Uint8Array.from([60, ...d])).hex();
      else return (st.data = null);
    }
    const parms = this.get(st.dict.DecodeParms);
    const pr = parms && !Array.isArray(parms) ? this.get(parms.Predictor) : 0;
    if (pr >= 10) d = unpredict(d, this.get(parms.Columns) || 1);
    return (st.data = d);
  }
  // Object streams (PDF 1.5+) hold the font and page dictionaries of most modern files.
  loadObjStreams() {
    const re = /\/Type\s*\/ObjStm/g; let m;
    const nums = [];
    for (const [n, p] of this.at) { re.lastIndex = p; m = re.exec(this.text); if (m && m.index - p < 400) nums.push(n); }
    for (const n of nums) {
      const st = this.get({ r: n }), d = this.data(st); if (!d) continue;
      const count = this.get(st.dict.N) | 0, first = this.get(st.dict.First) | 0;
      const hx = new Lexer(d), pairs = [];
      for (let i = 0; i < count; i++) { const on = hx.next(), off = hx.next(); if (typeof on !== 'number' || typeof off !== 'number') break; pairs.push([on, off]); }
      for (const [on, off] of pairs) {
        if (this.at.has(on) && !this.cache.has(on)) { /* a direct object also exists: keep the stream copy */ }
        this.cache.set(on, new Lexer(d, first + off).value());
      }
    }
  }
}

function a85(d) {
  const out = []; let v = 0, n = 0;
  for (const c of d) {
    if (c === 126) break;
    if (c === 122 && !n) { out.push(0, 0, 0, 0); continue; }
    if (c < 33 || c > 117) continue;
    v = v * 85 + c - 33;
    if (++n === 5) { out.push(v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); v = 0; n = 0; }
  }
  if (n) { for (let k = n; k < 5; k++) v = v * 85 + 84; for (let k = 0; k < n - 1; k++) out.push((v >>> (24 - 8 * k)) & 255); }
  return Uint8Array.from(out);
}
function unpredict(d, cols) {
  const row = cols + 1, out = new Uint8Array(Math.floor(d.length / row) * cols);
  for (let r = 0; r * row < d.length - cols; r++) {
    const t = d[r * row];
    for (let c = 0; c < cols; c++) {
      const x = d[r * row + 1 + c], up = r ? out[(r - 1) * cols + c] : 0, left = c ? out[r * cols + c - 1] : 0;
      out[r * cols + c] = (t === 2 ? x + up : t === 1 ? x + left : x) & 255;
    }
  }
  return out;
}

// --- Fonts -------------------------------------------------------------------------------
const WIN = { 128: '€', 130: '‚', 131: 'ƒ', 132: '„', 133: '…', 134: '†', 135: '‡', 136: 'ˆ', 137: '‰', 138: 'Š', 139: '‹', 140: 'Œ', 142: 'Ž', 145: '‘', 146: '’', 147: '“', 148: '”', 149: '•', 150: '–', 151: '—', 152: '˜', 153: '™', 154: 'š', 155: '›', 156: 'œ', 158: 'ž', 159: 'Ÿ' };
const GLYPH = { space: ' ', period: '.', comma: ',', colon: ':', semicolon: ';', hyphen: '-', endash: '–', emdash: '—', quoteright: '’', quoteleft: '‘', quotesingle: "'", quotedbl: '"', quotedblleft: '“', quotedblright: '”', exclam: '!', question: '?', parenleft: '(', parenright: ')', slash: '/', bullet: '•', ellipsis: '…', fi: 'fi', fl: 'fl', ff: 'ff', ffi: 'ffi', ffl: 'ffl', zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', percent: '%', ampersand: '&', plus: '+', equal: '=', less: '<', greater: '>', underscore: '_', bracketleft: '[', bracketright: ']', degree: '°', multiply: '×', divide: '÷', rupee: '₹', nbspace: ' ' };
const glyphChar = g => GLYPH[g] || (/^[A-Za-z]$/.test(g) ? g : /^uni([0-9A-F]{4})/.test(g) ? String.fromCharCode(parseInt(g.slice(3, 7), 16)) : /^u([0-9A-F]{4,6})$/.test(g) ? String.fromCodePoint(parseInt(g.slice(1), 16)) : '');

const utf16 = b => { let s = ''; for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode((b[i] << 8) | b[i + 1]); return s; };
const hexNum = b => { let v = 0; for (const x of b) v = v * 256 + x; return v; };

function parseCMap(d) {
  const map = new Map(); let width = 0;
  const lx = new Lexer(d);
  for (let t = lx.next(); t !== null; t = lx.next()) {
    if (t.k === 'begincodespacerange') { const a = lx.next(); if (a && a.s) width = a.s.length; lx.next(); continue; }
    if (t.k === 'beginbfchar') {
      for (;;) { const a = lx.next(); if (!a || a.k) break; const b = lx.next(); if (a.s && b && b.s) { map.set(hexNum(a.s), utf16(b.s)); width = width || a.s.length; } }
      continue;
    }
    if (t.k === 'beginbfrange') {
      for (;;) {
        const a = lx.next(); if (!a || a.k) break;
        const b = lx.next(), c = lx.value();
        if (!a.s || !b || !b.s) continue;
        width = width || a.s.length;
        const lo = hexNum(a.s), hi = Math.min(hexNum(b.s), lo + 65535);
        if (Array.isArray(c)) { for (let i = lo; i <= hi && i - lo < c.length; i++) if (c[i - lo] instanceof Uint8Array) map.set(i, utf16(c[i - lo])); } else if (c instanceof Uint8Array) {
          const base = utf16(c);
          for (let i = lo; i <= hi; i++) map.set(i, base.slice(0, -1) + String.fromCharCode(base.charCodeAt(base.length - 1) + (i - lo)));
        }
      }
      continue;
    }
  }
  return { map, width };
}

function font(doc, fd) {
  fd = doc.get(fd);
  if (!fd || typeof fd !== 'object') return { width: 1, map: new Map(), w: () => 0.5 };
  const sub = doc.get(fd.Subtype), type0 = sub === '/Type0';
  const f = { width: type0 ? 2 : 1, map: null, enc: new Map() };
  const tu = doc.get(fd.ToUnicode);
  if (tu && tu.raw) { const d = doc.data(tu); if (d) { const c = parseCMap(d); f.map = c.map; if (c.width) f.width = type0 ? Math.max(c.width, 1) : 1; } }
  const enc = doc.get(fd.Encoding);
  if (enc && typeof enc === 'object' && !Array.isArray(enc)) {
    const diff = doc.get(enc.Differences);
    if (Array.isArray(diff)) { let code = 0; for (const x of diff) { if (typeof x === 'number') code = x; else if (isName(x)) f.enc.set(code++, glyphChar(x.slice(1))); } }
  }
  // Widths in glyph units (1/1000 em), for word gaps.
  if (type0) {
    const dsc = doc.get((doc.get(fd.DescendantFonts) || [])[0]) || {};
    const dw = doc.get(dsc.DW), W = doc.get(dsc.W), ws = new Map();
    if (Array.isArray(W)) for (let i = 0; i < W.length;) {
      const a = doc.get(W[i]), b = doc.get(W[i + 1]);
      if (Array.isArray(b)) { b.forEach((x, k) => ws.set(a + k, doc.get(x))); i += 2; } else { const c = doc.get(W[i + 2]); for (let k = a; k <= b && k - a < 65536; k++) ws.set(k, c); i += 3; }
    }
    f.w = code => (ws.get(code) ?? (typeof dw === 'number' ? dw : 1000)) / 1000;
  } else {
    const fc = doc.get(fd.FirstChar) | 0, W = doc.get(fd.Widths);
    f.w = code => { const x = Array.isArray(W) ? doc.get(W[code - fc]) : null; return typeof x === 'number' && x > 0 ? x / 1000 : 0.5; };
  }
  return f;
}

function decodeStr(f, s) {
  let out = '', w = 0; const wd = f.width;
  for (let i = 0; i + wd <= s.length; i += wd) {
    const code = wd === 2 ? (s[i] << 8) | s[i + 1] : s[i];
    w += f.w(code);
    let ch = f.map ? f.map.get(code) : undefined;
    if (ch === undefined) ch = f.enc.get(code);
    if (ch === undefined) ch = wd === 2 ? '' : WIN[code] || (code >= 32 && code !== 127 ? String.fromCharCode(code) : '');
    out += ch;
  }
  return { str: out, w, n: Math.floor(s.length / wd) };
}

// --- Content streams ---------------------------------------------------------------------
function runContent(doc, data, res, out, depth) {
  res = doc.get(res) || {};
  const fonts = doc.get(res.Font) || {}, xo = doc.get(res.XObject) || {}, fcache = new Map();
  const lx = new Lexer(data); let ops = [];
  let f = null, fs = 10, tm = [1, 0, 0, 1, 0, 0], lm = [1, 0, 0, 1, 0, 0], tl = 0, tc = 0, tw = 0, th = 1;
  const st = out.st;
  const pos = (x, y) => {
    const scale = Math.hypot(tm[2], tm[3]) || 1, size = fs * scale;
    if (st.y === null) { st.y = y; st.x = x; return; }
    if (Math.abs(y - st.y) > size * 0.5) {
      out.push(Math.abs(y - st.y) > size * 1.9 ? '\n\n' : '\n');
    } else if (x - st.x > size * 0.15 && !/\s$/.test(out.last())) out.push(' ');
    st.y = y; st.x = x;
  };
  const setTm = m => { tm = m; lm = m.slice(); pos(tm[4], tm[5]); };
  const mc = []; let hush = 0, pend = null; // marked content; inside an /ActualText span the span's text is used
  const show = s => {
    if (!f) return;
    const r = decodeStr(f, s);
    pos(tm[4], tm[5]);
    if (pend !== null) { out.push(pend); pend = null; } else if (!hush) out.push(r.str);
    const adv = (r.w * fs + tc * r.n + (tw * (r.str.split(' ').length - 1))) * th;
    tm[4] += adv * tm[0]; tm[5] += adv * tm[1];
    st.x = tm[4];
  };
  for (let t = lx.next(); t !== null; t = lx.next()) {
    if (!(t && typeof t === 'object' && t.k)) { ops.push(t && t.d === '[' ? arrOf(lx) : t && t.d === '<<' ? (lx.p -= 2, lx.value()) : t); continue; }
    const k = t.k, a = ops; ops = [];
    if (k === 'BI') { const e = find(lx.b, 'EI', lx.p); lx.p = e < 0 ? lx.b.length : e + 2; continue; }
    if (k === 'BDC' || k === 'BMC') {
      let p = a[1]; if (p && p.n) p = doc.get((doc.get(res.Properties) || {})[p.n.slice(1)]);
      const at = p && typeof p === 'object' ? doc.get(p.ActualText) : null;
      if (at instanceof Uint8Array && !hush) { pend = pdfString(at); mc.push(1); hush++; } else mc.push(0);
      continue;
    }
    if (k === 'EMC') { if (mc.pop()) { if (pend !== null) out.push(pend); pend = null; hush--; } continue; }
    if (k === 'BT') { tm = [1, 0, 0, 1, 0, 0]; lm = tm.slice(); continue; }
    if (k === 'Tf') {
      const nm = a[0] && a[0].n ? a[0].n.slice(1) : '';
      if (!fcache.has(nm)) fcache.set(nm, font(doc, fonts[nm]));
      f = fcache.get(nm); fs = typeof a[1] === 'number' ? a[1] : fs; continue;
    }
    if (k === 'Tc') { tc = a[0] || 0; continue; }
    if (k === 'Tw') { tw = a[0] || 0; continue; }
    if (k === 'Tz') { th = (a[0] || 100) / 100; continue; }
    if (k === 'TL') { tl = a[0] || 0; continue; }
    if (k === 'Td' || k === 'TD') {
      const x = a[0] || 0, y = a[1] || 0; if (k === 'TD') tl = -y;
      setTm([lm[0], lm[1], lm[2], lm[3], lm[4] + x * lm[0] + y * lm[2], lm[5] + x * lm[1] + y * lm[3]]); continue;
    }
    if (k === 'Tm') { if (a.length >= 6) setTm(a.slice(0, 6).map(Number)); continue; }
    if (k === 'T*') { setTm([lm[0], lm[1], lm[2], lm[3], lm[4] - tl * lm[2], lm[5] - tl * lm[3]]); continue; }
    if (k === 'Tj' && a[0] && a[0].s) { show(a[0].s); continue; }
    if (k === "'" || k === '"') {
      setTm([lm[0], lm[1], lm[2], lm[3], lm[4] - tl * lm[2], lm[5] - tl * lm[3]]);
      const s = a[a.length - 1]; if (s && s.s) show(s.s); continue;
    }
    if (k === 'TJ' && Array.isArray(a[0])) {
      for (const x of a[0]) {
        if (x && x.s) show(x.s);
        else if (typeof x === 'number') {
          const adv = (-x / 1000) * fs * th;
          tm[4] += adv * tm[0]; tm[5] += adv * tm[1];
          if (-x > 180 && !/\s$/.test(out.last())) out.push(' ');
          st.x = tm[4];
        }
      }
      continue;
    }
    if (k === 'Do' && depth < 3 && a[0] && a[0].n) {
      const x = doc.get(xo[a[0].n.slice(1)]);
      if (x && x.dict && doc.get(x.dict.Subtype) === '/Form') { const d = doc.data(x); if (d) runContent(doc, d, x.dict.Resources || res, out, depth + 1); }
    }
  }
}
const pdfString = b => b[0] === 254 && b[1] === 255 ? utf16(b.subarray(2)) : b[0] === 255 && b[1] === 254 ? utf16(b.subarray(2).map((x, i, a) => a[i ^ 1])) : bytesStr(b);
function arrOf(lx) { const arr = []; for (;;) { const x = lx.next(); if (x === null || x.d === ']') return arr; arr.push(x && x.d === '[' ? arrOf(lx) : x); } }
// Indic text: the short-i sign is drawn before its consonant, so a PDF may store it there.
// It is moved only where it cannot be right (word start, after a vowel or a sign): after a
// consonant both orders are valid Hindi, so those are left as they are.
export const fixIndic = s => s.replace(/(^|[^क-हक़-य़़])ि((?:[क-हक़-य़]़?्)*[क-हक़-य़]़?)/gm, '$1$2ि');

export function pdfText(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length > PDF_MAX) return { ok: false, reason: 'big', text: '', pages: 0 };
  if (find(b.subarray(0, 1024), '%PDF') < 0) return { ok: false, reason: 'notpdf', text: '', pages: 0 };
  let doc;
  try { doc = new Doc(b); } catch { return { ok: false, reason: 'notpdf', text: '', pages: 0 }; }
  if (/\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(doc.text)) return { ok: false, reason: 'locked', text: '', pages: 0 };
  try { doc.loadObjStreams(); } catch { /* use what is directly readable */ }
  // Pages in reading order: walk the page tree from the catalogue, else document order.
  const pages = [], seen = new Set();
  const walk = (node, inherited, depth) => {
    node = doc.get(node); if (!node || typeof node !== 'object' || depth > 30 || pages.length > 2000) return;
    const res = node.Resources || inherited;
    if (doc.get(node.Type) === '/Pages' || Array.isArray(doc.get(node.Kids))) { for (const k of doc.get(node.Kids) || []) { if (ref(k) && seen.has(k.r)) continue; if (ref(k)) seen.add(k.r); walk(k, res, depth + 1); } } else pages.push({ node, res });
  };
  const nums = [...new Set([...doc.at.keys(), ...doc.cache.keys()])].sort((x, y) => x - y);
  for (const n of nums) { const o = doc.get({ r: n }); if (o && !o.raw && doc.get(o.Type) === '/Catalog') { walk(o.Pages, null, 0); break; } }
  if (!pages.length) for (const n of nums) { const o = doc.get({ r: n }); if (o && !o.raw && doc.get(o.Type) === '/Page') pages.push({ node: o, res: o.Resources }); }
  const parts = [], out = { st: { x: 0, y: null }, push: s => parts.push(s), last: () => parts[parts.length - 1] || ' ' };
  let size = 0;
  for (const pg of pages) {
    let c = doc.get(pg.node.Contents); c = Array.isArray(c) ? c.map(x => doc.get(x)) : [c];
    const chunks = c.map(x => doc.data(x)).filter(Boolean);
    const all = new Uint8Array(chunks.reduce((s, x) => s + x.length + 1, 0)); let o = 0;
    for (const x of chunks) { all.set(x, o); o += x.length; all[o++] = 10; }
    out.st.y = null;
    try { runContent(doc, all, pg.res, out, 0); } catch { /* keep the text read so far */ }
    parts.push('\n\n');
    size = parts.reduce((s, x) => s + x.length, 0);
    if (size > TEXT_MAX) break;
  }
  const text = fixIndic(parts.join('').normalize('NFC'))
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f�]/g, '').replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, TEXT_MAX);
  if (!text) return { ok: false, reason: pages.length ? 'image' : 'empty', text: '', pages: pages.length };
  return { ok: true, text, pages: pages.length, reason: '' };
}
