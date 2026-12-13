// My notes: the child's own text (typed, pasted, a .txt file or a PDF) becomes a mind map,
// flip cards and a short quiz, entirely on the device. No DOM, no network, no AI model:
// headings, definitions, question/answer lines and key words are found with plain rules
// that work for English, Hindi and a mix of both. The source text is never stored; only
// the deck made from it (title, map, cards), each card's last "knew it / not yet" and the
// best first-try quiz score are kept, so a deck can be studied again tomorrow.

export const NOTES_MAX = { decks: 8, cards: 30, text: 60000, branches: 6, leaves: 4, quiz: 8 };
export const DECK_ID = /^[a-z0-9]{4,12}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CONS = 'क-हक़-य़';
const WORD = /[A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z]|[ऀ-ॣॱ-ॿ]+/g;
const rec = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const clip = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');

const EN_STOP = new Set(('a an the and or but if then so of to in on at by for with from into onto over under about as is are was were be been being am do does did done have has had having it its it\'s this that these those they them their there here he she him her his hers we us our you your i me my mine not no yes can could will would shall should may might must also very just only more most much many some any each every all both few other such than too own same which who whom whose what when where why how one two three four five six seven eight nine ten first second third use used using make made get got like etc eg ie called known means refers per out up down off again once let lets see note example examples answer question chapter lesson page fig figure process thing things way ways part parts kind kinds type types form forms lot lots come comes came go goes went take takes took give gives gave turn turns carry carries help helps need needs become becomes keep keeps show shows find finds change changes call calls look looks put puts say says said tell tells know knows think thinks want wants try tries move moves live lives grow grows start starts end ends eat eats ate eaten drink drinks hold holds stay stays share shares contain contains provide provides produce produces include includes allow allows cause causes depend depends belong belongs happen happens remain remains reach reaches good bad big small new old great little long short high low together another around through during between without within before after above below near far while because therefore however').split(' '));
const HI_STOP = new Set(('और या लेकिन तो भी ही का के की को से में पर तक ने है हैं था थे थी थीं हो होता होती होते होने हुआ हुई हुए यह वह ये वे इस उस इन उन इसे उसे इन्हें उन्हें इसका उसका इसकी उसकी इसके उसके जो जिस जिन कि क्या क्यों कैसे कब कहाँ कौन एक दो तीन कुछ सब सभी बहुत अधिक कम अपने अपना अपनी हम हमें हमारा हमारी तुम तुम्हारा आप आपका मैं मेरा मेरी नहीं न जैसे जब तब यदि अगर लिए द्वारा साथ बाद पहले रूप प्रकार कहते कहा कहलाता कहलाती कहलाते जाता जाती जाते जा करता करती करते करना किया किए की गई गया गए रहा रही रहे सकता सकती सकते वाला वाली वाले उदाहरण प्रश्न उत्तर अध्याय पाठ बन बनता बनती बनते बना बनी बने लेता लेती लेते देता देती देते होकर इसलिए क्योंकि फिर अब यहाँ वहाँ बीच ऊपर नीचे अंदर बाहर').split(' '));
const PRON = /^(it|this|that|these|those|they|he|she|we|i|you|there|here|which|what|who|one|each|some|many|all|our|his|her|their|my|your|its|such|both|another|other|most|every)$/i;
const DEF_REST = /^(a|an|the|one of|called|known as|also called|any|a kind|a type|a group|a part|a set|the process|something|someone|when|where|how|[a-z]+s\s+(?:that|which|who|whose))\b/i;

