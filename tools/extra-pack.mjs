// Packs the Word Garden's themed words and graded readings, and the Encyclopedia explorer quiz,
// as gzip+base64 (opened in the browser with DecompressionStream; see core/encyclopedia.js unpack).
import { gzipSync } from 'node:zlib';
import { THEMES, WORDS_MORE, READINGS_MORE } from '../src/content/word-garden-more.js';
import { ENC_QUIZ } from '../src/content/enc-quiz.js';

const pack = v => gzipSync(Buffer.from(JSON.stringify(v)), { level: 9 }).toString('base64');
export const gardenData = () => ({ themes: THEMES, words: WORDS_MORE, readings: READINGS_MORE });
export const packGarden = () => pack(gardenData());
export const packEncQuiz = () => pack(ENC_QUIZ);
