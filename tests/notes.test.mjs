import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync, deflateRawSync } from 'node:zlib';
import { inflate } from '../src/core/inflate.js';
import { pdfText, fixIndic } from '../src/core/pdf-text.js';
import {
  makeDeck, quizFrom, addDeck, removeDeck, rateCard, deckOrder, deckStats, finishQuiz, sanitizeNotes, NOTES_MAX,
} from '../src/core/notes.js';
import { rng } from '../src/core/rng.js';
import { freshState, sanitize } from '../src/core/store.js';

const enc = s => Buffer.from(s, 'latin1');
// A small PDF built by hand: objects only (no xref needed, the reader scans for "N 0 obj").
function pdf(objs) {
  const parts = [enc('%PDF-1.7\n')];
  objs.forEach((o, i) => {
    parts.push(enc(`${i + 1} 0 obj\n`));
    if (o.stream) {
      const body = o.raw ? o.stream : deflateSync(Buffer.from(o.stream, 'latin1'));
      parts.push(enc(`<< ${o.dict || ''} ${o.raw ? '' : '/Filter /FlateDecode'} /Length ${body.length} >>\nstream\n`), body, enc('\nendstream'));
    } else parts.push(enc(o));
    parts.push(enc('\nendobj\n'));
  });
  parts.push(enc('trailer << /Root 1 0 R >>\n%%EOF'));
  return new Uint8Array(Buffer.concat(parts));
}
const hex = s => [...s].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('');

test('inflate matches zlib for stored, fixed and dynamic blocks, raw or wrapped', () => {
  const text = Buffer.from('The water cycle जल चक्र '.repeat(400) + Math.random().toString(36).repeat(50));
  const rnd = Buffer.from(Array.from({ length: 5000 }, (_, i) => (i * 7919 + 13) % 251));
  for (const src of [text, rnd, Buffer.alloc(0)]) for (const level of [0, 1, 6, 9]) {
    assert.deepEqual(Buffer.from(inflate(deflateSync(src, { level }))), src);
    assert.deepEqual(Buffer.from(inflate(deflateRawSync(src, { level }))), src);
  }
});