const devanagari = s => (s.match(/[ऀ-ॿ]/g) || []).length;
const latin = s => (s.match(/[A-Za-z]/g) || []).length;
export const scriptOf = s => (devanagari(s) > latin(s) ? 'hi' : 'en');
const words = s => s.match(WORD) || [];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const norm = w => { const l = w.toLowerCase().replace(/[’']s$/, ''); return /^[a-z]{5,}s$/.test(l) && !/ss$/.test(l) ? l.slice(0, -1) : l; };
const stop = w => EN_STOP.has(w.toLowerCase()) || HI_STOP.has(w) || (/^[A-Za-z]/.test(w) ? w.length < 3 : w.length < 2);
// Verb-like forms make weak map nodes ("falling", "बदलने"); they stay in cards and quizzes.
const verbish = w => /^[a-z]+(?:ing|ed)$/.test(w) || /^[ऀ-ॿ]{3,}(?:कर|ने|ना)$/.test(w);

export function hashId(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).padStart(6, '0');
}

// --- Text to blocks ----------------------------------------------------------------------
export function cleanText(raw) {
  const t = String(raw || '').slice(0, NOTES_MAX.text * 2).split(/\r\n?|\n/), seen = new Map();
  const key = l => l.trim().toLowerCase().replace(/\d+/g, '#');
  for (const l of t) if (l.trim()) seen.set(key(l), (seen.get(key(l)) || 0) + 1);
  // Running headers and footers (the same line on every page) and bare page numbers go.
  const body = t.filter(l => !(l.trim() && (seen.get(key(l)) >= 3 && l.trim().length < 90 || /^(?:page\s*)?#(?:\s*(?:of|\/)\s*#)?$/.test(key(l))))).join('\n');
  return body.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f�]/g, '')
    .replace(/[ \t ]+/g, ' ').replace(/([A-Za-z])-\n([a-z])/g, '$1$2').replace(/ *\n */g, '\n').trim().slice(0, NOTES_MAX.text);
}

const NUMBER = /^(?:\d{1,2}(?:\.\d{1,2})*[.)]?|[ivx]{1,4}[.)]|[a-hA-H][.)]|\(\w{1,3}\))\s+/;
const BULLET = /^[-•*▪◦●►✓→]\s*/;
const Q_LINE = /^(?:q(?:uestion)?\s*\d*|प्रश्न\s*\d*)\s*[.:)\-–]\s*(.+)$/i;
const A_LINE = /^(?:a(?:ns(?:wer)?)?|उत्तर)\s*[.:)\-–]\s*(.+)$/i;
const ENDS = /[.!?।॥,;:]$/;

