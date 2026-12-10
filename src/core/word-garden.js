import { WORDS, READINGS } from '../content/word-garden.js';

// Search is strictly local; only matching the curated single-sense entries is promised.
export function searchWords(query, words = WORDS) {
  const q = String(query || '').trim().toLocaleLowerCase().slice(0, 80);
  if (!q) return words.slice();
  return words.filter(w => [w.id, w.meaning, w.hindi, w.example, w.exampleHi, ...w.near, ...w.opposite]
    .some(x => x.toLocaleLowerCase().includes(q)));
}

// Existing independent English evidence is used only as a gentle suggestion. It is not a diagnosis.
export function suggestedActivity(states = {}) {
  const reading = states['e.read'], vocabulary = [states['e.vocab'], states['e.syn'], states['e.ant']]
    .filter(s => s && s.n > 0 && Number.isFinite(s.p));
  const readingHasEvidence = reading && reading.n > 0 && Number.isFinite(reading.p);
  if (!readingHasEvidence && !vocabulary.length) return 'start';
  if (readingHasEvidence && (!vocabulary.length || reading.p <= Math.min(...vocabulary.map(s => s.p)))) return 'reading';
  return 'words';
}
export function readingFor(id) { return READINGS.find(r => r.id === id) || READINGS[0]; }