test('PDF text: English lines, paragraphs and a Hindi font with a ToUnicode map', () => {
  const hiWord = 'वर्षा';
  const codes = [...hiWord].map((_, i) => (i + 1).toString(16).padStart(4, '0'));
  const cmap = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n${codes.length} beginbfchar\n${codes.map((c, i) => `<${c}> <${hex([...hiWord][i])}>`).join('\n')}\nendbfchar\nendcmap end end`;
  const content = `BT /F1 14 Tf 72 720 Td (Water cycle) Tj 0 -40 Td (Evaporation is the change of water into vapour.) Tj ET\nBT /F2 12 Tf 72 600 Td <${codes.join('')}> Tj ET`;
  const bytes = pdf([
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    { stream: content },
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type0 /BaseFont /Hindi /Encoding /Identity-H /ToUnicode 7 0 R >>',
    { stream: cmap },
  ]);
  const r = pdfText(bytes);
  assert.equal(r.ok, true); assert.equal(r.pages, 1);
  assert.match(r.text, /^Water cycle\n+Evaporation is the change of water into vapour\./);
  assert.ok(r.text.includes(hiWord), r.text);
});

test('PDF text: honest reasons for files it cannot read', () => {
  assert.equal(pdfText(enc('hello')).reason, 'notpdf');
  assert.equal(pdfText(pdf(['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>', { stream: 'q 100 0 0 100 0 0 cm /Im1 Do Q' }])).reason, 'image');
  const locked = pdf(['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [] /Count 0 >>']);
  const withEncrypt = new Uint8Array(Buffer.concat([Buffer.from(locked.slice(0, -5)), enc('<< /Root 1 0 R /Encrypt 9 0 R >>\n%%EOF')]));
  assert.equal(pdfText(withEncrypt).reason, 'locked');
});

test('fixIndic moves a stray i-matra after its consonant but leaves correct words alone', () => {
  assert.equal(fixIndic('िकताब'), 'किताब');
  assert.equal(fixIndic('नदियों'), 'नदियों');
});

const EN = `Living things need food
All living things need food to stay alive and grow.
Plants
Plants make their own food. Photosynthesis is the process by which green plants make food using sunlight, water and air. The green colour of leaves comes from chlorophyll.
Animals
Herbivores are animals that eat only plants. Carnivores are animals that eat other animals. Omnivores eat both plants and animals.
Food chain
A food chain shows who eats whom. Grass is eaten by a deer, and the deer is eaten by a tiger.`;
const HI = `जल चक्र
पानी लगातार धरती और आकाश के बीच घूमता रहता है।
वाष्पीकरण
सूरज की गर्मी से पानी भाप बनकर ऊपर उठता है। इसे वाष्पीकरण कहते हैं।
संघनन
ऊपर ठंडी हवा में भाप पानी की छोटी बूँदों में बदल जाती है। इसे संघनन कहते हैं। बूँदें मिलकर बादल बनाती हैं।
वर्षा
जब बूँदें भारी हो जाती हैं तो वे बारिश बनकर गिरती हैं। इसे वर्षा कहते हैं।`;

test('English notes become a mind map from the headings, definition cards and a quiz', () => {
  const r = makeDeck(EN, { title: 'Living things need food' });
  assert.equal(r.ok, true);
  const d = r.deck;
  assert.equal(d.lang, 'en');
  assert.deepEqual(d.map.b.map(b => b.t), ['Plants', 'Animals', 'Food chain']);
  for (const term of ['Photosynthesis', 'Herbivores', 'Carnivores']) assert.ok(d.cards.some(c => c.k === 'def' && c.a.toLowerCase() === term.toLowerCase()), term);
  assert.ok(d.cards.length >= 5 && d.cards.length <= NOTES_MAX.cards);
  assert.equal(new Set(d.cards.map(c => c.id)).size, d.cards.length);
  const q = quizFrom(d, rng(7));
  assert.ok(q.length >= 3 && q.length <= NOTES_MAX.quiz);
  for (const it of q) { assert.ok(it.q.includes('_____')); assert.ok(it.options.includes(it.a)); assert.equal(new Set(it.options).size, it.options.length); }
  assert.deepEqual(makeDeck(EN, { title: 'x' }).deck.id, d.id, 'same text, same deck id');
});

test('Hindi notes: "इसे X कहते हैं" makes cards and the headings make the branches', () => {
  const d = makeDeck(HI, { title: 'जल चक्र' }).deck;
  assert.equal(d.lang, 'hi');
  assert.deepEqual(d.map.b.map(b => b.t), ['वाष्पीकरण', 'संघनन', 'वर्षा']);
  for (const term of ['वाष्पीकरण', 'संघनन', 'वर्षा']) assert.ok(d.cards.some(c => c.a === term && c.f.includes('क्या है')), term);
  assert.ok(quizFrom(d, rng(3)).length >= 3);
});

test('too little text gives a kind reason, not an empty deck', () => {
  assert.deepEqual(makeDeck('Hello there.'), { ok: false, reason: 'short' });
});

test('progress: ratings save at once, "not yet" comes first, quiz stars only for improvement', () => {
  const st = freshState(), deck = makeDeck(EN, { title: 'Food' }).deck, day = '2026-12-13';
  assert.equal(addDeck(st, deck, day), 'added');
  assert.equal(addDeck(st, deck, day), 'updated');
  const [a, b] = deck.cards;
  assert.ok(rateCard(st, deck.id, a.id, true, day));
  assert.ok(rateCard(st, deck.id, b.id, false, day));
  assert.equal(rateCard(st, deck.id, 'nope00', true, day), false);
  const d = st.notes.decks[0];
  assert.equal(deckOrder(d)[0].id, b.id);
  assert.equal(deckOrder(d).at(-1).id, a.id);
  assert.deepEqual([deckStats(d).known, deckStats(d).again], [1, 1]);
  const s0 = st.stars;
  assert.equal(finishQuiz(st, deck.id, 2, 5, day), 2);
  assert.equal(finishQuiz(st, deck.id, 2, 5, day), 0, 'same score again earns nothing');
  assert.equal(finishQuiz(st, deck.id, 5, 5, day), 4, '3 better + 1 for the first perfect round');
  assert.equal(finishQuiz(st, deck.id, 5, 5, day), 0);
  assert.equal(st.stars - s0, 6);
  // A reload keeps everything; the source text was never part of the state.
  const back = sanitize(JSON.parse(JSON.stringify(st)));
  assert.deepEqual(back.notes, st.notes);
  assert.ok(!JSON.stringify(back.notes).includes('All living things need food to stay alive and grow. Plants make'));
  assert.ok(removeDeck(st, deck.id)); assert.equal(st.notes.decks.length, 0);
});

test('deck limit and sanitize: limits, bad ids, control characters and junk are dropped', () => {
  const st = freshState();
  for (let i = 0; i < NOTES_MAX.decks; i++) assert.equal(addDeck(st, makeDeck(EN + `\nNote ${i}: animals and plants share the earth.`, { title: `T${i}` }).deck, '2026-12-13'), 'added');
  assert.equal(addDeck(st, makeDeck(HI).deck, '2026-12-13'), 'full');
  const raw = JSON.parse(JSON.stringify(st.notes));
  raw.decks[0].t = 'Bad\u0000title'.padEnd(500, 'x');
  raw.decks[0].cards.push({ id: 'BAD ID', k: 'def', f: 'x', b: 'y' }, { id: 'zzzz99', k: 'evil', f: 'x', b: 'y' });
  raw.decks[0].r = { nope99: { s: 1, n: 0, d: '2026-12-13' } };
  raw.decks[1].id = '../x';
  raw.decks.push(...Array(5).fill(raw.decks[2]));
  const out = sanitizeNotes(raw);
  assert.equal(out.decks.length, NOTES_MAX.decks - 1);
  assert.ok(out.decks[0].t.length <= 80 && !out.decks[0].t.includes('\u0000'));
  assert.ok(out.decks[0].cards.every(c => /^[a-z0-9]{4,12}$/.test(c.id) && ['def', 'qa', 'gap', 'topic'].includes(c.k)));
  assert.deepEqual(out.decks[0].r, {});
  assert.deepEqual(sanitizeNotes('nonsense'), { decks: [] });
  const old = JSON.parse(JSON.stringify(freshState())); delete old.notes;
  assert.deepEqual(sanitize(old).notes, { decks: [] }, 'a save from before this feature loads with no sets');
});