function isHeading(line, next) {
  if (/^#{1,6}\s+\S/.test(line)) return true;
  const s = line.replace(NUMBER, '');
  const w = words(s).length;
  if (!w || w > 8 || s.length > 70 || ENDS.test(s) || /^[a-z]/.test(s) || /[=+×÷]/.test(s)) return false;
  if (/^[A-Z0-9 &'’-]{4,}$/.test(s) && /[A-Z]{3}/.test(s)) return true;
  return !!next && next.length > s.length + 10;
}

export function blocks(text) {
  const lines = cleanText(text).split('\n'), out = [];
  let para = '';
  const flush = () => { if (para.trim()) out.push({ type: 'p', text: para.trim() }); para = ''; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]; if (!line) { flush(); continue; }
    const next = lines.slice(i + 1).find(Boolean) || '';
    const q = line.match(Q_LINE);
    if (q) {
      const a = (lines[i + 1] || '').match(A_LINE);
      const inl = q[1].match(/^(.+?\?)\s*(?:a(?:ns(?:wer)?)?|उत्तर)\s*[.:)\-–]\s*(.+)$/i);
      if (a || inl) { flush(); out.push({ type: 'qa', q: (inl ? inl[1] : q[1]).trim(), a: (inl ? inl[2] : a[1]).trim() }); if (a) i++; continue; }
    }
    if (BULLET.test(line)) { flush(); out.push({ type: 'li', text: line.replace(BULLET, '') }); continue; }
    const gl = line.match(/^([^:–—=]{2,40}?)\s*(?::|–|—| - |=)\s*(.{6,})$/);
    if (gl) while (!ENDS.test(gl[2]) && /^[a-z(]/.test(lines[i + 1] || '')) gl[2] += ' ' + lines[++i];
    const bal = x => (x.match(/\(/g) || []).length === (x.match(/\)/g) || []).length;
    if (gl && bal(gl[1]) && words(gl[1]).length <= 5 && words(gl[2]).length >= 3 && /^[A-Zऀ-ॿ]/.test(gl[1].replace(NUMBER, '').replace(BULLET, '')) && !/\d/.test(gl[1]) && !/^(note|example|ans|answer|q|a|page|chapter|unit|lesson|step|part|section|class|day|date|time|activity|exercise|remember|fact|tip|hint|उत्तर|प्रश्न|उदाहरण|ध्यान दें|पाठ|अध्याय|गतिविधि|याद रखो)\b/i.test(gl[1].trim())) {
      flush(); out.push({ type: 'gl', term: gl[1].replace(NUMBER, '').replace(BULLET, '').trim(), text: gl[2].trim() }); continue;
    }
    if (isHeading(line, next) && !(para && !ENDS.test(para))) { flush(); out.push({ type: 'h', text: line.replace(/^#{1,6}\s+/, '').replace(NUMBER, '').replace(/[:：]$/, '').trim() }); continue; }
    para += (para ? ' ' : '') + line;
  }
  flush();
  return out;
}

const ABBR = /\b(?:e\.g|i\.e|etc|mr|mrs|ms|dr|st|vs|no|fig|approx|km|cm|kg)\.$/i;
export function sentences(text) {
  const out = []; let cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]; cur += c;
    if (/[.!?।॥]/.test(c) && (i === text.length - 1 || /\s/.test(text[i + 1])) && !(c === '.' && (ABBR.test(cur) || /\b[A-Z]\.$/.test(cur)))) {
      while (/[.!?।॥"'”’)]/.test(text[i + 1] || '')) cur += text[++i];
      if (cur.trim()) out.push(cur.trim()); cur = '';
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(s => words(s).length >= 2);
}

// --- Structure ---------------------------------------------------------------------------
function sections(bl) {
  const secs = [{ head: '', sents: [], terms: [], qa: [] }];
  for (const b of bl) {
    const s = secs[secs.length - 1];
    if (b.type === 'h') secs.push({ head: b.text, sents: [], terms: [], qa: [] });
    else if (b.type === 'p' || b.type === 'li') s.sents.push(...sentences(b.text).map(t => ({ t, li: b.type === 'li' })));
    else if (b.type === 'gl') s.terms.push({ term: b.term, text: b.text });
    else if (b.type === 'qa') s.qa.push(b);
  }
  return secs.filter(s => s.head || s.sents.length || s.terms.length || s.qa.length);
}

// Definitions found in one sentence: { term, front, verb } or null.
function definition(sent, prev) {
  const s = sent.replace(/\s+/g, ' ');
  const hi = scriptOf(s) === 'hi';
  const ctx = (/^(this|these|it|such|इसे|इन्हें|यह|इस)\b/i.test(s) || /^(इसे|इन्हें|यह|इस)\s/.test(s)) && prev ? `${prev} ${s}` : s;
  if (hi) {
    let m = s.match(new RegExp(`^(?:(.+?)\\s+को|इसे|इन्हें|उसे|इस क्रिया को|इस प्रक्रिया को)\\s+(.{2,30}?)\\s+(?:भी\\s+)?(?:कहते|कहा\\s+जाता|कहलाता|कहलाती|कहलाते)`));
    if (m && words(m[2]).length <= 3) return { term: m[2].trim(), back: ctx, hi };
    m = s.match(/^(.+?)\s+(?:कहलाता|कहलाती|कहलाते)\s+(?:है|हैं)/);
    if (m) { const w = m[1].trim().split(' '); const t = w.slice(-Math.min(2, w.length - 1 || 1)).join(' '); if (w.length > 1) return { term: t, back: ctx, hi }; }
    m = s.match(/^(.{2,30}?)\s+(?:एक|वह)\s+\S.*\s(?:है|हैं)\s*[।.!]?$/);
    if (m && words(m[1]).length <= 4 && !HI_STOP.has(m[1].trim().split(' ')[0])) return { term: m[1].trim(), back: s, hi };
    m = s.match(/^(.{2,30}?)\s+का\s+अर्थ\s+(?:है|होता)/);
    if (m && words(m[1]).length <= 4) return { term: m[1].trim(), back: s, hi, mean: true };
    return null;
  }
  let m = s.match(/^(.{3,140}?)\s+(?:is|are)\s+(?:also\s+)?(?:called|known as|named)\s+(?:the\s+|an?\s+)?([A-Za-z][\w'’ -]{1,40}?)\s*[.!]?$/i);
  if (m && words(m[2]).length <= 4) return { term: m[2].trim(), back: ctx, hi };
  m = s.match(/^(an?\s+|the\s+)?([A-Za-z][\w'’ -]{1,40}?)\s+(is|are|means|mean|refers to|refer to)\s+(.{4,})$/i);
  if (m) {
    m = [m[0], m[2], m[3], m[4], /^the/i.test(m[1] || '')];
    const subj = m[1].trim(), w = subj.split(/\s+/);
    if (w.length > 5 || PRON.test(w[0]) || EN_STOP.has(subj.toLowerCase())) return null;
    const verb = m[2].toLowerCase();
    if (/^(is|are)$/.test(verb) && !DEF_REST.test(m[3])) return null;
    return { term: subj, back: s, hi, verb, the: m[4] };
  }
  return null;
}

function frontFor(d) {
  if (d.hi) return d.mean ? `${d.term} का अर्थ क्या है?` : `${d.term} क्या है?`;
  if (d.verb && /^mean/.test(d.verb)) return `What does ${d.term} mean?`;
  if (d.verb && /^refer/.test(d.verb)) return `What does ${d.term} refer to?`;
  return `What ${d.verb === 'are' ? 'are' : 'is'} ${d.the ? 'the ' : ''}${/^[A-Z]{2}|^[A-Z][a-z]+ [A-Z]/.test(d.term) ? d.term : d.term.toLowerCase()}?`;
}

// Key words and two-word phrases, scored by frequency with a bonus for headings and terms.
export function keywords(secs, extra = []) {
  const uni = new Map(), bi = new Map(), firstAt = new Map(); let pos = 0;
  const add = (map, k, form, by) => { const v = map.get(k) || { k, n: 0, forms: new Map() }; v.n += by; v.forms.set(form, (v.forms.get(form) || 0) + 1); map.set(k, v); if (!firstAt.has(k)) firstAt.set(k, pos); };
  const feed = (text, by) => {
    const ws = words(text);
    for (let i = 0; i < ws.length; i++, pos++) {
      const w = ws[i]; if (stop(w)) continue;
      add(uni, norm(w), w, by);
      const n = ws[i + 1]; if (n && !stop(n)) add(bi, `${norm(w)} ${norm(n)}`, `${w} ${n}`, by);
    }
  };
  for (const s of secs) { if (s.head) feed(s.head, 2.5); for (const x of s.sents) feed(x.t, 1); for (const t of s.terms) { feed(t.term, 3); feed(t.text, 1); } for (const q of s.qa) feed(`${q.q} ${q.a}`, 1); }
  for (const t of extra) feed(t, 2);
  const all = [];
  for (const v of bi.values()) {
    if (v.n >= 2) { all.push({ ...v, n: v.n * 1.6 }); for (const p of v.k.split(' ')) { const u = uni.get(p); if (u) u.n -= v.n * 0.6; } } else if (v.k.split(' ').every(p => (uni.get(p) || { n: 0 }).n <= v.n)) all.push({ ...v, n: v.n * 1.05 }); // a pair seen once counts only if its words never appear apart
  }
  for (const v of uni.values()) if (v.n >= 1) all.push(v);
  const best = v => [...v.forms.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return all.map(v => ({ key: v.k, word: best(v), score: v.n - (firstAt.get(v.k) || 0) / 5000 })).filter(v => v.score > 0.5)
    .sort((a, b) => b.score - a.score);
}

const RX = new Map();
const wordRx = w => { let r = RX.get(w); if (!r) { if (RX.size > 500) RX.clear(); r = new RegExp(`(^|[^\\p{L}\\p{M}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}\\p{M}])`, 'iu'); RX.set(w, r); } return r; };
const has = (sent, word) => wordRx(word).test(sent);
const blank = (sent, word) => sent.replace(wordRx(word), '$1_____');
const short = (s, n = 140) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

// The whole deck. Returns { ok, deck } or { ok: false, reason: 'short' | 'few' }.
export function makeDeck(raw, opts = {}) {
  const text = cleanText(raw);
  if (text.length < 40 || words(text).length < 12) return { ok: false, reason: 'short' };
  const bl = blocks(text), secs = sections(bl);
  const cards = [], used = new Set(), keys = new Set();
  const push = (kind, f, b, a, at) => {
    const k = (a || f).toLowerCase();
    if (keys.has(k) || cards.length >= NOTES_MAX.cards) return;
    keys.add(k); cards.push({ id: hashId(`${kind}|${f}`), k: kind, f: clip(f, 240), b: clip(b, 480), a: clip(a, 60), at });
  };
  let order = 0;
  const defs = [];
  for (const s of secs) {
    for (const q of s.qa) push('qa', q.q, q.a, words(q.a).length <= 4 ? q.a.replace(/[.।!]$/, '') : '', order++);
    for (const t of s.terms) push('def', scriptOf(words(t.term)[0] || t.term) === 'hi' ? `${t.term} क्या है?` : `What is ${t.term}?`, `${t.term}: ${t.text}`, t.term, order++);
    s.sents.forEach((x, i) => {
      const d = definition(x.t, i ? s.sents[i - 1].t : '');
      if (d) { defs.push(d); used.add(x.t); push('def', frontFor(d), d.back, d.term, order++); } else order++;
    });
  }
  const kw = keywords(secs, defs.map(d => d.term));
  const title = clip(opts.title, 80) || (bl[0] && bl[0].type === 'h' ? bl[0].text : '') || (kw[0] ? cap(kw[0].word) : '');
  // Topic cards: what a heading's section says.
  const topics = secs.filter(s => s.head && s.head !== title && s.sents.length);
  for (const s of topics.slice(0, 6)) {
    if (s.sents.every(x => used.has(x.t) || defs.some(d => d.back.includes(x.t)))) continue;
    const hi = scriptOf(s.head) === 'hi';
    push('topic', hi ? `${s.head} के बारे में तुमने क्या सीखा?` : `What did you learn about ${s.head}?`, s.sents.slice(0, 2).map(x => x.t).join(' '), '', order++);
  }
  // Gap cards: an important sentence with one key word hidden.
  const all = secs.flatMap(s => s.sents.map(x => x.t));
  let gaps = 0;
  for (const k of kw.slice(0, 14)) {
    if (gaps >= 10 || cards.length >= NOTES_MAX.cards) break;
    const sent = all.find(t => !used.has(t) && has(t, k.word) && words(t).length >= 5 && words(t).length <= 32);
    if (!sent) continue;
    used.add(sent); gaps++;
    push('gap', blank(sent, k.word), sent, k.word, all.indexOf(sent) + 0.5);
  }
  if (cards.length < 2) return { ok: false, reason: 'few' };
  cards.sort((x, y) => x.at - y.at);
  cards.forEach(c => delete c.at);
  return { ok: true, deck: { id: hashId(text), t: title || 'My notes', lang: scriptOf(text), map: mindMap(secs, kw, defs, title), cards } };
}

// Mind map: title in the centre; one branch per heading (or per key idea when the notes
// have no headings); each branch has up to four leaves, and every node keeps one short
// sentence from the notes as its "tell me more".
function mindMap(secs, kw, defs, title) {
  const all = secs.flatMap(s => s.sents.map(x => x.t).concat(s.terms.map(t => `${t.term}: ${t.text}`)));
  const tl = (title || '').toLowerCase();
  const good = kw.filter(k => !k.word.split(' ').some(verbish) && !tl.includes(k.word.toLowerCase())).slice(0, 80);
  const branches = [];
  // Leaves for one branch: defined terms first, then the strongest key words found in the
  // branch's own sentences, preferring a different sentence for each leaf.
  const shared = new Set();
  const leavesFor = (pool, skip, terms, once) => {
    const leaves = [], seen = new Set(skip.map(norm)), usedSent = new Set();
    const cands = terms.concat(good.map(k => k.word).filter(w => pool.some(t => has(t, w))));
    for (const pass of [0, 1]) for (const w of cands) {
      if (leaves.length >= NOTES_MAX.leaves) break;
      const k = norm(w); if (seen.has(k) || ((once || !pass) && shared.has(k)) || leaves.some(l => l.t.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(l.t.toLowerCase())) || skip.some(x => x.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(x.toLowerCase()))) continue;
      const sent = pool.find(t => has(t, w) && (pass || !usedSent.has(t))) || '';
      if (!sent) continue;
      seen.add(k); shared.add(k); usedSent.add(sent); leaves.push({ t: clip(w, 60), d: clip(short(sent), 200) });
    }
    return leaves;
  };
  const heads = secs.filter(s => s.head && s.head !== title);
  if (heads.length >= 2) {
    for (const s of heads.slice(0, NOTES_MAX.branches)) {
      const pool = s.sents.map(x => x.t).concat(s.terms.map(t => `${t.term}: ${t.text}`));
      const terms = s.terms.map(t => t.term).concat(defs.filter(d => pool.some(p => d.back.includes(p))).map(d => d.term));
      branches.push({ t: clip(s.head, 60), d: clip(short(pool[0] || ''), 200), l: leavesFor(pool, [s.head], terms) });
    }
  } else {
    const picks = [];
    for (const w of defs.map(d => d.term).concat(good.map(k => k.word))) {
      if (picks.length >= NOTES_MAX.branches) break;
      if (tl.includes(w.toLowerCase()) || picks.some(p => p.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(p.toLowerCase()))) continue;
      picks.push(w);
    }
    for (const w of picks) {
      const pool = all.filter(t => has(t, w));
      branches.push({ t: clip(cap(w), 60), d: clip(short(pool[0] || ''), 200), l: leavesFor(pool, picks, [], true).slice(0, 3) });
    }
  }
  return { t: clip(title || 'My notes', 80), b: branches };
}

// --- Quiz: a sentence from the notes with its key word hidden; pick the word. -----------
export function quizFrom(deck, rand) {
  const cards = (deck && deck.cards) || [];
  const items = [];
  for (const c of cards) {
    if (!c.a || c.a.length > 40) continue;
    let q = c.k === 'gap' ? c.f : has(c.b, c.a) ? blank(c.b.replace(new RegExp(`^${c.a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*`, 'i'), ''), c.a) : '';
    if (c.k === 'def' && q === c.b) q = '';
    if (!q || !q.includes('_____')) {
      if (c.k === 'def' && c.b.toLowerCase().startsWith(c.a.toLowerCase() + ':')) q = `_____: ${c.b.slice(c.a.length + 1).trim()}`;
      else continue;
    }
    items.push({ id: c.id, q: short(q, 260), a: c.a, hi: scriptOf(c.a) === 'hi' });
  }
  const answers = [...new Map(items.map(x => [x.a.toLowerCase(), x.a])).values()];
  const out = [];
  for (const it of rand.shuffle(items)) {
    const al = it.a.toLowerCase();
    const others = answers.filter(a => { const x = a.toLowerCase(); return !x.includes(al) && !al.includes(x) && (scriptOf(a) === 'hi') === it.hi; });
    if (others.length < 2) continue;
    out.push({ ...it, options: rand.shuffle([it.a, ...rand.sample(others, 3)]) });
    if (out.length >= NOTES_MAX.quiz) break;
  }
  return out.length >= 3 ? out : [];
}

// --- State -------------------------------------------------------------------------------
export const freshNotes = () => ({ decks: [] });
export const deckById = (state, id) => ((state && state.notes && state.notes.decks) || []).find(d => d.id === id) || null;

// Adds the deck (or refreshes it when the same text was used before). Returns 'added',
// 'updated' or 'full'.
export function addDeck(state, deck, day) {
  const n = state.notes || (state.notes = freshNotes());
  const old = n.decks.find(d => d.id === deck.id);
  if (old) { Object.assign(old, { t: deck.t, map: deck.map, cards: deck.cards, lang: deck.lang }); return 'updated'; }
  if (n.decks.length >= NOTES_MAX.decks) return 'full';
  n.decks.unshift({ ...deck, d: day, r: {}, best: 0, qd: '' });
  return 'added';
}
export function removeDeck(state, id) {
  const n = state.notes; if (!n) return false;
  const before = n.decks.length; n.decks = n.decks.filter(d => d.id !== id); return n.decks.length < before;
}
// A self-rating after flipping a card. It orders the cards ("not yet" first next time) and
// shows progress; it pays no stars, because only the quiz checks an answer.
export function rateCard(state, deckId, cardId, knew, day) {
  const d = deckById(state, deckId); if (!d || !d.cards.some(c => c.id === cardId) || !DATE.test(day || '')) return false;
  const r = d.r[cardId] || (d.r[cardId] = { s: 0, n: 0, d: day });
  r.s = knew ? 1 : 2; r.d = day; if (!knew) r.n = Math.min(999, r.n + 1);
  return true;
}
export function deckOrder(deck) {
  const rank = c => { const r = deck.r && deck.r[c.id]; return !r ? 1 : r.s === 2 ? 0 : 2; };
  return deck.cards.map((c, i) => [c, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(x => x[0]);
}
export function deckStats(deck) {
  let known = 0, again = 0;
  for (const c of deck.cards) { const r = deck.r && deck.r[c.id]; if (r && r.s === 1) known++; else if (r && r.s === 2) again++; }
  return { cards: deck.cards.length, known, again, best: deck.best || 0, branches: deck.map.b.length };
}
// Quiz stars pay only for improvement on the best first-try score, plus 1 for a first
// perfect round, so repeating an easy quiz earns nothing and a braver try always can.
export function finishQuiz(state, deckId, score, total, day) {
  const d = deckById(state, deckId); if (!d || !DATE.test(day || '')) return 0;
  score = Math.max(0, Math.min(total, score | 0));
  const was = d.best || 0;
  let stars = Math.max(0, score - was);
  if (score === total && total >= 3 && !d.perfect) { stars += 1; d.perfect = 1; }
  d.best = Math.max(was, score); d.qd = day;
  if (stars) state.stars = (state.stars || 0) + stars;
  return stars;
}

export function sanitizeNotes(raw) {
  const out = freshNotes(), r = rec(raw);
  if (!r || !Array.isArray(r.decks)) return out;
  const ids = new Set();
  for (const d of r.decks.slice(0, NOTES_MAX.decks)) {
    if (!rec(d) || !DECK_ID.test(d.id || '') || ids.has(d.id) || !rec(d.map) || !Array.isArray(d.cards)) continue;
    const cards = [], cid = new Set();
    for (const c of d.cards.slice(0, NOTES_MAX.cards)) {
      if (!rec(c) || !DECK_ID.test(c.id || '') || cid.has(c.id) || !['def', 'qa', 'gap', 'topic'].includes(c.k)) continue;
      const f = clip(c.f, 240), b = clip(c.b, 480); if (!f || !b) continue;
      cid.add(c.id); cards.push({ id: c.id, k: c.k, f, b, a: clip(c.a, 60) });
    }
    if (!cards.length) continue;
    const node = n => ({ t: clip(n && n.t, 60), d: clip(n && n.d, 200) });
    const map = { t: clip(d.map.t, 80) || 'My notes', b: (Array.isArray(d.map.b) ? d.map.b : []).slice(0, NOTES_MAX.branches).filter(rec).map(b => ({ ...node(b), l: (Array.isArray(b.l) ? b.l : []).slice(0, NOTES_MAX.leaves).filter(rec).map(node).filter(x => x.t) })).filter(b => b.t) };
    const rr = {};
    if (rec(d.r)) for (const k of Object.keys(d.r).slice(0, NOTES_MAX.cards)) {
      const v = rec(d.r[k]); if (!v || !cid.has(k) || !DATE.test(v.d || '')) continue;
      rr[k] = { s: v.s === 1 || v.s === 2 ? v.s : 0, n: Math.max(0, Math.min(999, Math.floor(Number(v.n)) || 0)), d: v.d };
    }
    const best = Math.max(0, Math.min(NOTES_MAX.quiz, Math.floor(Number(d.best)) || 0));
    const deck = { id: d.id, t: clip(d.t, 80) || map.t, lang: d.lang === 'hi' ? 'hi' : 'en', d: DATE.test(d.d || '') ? d.d : '', map, cards, r: rr, best, qd: DATE.test(d.qd || '') ? d.qd : '' };
    if (d.perfect === 1) deck.perfect = 1;
    ids.add(d.id); out.decks.push(deck);
  }
  return out;
}
